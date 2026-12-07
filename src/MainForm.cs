using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace TotoSunny
{
    public class MainForm : Form
    {
        [StructLayout(LayoutKind.Sequential)]
        private struct WINDOWPOS
        {
            public IntPtr hwnd;
            public IntPtr hwndInsertAfter;
            public int x;
            public int y;
            public int cx;
            public int cy;
            public uint flags;
        }

        [DllImport("user32.dll")]
        private static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int x, int y, int cx, int cy, uint uFlags);

        [DllImport("user32.dll")]
        private static extern bool ReleaseCapture();

        [DllImport("user32.dll")]
        private static extern IntPtr SendMessage(IntPtr hWnd, int msg, IntPtr wParam, IntPtr lParam);

        [DllImport("user32.dll")]
        private static extern bool DestroyIcon(IntPtr hIcon);

        [DllImport("dwmapi.dll")]
        private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

        [StructLayout(LayoutKind.Sequential)]
        private struct POINT { public int X, Y; }

        [StructLayout(LayoutKind.Sequential)]
        private struct MINMAXINFO
        {
            public POINT ptReserved, ptMaxSize, ptMaxPosition, ptMinTrackSize, ptMaxTrackSize;
        }

        private const int DWMWA_WINDOW_CORNER_PREFERENCE = 33;
        private const int DWMWCP_ROUND = 2;
        private const int WM_GETMINMAXINFO = 0x0024;
        private const int WM_WINDOWPOSCHANGING = 0x0046;
        private const int WM_DISPLAYCHANGE = 0x007E;
        private const int WM_SETTINGCHANGE = 0x001A;
        private const uint SWP_NOSIZE = 0x0001;
        private const uint SWP_NOMOVE = 0x0002;
        private const uint SWP_NOACTIVATE = 0x0010;
        private static readonly IntPtr HWND_BOTTOM = new IntPtr(1);

        private readonly AppSettings settings;
        private readonly GoogleService google;
        private readonly LocalCalendarService localCalendar;
        private readonly CancellationTokenSource lifetimeCts = new CancellationTokenSource();
        private readonly WebView2 webView;
        private readonly NotifyIcon tray;
        private readonly ContextMenuStrip trayMenu;
        private readonly ToolStripMenuItem trayStartupItem;
        private readonly System.Windows.Forms.Timer backgroundTimer;
        private readonly System.Windows.Forms.Timer suspendTimer;

        private Icon dynamicTrayIcon;
        private bool webReady;
        private bool closing;
        private bool applyingBounds;
        private bool userResizing;
        private int currentDesiredLogicalHeight;
        private int currentTzOffsetSeconds = 32400;
        private string currentIanaTz = "Asia/Tokyo";
        private DateTime lastAutoRefreshUtc = DateTime.MinValue;

        public MainForm()
        {
            AppPaths.EnsureCreated();
            settings = AppSettings.Load();
            google = new GoogleService();
            localCalendar = new LocalCalendarService();
            currentDesiredLogicalHeight = settings.BaseLogicalHeight;

            Text = "TotoSunny";
            AutoScaleMode = AutoScaleMode.None;
            FormBorderStyle = FormBorderStyle.None;
            StartPosition = FormStartPosition.Manual;
            ShowInTaskbar = false;
            TopMost = false;
            BackColor = ResolveThemeBgColor();
            DoubleBuffered = true;

            try
            {
                string icoPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "weather.ico");
                if (File.Exists(icoPath)) Icon = new Icon(icoPath);
            }
            catch { }

            webView = new WebView2
            {
                Dock = DockStyle.Fill,
                DefaultBackgroundColor = ResolveThemeBgColor()
            };
            Controls.Add(webView);

            // 隐藏到托盘 8 秒后休眠 WebView2 以大幅降低内存占用
            suspendTimer = new System.Windows.Forms.Timer { Interval = 8000 };
            suspendTimer.Tick += async (s, e) =>
            {
                suspendTimer.Stop();
                if (!Visible && webReady && !closing && webView != null && !webView.IsDisposed && webView.CoreWebView2 != null)
                {
                    try { await webView.CoreWebView2.TrySuspendAsync(); } catch { }
                }
            };

            // 系统托盘
            trayMenu = new ContextMenuStrip();
            trayMenu.Items.Add("显示 TotoSunny", null, (s, e) => RestoreWindow());
            trayMenu.Items.Add("立即刷新数据", null, (s, e) => PostEventToWeb("triggerRefresh", new Dictionary<string, object>()));
            trayMenu.Items.Add(new ToolStripSeparator());
            trayStartupItem = new ToolStripMenuItem("登录后延迟 45 秒启动");
            trayStartupItem.Click += (s, e) =>
            {
                try
                {
                    bool next = !StartupManager.Enabled();
                    StartupManager.Set(next);
                    trayStartupItem.Checked = next;
                    PostEventToWeb("settingsUpdated", settings.ToMap());
                }
                catch (Exception ex)
                {
                    MessageBox.Show("无法修改开机启动：" + ex.Message, "TotoSunny");
                }
            };
            trayMenu.Items.Add(trayStartupItem);
            trayMenu.Items.Add("最小化到托盘", null, (s, e) => Hide());
            trayMenu.Items.Add("退出", null, (s, e) => Close());
            trayMenu.Opening += (s, e) => { trayStartupItem.Checked = StartupManager.Enabled(); };

            tray = new NotifyIcon
            {
                Icon = Icon ?? SystemIcons.Application,
                Text = "TotoSunny · 桌面日历与全球天气",
                Visible = true,
                ContextMenuStrip = trayMenu
            };
            tray.MouseClick += (s, e) =>
            {
                if (e.Button == MouseButtons.Left) RestoreWindow();
            };

            ApplyWindowBounds(currentDesiredLogicalHeight);

            backgroundTimer = new System.Windows.Forms.Timer { Interval = 60 * 1000 };
            backgroundTimer.Tick += (s, e) =>
            {
                if (closing || !webReady) return;
                if ((DateTime.UtcNow - lastAutoRefreshUtc) >= TimeSpan.FromMinutes(15))
                {
                    lastAutoRefreshUtc = DateTime.UtcNow;
                    PostEventToWeb("backgroundTick", new Dictionary<string, object>());
                }
            };

            Shown += async (s, e) =>
            {
                ApplyRoundedCorners();
                if (settings.KeepBottomDesktop) LowerToDesktop();
                await InitWebViewAsync();
                backgroundTimer.Start();
            };

            LocationChanged += (s, e) =>
            {
                if (applyingBounds || userResizing || closing) return;
                if (settings.LockTopRight)
                {
                    ApplyWindowBounds(currentDesiredLogicalHeight);
                }
                else
                {
                    settings.CustomX = Left;
                    settings.CustomY = Top;
                    settings.Save();
                }
            };

            VisibleChanged += (s, e) =>
            {
                if (closing) return;
                if (!Visible)
                {
                    suspendTimer.Stop();
                    suspendTimer.Start();
                }
                else
                {
                    suspendTimer.Stop();
                    if (webReady && webView != null && !webView.IsDisposed && webView.CoreWebView2 != null)
                    {
                        try { webView.CoreWebView2.Resume(); } catch { }
                    }
                }
            };

            FormClosing += (s, e) =>
            {
                closing = true;
                lifetimeCts.Cancel();
            };

            FormClosed += (s, e) =>
            {
                settings.Save();
                backgroundTimer.Dispose();
                suspendTimer.Dispose();
                tray.Visible = false;
                tray.Dispose();
                trayMenu.Dispose();
                if (dynamicTrayIcon != null) dynamicTrayIcon.Dispose();
                lifetimeCts.Dispose();
            };
        }

        private bool IsSystemDarkTheme()
        {
            try
            {
                object val = Microsoft.Win32.Registry.GetValue(
                    @"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize",
                    "AppsUseLightTheme", 1);
                return val != null && Convert.ToInt32(val) == 0;
            }
            catch { return false; }
        }

        private Color ResolveThemeBgColor()
        {
            bool dark = settings != null && (settings.Theme == "dark" || (settings.Theme == "system" && IsSystemDarkTheme()));
            return dark ? Color.FromArgb(15, 23, 42) : Color.White;
        }

        private void ApplyThemeSurface()
        {
            Color bg = ResolveThemeBgColor();
            BackColor = bg;
            if (webView != null && !webView.IsDisposed) webView.DefaultBackgroundColor = bg;
        }

        protected override CreateParams CreateParams
        {
            get
            {
                var cp = base.CreateParams;
                cp.ExStyle |= 0x00000080; // WS_EX_TOOLWINDOW：不出现在任务栏与 Alt+Tab
                return cp;
            }
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == WM_GETMINMAXINFO && m.LParam != IntPtr.Zero)
            {
                var info = (MINMAXINFO)Marshal.PtrToStructure(m.LParam, typeof(MINMAXINFO));
                float scale = GetDpiScale();
                info.ptMinTrackSize.X = (int)(540 * scale);
                info.ptMinTrackSize.Y = (int)(540 * scale);
                Marshal.StructureToPtr(info, m.LParam, false);
                return;
            }
            if (m.Msg == WM_WINDOWPOSCHANGING && m.LParam != IntPtr.Zero && !closing && settings != null && settings.KeepBottomDesktop)
            {
                var pos = (WINDOWPOS)Marshal.PtrToStructure(m.LParam, typeof(WINDOWPOS));
                if ((pos.flags & 0x0004) == 0)
                {
                    pos.hwndInsertAfter = HWND_BOTTOM;
                    Marshal.StructureToPtr(pos, m.LParam, false);
                }
            }
            base.WndProc(ref m);
            if ((m.Msg == WM_DISPLAYCHANGE || m.Msg == WM_SETTINGCHANGE) && IsHandleCreated && !closing)
            {
                BeginInvoke((Action)(() =>
                {
                    ApplyThemeSurface();
                    ApplyWindowBounds(currentDesiredLogicalHeight);
                    if (settings.KeepBottomDesktop) LowerToDesktop();
                    PostEventToWeb("systemThemeChanged", new Dictionary<string, object> { { "isSystemDark", IsSystemDarkTheme() } });
                }));
            }
        }

        private float GetDpiScale()
        {
            try
            {
                using (var g = CreateGraphics())
                {
                    return Math.Max(1.0f, g.DpiX / 96.0f);
                }
            }
            catch
            {
                return 1.0f;
            }
        }

        private void ApplyRoundedCorners()
        {
            if (!IsHandleCreated) return;
            try
            {
                int pref = DWMWCP_ROUND;
                DwmSetWindowAttribute(Handle, DWMWA_WINDOW_CORNER_PREFERENCE, ref pref, sizeof(int));
            }
            catch { }
        }

        private void LowerToDesktop()
        {
            if (!IsHandleCreated || closing) return;
            SetWindowPos(Handle, HWND_BOTTOM, 0, 0, 0, 0, SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE);
        }

        public void RestoreWindow()
        {
            if (closing) return;
            if (!Visible) Show();
            if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal;
            ApplyWindowBounds(currentDesiredLogicalHeight);
            if (settings.KeepBottomDesktop) LowerToDesktop();
            else Activate();
        }

        private void ApplyWindowBounds(int desiredLogicalHeight)
        {
            if (closing) return;
            applyingBounds = true;
            try
            {
                float scale = GetDpiScale();
                var area = Screen.PrimaryScreen.WorkingArea;
                int margin = (int)Math.Round(16 * scale);
                int maxPhysW = area.Width - margin * 2;
                int maxPhysH = area.Height - margin * 2;

                int physW = Math.Min(maxPhysW, Math.Max((int)(540 * scale), (int)Math.Round(settings.LogicalWidth * scale)));
                int targetLogH = settings.AutoExpandHeight ? desiredLogicalHeight : settings.BaseLogicalHeight;
                int physH = Math.Min(maxPhysH, Math.Max((int)(540 * scale), (int)Math.Round(targetLogH * scale)));

                int x, y;
                if (settings.LockTopRight || settings.CustomX == int.MinValue || settings.CustomY == int.MinValue)
                {
                    x = area.Right - physW - margin;
                    y = area.Top + margin;
                }
                else
                {
                    x = Math.Max(area.Left, Math.Min(area.Right - physW, settings.CustomX));
                    y = Math.Max(area.Top, Math.Min(area.Bottom - physH, settings.CustomY));
                }

                currentDesiredLogicalHeight = desiredLogicalHeight;

                if (IsHandleCreated)
                {
                    IntPtr zOrder = settings.KeepBottomDesktop ? HWND_BOTTOM : IntPtr.Zero;
                    uint flags = SWP_NOACTIVATE | (settings.KeepBottomDesktop ? 0u : 0x0004u);
                    SetWindowPos(Handle, zOrder, x, y, physW, physH, flags);
                }
                else
                {
                    SetBounds(x, y, physW, physH);
                }
            }
            finally
            {
                applyingBounds = false;
            }
        }

        private async Task InitWebViewAsync()
        {
            try
            {
                var env = await CoreWebView2Environment.CreateAsync(null, AppPaths.WebViewProfileDir);
                await webView.EnsureCoreWebView2Async(env);
                var core = webView.CoreWebView2;

                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.IsZoomControlEnabled = false;
                core.Settings.AreBrowserAcceleratorKeysEnabled = false;
                core.Settings.IsStatusBarEnabled = false;
                core.Settings.AreDevToolsEnabled = false;

                string webDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "web");
                core.SetVirtualHostNameToFolderMapping("totosunny.local", webDir, CoreWebView2HostResourceAccessKind.Allow);
                Directory.CreateDirectory(AppPaths.Live2DDir);
                core.SetVirtualHostNameToFolderMapping("live2d.totosunny.local", AppPaths.Live2DDir, CoreWebView2HostResourceAccessKind.Allow);

                core.WebMessageReceived += OnWebMessageReceived;
                core.NewWindowRequested += (s, args) =>
                {
                    args.Handled = true;
                    OpenExternalUrl(args.Uri);
                };

                webReady = true;
                lastAutoRefreshUtc = DateTime.UtcNow;
                core.Navigate("https://totosunny.local/index.html");
            }
            catch (Exception ex)
            {
                MessageBox.Show("WebView2 初始化失败：" + ex.Message + "\r\n请确认系统已安装 Microsoft Edge WebView2 Runtime。", "TotoSunny");
            }
        }

        private void PostEventToWeb(string eventName, object payload)
        {
            if (!webReady || closing || webView.IsDisposed || webView.CoreWebView2 == null) return;
            try
            {
                string json = JsonHelper.Serialize(new Dictionary<string, object>
                {
                    { "type", "event" },
                    { "event", eventName },
                    { "payload", payload }
                });
                if (InvokeRequired) BeginInvoke((Action)(() => PostRawMessage(json)));
                else PostRawMessage(json);
            }
            catch { }
        }

        private void PostResponse(string id, bool ok, object data, string error)
        {
            if (!webReady || closing || webView.IsDisposed || webView.CoreWebView2 == null) return;
            string json = JsonHelper.Serialize(new Dictionary<string, object>
            {
                { "type", "response" },
                { "id", id },
                { "ok", ok },
                { "data", data },
                { "error", error }
            });
            if (InvokeRequired) BeginInvoke((Action)(() => PostRawMessage(json)));
            else PostRawMessage(json);
        }

        private void PostRawMessage(string json)
        {
            try
            {
                if (webReady && !closing && !webView.IsDisposed && webView.CoreWebView2 != null)
                {
                    webView.CoreWebView2.PostWebMessageAsJson(json);
                }
            }
            catch { }
        }

        private async void OnWebMessageReceived(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            string id = "";
            try
            {
                var req = JsonHelper.ParseObject(e.WebMessageAsJson);
                id = JsonHelper.Str(req, "id");
                string action = JsonHelper.Str(req, "action");
                var payload = JsonHelper.Dict(req.ContainsKey("payload") ? req["payload"] : null);

                object result = await HandleActionAsync(action, payload);
                PostResponse(id, true, result, null);
            }
            catch (Exception ex)
            {
                PostResponse(id, false, null, ex.Message);
            }
        }

        private async Task<object> HandleActionAsync(string action, Dictionary<string, object> p)
        {
            switch (action)
            {
                case "bootstrap":
                    {
                        float scale = GetDpiScale();
                        var area = Screen.PrimaryScreen.WorkingArea;
                        int maxLogicalHeight = (int)Math.Floor((area.Height - 32 * scale) / scale);
                        var cachedWeather = WeatherService.LoadCached(settings.CurrentLocation);
                        if (cachedWeather != null) UpdateWeatherMetadata(cachedWeather);
                        var calSnap = google.Connected ? google.LoadCachedSnapshot() : BuildLocalSnapshot();
                        var relCfg = UpdateService.LoadConfig();
                        return new Dictionary<string, object>
                        {
                            { "settings", settings.ToMap() },
                            { "isSystemDark", IsSystemDarkTheme() },
                            { "maxLogicalHeight", maxLogicalHeight },
                            { "weather", cachedWeather },
                            { "calendar", calSnap },
                            { "googleConfigured", google.Configured },
                            { "googleConnected", google.Connected },
                            { "appVersion", relCfg.Version },
                            { "platform", "win32" },
                            { "updateConfigured", relCfg.IsConfigured }
                        };
                    }

                case "fetchWeather":
                    {
                        bool forceJma = JsonHelper.Bool(p, "forceJma", false);
                        LocationItem targetLoc = p.ContainsKey("location") && p["location"] is Dictionary<string, object>
                            ? LocationItem.FromMap((Dictionary<string, object>)p["location"])
                            : settings.CurrentLocation;
                        var forecast = await WeatherService.FetchForecastAsync(targetLoc, forceJma);
                        string resolvedTz = JsonHelper.Str(forecast, "timezone");
                        if (!string.IsNullOrWhiteSpace(resolvedTz) && resolvedTz != "auto")
                        {
                            bool changed = false;
                            if (settings.CurrentLocation != null && settings.CurrentLocation.Id == targetLoc.Id && settings.CurrentLocation.Timezone != resolvedTz)
                            {
                                settings.CurrentLocation.Timezone = resolvedTz;
                                changed = true;
                            }
                            foreach (var sl in settings.SavedLocations)
                            {
                                if (sl.Id == targetLoc.Id && sl.Timezone != resolvedTz)
                                {
                                    sl.Timezone = resolvedTz;
                                    changed = true;
                                }
                            }
                            if (changed) settings.Save();
                        }
                        if (settings.CurrentLocation != null && settings.CurrentLocation.Id == targetLoc.Id)
                        {
                            UpdateWeatherMetadata(forecast);
                        }
                        return forecast;
                    }

                case "searchLocations":
                    {
                        string q = JsonHelper.Str(p, "query");
                        return await WeatherService.SearchLocationsAsync(q);
                    }

                case "setLocation":
                    {
                        // 极速切换：不阻塞等待网络，保留已有收藏顺序，立即返回本地磁盘缓存
                        var loc = LocationItem.FromMap(JsonHelper.Dict(p.ContainsKey("location") ? p["location"] : p));
                        var existing = settings.SavedLocations.FirstOrDefault(x => x.Id == loc.Id);
                        if (existing != null)
                        {
                            loc = existing;
                        }
                        else
                        {
                            settings.SavedLocations.Add(loc);
                            if (settings.SavedLocations.Count > 16)
                                settings.SavedLocations = settings.SavedLocations.Take(16).ToList();
                        }
                        settings.CurrentLocation = loc;
                        settings.Save();

                        var cached = WeatherService.LoadCached(loc);
                        if (cached != null) UpdateWeatherMetadata(cached);
                        return new Dictionary<string, object>
                        {
                            { "settings", settings.ToMap() },
                            { "weather", cached }
                        };
                    }

                case "reorderSavedLocations":
                    {
                        var ids = JsonHelper.List(p, "ids").Select(x => x == null ? "" : x.ToString()).Where(x => x != "").ToList();
                        if (ids.Count > 0)
                        {
                            var byId = settings.SavedLocations.ToDictionary(x => x.Id, StringComparer.Ordinal);
                            var next = new List<LocationItem>();
                            foreach (var lid in ids)
                            {
                                LocationItem item;
                                if (byId.TryGetValue(lid, out item))
                                {
                                    next.Add(item);
                                    byId.Remove(lid);
                                }
                            }
                            foreach (var rest in byId.Values) next.Add(rest);
                            settings.SavedLocations = next;
                            settings.Save();
                        }
                        return settings.ToMap();
                    }

                case "removeSavedLocation":
                    {
                        string locId = JsonHelper.Str(p, "id");
                        if (settings.SavedLocations.Count > 1)
                        {
                            settings.SavedLocations = settings.SavedLocations.Where(x => x.Id != locId).ToList();
                            settings.Save();
                        }
                        return settings.ToMap();
                    }

                case "syncGoogle":
                    {
                        int year = JsonHelper.Int(p, "year", DateTime.Now.Year);
                        int month = JsonHelper.Int(p, "month", DateTime.Now.Month);
                        var snap = google.Connected
                            ? await google.SyncAllAsync(year, month, currentTzOffsetSeconds)
                            : BuildLocalSnapshot();
                        await MergeIcsFeedsIntoSnapshotAsync(snap);
                        return snap;
                    }

                case "addIcsFeed":
                    {
                        string name = JsonHelper.Str(p, "name").Trim();
                        string url = JsonHelper.Str(p, "url").Trim();
                        string color = JsonHelper.Str(p, "color", "#7c3aed");
                        if (url.StartsWith("webcal://", StringComparison.OrdinalIgnoreCase))
                            url = "https://" + url.Substring("webcal://".Length);
                        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(url))
                            throw new Exception("请填写订阅名称和日历链接。");
                        if (!url.StartsWith("http://", StringComparison.OrdinalIgnoreCase) && !url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
                            throw new Exception("请粘贴 https:// 或 webcal:// 开头的日历订阅链接。");
                        var feed = new IcsFeedItem
                        {
                            Id = "ics-" + Guid.NewGuid().ToString("N").Substring(0, 8),
                            Name = name,
                            Url = url,
                            Color = color
                        };
                        var icsEvents = await LocalCalendarService.FetchIcsFeedsAsync(new List<IcsFeedItem> { feed }, currentTzOffsetSeconds);
                        settings.IcsFeeds.Add(feed);
                        settings.Save();
                        return new Dictionary<string, object>
                        {
                            { "settings", settings.ToMap() },
                            { "feed", feed.ToMap() },
                            { "events", icsEvents }
                        };
                    }

                case "importIcsFile":
                    {
                        string selectedFile = null;
                        using (var dlg = new OpenFileDialog
                        {
                            Filter = "日历文件 (*.ics)|*.ics|所有文件 (*.*)|*.*",
                            Title = "选择要导入的 .ics 日历或课表文件"
                        })
                        {
                            if (dlg.ShowDialog(this) == DialogResult.OK) selectedFile = dlg.FileName;
                        }
                        if (string.IsNullOrEmpty(selectedFile))
                            return new Dictionary<string, object> { { "cancelled", true } };

                        string calName = JsonHelper.Str(p, "name");
                        string color = JsonHelper.Str(p, "color", "#7c3aed");
                        var imported = localCalendar.ImportIcsFile(selectedFile, calName, color, currentTzOffsetSeconds);
                        imported["cancelled"] = false;
                        return imported;
                    }

                case "removeIcsFeed":
                    {
                        string feedId = JsonHelper.Str(p, "id");
                        settings.IcsFeeds = settings.IcsFeeds.Where(x => x.Id != feedId).ToList();
                        settings.Save();
                        return settings.ToMap();
                    }

                case "importGoogleCredentials":
                    {
                        string selectedFile = null;
                        using (var dlg = new OpenFileDialog { Filter = "Google 桌面应用凭据 JSON|*.json", Title = "选择 Google OAuth 桌面应用凭据文件" })
                        {
                            if (dlg.ShowDialog(this) == DialogResult.OK) selectedFile = dlg.FileName;
                        }
                        if (string.IsNullOrEmpty(selectedFile)) return new Dictionary<string, object> { { "cancelled", true } };
                        google.ImportCredentials(selectedFile);
                        return new Dictionary<string, object> { { "cancelled", false }, { "configured", google.Configured }, { "connected", google.Connected } };
                    }

                case "loginGoogle":
                    {
                        await google.LoginAsync(lifetimeCts.Token);
                        int year = JsonHelper.Int(p, "year", DateTime.Now.Year);
                        int month = JsonHelper.Int(p, "month", DateTime.Now.Month);
                        var snap = await google.SyncAllAsync(year, month, currentTzOffsetSeconds);
                        await MergeIcsFeedsIntoSnapshotAsync(snap);
                        return snap;
                    }

                case "disconnectGoogle":
                    {
                        google.Disconnect();
                        try { if (File.Exists(AppPaths.CalendarCacheFile)) File.Delete(AppPaths.CalendarCacheFile); } catch { }
                        var localSnap = BuildLocalSnapshot();
                        await MergeIcsFeedsIntoSnapshotAsync(localSnap);
                        return localSnap;
                    }

                case "saveEvent":
                    if (!google.Connected || JsonHelper.Bool(p, "isLocal", false))
                        return localCalendar.SaveEvent(p);
                    return await google.SaveEventAsync(p, currentTzOffsetSeconds, currentIanaTz);

                case "deleteEvent":
                    if (!google.Connected || JsonHelper.Bool(p, "isLocal", false))
                    {
                        localCalendar.DeleteEvent(JsonHelper.Str(p, "id"));
                        return new Dictionary<string, object> { { "deleted", true } };
                    }
                    await google.DeleteEventAsync(JsonHelper.Str(p, "calendarId"), JsonHelper.Str(p, "id"), JsonHelper.Str(p, "etag"));
                    return new Dictionary<string, object> { { "deleted", true } };

                case "createCalendar":
                    if (!google.Connected) return localCalendar.CreateCalendar(JsonHelper.Str(p, "name"));
                    return await google.CreateCalendarAsync(JsonHelper.Str(p, "name"), currentIanaTz);

                case "renameCalendar":
                    if (!google.Connected || JsonHelper.Bool(p, "isLocal", false))
                    {
                        localCalendar.RenameCalendar(JsonHelper.Str(p, "id"), JsonHelper.Str(p, "name"));
                        return new Dictionary<string, object> { { "renamed", true } };
                    }
                    await google.RenameCalendarAsync(JsonHelper.Str(p, "id"), JsonHelper.Str(p, "role"), JsonHelper.Str(p, "name"));
                    return new Dictionary<string, object> { { "renamed", true } };

                case "updateCalendarColor":
                    {
                        string customHex = JsonHelper.Str(p, "customHex");
                        string calId = JsonHelper.Str(p, "id");
                        if (calId.StartsWith("ics-"))
                        {
                            string hex = !string.IsNullOrWhiteSpace(customHex) ? customHex : "#7c3aed";
                            var feed = settings.IcsFeeds.FirstOrDefault(x => x.Id == calId);
                            if (feed != null) { feed.Color = hex; settings.Save(); }
                            return new Dictionary<string, object> { { "color", hex } };
                        }
                        if (!google.Connected || JsonHelper.Bool(p, "isLocal", false))
                        {
                            string lhex = localCalendar.UpdateCalendarColor(calId, JsonHelper.Str(p, "colorId"), customHex);
                            return new Dictionary<string, object> { { "color", lhex } };
                        }
                        string bg = await google.UpdateCalendarColorAsync(calId, JsonHelper.Str(p, "colorId"), customHex);
                        return new Dictionary<string, object> { { "color", bg } };
                    }

                case "deleteCalendar":
                    {
                        string calId = JsonHelper.Str(p, "id");
                        string role = JsonHelper.Str(p, "role");
                        bool isPrimary = JsonHelper.Bool(p, "primary", false);
                        if (calId.StartsWith("ics-"))
                        {
                            settings.IcsFeeds = settings.IcsFeeds.Where(x => x.Id != calId).ToList();
                            settings.Save();
                            return new Dictionary<string, object> { { "deleted", true }, { "settings", settings.ToMap() } };
                        }
                        if (!google.Connected || JsonHelper.Bool(p, "isLocal", false))
                        {
                            localCalendar.DeleteCalendar(calId);
                            return new Dictionary<string, object> { { "deleted", true } };
                        }
                        await google.DeleteCalendarAsync(calId, role, isPrimary);
                        return new Dictionary<string, object> { { "deleted", true } };
                    }

                case "saveTask":
                    if (!google.Connected || JsonHelper.Bool(p, "isLocal", false))
                        return localCalendar.SaveTask(p);
                    return await google.SaveTaskAsync(p);

                case "deleteTask":
                    if (!google.Connected || JsonHelper.Bool(p, "isLocal", false))
                    {
                        localCalendar.DeleteTask(JsonHelper.Str(p, "id"));
                        return new Dictionary<string, object> { { "deleted", true } };
                    }
                    await google.DeleteTaskAsync(JsonHelper.Str(p, "listId"), JsonHelper.Str(p, "id"), JsonHelper.Str(p, "etag"));
                    return new Dictionary<string, object> { { "deleted", true } };

                case "setDesiredHeight":
                    {
                        if (userResizing) return new Dictionary<string, object> { { "applied", false } };
                        int h = JsonHelper.Int(p, "height", settings.BaseLogicalHeight);
                        ApplyWindowBounds(h);
                        return new Dictionary<string, object> { { "applied", true } };
                    }

                case "startResize":
                    {
                        string edge = JsonHelper.Str(p, "edge", "bottom-left");
                        int ht = 16; // HTBOTTOMLEFT
                        if (edge == "left") ht = 10;
                        else if (edge == "right") ht = 11;
                        else if (edge == "top") ht = 12;
                        else if (edge == "top-left") ht = 13;
                        else if (edge == "top-right") ht = 14;
                        else if (edge == "bottom") ht = 15;
                        else if (edge == "bottom-left") ht = 16;
                        else if (edge == "bottom-right") ht = 17;

                        userResizing = true;
                        try
                        {
                            ReleaseCapture();
                            SendMessage(Handle, 0x00A1, new IntPtr(ht), IntPtr.Zero);
                            float scale = GetDpiScale();
                            settings.LogicalWidth = Math.Max(540, Math.Min(1400, (int)Math.Round(Width / scale)));
                            settings.BaseLogicalHeight = Math.Max(540, Math.Min(1360, (int)Math.Round(Height / scale)));
                            currentDesiredLogicalHeight = settings.BaseLogicalHeight;
                            if (!settings.LockTopRight)
                            {
                                settings.CustomX = Left;
                                settings.CustomY = Top;
                            }
                            settings.Save();
                        }
                        finally
                        {
                            userResizing = false;
                        }
                        if (settings.LockTopRight) ApplyWindowBounds(settings.BaseLogicalHeight);
                        if (settings.KeepBottomDesktop) LowerToDesktop();
                        return settings.ToMap();
                    }

                case "updateSettings":
                    {
                        if (p.ContainsKey("logicalWidth")) settings.LogicalWidth = Math.Max(540, Math.Min(1400, JsonHelper.Int(p, "logicalWidth", settings.LogicalWidth)));
                        if (p.ContainsKey("baseLogicalHeight"))
                        {
                            settings.BaseLogicalHeight = Math.Max(540, Math.Min(1360, JsonHelper.Int(p, "baseLogicalHeight", settings.BaseLogicalHeight)));
                            currentDesiredLogicalHeight = settings.BaseLogicalHeight;
                        }
                        if (p.ContainsKey("lockTopRight")) settings.LockTopRight = JsonHelper.Bool(p, "lockTopRight", settings.LockTopRight);
                        if (p.ContainsKey("keepBottomDesktop")) settings.KeepBottomDesktop = JsonHelper.Bool(p, "keepBottomDesktop", settings.KeepBottomDesktop);
                        if (p.ContainsKey("autoExpandHeight")) settings.AutoExpandHeight = JsonHelper.Bool(p, "autoExpandHeight", settings.AutoExpandHeight);
                        if (p.ContainsKey("showCellWeather")) settings.ShowCellWeather = JsonHelper.Bool(p, "showCellWeather", settings.ShowCellWeather);
                        if (p.ContainsKey("agendaColumns")) settings.AgendaColumns = JsonHelper.Int(p, "agendaColumns", 1) == 2 ? 2 : 1;
                        if (p.ContainsKey("activeView")) settings.ActiveView = JsonHelper.Str(p, "activeView", "calendar");
                        if (p.ContainsKey("theme")) settings.Theme = JsonHelper.Str(p, "theme", "light");
                        if (p.ContainsKey("holidayMode")) settings.HolidayMode = JsonHelper.Str(p, "holidayMode", "both");
                        if (p.ContainsKey("live2dScale")) settings.Live2DScale = Math.Max(0.45, Math.Min(2.0, JsonHelper.Double(p, "live2dScale", settings.Live2DScale)));
                        if (p.ContainsKey("startupEnabled"))
                        {
                            StartupManager.Set(JsonHelper.Bool(p, "startupEnabled", true));
                        }
                        settings.Save();
                        ApplyThemeSurface();
                        ApplyWindowBounds(currentDesiredLogicalHeight);
                        if (settings.KeepBottomDesktop) LowerToDesktop();
                        return settings.ToMap();
                    }

                case "startDrag":
                    {
                        if (!settings.LockTopRight)
                        {
                            ReleaseCapture();
                            SendMessage(Handle, 0x00A1, new IntPtr(2), IntPtr.Zero); // WM_NCLBUTTONDOWN HTCAPTION
                        }
                        return null;
                    }

                case "minimizeToTray":
                    Hide();
                    return null;

                case "importLive2DModel":
                    {
                        string selectedFile = null;
                        using (var dlg = new OpenFileDialog
                        {
                            Filter = "Live2D 模型 (*.model3.json;*.model.json;*.zip)|*.model3.json;*.model.json;*.zip|所有文件 (*.*)|*.*",
                            Title = "选择 Live2D 模型文件 (.model3.json / .model.json) 或模型压缩包 (.zip)"
                        })
                        {
                            if (dlg.ShowDialog(this) == DialogResult.OK) selectedFile = dlg.FileName;
                        }
                        if (string.IsNullOrEmpty(selectedFile))
                            return new Dictionary<string, object> { { "cancelled", true } };

                        string relPath, modelName;
                        ImportLive2DPackage(selectedFile, out relPath, out modelName);
                        settings.Live2DModelPath = relPath;
                        settings.Live2DModelName = modelName;
                        settings.Save();
                        return new Dictionary<string, object>
                        {
                            { "cancelled", false },
                            { "modelUrl", "https://live2d.totosunny.local/" + relPath },
                            { "modelName", modelName },
                            { "settings", settings.ToMap() }
                        };
                    }

                case "clearLive2DModel":
                    {
                        settings.Live2DModelPath = "";
                        settings.Live2DModelName = "";
                        settings.Save();
                        return new Dictionary<string, object>
                        {
                            { "cleared", true },
                            { "settings", settings.ToMap() }
                        };
                    }

                case "checkForUpdates":
                    return await UpdateService.CheckForUpdatesAsync();

                case "installUpdate":
                    {
                        string dlUrl = JsonHelper.Str(p, "downloadUrl");
                        string assetName = JsonHelper.Str(p, "assetName");
                        var res = await UpdateService.DownloadAndLaunchInstallerAsync(dlUrl, assetName, (pct, rec, tot) =>
                        {
                            try
                            {
                                BeginInvoke((Action)(() =>
                                {
                                    PostEventToWeb("updateProgress", new Dictionary<string, object>
                                    {
                                        { "percent", pct },
                                        { "received", rec },
                                        { "total", tot }
                                    });
                                }));
                            }
                            catch { }
                        });
                        // 安装程序已启动，延迟 400ms 自动退出以便原地覆盖升级并重启
                        var exitTimer = new System.Windows.Forms.Timer { Interval = 450 };
                        exitTimer.Tick += (s, ev) =>
                        {
                            exitTimer.Stop();
                            exitTimer.Dispose();
                            Close();
                        };
                        exitTimer.Start();
                        return res;
                    }

                case "openUrl":
                    OpenExternalUrl(JsonHelper.Str(p, "url"));
                    return null;

                case "quitApp":
                    Close();
                    return null;

                default:
                    throw new Exception("未知操作：" + action);
            }
        }

        private static void ImportLive2DPackage(string selectedFile, out string relativeUrlPath, out string modelName)
        {
            AppPaths.EnsureCreated();
            string stamp = "m_" + DateTime.UtcNow.ToString("yyyyMMddHHmmss");
            string targetDir = Path.Combine(AppPaths.Live2DDir, stamp);
            Directory.CreateDirectory(targetDir);

            string ext = (Path.GetExtension(selectedFile) ?? "").ToLowerInvariant();
            string modelFileFull = null;

            if (ext == ".zip")
            {
                string fullTarget = Path.GetFullPath(targetDir);
                using (var archive = ZipFile.OpenRead(selectedFile))
                {
                    foreach (var entry in archive.Entries)
                    {
                        if (string.IsNullOrEmpty(entry.Name)) continue;
                        string dest = Path.GetFullPath(Path.Combine(fullTarget, entry.FullName));
                        if (!dest.StartsWith(fullTarget, StringComparison.OrdinalIgnoreCase)) continue;
                        Directory.CreateDirectory(Path.GetDirectoryName(dest));
                        entry.ExtractToFile(dest, true);
                    }
                }
                var c3 = Directory.GetFiles(targetDir, "*.model3.json", SearchOption.AllDirectories);
                if (c3.Length > 0) modelFileFull = c3[0];
                else
                {
                    var c2 = Directory.GetFiles(targetDir, "*.model.json", SearchOption.AllDirectories);
                    if (c2.Length > 0) modelFileFull = c2[0];
                }
                if (string.IsNullOrEmpty(modelFileFull))
                {
                    try { Directory.Delete(targetDir, true); } catch { }
                    throw new Exception("压缩包中未找到 .model3.json 或 .model.json 模型入口文件。");
                }
            }
            else if (selectedFile.EndsWith(".model3.json", StringComparison.OrdinalIgnoreCase) || selectedFile.EndsWith(".model.json", StringComparison.OrdinalIgnoreCase))
            {
                string srcDir = Path.GetDirectoryName(selectedFile);
                CopyDirectoryRecursive(srcDir, targetDir);
                modelFileFull = Path.Combine(targetDir, Path.GetFileName(selectedFile));
            }
            else
            {
                try { Directory.Delete(targetDir, true); } catch { }
                throw new Exception("请选择 .model3.json、.model.json 或包含 Live2D 模型的 .zip 压缩包。");
            }

            // 清理旧的 Live2D 模型文件夹，避免占用过多空间
            try
            {
                foreach (var d in Directory.GetDirectories(AppPaths.Live2DDir))
                {
                    if (!string.Equals(Path.GetFullPath(d), Path.GetFullPath(targetDir), StringComparison.OrdinalIgnoreCase))
                    {
                        try { Directory.Delete(d, true); } catch { }
                    }
                }
            }
            catch { }

            string baseFull = Path.GetFullPath(AppPaths.Live2DDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar) + Path.DirectorySeparatorChar;
            string rel = Path.GetFullPath(modelFileFull).Substring(baseFull.Length);
            string[] segs = rel.Split(new[] { Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar }, StringSplitOptions.RemoveEmptyEntries);
            relativeUrlPath = string.Join("/", segs.Select(s => Uri.EscapeDataString(s)).ToArray());

            string fname = Path.GetFileName(modelFileFull);
            modelName = fname.EndsWith(".model3.json", StringComparison.OrdinalIgnoreCase)
                ? fname.Substring(0, fname.Length - ".model3.json".Length)
                : (fname.EndsWith(".model.json", StringComparison.OrdinalIgnoreCase) ? fname.Substring(0, fname.Length - ".model.json".Length) : fname);
            if (string.IsNullOrWhiteSpace(modelName)) modelName = "Live2D 模型";
        }

        private static void CopyDirectoryRecursive(string srcDir, string dstDir)
        {
            Directory.CreateDirectory(dstDir);
            foreach (var file in Directory.GetFiles(srcDir))
            {
                File.Copy(file, Path.Combine(dstDir, Path.GetFileName(file)), true);
            }
            foreach (var sub in Directory.GetDirectories(srcDir))
            {
                string name = Path.GetFileName(sub);
                if (name == ".git" || name == "node_modules") continue;
                CopyDirectoryRecursive(sub, Path.Combine(dstDir, name));
            }
        }

        private Dictionary<string, object> BuildLocalSnapshot()
        {
            var snap = localCalendar.GetSnapshot();
            snap["configured"] = google.Configured;
            snap["connected"] = false;
            snap["isLocalMode"] = true;
            snap["syncedAt"] = DateTime.UtcNow.ToString("o");
            return snap;
        }

        private async Task MergeIcsFeedsIntoSnapshotAsync(Dictionary<string, object> snap)
        {
            if (snap == null || settings.IcsFeeds == null || settings.IcsFeeds.Count == 0) return;
            var icsEvents = await LocalCalendarService.FetchIcsFeedsAsync(settings.IcsFeeds, currentTzOffsetSeconds);

            var cals = JsonHelper.List(snap, "calendars").Select(JsonHelper.Dict).ToList();
            foreach (var f in settings.IcsFeeds)
            {
                if (!cals.Any(c => JsonHelper.Str(c, "id") == f.Id))
                {
                    cals.Add(new Dictionary<string, object>
                    {
                        { "id", f.Id },
                        { "name", f.Name + " (订阅)" },
                        { "role", "reader" },
                        { "color", f.Color },
                        { "primary", false },
                        { "isIcs", true }
                    });
                }
            }
            snap["calendars"] = cals;

            var events = JsonHelper.List(snap, "events").Select(JsonHelper.Dict).ToList();
            events.AddRange(icsEvents);
            snap["events"] = events;
        }

        private void UpdateWeatherMetadata(Dictionary<string, object> forecast)
        {
            if (forecast == null) return;
            currentTzOffsetSeconds = JsonHelper.Int(forecast, "utcOffsetSeconds", 32400);
            currentIanaTz = JsonHelper.Str(forecast, "timezone", "Asia/Tokyo");
            var cur = JsonHelper.Dict(forecast.ContainsKey("current") ? forecast["current"] : null);
            int code = JsonHelper.Int(cur, "code", -1);
            bool isDay = JsonHelper.Bool(cur, "isDay", true);
            string desc = JsonHelper.Str(cur, "desc", "");
            double? temp = JsonHelper.NullableDouble(cur.ContainsKey("temp") ? cur["temp"] : null);
            string locName = settings.CurrentLocation != null ? settings.CurrentLocation.Name : "";

            UpdateTrayIcon(code, isDay, locName, desc, temp);
        }

        private void UpdateTrayIcon(int code, bool isDay, string locName, string desc, double? temp)
        {
            if (closing || IsDisposed) return;
            try
            {
                // 保持 TotoSunny 品牌图标（weather.ico）不被覆盖，仅同步最新天气悬浮提示
                string tip = "TotoSunny · " + locName + " · " + desc + (temp.HasValue ? (" " + Math.Round(temp.Value) + "°") : "");
                tray.Text = tip.Length > 63 ? tip.Substring(0, 63) : tip;
            }
            catch { }
        }

        private static GraphicsPath RoundRect(RectangleF r, float radius)
        {
            var p = new GraphicsPath();
            float d = radius * 2;
            p.AddArc(r.X, r.Y, d, d, 180, 90);
            p.AddArc(r.Right - d, r.Y, d, d, 270, 90);
            p.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
            p.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
            p.CloseFigure();
            return p;
        }

        private static void OpenExternalUrl(string url)
        {
            if (string.IsNullOrWhiteSpace(url)) return;
            try
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch { }
        }
    }
}
