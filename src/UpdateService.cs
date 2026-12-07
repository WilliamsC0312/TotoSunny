using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;

namespace TotoSunny
{
    public sealed class ReleaseConfig
    {
        public string Version { get; set; }
        public string GithubRepo { get; set; }
        public string MirrorBaseUrl { get; set; }

        public bool IsConfigured
        {
            get { return !string.IsNullOrWhiteSpace(GithubRepo) || !string.IsNullOrWhiteSpace(MirrorBaseUrl); }
        }
    }

    public static class UpdateService
    {
        private static readonly HttpClient Http = CreateClient();

        private static HttpClient CreateClient()
        {
            var c = new HttpClient();
            c.Timeout = TimeSpan.FromSeconds(18);
            c.DefaultRequestHeaders.TryAddWithoutValidation("User-Agent", "TotoSunny-Updater/1.0");
            c.DefaultRequestHeaders.TryAddWithoutValidation("Accept", "application/vnd.github+json");
            return c;
        }

        public static ReleaseConfig LoadConfig()
        {
            var cfg = new ReleaseConfig
            {
                Version = "1.0.0",
                GithubRepo = "",
                MirrorBaseUrl = ""
            };
            try
            {
                string path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "release-config.json");
                if (File.Exists(path))
                {
                    var map = JsonHelper.ParseObject(File.ReadAllText(path, Encoding.UTF8));
                    string v = JsonHelper.Str(map, "version");
                    if (!string.IsNullOrWhiteSpace(v)) cfg.Version = v.Trim().TrimStart('v', 'V');
                    cfg.GithubRepo = JsonHelper.Str(map, "githubRepo").Trim().Trim('/');
                    cfg.MirrorBaseUrl = JsonHelper.Str(map, "mirrorBaseUrl").Trim().TrimEnd('/');
                }
            }
            catch { }
            return cfg;
        }

        public static int CompareSemver(string a, string b)
        {
            int[] pa = ParseVersionParts(a);
            int[] pb = ParseVersionParts(b);
            for (int i = 0; i < 3; i++)
            {
                if (pa[i] != pb[i]) return pa[i] > pb[i] ? 1 : -1;
            }
            return 0;
        }

        private static int[] ParseVersionParts(string raw)
        {
            int[] res = new int[] { 0, 0, 0 };
            if (string.IsNullOrWhiteSpace(raw)) return res;
            string clean = raw.Trim().TrimStart('v', 'V');
            int dash = clean.IndexOf('-');
            if (dash >= 0) clean = clean.Substring(0, dash);
            string[] parts = clean.Split('.');
            for (int i = 0; i < Math.Min(3, parts.Length); i++)
            {
                int n;
                if (int.TryParse(parts[i], out n)) res[i] = n;
            }
            return res;
        }

        public static async Task<Dictionary<string, object>> CheckForUpdatesAsync()
        {
            var cfg = LoadConfig();
            var result = new Dictionary<string, object>
            {
                { "configured", cfg.IsConfigured },
                { "currentVersion", cfg.Version },
                { "latestVersion", cfg.Version },
                { "hasUpdate", false },
                { "platform", "win32" },
                { "canAutoInstall", true },
                { "githubRepo", cfg.GithubRepo },
                { "releaseName", "" },
                { "releaseNotes", "" },
                { "releaseUrl", "" },
                { "downloadUrl", "" },
                { "assetName", "" },
                { "assetSize", 0L },
                { "publishedAt", "" },
                { "message", "" }
            };

            if (!cfg.IsConfigured)
            {
                result["message"] = "尚未绑定 GitHub 发布仓库：推到 GitHub 并用 Actions 打包后会自动启用在线更新。";
                return result;
            }

            string apiUrl = !string.IsNullOrWhiteSpace(cfg.MirrorBaseUrl)
                ? cfg.MirrorBaseUrl + "/latest.json"
                : "https://api.github.com/repos/" + cfg.GithubRepo + "/releases/latest";

            string body;
            using (var resp = await Http.GetAsync(apiUrl))
            {
                if ((int)resp.StatusCode == 404)
                {
                    result["message"] = "仓库尚未发布任何 Release 版本。";
                    return result;
                }
                if (!resp.IsSuccessStatusCode)
                {
                    throw new Exception("检查更新失败 (HTTP " + (int)resp.StatusCode + ")");
                }
                body = await resp.Content.ReadAsStringAsync();
            }

            var data = JsonHelper.ParseObject(body);
            string tag = JsonHelper.Str(data, "tag_name");
            if (string.IsNullOrWhiteSpace(tag)) tag = JsonHelper.Str(data, "version");
            string latest = tag.Trim().TrimStart('v', 'V');
            if (string.IsNullOrWhiteSpace(latest)) latest = cfg.Version;

            string releaseName = JsonHelper.Str(data, "name");
            if (string.IsNullOrWhiteSpace(releaseName)) releaseName = "v" + latest;
            string releaseNotes = JsonHelper.Str(data, "body");
            if (string.IsNullOrWhiteSpace(releaseNotes)) releaseNotes = JsonHelper.Str(data, "notes");
            string releaseUrl = JsonHelper.Str(data, "html_url");
            if (string.IsNullOrWhiteSpace(releaseUrl) && !string.IsNullOrWhiteSpace(cfg.GithubRepo))
            {
                releaseUrl = "https://github.com/" + cfg.GithubRepo + "/releases/latest";
            }
            string publishedAt = JsonHelper.Str(data, "published_at");

            string downloadUrl = JsonHelper.Str(data, "winDownloadUrl");
            string assetName = "TotoSunny-Setup.exe";
            long assetSize = 0;

            if (string.IsNullOrWhiteSpace(downloadUrl))
            {
                var assets = JsonHelper.List(data, "assets");
                foreach (var item in assets)
                {
                    var a = JsonHelper.Dict(item);
                    string name = JsonHelper.Str(a, "name");
                    string url = JsonHelper.Str(a, "browser_download_url");
                    if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(url)) continue;
                    string lower = name.ToLowerInvariant();
                    if (lower.EndsWith(".exe"))
                    {
                        downloadUrl = url;
                        assetName = name;
                        assetSize = (long)JsonHelper.Int(a, "size", 0);
                        if (lower.Contains("setup")) break;
                    }
                }
            }

            if (!string.IsNullOrWhiteSpace(cfg.MirrorBaseUrl) && !string.IsNullOrWhiteSpace(downloadUrl)
                && downloadUrl.StartsWith("https://github.com/", StringComparison.OrdinalIgnoreCase))
            {
                downloadUrl = cfg.MirrorBaseUrl + "/download?url=" + Uri.EscapeDataString(downloadUrl);
            }

            bool hasUpdate = CompareSemver(latest, cfg.Version) > 0;
            result["latestVersion"] = latest;
            result["hasUpdate"] = hasUpdate;
            result["releaseName"] = releaseName;
            result["releaseNotes"] = releaseNotes;
            result["releaseUrl"] = releaseUrl;
            result["downloadUrl"] = downloadUrl;
            result["assetName"] = assetName;
            result["assetSize"] = assetSize;
            result["publishedAt"] = publishedAt;
            result["message"] = hasUpdate ? ("发现新版本 v" + latest) : ("当前已是最新版本 (v" + cfg.Version + ")");
            return result;
        }

        public static async Task<Dictionary<string, object>> DownloadAndLaunchInstallerAsync(
            string downloadUrl,
            string assetName,
            Action<int, long, long> onProgress)
        {
            if (string.IsNullOrWhiteSpace(downloadUrl) ||
                !(downloadUrl.StartsWith("https://", StringComparison.OrdinalIgnoreCase) ||
                  downloadUrl.StartsWith("http://", StringComparison.OrdinalIgnoreCase)))
            {
                throw new Exception("更新包下载地址无效。");
            }

            string safeName = string.IsNullOrWhiteSpace(assetName) ? "TotoSunny-Setup.exe" : Path.GetFileName(assetName);
            if (!safeName.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)) safeName += ".exe";

            string updateDir = Path.Combine(Path.GetTempPath(), "TotoSunny-Update");
            Directory.CreateDirectory(updateDir);
            string destPath = Path.Combine(updateDir, safeName);

            using (var dlClient = new HttpClient())
            {
                dlClient.Timeout = TimeSpan.FromMinutes(8);
                dlClient.DefaultRequestHeaders.TryAddWithoutValidation("User-Agent", "TotoSunny-Updater/1.0");
                using (var resp = await dlClient.GetAsync(downloadUrl, HttpCompletionOption.ResponseHeadersRead))
                {
                    if (!resp.IsSuccessStatusCode)
                    {
                        throw new Exception("下载更新包失败 (HTTP " + (int)resp.StatusCode + ")");
                    }
                    long total = resp.Content.Headers.ContentLength.HasValue ? resp.Content.Headers.ContentLength.Value : -1L;
                    using (var srcStream = await resp.Content.ReadAsStreamAsync())
                    using (var fs = new FileStream(destPath, FileMode.Create, FileAccess.Write, FileShare.None))
                    {
                        byte[] buf = new byte[65536];
                        long received = 0;
                        int lastPct = -1;
                        int read;
                        while ((read = await srcStream.ReadAsync(buf, 0, buf.Length)) > 0)
                        {
                            await fs.WriteAsync(buf, 0, read);
                            received += read;
                            int pct = total > 0 ? (int)Math.Min(100, (received * 100L) / total) : -1;
                            if (onProgress != null && (pct != lastPct || received == total))
                            {
                                lastPct = pct;
                                onProgress(pct, received, total);
                            }
                        }
                    }
                }
            }

            var fi = new FileInfo(destPath);
            if (!fi.Exists || fi.Length < 100 * 1024)
            {
                throw new Exception("下载的安装包不完整，请改用浏览器前往发布页下载。");
            }
            using (var checkFs = new FileStream(destPath, FileMode.Open, FileAccess.Read, FileShare.Read))
            {
                int b0 = checkFs.ReadByte();
                int b1 = checkFs.ReadByte();
                if (b0 != 0x4D || b1 != 0x5A)
                {
                    throw new Exception("下载的文件不是有效的 Windows 安装程序，请改用浏览器下载。");
                }
            }

            string installDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\');
            var psi = new ProcessStartInfo
            {
                FileName = destPath,
                Arguments = "/SILENT /RESTART /DIR=\"" + installDir + "\"",
                UseShellExecute = true
            };
            Process.Start(psi);

            return new Dictionary<string, object>
            {
                { "launched", true },
                { "installerPath", destPath }
            };
        }
    }
}
