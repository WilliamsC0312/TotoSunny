'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  nativeImage,
  nativeTheme,
  ipcMain,
  dialog,
  shell,
  screen,
  protocol,
  net
} = require('electron');
const { pathToFileURL } = require('url');

const { WeatherService } = require('./weatherService');
const { LocalCalendarService } = require('./localCalendarService');
const { GoogleService } = require('./googleService');
const { UpdateService } = require('./updateService');

// 注册自定义协议，与 Windows WebView2 虚拟域名保持一致的安全上下文与 WebGL2 能力
protocol.registerSchemesAsPrivileged([
  { scheme: 'totosunny-app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
  { scheme: 'totosunny-live2d', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }
]);

const DEFAULT_LOCATION = {
  id: 'jp-tokyo-bunkyo',
  name: '文京区',
  admin1: '东京都',
  country: '日本',
  countryCode: 'JP',
  latitude: 35.7081,
  longitude: 139.7522,
  timezone: 'Asia/Tokyo'
};

let mainWin = null;
let tray = null;
let isQuitting = false;
let settings = null;
let weatherService = null;
let localCalendar = null;
let googleService = null;
let updateService = null;
let dataDir = '';
let live2dDir = '';
let webRoot = '';

function resolveResourcePath(relPacked, relDev) {
  if (app.isPackaged) return path.join(process.resourcesPath, relPacked);
  return path.resolve(__dirname, relDev);
}

function getSettingsPath() {
  return path.join(dataDir, 'settings.json');
}

function loadSettings() {
  const workArea = screen.getPrimaryDisplay().workArea;
  const defW = Math.max(600, Math.min(780, Math.floor(workArea.width * 0.42)));
  const defH = Math.max(620, Math.min(920, workArea.height - 96));

  const defaults = {
    logicalWidth: defW,
    baseLogicalHeight: defH,
    lockTopRight: false,
    keepBottomDesktop: false,
    autoExpandHeight: true,
    showCellWeather: true,
    agendaColumns: 1,
    activeView: 'calendar',
    theme: 'light',
    holidayMode: 'both',
    live2dModelPath: '',
    live2dModelName: '',
    live2dScale: 1.0,
    customX: null,
    customY: null,
    currentLocation: DEFAULT_LOCATION,
    savedLocations: [DEFAULT_LOCATION],
    icsFeeds: []
  };

  try {
    const p = getSettingsPath();
    if (fs.existsSync(p)) {
      const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
      Object.assign(defaults, raw);
    }
  } catch {}

  if (!defaults.currentLocation) defaults.currentLocation = DEFAULT_LOCATION;
  if (!Array.isArray(defaults.savedLocations) || defaults.savedLocations.length === 0) {
    defaults.savedLocations = [defaults.currentLocation];
  }
  if (!Array.isArray(defaults.icsFeeds)) defaults.icsFeeds = [];
  defaults.startupEnabled = Boolean(app.getLoginItemSettings().openAtLogin);
  return defaults;
}

function saveSettings() {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    const copy = { ...settings };
    delete copy.startupEnabled;
    const p = getSettingsPath();
    fs.writeFileSync(p + '.tmp', JSON.stringify(copy, null, 2), 'utf8');
    fs.renameSync(p + '.tmp', p);
  } catch {}
}

function postToWeb(msg) {
  if (mainWin && !mainWin.isDestroyed() && mainWin.webContents) {
    mainWin.webContents.send('totosunny:message', msg);
  }
}

function postResponse(id, ok, data, error) {
  postToWeb({ type: 'response', id, ok, data, error });
}

function postEvent(event, payload) {
  postToWeb({ type: 'event', event, payload });
}

function getTzOffsetSeconds() {
  return -new Date().getTimezoneOffset() * 60;
}

async function buildMergedLocalSnapshot() {
  const snap = localCalendar.getSnapshot();
  const tzOff = getTzOffsetSeconds();
  for (const feed of settings.icsFeeds || []) {
    try {
      const res = await localCalendar.fetchIcsFeed(feed, tzOff);
      snap.calendars.push(res.calendar);
      for (const ev of res.events) snap.events.push(ev);
    } catch {}
  }
  return snap;
}

function positionWindowNearTray() {
  if (!mainWin || mainWin.isDestroyed()) return;
  const workArea = screen.getPrimaryDisplay().workArea;
  const bounds = mainWin.getBounds();
  let x = workArea.x + workArea.width - bounds.width - 18;
  let y = workArea.y + 12;

  if (tray) {
    const tb = tray.getBounds();
    if (tb && tb.width > 0) {
      x = Math.round(tb.x + tb.width / 2 - bounds.width / 2);
      y = Math.round(tb.y + tb.height + 8);
    }
  }

  x = Math.max(workArea.x + 12, Math.min(x, workArea.x + workArea.width - bounds.width - 12));
  y = Math.max(workArea.y + 8, Math.min(y, workArea.y + workArea.height - bounds.height - 12));
  mainWin.setPosition(x, y, false);
}

function toggleWindow(forceShow = false) {
  if (!mainWin || mainWin.isDestroyed()) return;
  if (mainWin.isVisible() && !forceShow) {
    mainWin.hide();
    return;
  }
  if (settings.customX == null || settings.customY == null) {
    positionWindowNearTray();
  }
  mainWin.show();
  mainWin.focus();
}

function importLive2DPackage(selectedFile) {
  fs.mkdirSync(live2dDir, { recursive: true });
  const stamp = 'm_' + Date.now();
  const targetDir = path.join(live2dDir, stamp);
  fs.mkdirSync(targetDir, { recursive: true });

  const ext = path.extname(selectedFile).toLowerCase();
  let modelFile = null;

  const findModel = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        const hit = findModel(full);
        if (hit) return hit;
      } else if (/\.model3?\.json$/i.test(e.name)) {
        return full;
      }
    }
    return null;
  };

  if (ext === '.zip') {
    execFileSync('unzip', ['-qo', selectedFile, '-d', targetDir]);
    modelFile = findModel(targetDir);
    if (!modelFile) {
      fs.rmSync(targetDir, { recursive: true, force: true });
      throw new Error('压缩包中未找到 .model3.json 或 .model.json 模型入口文件。');
    }
  } else if (/\.model3?\.json$/i.test(selectedFile)) {
    const srcFolder = path.dirname(selectedFile);
    fs.cpSync(srcFolder, targetDir, { recursive: true });
    modelFile = path.join(targetDir, path.basename(selectedFile));
  } else {
    throw new Error('请选择 .model3.json、.model.json 或包含模型的 .zip 压缩包。');
  }

  const rel = path.relative(live2dDir, modelFile).split(path.sep).map(encodeURIComponent).join('/');
  const modelName = path.basename(modelFile).replace(/\.model3?\.json$/i, '');
  return { modelUrl: `totosunny-live2d://models/${rel}`, modelName };
}

async function handleAction(action, p = {}) {
  switch (action) {
    case 'bootstrap': {
      const workArea = screen.getPrimaryDisplay().workArea;
      const maxLogicalHeight = Math.max(640, workArea.height - 40);
      const cachedWeather = weatherService.loadCached(settings.currentLocation);
      const calSnap = googleService.connected
        ? (googleService.loadCachedSnapshot() || await buildMergedLocalSnapshot())
        : await buildMergedLocalSnapshot();
      const relCfg = updateService.loadConfig();
      return {
        settings: { ...settings, startupEnabled: Boolean(app.getLoginItemSettings().openAtLogin) },
        isSystemDark: nativeTheme.shouldUseDarkColors,
        maxLogicalHeight,
        weather: cachedWeather,
        calendar: calSnap,
        googleConfigured: googleService.configured,
        googleConnected: googleService.connected,
        appVersion: relCfg.version,
        platform: 'darwin',
        updateConfigured: relCfg.isConfigured
      };
    }

    case 'fetchWeather': {
      const loc = p.location || settings.currentLocation;
      const forecast = await weatherService.fetchForecast(loc, Boolean(p.forceJma));
      if (forecast.timezone && forecast.timezone !== 'auto') {
        let changed = false;
        if (settings.currentLocation && settings.currentLocation.id === loc.id && settings.currentLocation.timezone !== forecast.timezone) {
          settings.currentLocation.timezone = forecast.timezone;
          changed = true;
        }
        for (const sl of settings.savedLocations || []) {
          if (sl.id === loc.id && sl.timezone !== forecast.timezone) {
            sl.timezone = forecast.timezone;
            changed = true;
          }
        }
        if (changed) saveSettings();
      }
      if (tray && settings.currentLocation && settings.currentLocation.id === loc.id) {
        const t = forecast.current && typeof forecast.current.temp === 'number' ? `${Math.round(forecast.current.temp)}°` : '';
        tray.setToolTip(`TotoSunny · ${loc.name} · ${(forecast.current && forecast.current.desc) || ''} ${t}`.trim());
      }
      return forecast;
    }

    case 'searchLocations':
      return weatherService.searchLocations(p.query || '');

    case 'setLocation': {
      const loc = p.location;
      if (!loc || !loc.id) throw new Error('无效地区信息。');
      settings.currentLocation = loc;
      const exists = settings.savedLocations.find((x) => x.id === loc.id);
      if (!exists) settings.savedLocations.push(loc);
      saveSettings();
      const forecast = await weatherService.fetchForecast(loc, false);
      return { settings, weather: forecast };
    }

    case 'reorderSavedLocations': {
      if (Array.isArray(p.locations) && p.locations.length > 0) {
        settings.savedLocations = p.locations;
        saveSettings();
      }
      return settings;
    }

    case 'removeSavedLocation': {
      const id = p.id;
      settings.savedLocations = settings.savedLocations.filter((x) => x.id !== id);
      if (settings.savedLocations.length === 0) settings.savedLocations = [DEFAULT_LOCATION];
      if (settings.currentLocation && settings.currentLocation.id === id) {
        settings.currentLocation = settings.savedLocations[0];
      }
      saveSettings();
      return settings;
    }

    case 'syncGoogle': {
      if (googleService.connected) {
        const snap = await googleService.syncAll(p.year, p.month);
        // 同步合并 ICS 订阅源
        const tzOff = getTzOffsetSeconds();
        for (const feed of settings.icsFeeds || []) {
          try {
            const res = await localCalendar.fetchIcsFeed(feed, tzOff);
            snap.calendars.push(res.calendar);
            for (const ev of res.events) snap.events.push(ev);
          } catch {}
        }
        return snap;
      }
      return buildMergedLocalSnapshot();
    }

    case 'addIcsFeed': {
      const feed = {
        id: 'ics-' + crypto.randomBytes(4).toString('hex'),
        name: String(p.name || '订阅日历').trim(),
        url: String(p.url || '').trim(),
        color: String(p.color || '#7c3aed').trim()
      };
      if (!feed.url) throw new Error('请输入有效的 iCal (.ics / webcal://) 订阅链接。');
      // 立即验证订阅地址可用
      await localCalendar.fetchIcsFeed(feed, getTzOffsetSeconds());
      settings.icsFeeds.push(feed);
      saveSettings();
      const calendar = await handleAction('syncGoogle', { year: p.year, month: p.month });
      return { settings, calendar };
    }

    case 'importIcsFile': {
      const picked = await dialog.showOpenDialog(mainWin, {
        title: '选择本地 .ics 日历文件',
        properties: ['openFile'],
        filters: [{ name: 'iCalendar 日历文件', extensions: ['ics'] }]
      });
      if (picked.canceled || !picked.filePaths || picked.filePaths.length === 0) {
        return { cancelled: true };
      }
      const res = localCalendar.importIcsFile(picked.filePaths[0], p.name, p.color, getTzOffsetSeconds());
      const calendar = await buildMergedLocalSnapshot();
      return { cancelled: false, importedCount: res.importedCount, calendarName: res.calendar.name, calendar };
    }

    case 'removeIcsFeed': {
      settings.icsFeeds = (settings.icsFeeds || []).filter((f) => f.id !== p.id);
      saveSettings();
      const calendar = await handleAction('syncGoogle', { year: p.year, month: p.month });
      return { settings, calendar };
    }

    case 'importGoogleCredentials': {
      const picked = await dialog.showOpenDialog(mainWin, {
        title: '选择 Google OAuth 桌面客户端 JSON 凭据',
        properties: ['openFile'],
        filters: [{ name: 'JSON 文件', extensions: ['json'] }]
      });
      if (picked.canceled || !picked.filePaths || picked.filePaths.length === 0) {
        return { cancelled: true };
      }
      googleService.importCredentials(picked.filePaths[0]);
      return { cancelled: false, configured: true };
    }

    case 'loginGoogle': {
      await googleService.loginInteractive();
      return handleAction('syncGoogle', p);
    }

    case 'disconnectGoogle': {
      googleService.disconnect();
      return buildMergedLocalSnapshot();
    }

    case 'saveEvent': {
      if (googleService.connected && !p.isLocal) await googleService.saveEvent(p);
      else localCalendar.saveEvent(p);
      return handleAction('syncGoogle', p);
    }

    case 'deleteEvent': {
      if (googleService.connected && !p.isLocal) await googleService.deleteEvent(p.calendarId, p.id);
      else localCalendar.deleteEvent(p.id);
      return handleAction('syncGoogle', p);
    }

    case 'createCalendar': {
      if (googleService.connected) await googleService.createCalendar(p.name, p.color);
      else localCalendar.createCalendar(p.name, p.color);
      return handleAction('syncGoogle', p);
    }

    case 'renameCalendar': {
      if (googleService.connected && !String(p.id || '').startsWith('local-')) {
        await googleService.renameCalendar(p.id, p.name);
      } else {
        localCalendar.renameCalendar(p.id, p.name);
      }
      return handleAction('syncGoogle', p);
    }

    case 'updateCalendarColor': {
      const feed = (settings.icsFeeds || []).find((f) => f.id === p.id);
      if (feed) {
        feed.color = p.hex || p.backgroundColor || feed.color;
        saveSettings();
      } else if (googleService.connected && !String(p.id || '').startsWith('local-')) {
        await googleService.updateCalendarColor(p.id, p.colorId, p.hex || p.backgroundColor);
      } else {
        localCalendar.updateCalendarColor(p.id, p.hex || p.backgroundColor);
      }
      return handleAction('syncGoogle', p);
    }

    case 'deleteCalendar': {
      const feedIdx = (settings.icsFeeds || []).findIndex((f) => f.id === p.id);
      if (feedIdx >= 0) {
        settings.icsFeeds.splice(feedIdx, 1);
        saveSettings();
      } else if (googleService.connected && !String(p.id || '').startsWith('local-')) {
        await googleService.deleteCalendar(p.id);
      } else {
        localCalendar.deleteCalendar(p.id);
      }
      return handleAction('syncGoogle', p);
    }

    case 'saveTask': {
      if (googleService.connected && !p.isLocal) await googleService.saveTask(p);
      else localCalendar.saveTask(p);
      return handleAction('syncGoogle', p);
    }

    case 'deleteTask': {
      if (googleService.connected && !p.isLocal) await googleService.deleteTask(p.taskListId, p.id);
      else localCalendar.deleteTask(p.id);
      return handleAction('syncGoogle', p);
    }

    case 'setDesiredHeight': {
      if (mainWin && !mainWin.isDestroyed() && settings.autoExpandHeight && Number(p.height) > 0) {
        const workArea = screen.getPrimaryDisplay().workArea;
        const targetH = Math.max(560, Math.min(workArea.height - 40, Math.round(Number(p.height))));
        const b = mainWin.getBounds();
        if (Math.abs(b.height - targetH) > 6) {
          mainWin.setSize(b.width, targetH, false);
        }
      }
      return null;
    }

    case 'startResize':
    case 'startDrag':
      // macOS 原生窗口支持标准拖边缩放与标题栏拖动，静默兼容该调用
      return null;

    case 'updateSettings': {
      const patch = p || {};
      if (typeof patch.logicalWidth === 'number') {
        settings.logicalWidth = Math.max(540, Math.min(1400, Math.round(patch.logicalWidth)));
        if (mainWin && !mainWin.isDestroyed()) {
          const b = mainWin.getBounds();
          mainWin.setSize(settings.logicalWidth, b.height, false);
        }
      }
      for (const k of ['autoExpandHeight', 'showCellWeather', 'agendaColumns', 'activeView', 'theme', 'holidayMode', 'live2dScale']) {
        if (patch[k] !== undefined) settings[k] = patch[k];
      }
      if (typeof patch.startupEnabled === 'boolean') {
        app.setLoginItemSettings({ openAtLogin: patch.startupEnabled });
        settings.startupEnabled = patch.startupEnabled;
      }
      saveSettings();
      return { ...settings, startupEnabled: Boolean(app.getLoginItemSettings().openAtLogin) };
    }

    case 'minimizeToTray':
      if (mainWin && !mainWin.isDestroyed()) mainWin.hide();
      return null;

    case 'importLive2DModel': {
      const picked = await dialog.showOpenDialog(mainWin, {
        title: '选择 Live2D 模型 (.model3.json / .model.json / .zip)',
        properties: ['openFile'],
        filters: [{ name: 'Live2D 模型', extensions: ['json', 'zip'] }]
      });
      if (picked.canceled || !picked.filePaths || picked.filePaths.length === 0) {
        return { cancelled: true };
      }
      const res = importLive2DPackage(picked.filePaths[0]);
      settings.live2dModelPath = res.modelUrl;
      settings.live2dModelName = res.modelName;
      saveSettings();
      return { cancelled: false, modelUrl: res.modelUrl, modelName: res.modelName, settings };
    }

    case 'clearLive2DModel': {
      settings.live2dModelPath = '';
      settings.live2dModelName = '';
      saveSettings();
      return { cleared: true, settings };
    }

    case 'checkForUpdates':
      return updateService.checkForUpdates();

    case 'installUpdate': {
      const dmgPath = await updateService.downloadDmg(p.downloadUrl, p.assetName, (percent, received, total) => {
        postEvent('updateProgress', { percent, received, total });
      });
      await shell.openPath(dmgPath);
      return { openedDmg: true, dmgPath };
    }

    case 'openUrl': {
      const url = String(p.url || '');
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
      return null;
    }

    case 'quitApp':
      isQuitting = true;
      app.quit();
      return null;

    default:
      throw new Error('未知操作：' + action);
  }
}

function registerProtocols() {
  protocol.handle('totosunny-app', (req) => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname || '/index.html').replace(/^\/+/, '');
    if (!rel) rel = 'index.html';
    const full = path.resolve(webRoot, rel);
    if (!full.startsWith(path.resolve(webRoot))) {
      return new Response('Forbidden', { status: 403 });
    }
    return net.fetch(pathToFileURL(full).toString());
  });

  protocol.handle('totosunny-live2d', (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname || '').replace(/^\/+/, '');
    const full = path.resolve(live2dDir, rel);
    if (!full.startsWith(path.resolve(live2dDir))) {
      return new Response('Forbidden', { status: 403 });
    }
    return net.fetch(pathToFileURL(full).toString());
  });
}

function createTray() {
  const iconPath = path.join(__dirname, '..', 'assets', 'trayTemplate.png');
  const img = nativeImage.createFromPath(iconPath);
  if (process.platform === 'darwin') img.setTemplateImage(true);
  tray = new Tray(img);
  tray.setToolTip('TotoSunny · 晴朗天气与智能日历');

  const menu = Menu.buildFromTemplate([
    { label: '显示 / 隐藏 TotoSunny', click: () => toggleWindow(false) },
    { label: '立即刷新天气与日程', click: () => { toggleWindow(true); postEvent('triggerRefresh', {}); } },
    { type: 'separator' },
    { label: '退出 TotoSunny', click: () => { isQuitting = true; app.quit(); } }
  ]);

  tray.on('click', () => toggleWindow(false));
  tray.on('right-click', () => tray.popUpContextMenu(menu));
}

function createWindow() {
  mainWin = new BrowserWindow({
    width: settings.logicalWidth || 740,
    height: settings.baseLogicalHeight || 820,
    minWidth: 540,
    minHeight: 560,
    title: 'TotoSunny',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 14, y: 18 },
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#101428' : '#f7f8fc',
    vibrancy: process.platform === 'darwin' ? 'under-window' : undefined,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  if (settings.customX != null && settings.customY != null) {
    mainWin.setPosition(settings.customX, settings.customY, false);
  } else {
    positionWindowNearTray();
  }

  mainWin.on('moved', () => {
    if (!mainWin || mainWin.isDestroyed()) return;
    const [x, y] = mainWin.getPosition();
    settings.customX = x;
    settings.customY = y;
    saveSettings();
  });

  mainWin.on('resized', () => {
    if (!mainWin || mainWin.isDestroyed()) return;
    const [w, h] = mainWin.getSize();
    settings.logicalWidth = w;
    settings.baseLogicalHeight = h;
    saveSettings();
  });

  mainWin.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWin.hide();
    }
  });

  mainWin.once('ready-to-show', () => {
    mainWin.show();
  });

  // 给 macOS 顶栏左侧留出红黄绿交通灯空间，让拖拽区自然贴合 macOS 习惯
  mainWin.webContents.on('did-finish-load', () => {
    if (process.platform === 'darwin') {
      mainWin.webContents.insertCSS(`
        .top-bar { -webkit-app-region: drag; padding-left: 78px !important; }
        .top-bar button, .top-bar input, .top-bar .popover, .top-bar .seg-group, .top-bar .weather-capsule { -webkit-app-region: no-drag; }
      `).catch(() => {});
    }
  });

  mainWin.loadURL('totosunny-app://local/index.html');
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => toggleWindow(true));

  app.whenReady().then(() => {
    dataDir = path.join(app.getPath('appData'), 'TotoSunny');
    live2dDir = path.join(dataDir, 'live2d');
    webRoot = resolveResourcePath('web', '../../web');
    const relCfgPath = resolveResourcePath('release-config.json', '../../release-config.json');

    fs.mkdirSync(dataDir, { recursive: true });
    settings = loadSettings();
    weatherService = new WeatherService(path.join(dataDir, 'weather-cache'));
    localCalendar = new LocalCalendarService(dataDir);
    googleService = new GoogleService(dataDir);
    updateService = new UpdateService(relCfgPath, app.getVersion());

    registerProtocols();
    createTray();
    createWindow();

    ipcMain.on('totosunny:rpc', async (_event, req) => {
      const id = req && req.id;
      const action = req && req.action;
      const payload = (req && req.payload) || {};
      try {
        const res = await handleAction(action, payload);
        postResponse(id, true, res, null);
      } catch (err) {
        postResponse(id, false, null, err ? err.message : '操作失败');
      }
    });

    nativeTheme.on('updated', () => {
      postEvent('systemThemeChanged', { isSystemDark: nativeTheme.shouldUseDarkColors });
    });

    // 每 15 分钟静默刷新一次
    setInterval(() => postEvent('backgroundTick', {}), 15 * 60 * 1000);
  });

  app.on('activate', () => toggleWindow(true));
  app.on('before-quit', () => { isQuitting = true; });
}
