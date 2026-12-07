using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;

namespace TotoSunnySetup
{
    static class Program
    {
        public const string AppName = "TotoSunny";
        public const string UninstallRegPath = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\TotoSunny";
        public const string RunRegPath = @"Software\Microsoft\Windows\CurrentVersion\Run";

        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        [STAThread]
        static int Main(string[] args)
        {
            try { SetProcessDPIAware(); } catch { }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            bool silent = false;
            bool restart = false;
            bool uninstall = false;
            string customDir = null;

            foreach (string raw in args)
            {
                if (string.IsNullOrWhiteSpace(raw)) continue;
                string a = raw.Trim();
                if (a.Equals("/SILENT", StringComparison.OrdinalIgnoreCase) || a.Equals("--silent", StringComparison.OrdinalIgnoreCase))
                    silent = true;
                else if (a.Equals("/RESTART", StringComparison.OrdinalIgnoreCase) || a.Equals("--restart", StringComparison.OrdinalIgnoreCase))
                    restart = true;
                else if (a.Equals("/UNINSTALL", StringComparison.OrdinalIgnoreCase) || a.Equals("--uninstall", StringComparison.OrdinalIgnoreCase))
                    uninstall = true;
                else if (a.StartsWith("/DIR=", StringComparison.OrdinalIgnoreCase))
                    customDir = a.Substring(5).Trim().Trim('"');
                else if (a.StartsWith("--dir=", StringComparison.OrdinalIgnoreCase))
                    customDir = a.Substring(6).Trim().Trim('"');
            }

            if (uninstall)
            {
                string dir = string.IsNullOrWhiteSpace(customDir) ? AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\') : customDir;
                RunUninstall(dir, silent);
                return 0;
            }

            string defaultDir = !string.IsNullOrWhiteSpace(customDir)
                ? customDir
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", AppName);

            if (silent)
            {
                try
                {
                    InstallCore.PerformInstall(defaultDir, true, true, false, null);
                    if (restart)
                    {
                        string exe = Path.Combine(defaultDir, "TotoSunny.exe");
                        if (File.Exists(exe))
                        {
                            Process.Start(new ProcessStartInfo { FileName = exe, WorkingDirectory = defaultDir, UseShellExecute = true });
                        }
                    }
                    return 0;
                }
                catch (Exception ex)
                {
                    MessageBox.Show("TotoSunny 自动更新失败：\n" + ex.Message, "TotoSunny 更新", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return 1;
                }
            }

            Application.Run(new SetupForm(defaultDir));
            return 0;
        }

        private static void RunUninstall(string installDir, bool silent)
        {
            if (!silent)
            {
                var r = MessageBox.Show(
                    "确定要卸载 TotoSunny 吗？\n\n（你的本地日程与城市设置在用户数据目录中会默认保留，方便以后重装。）",
                    "卸载 TotoSunny",
                    MessageBoxButtons.YesNo,
                    MessageBoxIcon.Question);
                if (r != DialogResult.Yes) return;
            }

            try
            {
                InstallCore.StopRunningApp();
                Thread.Sleep(500);

                // Remove shortcuts
                string desktopLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "TotoSunny.lnk");
                string startLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "TotoSunny.lnk");
                try { if (File.Exists(desktopLnk)) File.Delete(desktopLnk); } catch { }
                try { if (File.Exists(startLnk)) File.Delete(startLnk); } catch { }

                // Remove autostart & uninstall registry entries
                try
                {
                    using (var rk = Registry.CurrentUser.OpenSubKey(RunRegPath, true))
                    {
                        if (rk != null) rk.DeleteValue("TotoSunny", false);
                    }
                }
                catch { }
                try { Registry.CurrentUser.DeleteSubKeyTree(UninstallRegPath, false); } catch { }

                // Schedule folder cleanup after this process exits
                string safeDir = installDir.Replace("\"", "");
                string cmd = "/C ping 127.0.0.1 -n 3 > nul & rd /S /Q \"" + safeDir + "\"";
                Process.Start(new ProcessStartInfo
                {
                    FileName = "cmd.exe",
                    Arguments = cmd,
                    WindowStyle = ProcessWindowStyle.Hidden,
                    CreateNoWindow = true,
                    UseShellExecute = false
                });

                if (!silent)
                {
                    MessageBox.Show("TotoSunny 已完成卸载。", "卸载完成", MessageBoxButtons.OK, MessageBoxIcon.Information);
                }
            }
            catch (Exception ex)
            {
                if (!silent) MessageBox.Show("卸载过程出现异常：\n" + ex.Message, "卸载 TotoSunny", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }
    }

    static class InstallCore
    {
        public static string ReadEmbeddedVersion()
        {
            try
            {
                var asm = Assembly.GetExecutingAssembly();
                using (var stream = asm.GetManifestResourceStream("TotoSunny.payload.zip"))
                {
                    if (stream == null) return "1.0.0";
                    using (var zip = new ZipArchive(stream, ZipArchiveMode.Read))
                    {
                        var entry = zip.GetEntry("release-config.json");
                        if (entry != null)
                        {
                            using (var sr = new StreamReader(entry.Open(), Encoding.UTF8))
                            {
                                string txt = sr.ReadToEnd();
                                int idx = txt.IndexOf("\"version\"", StringComparison.OrdinalIgnoreCase);
                                if (idx >= 0)
                                {
                                    int colon = txt.IndexOf(':', idx);
                                    int q1 = txt.IndexOf('"', colon + 1);
                                    int q2 = txt.IndexOf('"', q1 + 1);
                                    if (q1 > 0 && q2 > q1) return txt.Substring(q1 + 1, q2 - q1 - 1).Trim();
                                }
                            }
                        }
                    }
                }
            }
            catch { }
            return "1.0.0";
        }

        public static void StopRunningApp()
        {
            foreach (var proc in Process.GetProcessesByName("TotoSunny"))
            {
                try
                {
                    proc.CloseMainWindow();
                    if (!proc.WaitForExit(1500)) proc.Kill();
                }
                catch { }
            }
        }

        public static void PerformInstall(
            string targetDir,
            bool createDesktopShortcut,
            bool createStartMenuShortcut,
            bool enableStartup,
            Action<int, string> report)
        {
            if (report != null) report(8, "正在检查并停止旧版 TotoSunny…");
            StopRunningApp();
            Thread.Sleep(500);

            Directory.CreateDirectory(targetDir);
            string fullTarget = Path.GetFullPath(targetDir);

            if (report != null) report(18, "正在释放安装文件…");
            var asm = Assembly.GetExecutingAssembly();
            using (var stream = asm.GetManifestResourceStream("TotoSunny.payload.zip"))
            {
                if (stream == null) throw new Exception("安装包内部资源缺失 (TotoSunny.payload.zip)。");
                using (var zip = new ZipArchive(stream, ZipArchiveMode.Read))
                {
                    int total = Math.Max(1, zip.Entries.Count);
                    int done = 0;
                    foreach (var entry in zip.Entries)
                    {
                        done++;
                        if (string.IsNullOrEmpty(entry.Name)) continue;
                        string dest = Path.GetFullPath(Path.Combine(fullTarget, entry.FullName));
                        if (!dest.StartsWith(fullTarget, StringComparison.OrdinalIgnoreCase)) continue;
                        Directory.CreateDirectory(Path.GetDirectoryName(dest));

                        // Retry briefly in case antivirus or closing process holds file lock
                        for (int attempt = 0; attempt < 5; attempt++)
                        {
                            try
                            {
                                entry.ExtractToFile(dest, true);
                                break;
                            }
                            catch (IOException)
                            {
                                if (attempt == 4) throw;
                                Thread.Sleep(350);
                            }
                        }

                        if (report != null && (done % 10 == 0 || done == total))
                        {
                            int pct = 18 + (int)(done * 67.0 / total);
                            report(pct, "正在解压文件 (" + done + "/" + total + ")…");
                        }
                    }
                }
            }

            if (report != null) report(88, "正在注册卸载程序与快捷方式…");
            string selfExe = Process.GetCurrentProcess().MainModule.FileName;
            string uninstallerPath = Path.Combine(fullTarget, "Uninstall.exe");
            try
            {
                if (!string.Equals(Path.GetFullPath(selfExe), Path.GetFullPath(uninstallerPath), StringComparison.OrdinalIgnoreCase))
                {
                    File.Copy(selfExe, uninstallerPath, true);
                }
            }
            catch { }

            string appExe = Path.Combine(fullTarget, "TotoSunny.exe");
            string icoPath = Path.Combine(fullTarget, "weather.ico");
            string iconLoc = File.Exists(icoPath) ? icoPath + ",0" : appExe + ",0";

            if (createDesktopShortcut)
            {
                string desktopLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "TotoSunny.lnk");
                CreateShortcut(desktopLnk, appExe, fullTarget, iconLoc, "TotoSunny 天气与日历桌面伙伴");
            }
            if (createStartMenuShortcut)
            {
                string startLnk = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "TotoSunny.lnk");
                CreateShortcut(startLnk, appExe, fullTarget, iconLoc, "TotoSunny 天气与日历桌面伙伴");
            }

            if (enableStartup)
            {
                try
                {
                    using (var rk = Registry.CurrentUser.CreateSubKey(Program.RunRegPath))
                    {
                        if (rk != null) rk.SetValue("TotoSunny", "\"" + appExe + "\"");
                    }
                }
                catch { }
            }

            string version = ReadEmbeddedVersion();
            try
            {
                using (var uk = Registry.CurrentUser.CreateSubKey(Program.UninstallRegPath))
                {
                    if (uk != null)
                    {
                        uk.SetValue("DisplayName", "TotoSunny");
                        uk.SetValue("DisplayVersion", version);
                        uk.SetValue("Publisher", "Toto Family");
                        uk.SetValue("InstallLocation", fullTarget);
                        uk.SetValue("DisplayIcon", File.Exists(icoPath) ? icoPath : appExe);
                        uk.SetValue("UninstallString", "\"" + uninstallerPath + "\" /UNINSTALL /DIR=\"" + fullTarget + "\"");
                        uk.SetValue("NoModify", 1, RegistryValueKind.DWord);
                        uk.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                    }
                }
            }
            catch { }

            if (report != null) report(100, "安装完成！");
        }

        private static void CreateShortcut(string shortcutPath, string targetExe, string workDir, string iconLoc, string desc)
        {
            try
            {
                Type shellType = Type.GetTypeFromProgID("WScript.Shell");
                if (shellType == null) return;
                object shell = Activator.CreateInstance(shellType);
                object sc = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { shortcutPath });
                Type scType = sc.GetType();
                scType.InvokeMember("TargetPath", BindingFlags.SetProperty, null, sc, new object[] { targetExe });
                scType.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, sc, new object[] { workDir });
                scType.InvokeMember("IconLocation", BindingFlags.SetProperty, null, sc, new object[] { iconLoc });
                scType.InvokeMember("Description", BindingFlags.SetProperty, null, sc, new object[] { desc });
                scType.InvokeMember("Save", BindingFlags.InvokeMethod, null, sc, null);
            }
            catch { }
        }
    }

    sealed class SetupForm : Form
    {
        private readonly TextBox txtDir;
        private readonly CheckBox chkDesktop;
        private readonly CheckBox chkStartMenu;
        private readonly CheckBox chkStartup;
        private readonly CheckBox chkLaunch;
        private readonly ProgressBar progress;
        private readonly Label lblStatus;
        private readonly Button btnInstall;
        private readonly Button btnBrowse;
        private readonly Button btnClose;
        private bool installing;
        private bool finished;

        public SetupForm(string defaultDir)
        {
            string ver = InstallCore.ReadEmbeddedVersion();
            Text = "TotoSunny v" + ver + " 安装程序";
            Size = new Size(520, 425);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.FromArgb(250, 250, 252);
            Font = new Font("Microsoft YaHei UI", 9.5f);
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            // Header gradient panel
            var header = new Panel { Dock = DockStyle.Top, Height = 96 };
            header.Paint += (s, e) =>
            {
                using (var br = new LinearGradientBrush(header.ClientRectangle, Color.FromArgb(255, 168, 52), Color.FromArgb(232, 93, 42), 25f))
                {
                    e.Graphics.FillRectangle(br, header.ClientRectangle);
                }
            };
            var lblTitle = new Label
            {
                Text = "TotoSunny  v" + ver,
                ForeColor = Color.White,
                BackColor = Color.Transparent,
                Font = new Font("Microsoft YaHei UI", 16f, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(24, 20)
            };
            var lblSub = new Label
            {
                Text = "晴朗天气 · 智能日历 · 哈基米桌面伙伴（免管理员权限一键安装）",
                ForeColor = Color.FromArgb(255, 244, 230),
                BackColor = Color.Transparent,
                Font = new Font("Microsoft YaHei UI", 9f),
                AutoSize = true,
                Location = new Point(26, 56)
            };
            header.Controls.Add(lblTitle);
            header.Controls.Add(lblSub);
            Controls.Add(header);

            var lblPath = new Label { Text = "安装位置：", AutoSize = true, Location = new Point(24, 114), ForeColor = Color.FromArgb(51, 65, 85) };
            txtDir = new TextBox { Text = defaultDir, Location = new Point(24, 138), Width = 382, Height = 28 };
            btnBrowse = new Button { Text = "浏览…", Location = new Point(414, 136), Width = 74, Height = 28, FlatStyle = FlatStyle.System };
            btnBrowse.Click += (s, e) =>
            {
                using (var dlg = new FolderBrowserDialog { SelectedPath = txtDir.Text, Description = "选择 TotoSunny 安装文件夹" })
                {
                    if (dlg.ShowDialog(this) == DialogResult.OK)
                    {
                        string p = dlg.SelectedPath;
                        if (!p.EndsWith("TotoSunny", StringComparison.OrdinalIgnoreCase)) p = Path.Combine(p, "TotoSunny");
                        txtDir.Text = p;
                    }
                }
            };

            chkDesktop = new CheckBox { Text = "创建桌面快捷方式", Checked = true, AutoSize = true, Location = new Point(26, 182) };
            chkStartMenu = new CheckBox { Text = "创建开始菜单快捷方式", Checked = true, AutoSize = true, Location = new Point(236, 182) };
            chkStartup = new CheckBox { Text = "开机自动启动 TotoSunny", Checked = false, AutoSize = true, Location = new Point(26, 212) };
            chkLaunch = new CheckBox { Text = "安装完成后立即启动", Checked = true, AutoSize = true, Location = new Point(236, 212) };

            lblStatus = new Label
            {
                Text = "准备就绪，点击「立即安装」开始（升级覆盖将保留你原有的日程与设置）。",
                Location = new Point(24, 256),
                Width = 464,
                Height = 22,
                ForeColor = Color.FromArgb(100, 116, 139)
            };
            progress = new ProgressBar { Location = new Point(24, 282), Width = 464, Height = 16, Minimum = 0, Maximum = 100 };

            btnInstall = new Button
            {
                Text = "立即安装",
                Location = new Point(276, 326),
                Width = 116,
                Height = 36,
                BackColor = Color.FromArgb(234, 88, 12),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            btnInstall.FlatAppearance.BorderSize = 0;
            btnInstall.Click += OnInstallClick;

            btnClose = new Button
            {
                Text = "取消",
                Location = new Point(402, 326),
                Width = 86,
                Height = 36,
                FlatStyle = FlatStyle.System
            };
            btnClose.Click += (s, e) => { if (!installing) Close(); };

            Controls.AddRange(new Control[] { lblPath, txtDir, btnBrowse, chkDesktop, chkStartMenu, chkStartup, chkLaunch, lblStatus, progress, btnInstall, btnClose });
        }

        private async void OnInstallClick(object sender, EventArgs e)
        {
            if (finished)
            {
                Close();
                return;
            }
            if (installing) return;

            string targetDir = txtDir.Text.Trim();
            if (string.IsNullOrWhiteSpace(targetDir))
            {
                MessageBox.Show("请选择有效的安装目录。", "提示", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }

            installing = true;
            btnInstall.Enabled = false;
            btnBrowse.Enabled = false;
            btnClose.Enabled = false;
            txtDir.Enabled = false;
            chkDesktop.Enabled = false;
            chkStartMenu.Enabled = false;
            chkStartup.Enabled = false;

            bool mkDesk = chkDesktop.Checked;
            bool mkStart = chkStartMenu.Checked;
            bool mkAuto = chkStartup.Checked;

            try
            {
                await Task.Run(() => InstallCore.PerformInstall(targetDir, mkDesk, mkStart, mkAuto, (pct, msg) =>
                {
                    BeginInvoke((Action)(() =>
                    {
                        progress.Value = Math.Max(0, Math.Min(100, pct));
                        lblStatus.Text = msg;
                    }));
                }));

                finished = true;
                installing = false;
                lblStatus.ForeColor = Color.FromArgb(22, 163, 74);
                lblStatus.Text = "安装完成！已安装到：" + targetDir;
                btnInstall.Text = "完成";
                btnInstall.Enabled = true;
                btnClose.Visible = false;

                if (chkLaunch.Checked)
                {
                    string exe = Path.Combine(targetDir, "TotoSunny.exe");
                    if (File.Exists(exe))
                    {
                        Process.Start(new ProcessStartInfo { FileName = exe, WorkingDirectory = targetDir, UseShellExecute = true });
                    }
                    Close();
                }
            }
            catch (Exception ex)
            {
                installing = false;
                btnInstall.Enabled = true;
                btnBrowse.Enabled = true;
                btnClose.Enabled = true;
                txtDir.Enabled = true;
                chkDesktop.Enabled = true;
                chkStartMenu.Enabled = true;
                chkStartup.Enabled = true;
                lblStatus.ForeColor = Color.FromArgb(220, 38, 38);
                lblStatus.Text = "安装失败：" + ex.Message;
                MessageBox.Show("安装过程发生错误：\n" + ex.Message, "安装失败", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
}
