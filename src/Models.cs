using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;

namespace TotoSunny
{
    public static class AppPaths
    {
        public static readonly string DataDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "TotoSunny");

        public static readonly string LegacyBunkyoDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "BunkyoWeather");

        public static readonly string WebViewProfileDir = Path.Combine(DataDir, "WebView2");

        public static string SettingsFile { get { return Path.Combine(DataDir, "settings.json"); } }
        public static string GoogleAccountFile { get { return Path.Combine(DataDir, "google-account.bin"); } }
        public static string CalendarCacheFile { get { return Path.Combine(DataDir, "calendar-cache.json"); } }
        public static string WeatherCacheDir { get { return Path.Combine(DataDir, "weather-cache"); } }
        public static string Live2DDir { get { return Path.Combine(DataDir, "live2d"); } }

        public static void EnsureCreated()
        {
            Directory.CreateDirectory(DataDir);
            Directory.CreateDirectory(WeatherCacheDir);
            Directory.CreateDirectory(WebViewProfileDir);
            Directory.CreateDirectory(Live2DDir);

            // 自动无损迁移旧版 BunkyoWeather 的 Google 加密凭据，免重新登录
            try
            {
                string legacyAccount = Path.Combine(LegacyBunkyoDir, "google-account.bin");
                if (!File.Exists(GoogleAccountFile) && File.Exists(legacyAccount))
                {
                    File.Copy(legacyAccount, GoogleAccountFile, false);
                }
            }
            catch { }
        }
    }

    public static class JsonHelper
    {
        public static JavaScriptSerializer CreateSerializer()
        {
            var s = new JavaScriptSerializer();
            s.MaxJsonLength = 64 * 1024 * 1024;
            return s;
        }

        public static Dictionary<string, object> ParseObject(string json)
        {
            if (string.IsNullOrWhiteSpace(json)) return new Dictionary<string, object>();
            var obj = CreateSerializer().DeserializeObject(json) as Dictionary<string, object>;
            return obj ?? new Dictionary<string, object>();
        }

        public static string Serialize(object value)
        {
            return CreateSerializer().Serialize(value);
        }

        public static Dictionary<string, object> Dict(object o)
        {
            var d = o as Dictionary<string, object>;
            return d ?? new Dictionary<string, object>();
        }

        public static string Str(Dictionary<string, object> d, string key, string fallback = "")
        {
            if (d == null || !d.ContainsKey(key) || d[key] == null) return fallback;
            return d[key].ToString();
        }

        public static bool Bool(Dictionary<string, object> d, string key, bool fallback = false)
        {
            if (d == null || !d.ContainsKey(key) || d[key] == null) return fallback;
            try { return Convert.ToBoolean(d[key], CultureInfo.InvariantCulture); }
            catch { return fallback; }
        }

        public static int Int(Dictionary<string, object> d, string key, int fallback = 0)
        {
            if (d == null || !d.ContainsKey(key) || d[key] == null) return fallback;
            try { return Convert.ToInt32(d[key], CultureInfo.InvariantCulture); }
            catch { return fallback; }
        }

        public static double Double(Dictionary<string, object> d, string key, double fallback = 0)
        {
            if (d == null || !d.ContainsKey(key) || d[key] == null) return fallback;
            try { return Convert.ToDouble(d[key], CultureInfo.InvariantCulture); }
            catch { return fallback; }
        }

        public static double? NullableDouble(object o)
        {
            if (o == null) return null;
            try { return Convert.ToDouble(o, CultureInfo.InvariantCulture); }
            catch { return null; }
        }

        public static List<object> List(Dictionary<string, object> d, string key)
        {
            if (d == null || !d.ContainsKey(key) || d[key] == null) return new List<object>();
            var arr = d[key] as IEnumerable;
            if (arr == null || d[key] is string) return new List<object>();
            return arr.Cast<object>().ToList();
        }

        public static string Escape(string s)
        {
            return Uri.EscapeDataString(s ?? "");
        }
    }

    public class LocationItem
    {
        public string Id;
        public string Name;
        public string Admin1;
        public string Country;
        public string CountryCode;
        public double Latitude;
        public double Longitude;
        public string Timezone;

        public LocationItem()
        {
            Id = "";
            Name = "";
            Admin1 = "";
            Country = "";
            CountryCode = "";
            Timezone = "Asia/Tokyo";
        }

        public static LocationItem DefaultBunkyo()
        {
            return new LocationItem
            {
                Id = "jp-tokyo-bunkyo",
                Name = "文京区",
                Admin1 = "东京都",
                Country = "日本",
                CountryCode = "JP",
                Latitude = 35.7081,
                Longitude = 139.7522,
                Timezone = "Asia/Tokyo"
            };
        }

        public Dictionary<string, object> ToMap()
        {
            return new Dictionary<string, object>
            {
                { "id", Id ?? "" },
                { "name", Name ?? "" },
                { "admin1", Admin1 ?? "" },
                { "country", Country ?? "" },
                { "countryCode", CountryCode ?? "" },
                { "latitude", Latitude },
                { "longitude", Longitude },
                { "timezone", Timezone ?? "Asia/Tokyo" }
            };
        }

        public static LocationItem FromMap(Dictionary<string, object> d)
        {
            if (d == null) return DefaultBunkyo();
            var item = new LocationItem
            {
                Id = JsonHelper.Str(d, "id"),
                Name = JsonHelper.Str(d, "name"),
                Admin1 = JsonHelper.Str(d, "admin1"),
                Country = JsonHelper.Str(d, "country"),
                CountryCode = JsonHelper.Str(d, "countryCode"),
                Latitude = JsonHelper.Double(d, "latitude", 35.7081),
                Longitude = JsonHelper.Double(d, "longitude", 139.7522),
                Timezone = JsonHelper.Str(d, "timezone", "Asia/Tokyo")
            };
            if (string.IsNullOrWhiteSpace(item.Id))
            {
                item.Id = string.Format(CultureInfo.InvariantCulture, "{0:0.000}_{1:0.000}", item.Latitude, item.Longitude);
            }
            if (string.IsNullOrWhiteSpace(item.Name)) return DefaultBunkyo();
            return item;
        }
    }

    public class IcsFeedItem
    {
        public string Id;
        public string Name;
        public string Url;
        public string Color;

        public Dictionary<string, object> ToMap()
        {
            return new Dictionary<string, object>
            {
                { "id", Id ?? "" },
                { "name", Name ?? "" },
                { "url", Url ?? "" },
                { "color", string.IsNullOrEmpty(Color) ? "#7c3aed" : Color }
            };
        }

        public static IcsFeedItem FromMap(Dictionary<string, object> d)
        {
            return new IcsFeedItem
            {
                Id = JsonHelper.Str(d, "id", "ics-" + Guid.NewGuid().ToString("N").Substring(0, 8)),
                Name = JsonHelper.Str(d, "name", "订阅日历"),
                Url = JsonHelper.Str(d, "url"),
                Color = JsonHelper.Str(d, "color", "#7c3aed")
            };
        }
    }

    public class AppSettings
    {
        public int LogicalWidth;
        public int BaseLogicalHeight;
        public bool LockTopRight;
        public bool KeepBottomDesktop;
        public bool AutoExpandHeight;
        public bool ShowCellWeather;
        public int AgendaColumns;
        public string ActiveView;
        public string Theme;       // "light" | "dark" | "system"
        public string HolidayMode; // "both" | "cn" | "jp" | "off"
        public string Live2DModelPath;
        public string Live2DModelName;
        public double Live2DScale;
        public int CustomX;
        public int CustomY;
        public LocationItem CurrentLocation;
        public List<LocationItem> SavedLocations;
        public List<IcsFeedItem> IcsFeeds;

        public AppSettings()
        {
            // 按当前屏幕工作区智能计算默认宽高：4K屏高挑舒展，1080p笔记本不撑爆
            int defW = 760, defH = 1120;
            try
            {
                var area = Screen.PrimaryScreen.WorkingArea;
                float scale = 1.0f;
                using (var g = System.Drawing.Graphics.FromHwnd(IntPtr.Zero)) scale = Math.Max(1.0f, g.DpiX / 96.0f);
                int logW = (int)(area.Width / scale);
                int logH = (int)(area.Height / scale);
                defW = Math.Max(600, Math.Min(780, (int)(logW * 0.34)));
                defH = Math.Max(640, Math.Min(1120, logH - 120));
            }
            catch { }

            LogicalWidth = defW;
            BaseLogicalHeight = defH;
            LockTopRight = true;
            KeepBottomDesktop = true;
            AutoExpandHeight = true;
            ShowCellWeather = true;
            AgendaColumns = 1;
            ActiveView = "calendar";
            Theme = "light";
            HolidayMode = "both";
            Live2DModelPath = "";
            Live2DModelName = "";
            Live2DScale = 1.0;
            CustomX = int.MinValue;
            CustomY = int.MinValue;
            CurrentLocation = LocationItem.DefaultBunkyo();
            SavedLocations = new List<LocationItem> { LocationItem.DefaultBunkyo() };
            IcsFeeds = new List<IcsFeedItem>();
        }

        public static AppSettings Load()
        {
            var s = new AppSettings();
            try
            {
                if (File.Exists(AppPaths.SettingsFile))
                {
                    var d = JsonHelper.ParseObject(File.ReadAllText(AppPaths.SettingsFile, Encoding.UTF8));
                    s.LogicalWidth = Math.Max(540, Math.Min(1400, JsonHelper.Int(d, "logicalWidth", s.LogicalWidth)));
                    s.BaseLogicalHeight = Math.Max(560, Math.Min(1360, JsonHelper.Int(d, "baseLogicalHeight", s.BaseLogicalHeight)));
                    s.LockTopRight = JsonHelper.Bool(d, "lockTopRight", true);
                    s.KeepBottomDesktop = JsonHelper.Bool(d, "keepBottomDesktop", true);
                    s.AutoExpandHeight = JsonHelper.Bool(d, "autoExpandHeight", true);
                    s.ShowCellWeather = JsonHelper.Bool(d, "showCellWeather", true);
                    s.AgendaColumns = JsonHelper.Int(d, "agendaColumns", 1) == 2 ? 2 : 1;
                    s.ActiveView = JsonHelper.Str(d, "activeView", "calendar");
                    s.Theme = JsonHelper.Str(d, "theme", "light");
                    s.HolidayMode = JsonHelper.Str(d, "holidayMode", "both");
                    s.Live2DModelPath = JsonHelper.Str(d, "live2dModelPath", "");
                    s.Live2DModelName = JsonHelper.Str(d, "live2dModelName", "");
                    s.Live2DScale = Math.Max(0.45, Math.Min(2.0, JsonHelper.Double(d, "live2dScale", 1.0)));
                    s.CustomX = JsonHelper.Int(d, "customX", int.MinValue);
                    s.CustomY = JsonHelper.Int(d, "customY", int.MinValue);
                    if (d.ContainsKey("currentLocation") && d["currentLocation"] is Dictionary<string, object>)
                    {
                        s.CurrentLocation = LocationItem.FromMap((Dictionary<string, object>)d["currentLocation"]);
                    }
                    var saved = JsonHelper.List(d, "savedLocations");
                    if (saved.Count > 0)
                    {
                        s.SavedLocations = saved
                            .Select(x => LocationItem.FromMap(JsonHelper.Dict(x)))
                            .GroupBy(x => x.Id)
                            .Select(g => g.First())
                            .ToList();
                    }
                    var feeds = JsonHelper.List(d, "icsFeeds");
                    if (feeds.Count > 0)
                    {
                        s.IcsFeeds = feeds
                            .Select(x => IcsFeedItem.FromMap(JsonHelper.Dict(x)))
                            .Where(x => !string.IsNullOrWhiteSpace(x.Url))
                            .ToList();
                    }
                }
            }
            catch { }

            if (s.CurrentLocation == null) s.CurrentLocation = LocationItem.DefaultBunkyo();
            if (s.SavedLocations == null || s.SavedLocations.Count == 0)
            {
                s.SavedLocations = new List<LocationItem> { s.CurrentLocation };
            }
            if (s.IcsFeeds == null) s.IcsFeeds = new List<IcsFeedItem>();
            return s;
        }

        public Dictionary<string, object> ToMap()
        {
            return new Dictionary<string, object>
            {
                { "logicalWidth", LogicalWidth },
                { "baseLogicalHeight", BaseLogicalHeight },
                { "lockTopRight", LockTopRight },
                { "keepBottomDesktop", KeepBottomDesktop },
                { "autoExpandHeight", AutoExpandHeight },
                { "showCellWeather", ShowCellWeather },
                { "agendaColumns", AgendaColumns },
                { "activeView", ActiveView },
                { "theme", Theme ?? "light" },
                { "holidayMode", HolidayMode ?? "both" },
                { "live2dModelPath", Live2DModelPath ?? "" },
                { "live2dModelName", Live2DModelName ?? "" },
                { "live2dScale", Live2DScale },
                { "customX", CustomX },
                { "customY", CustomY },
                { "currentLocation", CurrentLocation.ToMap() },
                { "savedLocations", SavedLocations.Select(x => x.ToMap()).ToList() },
                { "icsFeeds", IcsFeeds.Select(x => x.ToMap()).ToList() },
                { "startupEnabled", StartupManager.Enabled() }
            };
        }

        public void Save()
        {
            try
            {
                AppPaths.EnsureCreated();
                string json = JsonHelper.Serialize(ToMap());
                string tmp = AppPaths.SettingsFile + ".tmp";
                File.WriteAllText(tmp, json, Encoding.UTF8);
                if (File.Exists(AppPaths.SettingsFile))
                    File.Replace(tmp, AppPaths.SettingsFile, null);
                else
                    File.Move(tmp, AppPaths.SettingsFile);
            }
            catch { }
        }
    }

    public static class StartupManager
    {
        public const string TaskName = "TotoSunny";
        public const string LegacyTaskName = "BunkyoWeather";

        public static bool Enabled()
        {
            try
            {
                dynamic service = Activator.CreateInstance(Type.GetTypeFromProgID("Schedule.Service"));
                service.Connect();
                dynamic task = service.GetFolder("\\").GetTask(TaskName);
                return task.Enabled;
            }
            catch
            {
                return false;
            }
        }

        public static void Set(bool enabled)
        {
            dynamic service = Activator.CreateInstance(Type.GetTypeFromProgID("Schedule.Service"));
            service.Connect();
            dynamic folder = service.GetFolder("\\");
            if (!enabled)
            {
                try { folder.DeleteTask(TaskName, 0); } catch { }
                return;
            }

            dynamic task = service.NewTask(0);
            task.RegistrationInfo.Description = "TotoSunny：登录后延迟 45 秒静默启动桌面日历与全球天气。";
            task.Principal.LogonType = 3;
            task.Principal.RunLevel = 0;
            string user = System.Security.Principal.WindowsIdentity.GetCurrent().Name;
            task.Principal.UserId = user;
            task.Settings.Enabled = true;
            task.Settings.DisallowStartIfOnBatteries = false;
            task.Settings.StopIfGoingOnBatteries = false;
            task.Settings.ExecutionTimeLimit = "PT0S";
            task.Settings.MultipleInstances = 2;

            dynamic trigger = task.Triggers.Create(9); // TASK_TRIGGER_LOGON
            trigger.UserId = user;
            trigger.Delay = "PT45S";

            dynamic action = task.Actions.Create(0); // TASK_ACTION_EXEC
            action.Path = Application.ExecutablePath;
            action.WorkingDirectory = Path.GetDirectoryName(Application.ExecutablePath);

            folder.RegisterTaskDefinition(TaskName, task, 6, user, null, 3, null);
        }

        public static void RemoveLegacyTask()
        {
            try
            {
                dynamic service = Activator.CreateInstance(Type.GetTypeFromProgID("Schedule.Service"));
                service.Connect();
                dynamic folder = service.GetFolder("\\");
                folder.DeleteTask(LegacyTaskName, 0);
            }
            catch { }
        }
    }
}
