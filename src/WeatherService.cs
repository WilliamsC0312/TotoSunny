using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace TotoSunny
{
    public static class WeatherService
    {
        private static readonly HttpClient Http = CreateHttpClient();
        public const string JmaMonthUrl = "https://www.jma.go.jp/bosai/season/data/P1M/010300.json";
        public const string JmaMonthPage = "https://www.jma.go.jp/bosai/season/#area_type=offices&area_code=130000&term=1month";

        private static HttpClient CreateHttpClient()
        {
            var client = new HttpClient();
            client.Timeout = TimeSpan.FromSeconds(18);
            client.DefaultRequestHeaders.UserAgent.ParseAdd("TotoSunny/1.0");
            return client;
        }

        private static string CachePathFor(LocationItem loc)
        {
            string safe = Regex.Replace(loc.Id ?? "default", @"[^a-zA-Z0-9_\-\.]", "_");
            return Path.Combine(AppPaths.WeatherCacheDir, safe + ".json");
        }

        public static Dictionary<string, object> LoadCached(LocationItem loc)
        {
            try
            {
                string path = CachePathFor(loc);
                if (!File.Exists(path)) return null;
                string raw = File.ReadAllText(path, Encoding.UTF8);
                var parsed = ParseForecast(raw, loc, true);
                parsed["fetchedUtc"] = File.GetLastWriteTimeUtc(path).ToString("o");
                return parsed;
            }
            catch
            {
                return null;
            }
        }

        public static async Task<Dictionary<string, object>> FetchForecastAsync(LocationItem loc, bool forceJma = false)
        {
            string url = string.Format(
                CultureInfo.InvariantCulture,
                "https://api.open-meteo.com/v1/forecast?latitude={0:0.####}&longitude={1:0.####}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day,rain,showers&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=14&wind_speed_unit=ms",
                loc.Latitude,
                loc.Longitude);

            string raw = null;
            bool offline = false;
            try
            {
                raw = await Http.GetStringAsync(url);
                try
                {
                    string path = CachePathFor(loc);
                    File.WriteAllText(path, raw, Encoding.UTF8);
                }
                catch { }
            }
            catch
            {
                string path = CachePathFor(loc);
                if (File.Exists(path))
                {
                    raw = File.ReadAllText(path, Encoding.UTF8);
                    offline = true;
                }
                else
                {
                    throw new Exception("暂时无法获取该地区天气，请检查网络后重试。");
                }
            }

            var result = ParseForecast(raw, loc, offline);
            result["fetchedUtc"] = DateTime.UtcNow.ToString("o");

            if (string.Equals(loc.CountryCode, "JP", StringComparison.OrdinalIgnoreCase))
            {
                result["jma"] = await LoadJmaSummaryAsync(forceJma);
            }
            else
            {
                result["jma"] = null;
            }

            return result;
        }

        public static async Task<List<Dictionary<string, object>>> SearchLocationsAsync(string query)
        {
            string q = (query ?? "").Trim();
            if (q.Length == 0) return new List<Dictionary<string, object>>();

            var combined = new List<Dictionary<string, object>>();
            var seen = new HashSet<string>();

            // 1. 优先使用 OpenStreetMap Nominatim：支持完整中文省市区县地址与全球地标（如“中国江苏省南通市启东市”）
            try
            {
                var osmResults = await QueryNominatimAsync(q);
                foreach (var item in osmResults)
                {
                    string key = JsonHelper.Str(item, "countryCode") + "|" +
                                 Math.Round(JsonHelper.Double(item, "latitude"), 2).ToString(CultureInfo.InvariantCulture) + "|" +
                                 Math.Round(JsonHelper.Double(item, "longitude"), 2).ToString(CultureInfo.InvariantCulture);
                    if (seen.Add(key)) combined.Add(item);
                }
            }
            catch { }

            // 2. 补充/兜底使用 Open-Meteo Geocoding（提供标准 IANA 时区与全球常见城市）
            if (combined.Count < 4)
            {
                try
                {
                    var meteoResults = await QueryGeocodingAsync(q, "zh");
                    if (meteoResults.Count == 0) meteoResults = await QueryGeocodingAsync(q, "en");
                    foreach (var item in meteoResults)
                    {
                        string key = JsonHelper.Str(item, "countryCode") + "|" +
                                     Math.Round(JsonHelper.Double(item, "latitude"), 2).ToString(CultureInfo.InvariantCulture) + "|" +
                                     Math.Round(JsonHelper.Double(item, "longitude"), 2).ToString(CultureInfo.InvariantCulture);
                        if (seen.Add(key)) combined.Add(item);
                    }
                }
                catch { }
            }

            return combined.Take(12).ToList();
        }

        private static string CleanLabel(string raw)
        {
            if (string.IsNullOrWhiteSpace(raw)) return "";
            string s = raw.Trim();
            int semi = s.IndexOf(';');
            if (semi > 0) s = s.Substring(0, semi).Trim();
            int slash = s.IndexOf('/');
            if (slash > 0) s = s.Substring(0, slash).Trim();
            return s;
        }

        private static async Task<List<Dictionary<string, object>>> QueryNominatimAsync(string query)
        {
            string url = "https://nominatim.openstreetmap.org/search?q=" +
                JsonHelper.Escape(query) + "&format=jsonv2&addressdetails=1&limit=10";

            using (var req = new HttpRequestMessage(HttpMethod.Get, url))
            {
                req.Headers.TryAddWithoutValidation("Accept-Language", "zh-CN,zh;q=0.9,ja;q=0.8,en;q=0.7");
                using (var res = await Http.SendAsync(req))
                {
                    res.EnsureSuccessStatusCode();
                    string json = await res.Content.ReadAsStringAsync();
                    var arr = JsonHelper.CreateSerializer().DeserializeObject(json) as object[];
                    var output = new List<Dictionary<string, object>>();
                    if (arr == null) return output;

                    foreach (var obj in arr)
                    {
                        var d = JsonHelper.Dict(obj);
                        var addr = JsonHelper.Dict(d.ContainsKey("address") ? d["address"] : null);
                        double lat = JsonHelper.Double(d, "lat", double.NaN);
                        double lon = JsonHelper.Double(d, "lon", double.NaN);
                        if (double.IsNaN(lat) || double.IsNaN(lon)) continue;

                        string name = CleanLabel(JsonHelper.Str(d, "name"));
                        string city = CleanLabel(JsonHelper.Str(addr, "city"));
                        if (string.IsNullOrEmpty(city)) city = CleanLabel(JsonHelper.Str(addr, "town"));
                        if (string.IsNullOrEmpty(city)) city = CleanLabel(JsonHelper.Str(addr, "county"));
                        if (string.IsNullOrEmpty(city)) city = CleanLabel(JsonHelper.Str(addr, "municipality"));
                        string state = CleanLabel(JsonHelper.Str(addr, "state"));
                        if (string.IsNullOrEmpty(state)) state = CleanLabel(JsonHelper.Str(addr, "province"));
                        if (string.IsNullOrEmpty(state)) state = CleanLabel(JsonHelper.Str(addr, "region"));
                        string country = CleanLabel(JsonHelper.Str(addr, "country"));
                        string countryCode = JsonHelper.Str(addr, "country_code").ToUpperInvariant();

                        if (string.IsNullOrEmpty(name))
                        {
                            name = !string.IsNullOrEmpty(city) ? city : (!string.IsNullOrEmpty(state) ? state : country);
                        }
                        if (string.IsNullOrEmpty(name)) continue;

                        string admin1 = !string.IsNullOrEmpty(state) ? state : city;
                        string subParts = string.Join(" · ", new[] { country, state, city }
                            .Where(x => !string.IsNullOrWhiteSpace(x) && !string.Equals(x, name, StringComparison.OrdinalIgnoreCase))
                            .Distinct());

                        string id = "osm_" + JsonHelper.Str(d, "place_id",
                            string.Format(CultureInfo.InvariantCulture, "{0}_{1:0.000}_{2:0.000}", countryCode, lat, lon));

                        output.Add(new Dictionary<string, object>
                        {
                            { "id", id },
                            { "name", name },
                            { "admin1", admin1 },
                            { "country", country },
                            { "countryCode", countryCode },
                            { "subtitle", subParts },
                            { "latitude", lat },
                            { "longitude", lon },
                            { "timezone", "auto" }
                        });
                    }
                    return output;
                }
            }
        }

        private static async Task<List<Dictionary<string, object>>> QueryGeocodingAsync(string query, string lang)
        {
            string url = "https://geocoding-api.open-meteo.com/v1/search?name=" +
                JsonHelper.Escape(query) + "&count=12&language=" + lang + "&format=json";

            string json = await Http.GetStringAsync(url);
            var root = JsonHelper.ParseObject(json);
            var list = JsonHelper.List(root, "results");
            var output = new List<Dictionary<string, object>>();
            var seen = new HashSet<string>();

            foreach (var obj in list)
            {
                var d = JsonHelper.Dict(obj);
                string name = JsonHelper.Str(d, "name");
                string admin1 = JsonHelper.Str(d, "admin1");
                string country = JsonHelper.Str(d, "country");
                string countryCode = JsonHelper.Str(d, "country_code");
                double lat = JsonHelper.Double(d, "latitude");
                double lon = JsonHelper.Double(d, "longitude");
                string tz = JsonHelper.Str(d, "timezone", "Asia/Tokyo");
                string id = JsonHelper.Str(d, "id");
                if (string.IsNullOrWhiteSpace(id))
                {
                    id = string.Format(CultureInfo.InvariantCulture, "{0}_{1:0.00}_{2:0.00}", countryCode, lat, lon);
                }

                string dedupKey = countryCode + "|" + admin1 + "|" + name;
                if (!seen.Add(dedupKey)) continue;

                output.Add(new Dictionary<string, object>
                {
                    { "id", id },
                    { "name", name },
                    { "admin1", admin1 },
                    { "country", country },
                    { "countryCode", countryCode },
                    { "latitude", lat },
                    { "longitude", lon },
                    { "timezone", tz }
                });
            }

            return output;
        }

        private static async Task<Dictionary<string, object>> LoadJmaSummaryAsync(bool force)
        {
            string cachePath = Path.Combine(AppPaths.WeatherCacheDir, "jma-month.json");
            string json = null;
            try
            {
                bool useCache = !force && File.Exists(cachePath) && (DateTime.UtcNow - File.GetLastWriteTimeUtc(cachePath)) < TimeSpan.FromHours(6);
                if (useCache)
                {
                    json = File.ReadAllText(cachePath, Encoding.UTF8);
                }
                else
                {
                    json = await Http.GetStringAsync(JmaMonthUrl);
                    try { File.WriteAllText(cachePath, json, Encoding.UTF8); } catch { }
                }
            }
            catch
            {
                if (File.Exists(cachePath))
                {
                    try { json = File.ReadAllText(cachePath, Encoding.UTF8); } catch { }
                }
            }

            if (string.IsNullOrWhiteSpace(json)) return null;

            try
            {
                var d = JsonHelper.ParseObject(json);
                var issued = DateTimeOffset.Parse(JsonHelper.Str(d, "reportDatetime"), CultureInfo.InvariantCulture);
                var target = DateTimeOffset.Parse(JsonHelper.Str(d, "targetDatetime"), CultureInfo.InvariantCulture);
                var lines = new List<string>();
                foreach (var meta in JsonHelper.List(d, "metInfos"))
                {
                    var m = JsonHelper.Dict(meta);
                    foreach (var item in JsonHelper.List(m, "items"))
                    {
                        var x = JsonHelper.Dict(item);
                        if (JsonHelper.Str(x, "areaCode") != "010300" || !x.ContainsKey("above")) continue;
                        string kind = JsonHelper.Str(x, "kind");
                        if (kind != "気温" && kind != "降水量") continue;
                        int below = JsonHelper.Int(x, "below");
                        int normal = JsonHelper.Int(x, "normal");
                        int above = JsonHelper.Int(x, "above");
                        int[] vals = new[] { below, normal, above };
                        int best = Array.IndexOf(vals, vals.Max());
                        string[] names = kind == "気温"
                            ? new[] { "比往年偏冷", "与往年持平", "比往年偏暖" }
                            : new[] { "比往年偏少", "与往年持平", "比往年偏多" };
                        lines.Add((kind == "気温" ? "气温" : "降水量") + "：" + names[best] + "（" + vals[best] + "%）");
                    }
                }

                return new Dictionary<string, object>
                {
                    { "title", "日本气象厅 1 个月趋势 · 关东甲信" },
                    { "subtitle", target.ToString("M/d") + " 起一个月 · " + issued.ToString("M/d HH:mm") + " 发布" },
                    { "lines", lines },
                    { "seasonTip", SeasonTip(DateTime.UtcNow.AddHours(9)) },
                    { "url", JmaMonthPage }
                };
            }
            catch
            {
                return null;
            }
        }

        private static string SeasonTip(DateTime now)
        {
            switch (now.Month)
            {
                case 12:
                case 1:
                case 2:
                    return "冬季干燥晴冷，注意分层保暖与室内加湿。";
                case 3:
                case 4:
                    return "春季早晚温差大，留意花粉与樱花花期信息。";
                case 5:
                case 6:
                    return "初夏至梅雨季注意潮湿与室内通风，随身备折叠伞。";
                case 7:
                case 8:
                    return "盛夏注意防暑防晒及午后局地雷阵雨。";
                default:
                    return "秋季早晚转凉，注意秋雨与台风动态。";
            }
        }

        private static Dictionary<string, object> ParseForecast(string json, LocationItem loc, bool offline)
        {
            var root = JsonHelper.ParseObject(json);
            var cur = JsonHelper.Dict(root.ContainsKey("current") ? root["current"] : null);
            var h = JsonHelper.Dict(root.ContainsKey("hourly") ? root["hourly"] : null);
            var d = JsonHelper.Dict(root.ContainsKey("daily") ? root["daily"] : null);

            int utcOffsetSec = JsonHelper.Int(root, "utc_offset_seconds", 32400);
            string tzName = JsonHelper.Str(root, "timezone", loc.Timezone ?? "Asia/Tokyo");
            DateTime localNow = DateTime.UtcNow.AddSeconds(utcOffsetSec);

            int curCode = JsonHelper.Int(cur, "weather_code", -1);
            bool curIsDay = JsonHelper.Int(cur, "is_day", 1) == 1;
            double? curTemp = JsonHelper.NullableDouble(cur.ContainsKey("temperature_2m") ? cur["temperature_2m"] : null);
            double? curFeels = JsonHelper.NullableDouble(cur.ContainsKey("apparent_temperature") ? cur["apparent_temperature"] : null);
            double? curHum = JsonHelper.NullableDouble(cur.ContainsKey("relative_humidity_2m") ? cur["relative_humidity_2m"] : null);
            double? curWind = JsonHelper.NullableDouble(cur.ContainsKey("wind_speed_10m") ? cur["wind_speed_10m"] : null);
            string curTimeStr = JsonHelper.Str(cur, "time");

            // Hourly list
            var hTimes = JsonHelper.List(h, "time");
            var hTemps = JsonHelper.List(h, "temperature_2m");
            var hRains = JsonHelper.List(h, "precipitation_probability");
            var hCodes = JsonHelper.List(h, "weather_code");
            var hDays = JsonHelper.List(h, "is_day");
            var hRainAmt = JsonHelper.List(h, "rain");
            var hShowerAmt = JsonHelper.List(h, "showers");

            var allHours = new List<Dictionary<string, object>>();
            DateTime startHour = new DateTime(localNow.Year, localNow.Month, localNow.Day, localNow.Hour, 0, 0);
            for (int i = 0; i < hTimes.Count; i++)
            {
                DateTime ht;
                if (!DateTime.TryParse(hTimes[i].ToString(), CultureInfo.InvariantCulture, DateTimeStyles.None, out ht)) continue;
                if (ht < startHour) continue;
                if (allHours.Count >= 24) break;

                double? rainA = i < hRainAmt.Count ? JsonHelper.NullableDouble(hRainAmt[i]) : null;
                double? showerA = i < hShowerAmt.Count ? JsonHelper.NullableDouble(hShowerAmt[i]) : null;
                double totalMm = (rainA ?? 0) + (showerA ?? 0);
                int code = i < hCodes.Count ? Convert.ToInt32(hCodes[i], CultureInfo.InvariantCulture) : -1;
                double? temp = i < hTemps.Count ? JsonHelper.NullableDouble(hTemps[i]) : null;
                double? pop = i < hRains.Count ? JsonHelper.NullableDouble(hRains[i]) : null;
                bool isDay = i < hDays.Count && Convert.ToInt32(hDays[i], CultureInfo.InvariantCulture) == 1;

                allHours.Add(new Dictionary<string, object>
                {
                    { "time", ht.ToString("yyyy-MM-ddTHH:mm") },
                    { "label", ht.ToString("HH时") },
                    { "temp", temp },
                    { "pop", pop ?? 0 },
                    { "mm", Math.Round(totalMm, 1) },
                    { "code", code },
                    { "desc", DescribeCode(code) },
                    { "icon", IconOf(code, isDay) },
                    { "isDay", isDay }
                });
            }

            // Daily list
            var dTimes = JsonHelper.List(d, "time");
            var dCodes = JsonHelper.List(d, "weather_code");
            var dHighs = JsonHelper.List(d, "temperature_2m_max");
            var dLows = JsonHelper.List(d, "temperature_2m_min");
            var dPops = JsonHelper.List(d, "precipitation_probability_max");
            var dRises = JsonHelper.List(d, "sunrise");
            var dSets = JsonHelper.List(d, "sunset");

            var allDays = new List<Dictionary<string, object>>();
            string todayRise = "", todaySet = "";
            double? todayHigh = null, todayLow = null, todayPop = null;

            for (int i = 0; i < dTimes.Count; i++)
            {
                DateTime dt;
                if (!DateTime.TryParse(dTimes[i].ToString(), CultureInfo.InvariantCulture, DateTimeStyles.None, out dt)) continue;
                if (dt.Date < localNow.Date) continue;
                int code = i < dCodes.Count ? Convert.ToInt32(dCodes[i], CultureInfo.InvariantCulture) : -1;
                double? hi = i < dHighs.Count ? JsonHelper.NullableDouble(dHighs[i]) : null;
                double? lo = i < dLows.Count ? JsonHelper.NullableDouble(dLows[i]) : null;
                double? pop = i < dPops.Count ? JsonHelper.NullableDouble(dPops[i]) : null;
                string rise = i < dRises.Count && dRises[i] != null ? dRises[i].ToString() : "";
                string set = i < dSets.Count && dSets[i] != null ? dSets[i].ToString() : "";

                if (dt.Date == localNow.Date)
                {
                    todayHigh = hi;
                    todayLow = lo;
                    todayPop = pop;
                    todayRise = rise;
                    todaySet = set;
                }

                allDays.Add(new Dictionary<string, object>
                {
                    { "date", dt.ToString("yyyy-MM-dd") },
                    { "shortDate", dt.ToString("M/d") },
                    { "weekday", dt.Date == localNow.Date ? "今天" : dt.ToString("ddd", CultureInfo.GetCultureInfo("zh-CN")) },
                    { "code", code },
                    { "desc", DescribeCode(code) },
                    { "icon", IconOf(code, true) },
                    { "high", hi },
                    { "low", lo },
                    { "pop", pop ?? 0 },
                    { "sunrise", ExtractClock(rise) },
                    { "sunset", ExtractClock(set) }
                });
            }

            double rain24Total = 0;
            foreach (var hr in allHours) rain24Total += JsonHelper.Double(hr, "mm", 0);

            string rainAdvice = BuildRainAdvice(curCode, allHours, allDays, localNow);
            string rainShortTag = BuildRainShortTag(curCode, allHours);
            string clothingAdvice = BuildClothingAdvice(curFeels ?? curTemp, todayHigh, todayLow, curCode, curWind, allHours);
            string sunCountdown = BuildSunCountdown(todayRise, todaySet, allDays, localNow);

            return new Dictionary<string, object>
            {
                { "offline", offline },
                { "timezone", tzName },
                { "utcOffsetSeconds", utcOffsetSec },
                { "localTime", localNow.ToString("HH:mm") },
                { "localDate", localNow.ToString("yyyy-MM-dd") },
                { "location", loc.ToMap() },
                { "current", new Dictionary<string, object>
                    {
                        { "time", curTimeStr },
                        { "temp", curTemp },
                        { "feels", curFeels },
                        { "humidity", curHum },
                        { "wind", curWind },
                        { "code", curCode },
                        { "desc", DescribeCode(curCode) },
                        { "icon", IconOf(curCode, curIsDay) },
                        { "isDay", curIsDay },
                        { "high", todayHigh },
                        { "low", todayLow },
                        { "pop", todayPop ?? 0 },
                        { "sunrise", ExtractClock(todayRise) },
                        { "sunset", ExtractClock(todaySet) },
                        { "rain24mm", Math.Round(rain24Total, 1) }
                    }
                },
                { "rainAdvice", rainAdvice },
                { "rainShortTag", rainShortTag },
                { "clothingAdvice", clothingAdvice },
                { "sunCountdown", sunCountdown },
                { "hourly", allHours },
                { "daily", allDays }
            };
        }

        private static string ExtractClock(string iso)
        {
            if (string.IsNullOrWhiteSpace(iso)) return "—";
            DateTime dt;
            if (DateTime.TryParse(iso, CultureInfo.InvariantCulture, DateTimeStyles.None, out dt))
                return dt.ToString("HH:mm");
            return "—";
        }

        public static bool IsWetCode(int c)
        {
            return (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
        }

        public static string DescribeCode(int c)
        {
            if (c < 0) return "暂无数据";
            if (c == 0) return "晴";
            if (c == 1) return "晴间多云";
            if (c == 2) return "多云";
            if (c == 3) return "阴";
            if (c < 50) return "雾";
            if (c == 51) return "微雨";
            if (c == 53) return "毛毛雨";
            if (c == 55) return "密毛毛雨";
            if (c == 61) return "小雨";
            if (c == 63) return "中雨";
            if (c == 65) return "大雨";
            if (c == 66 || c == 67) return "冻雨";
            if (c < 70) return "雨";
            if (c < 80) return "雪";
            if (c == 80) return "小阵雨";
            if (c == 81) return "中阵雨";
            if (c == 82) return "强阵雨";
            if (c < 85) return "阵雨";
            if (c < 90) return "阵雪";
            return "雷雨";
        }

        public static string IconOf(int c, bool isDay)
        {
            if (c == 0) return isDay ? "sun" : "moon";
            if (c == 1 || c == 2) return isDay ? "partly" : "cloudy";
            if (c == 3 || c == 45 || c == 48) return "cloudy";
            if (c >= 71 && c <= 77 || c == 85 || c == 86) return "snow";
            if (c >= 95) return "storm";
            if (IsWetCode(c)) return "rain";
            return isDay ? "partly" : "cloudy";
        }

        private static string BuildRainShortTag(int curCode, List<Dictionary<string, object>> hours)
        {
            if (IsWetCode(curCode)) return "正在下雨";
            foreach (var h in hours)
            {
                int code = JsonHelper.Int(h, "code", -1);
                double pop = JsonHelper.Double(h, "pop", 0);
                if (IsWetCode(code) || pop >= 55)
                {
                    return JsonHelper.Str(h, "label") + "有雨";
                }
            }
            return "无雨";
        }

        private static string BuildRainAdvice(int curCode, List<Dictionary<string, object>> hours, List<Dictionary<string, object>> days, DateTime now)
        {
            bool curWet = IsWetCode(curCode);
            Dictionary<string, object> start = null;
            if (curWet && hours.Count > 0) start = hours[0];
            else
            {
                foreach (var h in hours)
                {
                    if (IsWetCode(JsonHelper.Int(h, "code", -1)) || JsonHelper.Double(h, "pop", 0) >= 60)
                    {
                        start = h;
                        break;
                    }
                }
            }

            if (start == null)
            {
                // 看看未来 7 天哪天有雨给个贴心预告
                foreach (var d in days.Skip(1).Take(6))
                {
                    if (JsonHelper.Double(d, "pop", 0) >= 55 || IsWetCode(JsonHelper.Int(d, "code", -1)))
                    {
                        return "未来 24 小时无雨；" + JsonHelper.Str(d, "weekday") + "（" + JsonHelper.Str(d, "shortDate") + "）降水概率 " + Math.Round(JsonHelper.Double(d, "pop", 0)) + "%，届时记得带伞。";
                    }
                }
                return "未来 24 小时暂未预报降雨，出门无需带伞。";
            }

            DateTime startTime;
            DateTime.TryParse(JsonHelper.Str(start, "time"), CultureInfo.InvariantCulture, DateTimeStyles.None, out startTime);
            Dictionary<string, object> stop = null;
            bool afterStart = false;
            foreach (var h in hours)
            {
                if (object.ReferenceEquals(h, start)) { afterStart = true; continue; }
                if (!afterStart) continue;
                if (!IsWetCode(JsonHelper.Int(h, "code", -1)) && JsonHelper.Double(h, "pop", 0) < 40)
                {
                    stop = h;
                    break;
                }
            }

            string onset = curWet
                ? "当前可能正在下雨"
                : (startTime.Date == now.Date ? "今天 " : "明天 ") + startTime.ToString("HH:mm") + " 起可能有雨";
            string ending = stop == null
                ? "24 小时内暂未见明显转晴，请随身带伞。"
                : (DateTime.Parse(JsonHelper.Str(stop, "time"), CultureInfo.InvariantCulture).Date == now.Date ? "今天 " : "明天 ") +
                  DateTime.Parse(JsonHelper.Str(stop, "time"), CultureInfo.InvariantCulture).ToString("HH:mm") + " 前后雨势减弱转无雨。";
            return onset + "；" + ending;
        }

        private static string BuildClothingAdvice(double? feels, double? hi, double? lo, int code, double? wind, List<Dictionary<string, object>> hours)
        {
            if (!feels.HasValue) return "获取完整体感数据后提供穿衣建议。";
            double t = feels.Value;
            string s = t >= 28 ? "短袖、轻薄透气衣物"
                     : t >= 23 ? "短袖或薄长袖"
                     : t >= 18 ? "长袖，随身带薄外套"
                     : t >= 12 ? "长袖配外套或针织衫"
                     : t >= 5 ? "厚外套或大衣，注意保暖"
                     : "羽绒服或厚冬衣，搭配围巾";

            if (hi.HasValue && lo.HasValue && (hi.Value - lo.Value) >= 8)
            {
                s += "；昼夜温差约 " + Math.Round(hi.Value - lo.Value) + "°，早晚加一层";
            }

            bool wetSoon = IsWetCode(code) || hours.Any(h => IsWetCode(JsonHelper.Int(h, "code", -1)) || JsonHelper.Double(h, "pop", 0) >= 55);
            if (wetSoon) s += "；带伞、注意防滑";
            else if (wind.HasValue && wind.Value >= 6) s += "；风力较大选防风外层";

            return s + "。";
        }

        private static string BuildSunCountdown(string riseIso, string setIso, List<Dictionary<string, object>> days, DateTime now)
        {
            DateTime rise, set;
            if (!DateTime.TryParse(riseIso, CultureInfo.InvariantCulture, DateTimeStyles.None, out rise) ||
                !DateTime.TryParse(setIso, CultureInfo.InvariantCulture, DateTimeStyles.None, out set))
            {
                return "";
            }
            if (now < rise)
            {
                var sp = rise - now;
                return "距日出 " + (int)sp.TotalHours + "h" + sp.Minutes.ToString("00") + "m";
            }
            if (now < set)
            {
                var sp = set - now;
                return "距日落 " + (int)sp.TotalHours + "h" + sp.Minutes.ToString("00") + "m";
            }
            if (days.Count > 1)
            {
                string nextRiseClock = JsonHelper.Str(days[1], "sunrise");
                DateTime nextRise;
                if (DateTime.TryParse(now.Date.AddDays(1).ToString("yyyy-MM-dd") + " " + nextRiseClock, out nextRise))
                {
                    var sp = nextRise - now;
                    return "距明天日出 " + (int)sp.TotalHours + "h" + sp.Minutes.ToString("00") + "m";
                }
            }
            return "今日已日落";
        }
    }
}
