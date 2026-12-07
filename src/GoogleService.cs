using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web;

namespace TotoSunny
{
    public class CalendarConflictException : Exception
    {
        public CalendarConflictException() : base("日程版本已更新，正在核对最新内容。") { }
    }

    public class GoogleService
    {
        private static readonly HttpClient Http = CreateHttp();
        private readonly SemaphoreSlim accessGate = new SemaphoreSlim(1, 1);
        private Dictionary<string, object> authData = new Dictionary<string, object>();

        private static HttpClient CreateHttp()
        {
            var c = new HttpClient();
            c.Timeout = TimeSpan.FromSeconds(25);
            return c;
        }

        public GoogleService()
        {
            LoadAuth();
        }

        private void LoadAuth()
        {
            foreach (var candidate in new[] { AppPaths.GoogleAccountFile, AppPaths.GoogleAccountFile + ".bak" })
            {
                try
                {
                    if (!File.Exists(candidate)) continue;
                    byte[] plain = ProtectedData.Unprotect(File.ReadAllBytes(candidate), null, DataProtectionScope.CurrentUser);
                    authData = JsonHelper.ParseObject(Encoding.UTF8.GetString(plain));
                    if (Configured) break;
                }
                catch { }
            }
        }

        public bool Configured
        {
            get { return JsonHelper.Str(authData, "client_id").EndsWith(".apps.googleusercontent.com"); }
        }

        public bool Connected
        {
            get { return !string.IsNullOrEmpty(JsonHelper.Str(authData, "refresh_token")); }
        }

        private void SaveAuth()
        {
            AppPaths.EnsureCreated();
            byte[] encrypted = ProtectedData.Protect(Encoding.UTF8.GetBytes(JsonHelper.Serialize(authData)), null, DataProtectionScope.CurrentUser);
            string tmp = AppPaths.GoogleAccountFile + "." + Guid.NewGuid().ToString("N") + ".tmp";
            File.WriteAllBytes(tmp, encrypted);
            if (File.Exists(AppPaths.GoogleAccountFile))
                File.Replace(tmp, AppPaths.GoogleAccountFile, AppPaths.GoogleAccountFile + ".bak");
            else
                File.Move(tmp, AppPaths.GoogleAccountFile);
        }

        public void ImportCredentials(string jsonFilePath)
        {
            var root = JsonHelper.ParseObject(File.ReadAllText(jsonFilePath, Encoding.UTF8));
            if (!root.ContainsKey("installed"))
                throw new Exception("请选择 Google Cloud 创建的「桌面应用」凭据 JSON 文件。");
            var installed = JsonHelper.Dict(root["installed"]);
            string clientId = JsonHelper.Str(installed, "client_id");
            if (!clientId.EndsWith(".apps.googleusercontent.com"))
                throw new Exception("这不是有效的 Google 桌面应用凭据。");
            authData = new Dictionary<string, object>
            {
                { "client_id", clientId },
                { "client_secret", JsonHelper.Str(installed, "client_secret") }
            };
            SaveAuth();
        }

        public void Disconnect()
        {
            authData.Remove("refresh_token");
            authData.Remove("access_token");
            authData.Remove("expires");
            SaveAuth();
        }

        private static string RandomBase64Url()
        {
            byte[] bytes = new byte[32];
            using (var rng = RandomNumberGenerator.Create()) rng.GetBytes(bytes);
            return Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
        }

        private async Task RequestTokenAsync(Dictionary<string, string> body)
        {
            body["client_id"] = JsonHelper.Str(authData, "client_id");
            string secret = JsonHelper.Str(authData, "client_secret");
            if (!string.IsNullOrEmpty(secret)) body["client_secret"] = secret;

            using (var response = await Http.PostAsync("https://oauth2.googleapis.com/token", new FormUrlEncodedContent(body)))
            {
                string content = await response.Content.ReadAsStringAsync();
                if (!response.IsSuccessStatusCode)
                {
                    if (content.Contains("invalid_grant"))
                        throw new Exception("Google 登录授权已过期，请点击设置 → 重新登录 Google。");
                    throw new Exception("暂时无法连接 Google 授权服务器，请检查网络或代理后重试。");
                }
                var token = JsonHelper.ParseObject(content);
                authData["access_token"] = JsonHelper.Str(token, "access_token");
                if (token.ContainsKey("refresh_token") && !string.IsNullOrEmpty(JsonHelper.Str(token, "refresh_token")))
                    authData["refresh_token"] = JsonHelper.Str(token, "refresh_token");
                int expiresIn = JsonHelper.Int(token, "expires_in", 3600);
                authData["expires"] = DateTime.UtcNow.AddSeconds(Math.Max(60, expiresIn - 90)).ToString("o");
                SaveAuth();
            }
        }

        public async Task<string> GetAccessTokenAsync()
        {
            await accessGate.WaitAsync();
            try
            {
                DateTime expiry;
                if (!DateTime.TryParse(JsonHelper.Str(authData, "expires"), null, DateTimeStyles.RoundtripKind, out expiry) || expiry <= DateTime.UtcNow)
                {
                    if (!Connected) throw new Exception("请先连接 Google 账号。");
                    await RequestTokenAsync(new Dictionary<string, string>
                    {
                        { "grant_type", "refresh_token" },
                        { "refresh_token", JsonHelper.Str(authData, "refresh_token") }
                    });
                }
                return JsonHelper.Str(authData, "access_token");
            }
            finally
            {
                accessGate.Release();
            }
        }

        public async Task LoginAsync(CancellationToken cancel)
        {
            if (!Configured) throw new Exception("请先导入 Google 桌面应用凭据 JSON。");

            var listener = new TcpListener(IPAddress.Loopback, 0);
            listener.Start();
            try
            {
                int port = ((IPEndPoint)listener.LocalEndpoint).Port;
                string redirect = "http://127.0.0.1:" + port + "/";
                string state = RandomBase64Url();
                string verifier = RandomBase64Url();
                string challenge;
                using (var sha = SHA256.Create())
                {
                    challenge = Convert.ToBase64String(sha.ComputeHash(Encoding.ASCII.GetBytes(verifier)))
                        .TrimEnd('=').Replace('+', '-').Replace('/', '_');
                }

                string scope = "https://www.googleapis.com/auth/calendar.calendars https://www.googleapis.com/auth/calendar.calendarlist https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/tasks";
                string authUrl = "https://accounts.google.com/o/oauth2/v2/auth?client_id=" + JsonHelper.Escape(JsonHelper.Str(authData, "client_id")) +
                    "&redirect_uri=" + JsonHelper.Escape(redirect) +
                    "&response_type=code&scope=" + JsonHelper.Escape(scope) +
                    "&access_type=offline&include_granted_scopes=true&prompt=consent&state=" + JsonHelper.Escape(state) +
                    "&code_challenge_method=S256&code_challenge=" + challenge;

                Process.Start(new ProcessStartInfo(authUrl) { UseShellExecute = true });

                var acceptTask = listener.AcceptTcpClientAsync();
                var timeoutTask = Task.Delay(TimeSpan.FromMinutes(3), cancel);
                if (await Task.WhenAny(acceptTask, timeoutTask) != acceptTask)
                {
                    cancel.ThrowIfCancellationRequested();
                    throw new Exception("等待浏览器授权超时，请重试。");
                }

                using (var client = await acceptTask)
                using (var stream = client.GetStream())
                {
                    stream.ReadTimeout = 10000;
                    var readTask = Task.Run(() =>
                    {
                        var r = new StreamReader(stream, Encoding.ASCII, false, 1024, true);
                        string firstLine = r.ReadLine();
                        string header;
                        int count = 0;
                        while (!string.IsNullOrEmpty(header = r.ReadLine()))
                        {
                            if (++count > 100) throw new Exception("回调请求头异常。");
                        }
                        return firstLine;
                    });
                    if (await Task.WhenAny(readTask, Task.Delay(10000, cancel)) != readTask)
                        throw new Exception("读取授权回调超时。");

                    string line = await readTask;
                    string[] parts = (line ?? "").Split(' ');
                    if (parts.Length < 2) throw new Exception("无效的授权回调。");

                    var query = HttpUtility.ParseQueryString(new Uri(redirect.TrimEnd('/') + parts[1]).Query);
                    bool valid = query["state"] == state && !string.IsNullOrEmpty(query["code"]);
                    string html = valid
                        ? "<meta charset='utf-8'><body style='font-family:sans-serif;padding:40px;text-align:center'><h2>授权成功</h2><p>请返回 TotoSunny 桌面窗口。</p></body>"
                        : "<meta charset='utf-8'><body style='font-family:sans-serif;padding:40px;text-align:center'><h2>授权未完成</h2><p>请返回 TotoSunny 重试。</p></body>";
                    byte[] bodyBytes = Encoding.UTF8.GetBytes(html);
                    byte[] headerBytes = Encoding.ASCII.GetBytes("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: " + bodyBytes.Length + "\r\nConnection: close\r\n\r\n");
                    await stream.WriteAsync(headerBytes, 0, headerBytes.Length);
                    await stream.WriteAsync(bodyBytes, 0, bodyBytes.Length);

                    if (!valid) throw new Exception("授权已取消或验证失败。");
                    await RequestTokenAsync(new Dictionary<string, string>
                    {
                        { "grant_type", "authorization_code" },
                        { "code", query["code"] },
                        { "redirect_uri", redirect },
                        { "code_verifier", verifier }
                    });
                }
            }
            finally
            {
                listener.Stop();
            }
        }

        public async Task<Dictionary<string, object>> CalendarApiAsync(string path, string method = "GET", object body = null, string etag = null)
        {
            string token = await GetAccessTokenAsync();
            using (var req = new HttpRequestMessage(new HttpMethod(method), "https://www.googleapis.com/calendar/v3/" + path))
            {
                req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
                if (!string.IsNullOrEmpty(etag)) req.Headers.TryAddWithoutValidation("If-Match", etag);
                if (body != null) req.Content = new StringContent(JsonHelper.Serialize(body), Encoding.UTF8, "application/json");
                using (var res = await Http.SendAsync(req))
                {
                    string text = await res.Content.ReadAsStringAsync();
                    if (res.StatusCode == HttpStatusCode.PreconditionFailed) throw new CalendarConflictException();
                    if (!res.IsSuccessStatusCode)
                    {
                        if (res.StatusCode == HttpStatusCode.Unauthorized)
                            throw new Exception("Google 账号授权已失效，请重新登录。");
                        if (res.StatusCode == HttpStatusCode.Forbidden)
                            throw new Exception("Google 拒绝了该操作，请确认日历权限或重新授权。");
                        throw new Exception("日历请求失败（" + (int)res.StatusCode + "），请稍后重试。");
                    }
                    return string.IsNullOrWhiteSpace(text) ? new Dictionary<string, object>() : JsonHelper.ParseObject(text);
                }
            }
        }

        public async Task<Dictionary<string, object>> TasksApiAsync(string path, string method = "GET", object body = null, string etag = null)
        {
            string token = await GetAccessTokenAsync();
            using (var req = new HttpRequestMessage(new HttpMethod(method), "https://tasks.googleapis.com/tasks/v1/" + path))
            {
                req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
                if (!string.IsNullOrEmpty(etag)) req.Headers.TryAddWithoutValidation("If-Match", etag);
                if (body != null) req.Content = new StringContent(JsonHelper.Serialize(body), Encoding.UTF8, "application/json");
                using (var res = await Http.SendAsync(req))
                {
                    string text = await res.Content.ReadAsStringAsync();
                    if (!res.IsSuccessStatusCode)
                    {
                        if (res.StatusCode == HttpStatusCode.Forbidden)
                            throw new Exception("缺少 Google Tasks 权限或未启用 Tasks API，请在设置中重新授权。");
                        if (res.StatusCode == HttpStatusCode.Unauthorized)
                            throw new Exception("Google 登录已过期，请重新登录。");
                        throw new Exception("Google Tasks 请求失败（" + (int)res.StatusCode + "）。");
                    }
                    return string.IsNullOrWhiteSpace(text) ? new Dictionary<string, object>() : JsonHelper.ParseObject(text);
                }
            }
        }

        // ==================== 完整同步：日历 + 颜色 + 未来前后半年日程 + Tasks ====================
        public async Task<Dictionary<string, object>> SyncAllAsync(int centerYear, int centerMonth, int tzOffsetSeconds)
        {
            if (!Connected)
            {
                return new Dictionary<string, object>
                {
                    { "configured", Configured },
                    { "connected", false },
                    { "calendars", new List<object>() },
                    { "calendarColors", new List<object>() },
                    { "events", new List<object>() },
                    { "taskLists", new List<object>() },
                    { "tasks", new List<object>() },
                    { "syncedAt", DateTime.UtcNow.ToString("o") }
                };
            }

            // 1. 拉取日历颜色表（按编号 1..24 完整排序，覆盖全部蓝/紫/绿/红/灰）
            var colorOptions = new List<Dictionary<string, object>>();
            try
            {
                var colors = await CalendarApiAsync("colors");
                var calPalette = JsonHelper.Dict(colors.ContainsKey("calendar") ? colors["calendar"] : null);
                foreach (var kv in calPalette.OrderBy(k => { int n; return int.TryParse(k.Key, out n) ? n : 999; }))
                {
                    var d = JsonHelper.Dict(kv.Value);
                    colorOptions.Add(new Dictionary<string, object>
                    {
                        { "id", kv.Key },
                        { "hex", JsonHelper.Str(d, "background", "#1a73e8") }
                    });
                }
            }
            catch { }

            // 2. 拉取日历列表
            var calendars = new List<Dictionary<string, object>>();
            string page = "";
            do
            {
                var root = await CalendarApiAsync("users/me/calendarList?maxResults=250" + (page == "" ? "" : "&pageToken=" + JsonHelper.Escape(page)));
                foreach (var item in JsonHelper.List(root, "items"))
                {
                    var d = JsonHelper.Dict(item);
                    string summary = JsonHelper.Str(d, "summaryOverride");
                    if (string.IsNullOrEmpty(summary)) summary = JsonHelper.Str(d, "summary");
                    calendars.Add(new Dictionary<string, object>
                    {
                        { "id", JsonHelper.Str(d, "id") },
                        { "name", summary },
                        { "role", JsonHelper.Str(d, "accessRole") },
                        { "color", JsonHelper.Str(d, "backgroundColor", "#1a73e8") },
                        { "primary", JsonHelper.Bool(d, "primary") }
                    });
                }
                page = JsonHelper.Str(root, "nextPageToken");
            } while (!string.IsNullOrEmpty(page));

            // 3. 拉取各日历的日程（前后 6 个月，并行拉取大幅提速！）
            var center = new DateTime(centerYear, centerMonth, 1);
            var rangeStart = center.AddMonths(-6).AddDays(-7);
            var rangeEnd = center.AddMonths(7).AddDays(7);
            string offsetStr = FormatOffset(tzOffsetSeconds);
            string timeMin = rangeStart.ToString("yyyy-MM-dd'T'00:00:00", CultureInfo.InvariantCulture) + offsetStr;
            string timeMax = rangeEnd.ToString("yyyy-MM-dd'T'00:00:00", CultureInfo.InvariantCulture) + offsetStr;

            var eventTasks = calendars.Select(cal => FetchCalendarEventsAsync(cal, timeMin, timeMax, tzOffsetSeconds)).ToArray();
            var eventLists = await Task.WhenAll(eventTasks);
            var allEvents = eventLists.SelectMany(x => x).ToList();

            // 4. 拉取 Google Tasks
            var taskLists = new List<Dictionary<string, object>>();
            var allTasks = new List<Dictionary<string, object>>();
            string tasksError = "";
            try
            {
                var rawLists = await FetchAllTasksPagesAsync("users/@me/lists?maxResults=100");
                foreach (var l in rawLists)
                {
                    taskLists.Add(new Dictionary<string, object>
                    {
                        { "id", JsonHelper.Str(l, "id") },
                        { "name", JsonHelper.Str(l, "title") },
                        { "color", "#0284c7" }
                    });
                }

                var listFetches = taskLists.Select(async tl =>
                {
                    string listId = JsonHelper.Str(tl, "id");
                    string listName = JsonHelper.Str(tl, "name");
                    var rawTasks = await FetchAllTasksPagesAsync("lists/" + JsonHelper.Escape(listId) + "/tasks?maxResults=100&showCompleted=true&showHidden=true&showAssigned=true&showDeleted=false");
                    var parsed = new List<Dictionary<string, object>>();
                    foreach (var t in rawTasks)
                    {
                        if (JsonHelper.Bool(t, "deleted")) continue;
                        parsed.Add(NormalizeTask(t, listId, listName));
                    }
                    return parsed;
                }).ToArray();

                var taskBatches = await Task.WhenAll(listFetches);
                allTasks = taskBatches.SelectMany(x => x).ToList();
            }
            catch (Exception ex)
            {
                tasksError = ex.Message;
            }

            var snapshot = new Dictionary<string, object>
            {
                { "configured", Configured },
                { "connected", true },
                { "calendars", calendars },
                { "calendarColors", colorOptions },
                { "events", allEvents },
                { "taskLists", taskLists },
                { "tasks", allTasks },
                { "tasksError", tasksError },
                { "rangeStart", rangeStart.ToString("yyyy-MM-dd") },
                { "rangeEnd", rangeEnd.ToString("yyyy-MM-dd") },
                { "syncedAt", DateTime.UtcNow.ToString("o") }
            };

            try
            {
                File.WriteAllText(AppPaths.CalendarCacheFile, JsonHelper.Serialize(snapshot), Encoding.UTF8);
            }
            catch { }

            return snapshot;
        }

        public Dictionary<string, object> LoadCachedSnapshot()
        {
            try
            {
                if (File.Exists(AppPaths.CalendarCacheFile))
                {
                    var cached = JsonHelper.ParseObject(File.ReadAllText(AppPaths.CalendarCacheFile, Encoding.UTF8));
                    cached["configured"] = Configured;
                    cached["connected"] = Connected;
                    cached["fromCache"] = true;
                    return cached;
                }
            }
            catch { }

            return new Dictionary<string, object>
            {
                { "configured", Configured },
                { "connected", Connected },
                { "calendars", new List<object>() },
                { "calendarColors", new List<object>() },
                { "events", new List<object>() },
                { "taskLists", new List<object>() },
                { "tasks", new List<object>() },
                { "fromCache", true }
            };
        }

        private async Task<List<Dictionary<string, object>>> FetchCalendarEventsAsync(Dictionary<string, object> cal, string timeMin, string timeMax, int tzOffsetSeconds)
        {
            var result = new List<Dictionary<string, object>>();
            string calId = JsonHelper.Str(cal, "id");
            string calName = JsonHelper.Str(cal, "name");
            string calColor = JsonHelper.Str(cal, "color", "#1a73e8");
            string calRole = JsonHelper.Str(cal, "role");

            string baseQuery = "calendars/" + JsonHelper.Escape(calId) +
                "/events?singleEvents=true&orderBy=startTime&maxResults=2500&timeMin=" + JsonHelper.Escape(timeMin) +
                "&timeMax=" + JsonHelper.Escape(timeMax);
            string page = "";
            do
            {
                var root = await CalendarApiAsync(baseQuery + (page == "" ? "" : "&pageToken=" + JsonHelper.Escape(page)));
                foreach (var obj in JsonHelper.List(root, "items"))
                {
                    var d = JsonHelper.Dict(obj);
                    if (JsonHelper.Str(d, "status") == "cancelled") continue;
                    if (!d.ContainsKey("start") || !d.ContainsKey("end")) continue;
                    result.Add(NormalizeEvent(d, calId, calName, calColor, calRole, tzOffsetSeconds));
                }
                page = JsonHelper.Str(root, "nextPageToken");
            } while (!string.IsNullOrEmpty(page));

            return result;
        }

        private async Task<List<Dictionary<string, object>>> FetchAllTasksPagesAsync(string path)
        {
            var items = new List<Dictionary<string, object>>();
            string page = "";
            var seen = new HashSet<string>();
            do
            {
                string sep = path.Contains("?") ? "&" : "?";
                var root = await TasksApiAsync(path + (page == "" ? "" : sep + "pageToken=" + JsonHelper.Escape(page)));
                foreach (var o in JsonHelper.List(root, "items")) items.Add(JsonHelper.Dict(o));
                page = JsonHelper.Str(root, "nextPageToken");
                if (!string.IsNullOrEmpty(page) && !seen.Add(page)) break;
            } while (!string.IsNullOrEmpty(page));
            return items;
        }

        private static Dictionary<string, object> NormalizeEvent(Dictionary<string, object> d, string calId, string calName, string calColor, string calRole, int tzOffsetSeconds)
        {
            var s = JsonHelper.Dict(d["start"]);
            var e = JsonHelper.Dict(d["end"]);
            bool allDay = s.ContainsKey("date");
            string startDate, endDateInclusive, startTime = "", endTime = "";

            if (allDay)
            {
                DateTime sd = DateTime.Parse(JsonHelper.Str(s, "date"), CultureInfo.InvariantCulture);
                DateTime ed = DateTime.Parse(JsonHelper.Str(e, "date"), CultureInfo.InvariantCulture);
                startDate = sd.ToString("yyyy-MM-dd");
                endDateInclusive = (ed > sd ? ed.AddDays(-1) : sd).ToString("yyyy-MM-dd");
            }
            else
            {
                var offset = TimeSpan.FromSeconds(tzOffsetSeconds);
                DateTime sd = DateTimeOffset.Parse(JsonHelper.Str(s, "dateTime"), CultureInfo.InvariantCulture).ToOffset(offset).DateTime;
                DateTime ed = DateTimeOffset.Parse(JsonHelper.Str(e, "dateTime"), CultureInfo.InvariantCulture).ToOffset(offset).DateTime;
                startDate = sd.ToString("yyyy-MM-dd");
                startTime = sd.ToString("HH:mm");
                endTime = ed.ToString("HH:mm");
                DateTime edAdjusted = (ed > sd && ed.TimeOfDay == TimeSpan.Zero) ? ed.AddMinutes(-1) : ed;
                endDateInclusive = edAdjusted.ToString("yyyy-MM-dd");
            }

            string title = JsonHelper.Str(d, "summary");
            if (string.IsNullOrWhiteSpace(title)) title = "（无标题）";
            bool hasAttendees = JsonHelper.List(d, "attendees").Count > 0;
            string eventType = JsonHelper.Str(d, "eventType");
            bool specialType = !string.IsNullOrEmpty(eventType) && eventType != "default";

            return new Dictionary<string, object>
            {
                { "id", JsonHelper.Str(d, "id") },
                { "etag", JsonHelper.Str(d, "etag") },
                { "calendarId", calId },
                { "calendarName", calName },
                { "color", calColor },
                { "role", calRole },
                { "title", title },
                { "location", JsonHelper.Str(d, "location") },
                { "description", JsonHelper.Str(d, "description") },
                { "allDay", allDay },
                { "startDate", startDate },
                { "endDate", endDateInclusive },
                { "startTime", startTime },
                { "endTime", endTime },
                { "recurring", d.ContainsKey("recurringEventId") },
                { "readOnlySpecial", hasAttendees || specialType },
                { "rawStart", s },
                { "rawEnd", e }
            };
        }

        private static Dictionary<string, object> NormalizeTask(Dictionary<string, object> t, string listId, string listName)
        {
            string dueRaw = JsonHelper.Str(t, "due");
            string dueDate = dueRaw.Length >= 10 ? dueRaw.Substring(0, 10) : "";
            return new Dictionary<string, object>
            {
                { "id", JsonHelper.Str(t, "id") },
                { "etag", JsonHelper.Str(t, "etag") },
                { "listId", listId },
                { "listName", listName },
                { "color", "#0284c7" },
                { "title", string.IsNullOrWhiteSpace(JsonHelper.Str(t, "title")) ? "（无标题任务）" : JsonHelper.Str(t, "title") },
                { "notes", JsonHelper.Str(t, "notes") },
                { "dueDate", dueDate },
                { "completed", JsonHelper.Str(t, "status") == "completed" },
                { "completedAt", JsonHelper.Str(t, "completed") },
                { "readOnlySpecial", t.ContainsKey("assignmentInfo") }
            };
        }

        // ==================== 日程保存 / 移动 / 删除 ====================
        public async Task<Dictionary<string, object>> SaveEventAsync(Dictionary<string, object> payload, int tzOffsetSeconds, string ianaTz)
        {
            string eventId = JsonHelper.Str(payload, "id");
            string originalCalId = JsonHelper.Str(payload, "originalCalendarId");
            string targetCalId = JsonHelper.Str(payload, "calendarId");
            string calName = JsonHelper.Str(payload, "calendarName");
            string calColor = JsonHelper.Str(payload, "color", "#1a73e8");
            string etag = JsonHelper.Str(payload, "etag");
            string title = JsonHelper.Str(payload, "title").Trim();
            string location = JsonHelper.Str(payload, "location");
            string description = JsonHelper.Str(payload, "description");
            bool allDay = JsonHelper.Bool(payload, "allDay", true);
            string startDate = JsonHelper.Str(payload, "startDate");
            string endDate = JsonHelper.Str(payload, "endDate");
            string startTime = JsonHelper.Str(payload, "startTime", "09:00");
            string endTime = JsonHelper.Str(payload, "endTime", "10:00");

            if (string.IsNullOrWhiteSpace(title)) throw new Exception("请填写日程名称。");
            if (string.IsNullOrWhiteSpace(targetCalId)) throw new Exception("请选择所属日历。");
            if (string.IsNullOrWhiteSpace(endDate)) endDate = startDate;

            object startObj, endObj;
            if (allDay)
            {
                DateTime sd = DateTime.ParseExact(startDate, "yyyy-MM-dd", CultureInfo.InvariantCulture);
                DateTime ed = DateTime.ParseExact(endDate, "yyyy-MM-dd", CultureInfo.InvariantCulture);
                if (ed < sd) throw new Exception("结束日期不能早于开始日期。");
                startObj = new Dictionary<string, object> { { "date", sd.ToString("yyyy-MM-dd") }, { "dateTime", null }, { "timeZone", null } };
                endObj = new Dictionary<string, object> { { "date", ed.AddDays(1).ToString("yyyy-MM-dd") }, { "dateTime", null }, { "timeZone", null } };
            }
            else
            {
                DateTime sd = DateTime.ParseExact(startDate + " " + startTime, "yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture);
                DateTime ed = DateTime.ParseExact(endDate + " " + endTime, "yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture);
                if (ed <= sd) throw new Exception("结束时间必须晚于开始时间。");
                string offsetStr = FormatOffset(tzOffsetSeconds);
                string tz = string.IsNullOrWhiteSpace(ianaTz) ? "Asia/Tokyo" : ianaTz;
                startObj = new Dictionary<string, object> { { "date", null }, { "dateTime", sd.ToString("yyyy-MM-dd'T'HH:mm:ss", CultureInfo.InvariantCulture) + offsetStr }, { "timeZone", tz } };
                endObj = new Dictionary<string, object> { { "date", null }, { "dateTime", ed.ToString("yyyy-MM-dd'T'HH:mm:ss", CultureInfo.InvariantCulture) + offsetStr }, { "timeZone", tz } };
            }

            if (!string.IsNullOrEmpty(eventId) && !string.IsNullOrEmpty(originalCalId) && originalCalId != targetCalId)
            {
                var moved = await CalendarApiAsync(
                    "calendars/" + JsonHelper.Escape(originalCalId) + "/events/" + JsonHelper.Escape(eventId) +
                    "/move?destination=" + JsonHelper.Escape(targetCalId) + "&sendUpdates=none",
                    "POST", null, string.IsNullOrEmpty(etag) ? null : etag);
                etag = JsonHelper.Str(moved, "etag");
            }

            var body = new Dictionary<string, object>
            {
                { "summary", title },
                { "location", location },
                { "description", description },
                { "start", startObj },
                { "end", endObj },
                { "colorId", null }
            };

            Dictionary<string, object> saved;
            if (string.IsNullOrEmpty(eventId))
            {
                saved = await CalendarApiAsync("calendars/" + JsonHelper.Escape(targetCalId) + "/events?sendUpdates=none", "POST", body);
            }
            else
            {
                string path = "calendars/" + JsonHelper.Escape(targetCalId) + "/events/" + JsonHelper.Escape(eventId) + "?sendUpdates=none";
                bool conflict = false;
                saved = null;
                try
                {
                    saved = await CalendarApiAsync(path, "PATCH", body, string.IsNullOrEmpty(etag) ? null : etag);
                }
                catch (CalendarConflictException)
                {
                    conflict = true;
                }
                if (conflict)
                {
                    var latest = await CalendarApiAsync("calendars/" + JsonHelper.Escape(targetCalId) + "/events/" + JsonHelper.Escape(eventId));
                    string freshEtag = JsonHelper.Str(latest, "etag");
                    saved = await CalendarApiAsync(path, "PATCH", body, string.IsNullOrEmpty(freshEtag) ? null : freshEtag);
                }
            }

            return NormalizeEvent(saved, targetCalId, calName, calColor, "owner", tzOffsetSeconds);
        }

        public async Task DeleteEventAsync(string calendarId, string eventId, string etag)
        {
            await CalendarApiAsync(
                "calendars/" + JsonHelper.Escape(calendarId) + "/events/" + JsonHelper.Escape(eventId) + "?sendUpdates=none",
                "DELETE", null, string.IsNullOrEmpty(etag) ? null : etag);
        }

        // ==================== 日历管理（新建、重命名、改颜色） ====================
        public async Task<Dictionary<string, object>> CreateCalendarAsync(string name, string ianaTz)
        {
            if (string.IsNullOrWhiteSpace(name)) throw new Exception("请输入日历名称。");
            var res = await CalendarApiAsync("calendars", "POST", new Dictionary<string, object>
            {
                { "summary", name.Trim() },
                { "timeZone", string.IsNullOrWhiteSpace(ianaTz) ? "Asia/Tokyo" : ianaTz }
            });
            return new Dictionary<string, object>
            {
                { "id", JsonHelper.Str(res, "id") },
                { "name", name.Trim() },
                { "role", "owner" },
                { "color", "#1a73e8" },
                { "primary", false }
            };
        }

        public async Task RenameCalendarAsync(string calendarId, string role, string newName)
        {
            if (string.IsNullOrWhiteSpace(newName)) throw new Exception("日历名称不能为空。");
            bool isOwner = role == "owner";
            await CalendarApiAsync(
                (isOwner ? "calendars/" : "users/me/calendarList/") + JsonHelper.Escape(calendarId),
                "PATCH",
                new Dictionary<string, object> { { isOwner ? "summary" : "summaryOverride", newName.Trim() } });
        }

        public async Task<string> UpdateCalendarColorAsync(string calendarId, string colorId, string customHex)
        {
            if (!string.IsNullOrWhiteSpace(customHex) && customHex.StartsWith("#") && customHex.Length == 7)
            {
                var resCustom = await CalendarApiAsync(
                    "users/me/calendarList/" + JsonHelper.Escape(calendarId) + "?colorRgbFormat=true",
                    "PATCH",
                    new Dictionary<string, object>
                    {
                        { "backgroundColor", customHex },
                        { "foregroundColor", "#ffffff" }
                    });
                return JsonHelper.Str(resCustom, "backgroundColor", customHex);
            }
            var res = await CalendarApiAsync(
                "users/me/calendarList/" + JsonHelper.Escape(calendarId),
                "PATCH",
                new Dictionary<string, object> { { "colorId", colorId } });
            return JsonHelper.Str(res, "backgroundColor", "#1a73e8");
        }

        public async Task DeleteCalendarAsync(string calendarId, string role, bool isPrimary)
        {
            if (isPrimary) throw new Exception("主日历不可删除，但可以重命名或修改颜色。");
            if (string.IsNullOrWhiteSpace(calendarId)) throw new Exception("缺少日历 ID。");
            if (role == "owner")
            {
                await CalendarApiAsync("calendars/" + JsonHelper.Escape(calendarId), "DELETE");
            }
            else
            {
                await CalendarApiAsync("users/me/calendarList/" + JsonHelper.Escape(calendarId), "DELETE");
            }
        }

        // ==================== Google Tasks 读写与一键勾选 ====================
        public async Task<Dictionary<string, object>> SaveTaskAsync(Dictionary<string, object> payload)
        {
            string taskId = JsonHelper.Str(payload, "id");
            string listId = JsonHelper.Str(payload, "listId");
            string listName = JsonHelper.Str(payload, "listName");
            string etag = JsonHelper.Str(payload, "etag");
            string title = JsonHelper.Str(payload, "title").Trim();
            string notes = JsonHelper.Str(payload, "notes");
            string dueDate = JsonHelper.Str(payload, "dueDate");
            bool completed = JsonHelper.Bool(payload, "completed", false);
            string completedAt = JsonHelper.Str(payload, "completedAt");

            if (string.IsNullOrWhiteSpace(title)) throw new Exception("请填写任务名称。");
            if (string.IsNullOrWhiteSpace(listId)) throw new Exception("请先同步 Google Tasks 清单。");

            var body = new Dictionary<string, object>
            {
                { "title", title },
                { "notes", notes },
                { "due", string.IsNullOrWhiteSpace(dueDate) ? null : (object)(dueDate + "T00:00:00.000Z") },
                { "status", completed ? "completed" : "needsAction" },
                { "completed", completed ? (object)(string.IsNullOrWhiteSpace(completedAt) ? DateTime.UtcNow.ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'", CultureInfo.InvariantCulture) : completedAt) : null }
            };

            string path = "lists/" + JsonHelper.Escape(listId) + "/tasks" + (string.IsNullOrEmpty(taskId) ? "" : "/" + JsonHelper.Escape(taskId));
            var res = await TasksApiAsync(path, string.IsNullOrEmpty(taskId) ? "POST" : "PATCH", body, string.IsNullOrEmpty(etag) ? null : etag);
            return NormalizeTask(res, listId, listName);
        }

        public async Task DeleteTaskAsync(string listId, string taskId, string etag)
        {
            await TasksApiAsync(
                "lists/" + JsonHelper.Escape(listId) + "/tasks/" + JsonHelper.Escape(taskId),
                "DELETE", null, string.IsNullOrEmpty(etag) ? null : etag);
        }

        private static string FormatOffset(int offsetSeconds)
        {
            string sign = offsetSeconds >= 0 ? "+" : "-";
            int abs = Math.Abs(offsetSeconds);
            int hh = abs / 3600;
            int mm = (abs % 3600) / 60;
            return sign + hh.ToString("00") + ":" + mm.ToString("00");
        }
    }
}
