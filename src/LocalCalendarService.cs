using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;

namespace TotoSunny
{
    public class LocalCalendarService
    {
        private static readonly HttpClient Http = CreateHttp();
        private readonly object storeLock = new object();
        private Dictionary<string, object> store;

        private static HttpClient CreateHttp()
        {
            var c = new HttpClient();
            c.Timeout = TimeSpan.FromSeconds(20);
            c.DefaultRequestHeaders.UserAgent.ParseAdd("TotoSunny/1.0");
            return c;
        }

        private static string StorePath
        {
            get { return Path.Combine(AppPaths.DataDir, "local-store.json"); }
        }

        public LocalCalendarService()
        {
            Load();
        }

        private void Load()
        {
            lock (storeLock)
            {
                try
                {
                    if (File.Exists(StorePath))
                    {
                        store = JsonHelper.ParseObject(File.ReadAllText(StorePath, Encoding.UTF8));
                    }
                }
                catch { }

                if (store == null || !store.ContainsKey("calendars"))
                {
                    store = new Dictionary<string, object>
                    {
                        { "calendars", new List<object>
                            {
                                new Dictionary<string, object> { { "id", "local-personal" }, { "name", "个人日程" }, { "role", "owner" }, { "color", "#2563eb" }, { "primary", true }, { "isLocal", true } },
                                new Dictionary<string, object> { { "id", "local-work" }, { "name", "学习 / 工作" }, { "role", "owner" }, { "color", "#0b8043" }, { "primary", false }, { "isLocal", true } }
                            }
                        },
                        { "events", new List<object>() },
                        { "taskLists", new List<object>
                            {
                                new Dictionary<string, object> { { "id", "local-tasks" }, { "name", "本地待办" }, { "color", "#0284c7" }, { "isLocal", true } }
                            }
                        },
                        { "tasks", new List<object>() }
                    };
                    SaveLocked();
                }
            }
        }

        private void SaveLocked()
        {
            try
            {
                AppPaths.EnsureCreated();
                string tmp = StorePath + ".tmp";
                File.WriteAllText(tmp, JsonHelper.Serialize(store), Encoding.UTF8);
                if (File.Exists(StorePath)) File.Replace(tmp, StorePath, null);
                else File.Move(tmp, StorePath);
            }
            catch { }
        }

        public static List<Dictionary<string, object>> DefaultPalette()
        {
            string[] hexes = new[]
            {
                "#ac725e", "#d06b64", "#f83a22", "#fa573c", "#ff7537", "#ffad46",
                "#42d692", "#16a765", "#7bd148", "#b3dc6c", "#fbe983", "#fad165",
                "#92e1c0", "#9fe1e7", "#9fc6e7", "#4986e7", "#2563eb", "#1a73e8",
                "#6366f1", "#7c3aed", "#9a9cff", "#b99aff", "#f691b2", "#db2777"
            };
            var list = new List<Dictionary<string, object>>();
            for (int i = 0; i < hexes.Length; i++)
            {
                list.Add(new Dictionary<string, object> { { "id", "local-" + i }, { "hex", hexes[i] } });
            }
            return list;
        }

        public Dictionary<string, object> GetSnapshot()
        {
            lock (storeLock)
            {
                return new Dictionary<string, object>
                {
                    { "calendars", JsonHelper.List(store, "calendars").Select(JsonHelper.Dict).ToList() },
                    { "calendarColors", DefaultPalette() },
                    { "events", JsonHelper.List(store, "events").Select(JsonHelper.Dict).ToList() },
                    { "taskLists", JsonHelper.List(store, "taskLists").Select(JsonHelper.Dict).ToList() },
                    { "tasks", JsonHelper.List(store, "tasks").Select(JsonHelper.Dict).ToList() }
                };
            }
        }

        public Dictionary<string, object> SaveEvent(Dictionary<string, object> p)
        {
            lock (storeLock)
            {
                string id = JsonHelper.Str(p, "id");
                if (string.IsNullOrWhiteSpace(id)) id = "loc_ev_" + Guid.NewGuid().ToString("N").Substring(0, 12);
                string calId = JsonHelper.Str(p, "calendarId", "local-personal");
                var cals = JsonHelper.List(store, "calendars").Select(JsonHelper.Dict).ToList();
                var cal = cals.FirstOrDefault(c => JsonHelper.Str(c, "id") == calId) ?? cals.First();

                string title = JsonHelper.Str(p, "title").Trim();
                if (string.IsNullOrWhiteSpace(title)) throw new Exception("请填写日程标题。");
                string startDate = JsonHelper.Str(p, "startDate");
                string endDate = JsonHelper.Str(p, "endDate");
                if (string.IsNullOrWhiteSpace(endDate)) endDate = startDate;

                var item = new Dictionary<string, object>
                {
                    { "id", id },
                    { "etag", "" },
                    { "calendarId", JsonHelper.Str(cal, "id") },
                    { "calendarName", JsonHelper.Str(cal, "name") },
                    { "color", JsonHelper.Str(cal, "color", "#2563eb") },
                    { "role", "owner" },
                    { "isLocal", true },
                    { "title", title },
                    { "location", JsonHelper.Str(p, "location") },
                    { "description", JsonHelper.Str(p, "description") },
                    { "allDay", JsonHelper.Bool(p, "allDay", true) },
                    { "startDate", startDate },
                    { "endDate", endDate },
                    { "startTime", JsonHelper.Bool(p, "allDay", true) ? "" : JsonHelper.Str(p, "startTime", "09:00") },
                    { "endTime", JsonHelper.Bool(p, "allDay", true) ? "" : JsonHelper.Str(p, "endTime", "10:00") }
                };

                var events = JsonHelper.List(store, "events").Select(JsonHelper.Dict)
                    .Where(x => JsonHelper.Str(x, "id") != id).ToList();
                events.Add(item);
                store["events"] = events.Cast<object>().ToList();
                SaveLocked();
                return item;
            }
        }

        public void DeleteEvent(string id)
        {
            lock (storeLock)
            {
                var events = JsonHelper.List(store, "events").Select(JsonHelper.Dict)
                    .Where(x => JsonHelper.Str(x, "id") != id).Cast<object>().ToList();
                store["events"] = events;
                SaveLocked();
            }
        }

        public Dictionary<string, object> CreateCalendar(string name)
        {
            if (string.IsNullOrWhiteSpace(name)) throw new Exception("请输入日历名称。");
            lock (storeLock)
            {
                var cals = JsonHelper.List(store, "calendars").Select(JsonHelper.Dict).ToList();
                var palette = DefaultPalette();
                string color = JsonHelper.Str(palette[cals.Count % palette.Count], "hex", "#2563eb");
                var created = new Dictionary<string, object>
                {
                    { "id", "local-cal-" + Guid.NewGuid().ToString("N").Substring(0, 8) },
                    { "name", name.Trim() },
                    { "role", "owner" },
                    { "color", color },
                    { "primary", false },
                    { "isLocal", true }
                };
                cals.Add(created);
                store["calendars"] = cals.Cast<object>().ToList();
                SaveLocked();
                return created;
            }
        }

        public void RenameCalendar(string id, string newName)
        {
            if (string.IsNullOrWhiteSpace(newName)) throw new Exception("名称不能为空。");
            lock (storeLock)
            {
                var cals = JsonHelper.List(store, "calendars").Select(JsonHelper.Dict).ToList();
                foreach (var c in cals)
                {
                    if (JsonHelper.Str(c, "id") == id) c["name"] = newName.Trim();
                }
                var events = JsonHelper.List(store, "events").Select(JsonHelper.Dict).ToList();
                foreach (var ev in events)
                {
                    if (JsonHelper.Str(ev, "calendarId") == id) ev["calendarName"] = newName.Trim();
                }
                store["calendars"] = cals.Cast<object>().ToList();
                store["events"] = events.Cast<object>().ToList();
                SaveLocked();
            }
        }

        public string UpdateCalendarColor(string id, string colorId, string customHex)
        {
            string hex = null;
            if (!string.IsNullOrWhiteSpace(customHex) && customHex.StartsWith("#") && customHex.Length == 7)
            {
                hex = customHex;
            }
            else
            {
                var pal = DefaultPalette();
                var picked = pal.FirstOrDefault(x => JsonHelper.Str(x, "id") == colorId);
                hex = picked != null ? JsonHelper.Str(picked, "hex", "#6366f1") : (colorId != null && colorId.StartsWith("#") ? colorId : "#6366f1");
            }
            lock (storeLock)
            {
                var cals = JsonHelper.List(store, "calendars").Select(JsonHelper.Dict).ToList();
                foreach (var c in cals)
                {
                    if (JsonHelper.Str(c, "id") == id) c["color"] = hex;
                }
                var events = JsonHelper.List(store, "events").Select(JsonHelper.Dict).ToList();
                foreach (var ev in events)
                {
                    if (JsonHelper.Str(ev, "calendarId") == id) ev["color"] = hex;
                }
                store["calendars"] = cals.Cast<object>().ToList();
                store["events"] = events.Cast<object>().ToList();
                SaveLocked();
            }
            return hex;
        }

        public void DeleteCalendar(string id)
        {
            lock (storeLock)
            {
                var cals = JsonHelper.List(store, "calendars").Select(JsonHelper.Dict).ToList();
                if (cals.Count <= 1) throw new Exception("至少需要保留一个本地日历。");
                var target = cals.FirstOrDefault(c => JsonHelper.Str(c, "id") == id);
                if (target == null) return;
                if (JsonHelper.Bool(target, "primary")) throw new Exception("主日历不可删除，但可以重命名或修改颜色。");
                store["calendars"] = cals.Where(c => JsonHelper.Str(c, "id") != id).Cast<object>().ToList();
                store["events"] = JsonHelper.List(store, "events").Select(JsonHelper.Dict)
                    .Where(ev => JsonHelper.Str(ev, "calendarId") != id).Cast<object>().ToList();
                SaveLocked();
            }
        }

        public Dictionary<string, object> SaveTask(Dictionary<string, object> p)
        {
            lock (storeLock)
            {
                string id = JsonHelper.Str(p, "id");
                if (string.IsNullOrWhiteSpace(id)) id = "loc_tk_" + Guid.NewGuid().ToString("N").Substring(0, 12);
                string title = JsonHelper.Str(p, "title").Trim();
                if (string.IsNullOrWhiteSpace(title)) throw new Exception("请填写任务名称。");

                bool completed = JsonHelper.Bool(p, "completed", false);
                var item = new Dictionary<string, object>
                {
                    { "id", id },
                    { "etag", "" },
                    { "listId", JsonHelper.Str(p, "listId", "local-tasks") },
                    { "listName", JsonHelper.Str(p, "listName", "本地待办") },
                    { "color", "#0284c7" },
                    { "isLocal", true },
                    { "title", title },
                    { "notes", JsonHelper.Str(p, "notes") },
                    { "dueDate", JsonHelper.Str(p, "dueDate") },
                    { "completed", completed },
                    { "completedAt", completed ? DateTime.UtcNow.ToString("o") : "" }
                };

                var tasks = JsonHelper.List(store, "tasks").Select(JsonHelper.Dict)
                    .Where(x => JsonHelper.Str(x, "id") != id).ToList();
                tasks.Insert(0, item);
                store["tasks"] = tasks.Cast<object>().ToList();
                SaveLocked();
                return item;
            }
        }

        public void DeleteTask(string id)
        {
            lock (storeLock)
            {
                var tasks = JsonHelper.List(store, "tasks").Select(JsonHelper.Dict)
                    .Where(x => JsonHelper.Str(x, "id") != id).Cast<object>().ToList();
                store["tasks"] = tasks;
                SaveLocked();
            }
        }

        // ==================== 本地 .ics 文件一键导入（导入后可自由编辑） ====================
        public Dictionary<string, object> ImportIcsFile(string filePath, string calName, string color, int tzOffsetSeconds)
        {
            if (string.IsNullOrWhiteSpace(filePath) || !File.Exists(filePath))
                throw new Exception("找不到所选的 .ics 文件。");
            string icsText = File.ReadAllText(filePath, Encoding.UTF8);
            string finalName = string.IsNullOrWhiteSpace(calName)
                ? Path.GetFileNameWithoutExtension(filePath)
                : calName.Trim();
            if (string.IsNullOrWhiteSpace(finalName)) finalName = "导入日历";
            string finalColor = (!string.IsNullOrWhiteSpace(color) && color.StartsWith("#")) ? color : "#7c3aed";

            var tempFeed = new IcsFeedItem
            {
                Id = "local-ics-" + Guid.NewGuid().ToString("N").Substring(0, 8),
                Name = finalName,
                Color = finalColor
            };
            var parsed = ParseIcs(icsText, tempFeed, tzOffsetSeconds);
            if (parsed.Count == 0)
                throw new Exception("未在该 .ics 文件中解析到有效日程，请确认文件内容完整。");

            lock (storeLock)
            {
                var cals = JsonHelper.List(store, "calendars").Select(JsonHelper.Dict).ToList();
                var createdCal = new Dictionary<string, object>
                {
                    { "id", tempFeed.Id },
                    { "name", finalName },
                    { "role", "owner" },
                    { "color", finalColor },
                    { "primary", false },
                    { "isLocal", true }
                };
                cals.Add(createdCal);

                var events = JsonHelper.List(store, "events").Select(JsonHelper.Dict).ToList();
                foreach (var ev in parsed)
                {
                    ev["role"] = "owner";
                    ev["isIcs"] = false;
                    ev["isLocal"] = true;
                    ev["readOnlySpecial"] = false;
                    events.Add(ev);
                }

                store["calendars"] = cals.Cast<object>().ToList();
                store["events"] = events.Cast<object>().ToList();
                SaveLocked();

                return new Dictionary<string, object>
                {
                    { "calendar", createdCal },
                    { "count", parsed.Count }
                };
            }
        }

        // ==================== .ics 日历订阅拉取与解析 ====================
        public static async Task<List<Dictionary<string, object>>> FetchIcsFeedsAsync(List<IcsFeedItem> feeds, int tzOffsetSeconds)
        {
            var all = new List<Dictionary<string, object>>();
            if (feeds == null || feeds.Count == 0) return all;

            var tasks = feeds.Select(async feed =>
            {
                try
                {
                    if (string.IsNullOrWhiteSpace(feed.Url)) return new List<Dictionary<string, object>>();
                    string ics = await Http.GetStringAsync(feed.Url.Trim());
                    return ParseIcs(ics, feed, tzOffsetSeconds);
                }
                catch
                {
                    return new List<Dictionary<string, object>>();
                }
            }).ToArray();

            var batches = await Task.WhenAll(tasks);
            foreach (var b in batches) all.AddRange(b);
            return all;
        }

        private static List<Dictionary<string, object>> ParseIcs(string ics, IcsFeedItem feed, int tzOffsetSeconds)
        {
            var events = new List<Dictionary<string, object>>();
            if (string.IsNullOrWhiteSpace(ics)) return events;

            // 合并 RFC5545 折行
            var rawLines = ics.Replace("\r\n", "\n").Split('\n');
            var lines = new List<string>();
            foreach (var line in rawLines)
            {
                if ((line.StartsWith(" ") || line.StartsWith("\t")) && lines.Count > 0)
                    lines[lines.Count - 1] += line.Substring(1);
                else
                    lines.Add(line);
            }

            bool inEvent = false;
            string uid = "", summary = "", location = "", desc = "", dtStartRaw = "", dtEndRaw = "";
            bool startAllDay = false;
            int idx = 0;

            foreach (var line in lines)
            {
                if (line == "BEGIN:VEVENT")
                {
                    inEvent = true;
                    uid = summary = location = desc = dtStartRaw = dtEndRaw = "";
                    startAllDay = false;
                    continue;
                }
                if (line == "END:VEVENT" && inEvent)
                {
                    inEvent = false;
                    if (!string.IsNullOrEmpty(dtStartRaw))
                    {
                        var parsed = BuildIcsEvent(feed, uid, idx++, summary, location, desc, dtStartRaw, dtEndRaw, startAllDay, tzOffsetSeconds);
                        if (parsed != null) events.Add(parsed);
                    }
                    continue;
                }
                if (!inEvent) continue;

                int colon = line.IndexOf(':');
                if (colon <= 0) continue;
                string keyPart = line.Substring(0, colon).ToUpperInvariant();
                string val = UnescapeIcs(line.Substring(colon + 1));

                if (keyPart == "UID") uid = val;
                else if (keyPart == "SUMMARY" || keyPart.StartsWith("SUMMARY;")) summary = val;
                else if (keyPart == "LOCATION" || keyPart.StartsWith("LOCATION;")) location = val;
                else if (keyPart == "DESCRIPTION" || keyPart.StartsWith("DESCRIPTION;")) desc = val;
                else if (keyPart == "DTSTART" || keyPart.StartsWith("DTSTART;"))
                {
                    dtStartRaw = val;
                    startAllDay = keyPart.Contains("VALUE=DATE") || val.Length == 8;
                }
                else if (keyPart == "DTEND" || keyPart.StartsWith("DTEND;"))
                {
                    dtEndRaw = val;
                }
            }

            return events;
        }

        private static string UnescapeIcs(string s)
        {
            return (s ?? "").Replace("\\n", "\n").Replace("\\,", ",").Replace("\\;", ";").Replace("\\\\", "\\").Trim();
        }

        private static Dictionary<string, object> BuildIcsEvent(IcsFeedItem feed, string uid, int idx, string summary, string location, string desc, string startRaw, string endRaw, bool allDay, int tzOffsetSeconds)
        {
            DateTime sd, ed;
            if (!TryParseIcsDate(startRaw, allDay, tzOffsetSeconds, out sd)) return null;
            if (string.IsNullOrEmpty(endRaw) || !TryParseIcsDate(endRaw, allDay, tzOffsetSeconds, out ed))
            {
                ed = allDay ? sd.AddDays(1) : sd.AddHours(1);
            }

            string startDate = sd.ToString("yyyy-MM-dd");
            string endDate = allDay
                ? (ed > sd ? ed.AddDays(-1) : sd).ToString("yyyy-MM-dd")
                : (ed > sd && ed.TimeOfDay == TimeSpan.Zero ? ed.AddMinutes(-1) : ed).ToString("yyyy-MM-dd");

            return new Dictionary<string, object>
            {
                { "id", "ics_" + feed.Id + "_" + (string.IsNullOrEmpty(uid) ? idx.ToString() : uid) },
                { "etag", "" },
                { "calendarId", feed.Id },
                { "calendarName", feed.Name },
                { "color", string.IsNullOrEmpty(feed.Color) ? "#7c3aed" : feed.Color },
                { "role", "reader" },
                { "isIcs", true },
                { "readOnlySpecial", true },
                { "title", string.IsNullOrWhiteSpace(summary) ? "（无标题）" : summary },
                { "location", location },
                { "description", desc },
                { "allDay", allDay },
                { "startDate", startDate },
                { "endDate", endDate },
                { "startTime", allDay ? "" : sd.ToString("HH:mm") },
                { "endTime", allDay ? "" : ed.ToString("HH:mm") }
            };
        }

        private static bool TryParseIcsDate(string raw, bool allDay, int tzOffsetSeconds, out DateTime dt)
        {
            dt = DateTime.MinValue;
            if (string.IsNullOrWhiteSpace(raw)) return false;
            string s = raw.Trim();
            if (s.Length == 8 && DateTime.TryParseExact(s, "yyyyMMdd", CultureInfo.InvariantCulture, DateTimeStyles.None, out dt))
                return true;
            if (s.EndsWith("Z") && DateTime.TryParseExact(s, "yyyyMMdd'T'HHmmss'Z'", CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal, out dt))
            {
                dt = dt.AddSeconds(tzOffsetSeconds);
                return true;
            }
            if (DateTime.TryParseExact(s, "yyyyMMdd'T'HHmmss", CultureInfo.InvariantCulture, DateTimeStyles.None, out dt))
                return true;
            return false;
        }
    }
}
