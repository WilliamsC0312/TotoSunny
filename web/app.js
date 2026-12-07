(function () {
  'use strict';

  const Mascot = window.GeminiMascot;

  // ==================== 跨平台宿主 RPC 桥（Windows WebView2 + macOS Electron） ====================
  const hostBridge = window.totosunnyHost || (window.chrome && window.chrome.webview) || null;
  const pendingRpc = new Map();
  let rpcSeq = 0;

  function rpc(action, payload) {
    return new Promise((resolve, reject) => {
      const id = 'rpc_' + (++rpcSeq);
      pendingRpc.set(id, { resolve, reject });
      if (hostBridge && typeof hostBridge.postMessage === 'function') {
        hostBridge.postMessage({ id, action, payload: payload || {} });
      } else {
        reject(new Error('应用宿主通道未就绪'));
      }
    });
  }

  if (hostBridge && typeof hostBridge.addEventListener === 'function') {
    hostBridge.addEventListener('message', (evt) => {
      const msg = evt.data;
      if (!msg) return;
      if (msg.type === 'response' && msg.id && pendingRpc.has(msg.id)) {
        const entry = pendingRpc.get(msg.id);
        pendingRpc.delete(msg.id);
        if (msg.ok) entry.resolve(msg.data);
        else entry.reject(new Error(msg.error || '操作失败'));
      } else if (msg.type === 'event') {
        handleHostEvent(msg.event, msg.payload);
      }
    });
  }

  // ==================== 内置中/日/全球常用离线地区库（0ms秒搜，避免高频打外部接口） ====================
  const OFFLINE_CITIES = [
    { id: 'jp-tokyo-bunkyo', name: '文京区', admin1: '东京都', country: '日本', countryCode: 'JP', latitude: 35.7081, longitude: 139.7522, timezone: 'Asia/Tokyo', alias: 'tokyo bunkyo 东京' },
    { id: 'jp-tokyo-shinjuku', name: '新宿区', admin1: '东京都', country: '日本', countryCode: 'JP', latitude: 35.6938, longitude: 139.7034, timezone: 'Asia/Tokyo', alias: 'tokyo shinjuku 东京' },
    { id: 'jp-tokyo-shibuya', name: '涩谷区', admin1: '东京都', country: '日本', countryCode: 'JP', latitude: 35.6595, longitude: 139.7004, timezone: 'Asia/Tokyo', alias: 'tokyo shibuya 渋谷 东京' },
    { id: 'jp-tokyo-minato', name: '港区', admin1: '东京都', country: '日本', countryCode: 'JP', latitude: 35.6581, longitude: 139.7514, timezone: 'Asia/Tokyo', alias: 'tokyo minato 东京' },
    { id: 'jp-tokyo-chiyoda', name: '千代田区', admin1: '东京都', country: '日本', countryCode: 'JP', latitude: 35.694, longitude: 139.7536, timezone: 'Asia/Tokyo', alias: 'tokyo chiyoda 东京' },
    { id: 'jp-tokyo-toshima', name: '丰岛区', admin1: '东京都', country: '日本', countryCode: 'JP', latitude: 35.7261, longitude: 139.7166, timezone: 'Asia/Tokyo', alias: 'tokyo toshima 池袋 ikebukuro 东京' },
    { id: 'jp-yokohama', name: '横滨市', admin1: '神奈川县', country: '日本', countryCode: 'JP', latitude: 35.4437, longitude: 139.638, timezone: 'Asia/Tokyo', alias: 'yokohama 横浜' },
    { id: 'jp-osaka', name: '大阪市', admin1: '大阪府', country: '日本', countryCode: 'JP', latitude: 34.6937, longitude: 135.5023, timezone: 'Asia/Tokyo', alias: 'osaka 大阪' },
    { id: 'jp-kyoto', name: '京都市', admin1: '京都府', country: '日本', countryCode: 'JP', latitude: 35.0116, longitude: 135.7681, timezone: 'Asia/Tokyo', alias: 'kyoto 京都' },
    { id: 'jp-nagoya', name: '名古屋市', admin1: '爱知县', country: '日本', countryCode: 'JP', latitude: 35.1815, longitude: 136.9066, timezone: 'Asia/Tokyo', alias: 'nagoya 名古屋' },
    { id: 'jp-sapporo', name: '札幌市', admin1: '北海道', country: '日本', countryCode: 'JP', latitude: 43.0618, longitude: 141.3545, timezone: 'Asia/Tokyo', alias: 'sapporo hokkaido 北海道' },
    { id: 'jp-fukuoka', name: '福冈市', admin1: '福冈县', country: '日本', countryCode: 'JP', latitude: 33.5902, longitude: 130.4017, timezone: 'Asia/Tokyo', alias: 'fukuoka 福岡' },
    { id: 'jp-kobe', name: '神户市', admin1: '兵库县', country: '日本', countryCode: 'JP', latitude: 34.6901, longitude: 135.1955, timezone: 'Asia/Tokyo', alias: 'kobe 神戸' },
    { id: 'jp-naha', name: '那霸市', admin1: '冲绳县', country: '日本', countryCode: 'JP', latitude: 26.2124, longitude: 127.6809, timezone: 'Asia/Tokyo', alias: 'okinawa naha 冲绳 沖縄' },
    { id: 'cn-js-qidong', name: '启东市', admin1: '江苏省 · 南通市', country: '中国', countryCode: 'CN', latitude: 31.7951, longitude: 121.6509, timezone: 'Asia/Shanghai', alias: '中国江苏省南通市启东市 qidong nantong jiangsu' },
    { id: 'cn-js-nantong', name: '南通市', admin1: '江苏省', country: '中国', countryCode: 'CN', latitude: 31.9802, longitude: 120.8943, timezone: 'Asia/Shanghai', alias: '中国江苏省南通市 nantong jiangsu' },
    { id: 'cn-shanghai', name: '上海', admin1: '上海市', country: '中国', countryCode: 'CN', latitude: 31.2304, longitude: 121.4737, timezone: 'Asia/Shanghai', alias: 'shanghai 浦东 静安 徐汇 黄浦' },
    { id: 'cn-beijing', name: '北京', admin1: '北京市', country: '中国', countryCode: 'CN', latitude: 39.9042, longitude: 116.4074, timezone: 'Asia/Shanghai', alias: 'beijing 海淀 朝阳 东城 西城' },
    { id: 'cn-nanjing', name: '南京市', admin1: '江苏省', country: '中国', countryCode: 'CN', latitude: 32.0603, longitude: 118.7969, timezone: 'Asia/Shanghai', alias: 'nanjing jiangsu 江苏' },
    { id: 'cn-suzhou', name: '苏州市', admin1: '江苏省', country: '中国', countryCode: 'CN', latitude: 31.2989, longitude: 120.5853, timezone: 'Asia/Shanghai', alias: 'suzhou jiangsu 江苏 昆山' },
    { id: 'cn-wuxi', name: '无锡市', admin1: '江苏省', country: '中国', countryCode: 'CN', latitude: 31.4912, longitude: 120.3119, timezone: 'Asia/Shanghai', alias: 'wuxi jiangsu 江苏' },
    { id: 'cn-hangzhou', name: '杭州市', admin1: '浙江省', country: '中国', countryCode: 'CN', latitude: 30.2741, longitude: 120.1551, timezone: 'Asia/Shanghai', alias: 'hangzhou zhejiang 浙江' },
    { id: 'cn-ningbo', name: '宁波市', admin1: '浙江省', country: '中国', countryCode: 'CN', latitude: 29.8683, longitude: 121.544, timezone: 'Asia/Shanghai', alias: 'ningbo zhejiang 浙江' },
    { id: 'cn-guangzhou', name: '广州市', admin1: '广东省', country: '中国', countryCode: 'CN', latitude: 23.1291, longitude: 113.2644, timezone: 'Asia/Shanghai', alias: 'guangzhou guangdong 广东' },
    { id: 'cn-shenzhen', name: '深圳市', admin1: '广东省', country: '中国', countryCode: 'CN', latitude: 22.5431, longitude: 114.0579, timezone: 'Asia/Shanghai', alias: 'shenzhen guangdong 广东 南山 福田' },
    { id: 'cn-chengdu', name: '成都市', admin1: '四川省', country: '中国', countryCode: 'CN', latitude: 30.5728, longitude: 104.0668, timezone: 'Asia/Shanghai', alias: 'chengdu sichuan 四川' },
    { id: 'cn-chongqing', name: '重庆市', admin1: '重庆市', country: '中国', countryCode: 'CN', latitude: 29.563, longitude: 106.5516, timezone: 'Asia/Shanghai', alias: 'chongqing' },
    { id: 'cn-wuhan', name: '武汉市', admin1: '湖北省', country: '中国', countryCode: 'CN', latitude: 30.5928, longitude: 114.3055, timezone: 'Asia/Shanghai', alias: 'wuhan hubei 湖北' },
    { id: 'cn-xian', name: '西安市', admin1: '陕西省', country: '中国', countryCode: 'CN', latitude: 34.3416, longitude: 108.9398, timezone: 'Asia/Shanghai', alias: 'xian shaanxi 陕西' },
    { id: 'cn-tianjin', name: '天津市', admin1: '天津市', country: '中国', countryCode: 'CN', latitude: 39.3434, longitude: 117.3616, timezone: 'Asia/Shanghai', alias: 'tianjin' },
    { id: 'cn-qingdao', name: '青岛市', admin1: '山东省', country: '中国', countryCode: 'CN', latitude: 36.0671, longitude: 120.3826, timezone: 'Asia/Shanghai', alias: 'qingdao shandong 山东' },
    { id: 'cn-xiamen', name: '厦门市', admin1: '福建省', country: '中国', countryCode: 'CN', latitude: 24.4798, longitude: 118.0894, timezone: 'Asia/Shanghai', alias: 'xiamen fujian 福建' },
    { id: 'hk-central', name: '香港', admin1: '香港特别行政区', country: '中国香港', countryCode: 'HK', latitude: 22.3193, longitude: 114.1694, timezone: 'Asia/Hong_Kong', alias: 'hongkong hk' },
    { id: 'tw-taipei', name: '台北', admin1: '台湾', country: '中国台湾', countryCode: 'TW', latitude: 25.033, longitude: 121.5654, timezone: 'Asia/Taipei', alias: 'taipei taiwan' },
    { id: 'sg-singapore', name: '新加坡', admin1: '新加坡', country: '新加坡', countryCode: 'SG', latitude: 1.3521, longitude: 103.8198, timezone: 'Asia/Singapore', alias: 'singapore' },
    { id: 'kr-seoul', name: '首尔', admin1: '首尔特别市', country: '韩国', countryCode: 'KR', latitude: 37.5665, longitude: 126.978, timezone: 'Asia/Seoul', alias: 'seoul korea' },
    { id: 'gb-london', name: '伦敦', admin1: '大伦敦', country: '英国', countryCode: 'GB', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London', alias: 'london uk' },
    { id: 'fr-paris', name: '巴黎', admin1: '法兰西岛', country: '法国', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris', alias: 'paris france' },
    { id: 'us-newyork', name: '纽约', admin1: '纽约州', country: '美国', countryCode: 'US', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York', alias: 'new york nyc usa' },
    { id: 'us-sf', name: '旧金山', admin1: '加利福尼亚州', country: '美国', countryCode: 'US', latitude: 37.7749, longitude: -122.4194, timezone: 'America/Los_Angeles', alias: 'san francisco california' },
    { id: 'au-sydney', name: '悉尼', admin1: '新南威尔士州', country: '澳大利亚', countryCode: 'AU', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney', alias: 'sydney australia' }
  ];

  const PRESET_CITIES = [
    OFFLINE_CITIES[0], OFFLINE_CITIES[1], OFFLINE_CITIES[7], OFFLINE_CITIES[8],
    OFFLINE_CITIES[14], OFFLINE_CITIES[16], OFFLINE_CITIES[17], OFFLINE_CITIES[24],
    OFFLINE_CITIES[36], OFFLINE_CITIES[38]
  ];

  // ==================== 内置 2025–2027 中/日法定节假日与调休 ====================
  const CN_HOLIDAYS = {
    '2025-01-01': ['休', '元旦'], '2025-01-26': ['班', '春节调休'], '2025-01-28': ['休', '除夕'],
    '2025-01-29': ['休', '春节'], '2025-01-30': ['休', '春节'], '2025-01-31': ['休', '春节'],
    '2025-02-01': ['休', '春节'], '2025-02-02': ['休', '春节'], '2025-02-03': ['休', '春节'],
    '2025-02-04': ['休', '春节'], '2025-02-08': ['班', '春节调休'], '2025-04-04': ['休', '清明节'],
    '2025-04-05': ['休', '清明'], '2025-04-06': ['休', '清明'], '2025-04-27': ['班', '五一调休'],
    '2025-05-01': ['休', '劳动节'], '2025-05-02': ['休', '五一'], '2025-05-03': ['休', '五一'],
    '2025-05-04': ['休', '五一'], '2025-05-05': ['休', '五一'], '2025-05-31': ['休', '端午节'],
    '2025-06-01': ['休', '端午'], '2025-06-02': ['休', '端午'], '2025-09-28': ['班', '国庆调休'],
    '2025-10-01': ['休', '国庆节'], '2025-10-02': ['休', '国庆'], '2025-10-03': ['休', '国庆'],
    '2025-10-04': ['休', '国庆'], '2025-10-05': ['休', '国庆'], '2025-10-06': ['休', '中秋节'],
    '2025-10-07': ['休', '国庆'], '2025-10-08': ['休', '国庆'], '2025-10-11': ['班', '国庆调休'],
    '2026-01-01': ['休', '元旦'], '2026-01-02': ['休', '元旦'], '2026-01-03': ['休', '元旦'],
    '2026-01-04': ['班', '元旦调休'], '2026-02-14': ['班', '春节调休'], '2026-02-15': ['休', '春节'],
    '2026-02-16': ['休', '除夕'], '2026-02-17': ['休', '春节'], '2026-02-18': ['休', '春节'],
    '2026-02-19': ['休', '春节'], '2026-02-20': ['休', '春节'], '2026-02-21': ['休', '春节'],
    '2026-02-22': ['休', '春节'], '2026-02-23': ['休', '春节'], '2026-02-28': ['班', '春节调休'],
    '2026-04-04': ['休', '清明'], '2026-04-05': ['休', '清明节'], '2026-04-06': ['休', '清明'],
    '2026-05-01': ['休', '劳动节'], '2026-05-02': ['休', '五一'], '2026-05-03': ['休', '五一'],
    '2026-05-04': ['休', '五一'], '2026-05-05': ['休', '五一'], '2026-05-09': ['班', '五一调休'],
    '2026-06-19': ['休', '端午节'], '2026-06-20': ['休', '端午'], '2026-06-21': ['休', '端午'],
    '2026-09-20': ['班', '国庆调休'], '2026-09-25': ['休', '中秋节'], '2026-09-26': ['休', '中秋'],
    '2026-09-27': ['休', '中秋'], '2026-10-01': ['休', '国庆节'], '2026-10-02': ['休', '国庆'],
    '2026-10-03': ['休', '国庆'], '2026-10-04': ['休', '国庆'], '2026-10-05': ['休', '国庆'],
    '2026-10-06': ['休', '国庆'], '2026-10-07': ['休', '国庆'], '2026-10-10': ['班', '国庆调休'],
    '2027-01-01': ['休', '元旦'], '2027-02-05': ['休', '除夕'], '2027-02-06': ['休', '春节'],
    '2027-04-05': ['休', '清明节'], '2027-05-01': ['休', '劳动节'], '2027-06-09': ['休', '端午节'],
    '2027-09-15': ['休', '中秋节'], '2027-10-01': ['休', '国庆节']
  };

  const JP_HOLIDAYS = {
    '2025-01-01': '元日', '2025-01-13': '成人の日', '2025-02-11': '建国記念の日', '2025-02-23': '天皇誕生日',
    '2025-02-24': '振替休日', '2025-03-20': '春分の日', '2025-04-29': '昭和の日', '2025-05-03': '憲法記念日',
    '2025-05-04': 'みどりの日', '2025-05-05': 'こどもの日', '2025-05-06': '振替休日', '2025-07-21': '海の日',
    '2025-08-11': '山の日', '2025-09-15': '敬老の日', '2025-09-23': '秋分の日', '2025-10-13': 'スポーツの日',
    '2025-11-03': '文化の日', '2025-11-23': '勤労感謝の日', '2025-11-24': '振替休日',
    '2026-01-01': '元日', '2026-01-12': '成人の日', '2026-02-11': '建国記念の日', '2026-02-23': '天皇誕生日',
    '2026-03-20': '春分の日', '2026-04-29': '昭和の日', '2026-05-03': '憲法記念日', '2026-05-04': 'みどりの日',
    '2026-05-05': 'こどもの日', '2026-05-06': '振替休日', '2026-07-20': '海の日', '2026-08-11': '山の日',
    '2026-09-21': '敬老の日', '2026-09-22': '国民の休日', '2026-09-23': '秋分の日', '2026-10-12': 'スポーツの日',
    '2026-11-03': '文化の日', '2026-11-23': '勤労感謝の日',
    '2027-01-01': '元日', '2027-01-11': '成人の日', '2027-02-11': '建国記念の日', '2027-02-23': '天皇誕生日',
    '2027-03-21': '春分の日', '2027-03-22': '振替休日', '2027-04-29': '昭和の日', '2027-05-03': '憲法記念日',
    '2027-05-04': 'みどりの日', '2027-05-05': 'こどもの日', '2027-07-19': '海の日', '2027-08-11': '山の日',
    '2027-09-20': '敬老の日', '2027-09-23': '秋分の日', '2027-10-11': 'スポーツの日', '2027-11-03': '文化の日',
    '2027-11-23': '勤労感謝の日'
  };

  function getHolidayBadge(dateStr) {
    const mode = state.settings.holidayMode || 'both';
    if (mode === 'off') return '';
    const cn = (mode === 'both' || mode === 'cn') ? CN_HOLIDAYS[dateStr] : null;
    const jp = (mode === 'both' || mode === 'jp') ? JP_HOLIDAYS[dateStr] : null;
    let out = '';
    if (cn) {
      out += `<span class="holiday-tag ${cn[0] === '休' ? 'hol-rest' : 'hol-work'}" title="中国：${cn[1]}">${cn[0]}</span>`;
    }
    if (jp) {
      out += `<span class="holiday-tag hol-jp" title="日本祝日：${jp}">祝</span>`;
    }
    return out;
  }

  // ==================== 全局应用状态 ====================
  const state = {
    settings: {
      logicalWidth: 760,
      baseLogicalHeight: 1120,
      lockTopRight: true,
      keepBottomDesktop: true,
      autoExpandHeight: true,
      showCellWeather: true,
      agendaColumns: 1,
      activeView: 'calendar',
      theme: 'light',
      holidayMode: 'both',
      startupEnabled: false,
      currentLocation: PRESET_CITIES[0],
      savedLocations: [PRESET_CITIES[0]],
      icsFeeds: []
    },
    isSystemDark: false,
    isLocalMode: false,
    dynamicMaxSlots: 5,
    maxLogicalHeight: 1340,
    lastSentHeight: 1120,
    weather: null,
    weatherCache: {}, // locId -> { data, fetchedAt }
    weatherReqSeq: 0,
    calendarDirty: false,
    calendars: [],
    calendarColors: [],
    events: [],
    taskLists: [],
    tasks: [],
    googleConfigured: false,
    googleConnected: false,
    selectedCalendarId: '*',
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(), // 0-indexed
    selectedDate: '',
    agendaMode: 'day', // 'day' | 'incomplete' | 'undated'
    syncing: false,
    drawerMode: null, // 'event' | 'task'
    editingItem: null,
    confirmDelete: false,
    syncedRangeStart: '',
    syncedRangeEnd: '',
    appVersion: '1.0.0',
    platform: 'win32',
    updateConfigured: false,
    updateInfo: null,
    updatingNow: false
  };

  // ==================== 工具函数 ====================
  const $ = (id) => document.getElementById(id);

  function fmtDateObj(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getLocalNow() {
    const offsetSec = (state.weather && typeof state.weather.utcOffsetSeconds === 'number')
      ? state.weather.utcOffsetSeconds
      : 9 * 3600;
    const ms = Date.now() + offsetSec * 1000;
    const d = new Date(ms);
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth(),
      day: d.getUTCDate(),
      hour: d.getUTCHours(),
      minute: d.getUTCMinutes(),
      dateStr: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`,
      clockStr: `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
    };
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function contrastTextColor(hex) {
    const clean = (hex || '#1a73e8').replace('#', '');
    if (clean.length !== 6) return '#ffffff';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const brightness = r * 0.299 + g * 0.587 + b * 0.114;
    return brightness < 165 ? '#ffffff' : '#1e293b';
  }

  // 完整继承原版 AgendaOrder 的中文时间智能解析排序（仅用于显示排序，不改写 Google 数据）
  const CLOCK_RE = /(?<![\d:.])(凌晨|早上|早晨|上午|中午|下午|傍晚|晚上|晚间|晚|AM|PM)?\s*([01]?\d|2[0-3])\s*(?::([0-5]\d)(?!\d)|[点时時](?:([0-5]?\d)\s*分?|(半)|(一刻|三刻))?)(?![\d小时時])\s*(AM|PM)?/i;

  function parseTitleMinute(title) {
    const text = (title || '').normalize('NFKC');
    const m = text.match(CLOCK_RE);
    if (!m) return null;
    let hour = parseInt(m[2], 10);
    let minute = m[3] ? parseInt(m[3], 10)
      : m[4] ? parseInt(m[4], 10)
      : m[5] ? 30
      : m[6] === '一刻' ? 15
      : m[6] === '三刻' ? 45 : 0;
    const period = (m[1] || m[7] || '').toUpperCase();
    if (['PM', '下午', '晚上', '晚间', '晚', '傍晚'].includes(period)) {
      if (hour < 12) hour += 12;
    } else if (['AM', '上午', '凌晨', '早上', '早晨'].includes(period)) {
      if (hour === 12) hour = 0;
    } else if (period === '中午' && hour < 11) {
      hour += 12;
    }
    return hour * 60 + minute;
  }

  function itemSortMinute(it) {
    if (it.isTask) return null;
    if (!it.allDay && it.startTime) {
      const [h, m] = it.startTime.split(':').map(Number);
      return h * 60 + (m || 0);
    }
    return parseTitleMinute(it.title);
  }

  function sortAgendaItems(list) {
    return list.slice().sort((a, b) => {
      const gA = a.isTask ? 2 : (a.allDay && itemSortMinute(a) === null ? 0 : 1);
      const gB = b.isTask ? 2 : (b.allDay && itemSortMinute(b) === null ? 0 : 1);
      if (gA !== gB) return gA - gB;
      if (a.isTask && b.isTask && a.completed !== b.completed) return a.completed ? 1 : -1;
      const mA = itemSortMinute(a) ?? 0;
      const mB = itemSortMinute(b) ?? 0;
      if (mA !== mB) return mA - mB;
      return (a.title || '').localeCompare(b.title || '', 'zh-CN');
    });
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch {}
    }
  }

  function weatherSvg(icon, size, isDay) {
    const s = size || 18;
    const night = isDay === false;
    let file = 'partly-cloudy-day';
    if (icon === 'sun') file = night ? 'clear-night' : 'clear-day';
    else if (icon === 'moon') file = 'clear-night';
    else if (icon === 'partly') file = night ? 'partly-cloudy-night' : 'partly-cloudy-day';
    else if (icon === 'cloudy') file = 'overcast';
    else if (icon === 'fog') file = 'fog';
    else if (icon === 'drizzle') file = 'drizzle';
    else if (icon === 'snow') file = 'snow';
    else if (icon === 'storm') file = 'thunderstorms-rain';
    else if (icon === 'rain') file = 'rain';
    return `<img class="meteo-icon" src="./vendor/meteocons/${file}.svg" width="${s}" height="${s}" alt="" draggable="false" />`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function formatLocDisplay(loc) {
    if (!loc) return '东京 · 文京区';
    if (loc.admin1 && loc.admin1 !== loc.name && !loc.name.includes(loc.admin1)) {
      const shortAdmin = loc.admin1.replace(/(都|府|省|市|特别行政区)$/, '');
      return `${shortAdmin} · ${loc.name}`;
    }
    return loc.name;
  }

  // ==================== 状态应用与渲染 ====================
  function applyCalendarSnapshot(snap) {
    if (!snap) return;
    state.googleConfigured = !!snap.configured;
    state.googleConnected = !!snap.connected;
    state.isLocalMode = !state.googleConnected;
    state.calendars = Array.isArray(snap.calendars) ? snap.calendars : [];
    state.calendarColors = Array.isArray(snap.calendarColors) ? snap.calendarColors : [];
    state.events = (Array.isArray(snap.events) ? snap.events : []).map((e) => Object.assign({}, e, { isTask: false }));
    state.taskLists = Array.isArray(snap.taskLists) ? snap.taskLists : [];
    state.tasks = (Array.isArray(snap.tasks) ? snap.tasks : []).map((t) => Object.assign({}, t, { isTask: true }));
    if (snap.rangeStart) state.syncedRangeStart = snap.rangeStart;
    if (snap.rangeEnd) state.syncedRangeEnd = snap.rangeEnd;

    updateAuthBanner();
    updateGuideStatus();
    updateCalendarPickerLabel();
    renderCalendar();

    const pill = $('btnFooterSync');
    if (pill) pill.classList.toggle('connected', !!state.googleConnected);
    if ($('optDisconnectGoogle')) $('optDisconnectGoogle').classList.toggle('hidden', !state.googleConnected);

    if (snap.tasksError) {
      $('footerSyncInfo').textContent = '日历已同步 · ' + snap.tasksError;
    } else if (state.googleConnected) {
      const now = getLocalNow();
      $('footerSyncInfo').textContent = (snap.fromCache ? 'Google 缓存 · ' : 'Google 已同步 · ') + now.clockStr;
    } else if (state.settings.icsFeeds && state.settings.icsFeeds.length > 0) {
      $('footerSyncInfo').textContent = `本地 + ${state.settings.icsFeeds.length} 个订阅 · 连接日历`;
    } else {
      $('footerSyncInfo').textContent = '本地模式 · 连接我的日历';
    }
  }

  function updateAuthBanner() {
    const dismissed = localStorage.getItem('totosunny_guide_dismissed_v1') === '1';
    const hasIcs = state.settings.icsFeeds && state.settings.icsFeeds.length > 0;
    const show = !state.googleConnected && !hasIcs && !dismissed;
    $('authBanner').classList.toggle('hidden', !show);
  }

  let guideLinkColor = '#7c3aed';
  let guideFileColor = '#6366f1';

  function updateGuideStatus() {
    const cEl = $('guideCredStatus');
    const gEl = $('guideConnStatus');
    if (cEl) {
      cEl.textContent = state.googleConfigured ? '已就绪 ✓' : '未导入';
      cEl.classList.toggle('ok', !!state.googleConfigured);
    }
    if (gEl) {
      gEl.textContent = state.googleConnected ? '已连接 ✓' : '未连接';
      gEl.classList.toggle('ok', !!state.googleConnected);
    }
    const loginBtn = $('btnGuideLoginGoogle');
    if (loginBtn) {
      loginBtn.textContent = state.googleConnected ? '重新授权' : '连接 Google';
    }
  }

  const GUIDE_SOURCES = {
    gcal: {
      title: '跟着图解 3 步拿到 Google 日历链接（免登录）',
      siteLabel: '打开 Google 日历设置',
      siteUrl: 'https://calendar.google.com/calendar/u/0/r/settings',
      defaultName: 'Google 日历',
      placeholder: '粘贴 https://calendar.google.com/.../basic.ics',
      diagram: `
        <div class="gvis-row">
          <div class="gvis-col">
            <span class="gvis-step-badge">① 左侧栏</span>
            <span class="gvis-muted">我的日历设置</span>
            <span class="gvis-highlight">选中你的主日历</span>
          </div>
          <div class="gvis-arrow">→</div>
          <div class="gvis-col" style="flex:1.45;">
            <span class="gvis-step-badge">② 滑到底部「整合日历」</span>
            <span class="gvis-muted">公开网址…</span>
            <span class="gvis-highlight">复制「iCal 格式的秘密地址」📋</span>
          </div>
        </div>`,
      steps: [
        '点右上角打开 <strong>Google 日历设置</strong>，在页面左侧点一下你的日历名；',
        '往下滑找到<strong>「整合日历」→「iCal 格式的秘密地址」</strong>，点右侧复制；',
        '回到这里粘贴到下方输入框，点<strong>「一键同步到桌面」</strong>即可！'
      ]
    },
    icloud: {
      title: '跟着图解 3 步同步 Apple / iCloud 日历',
      siteLabel: '打开 iCloud 日历网页',
      siteUrl: 'https://www.icloud.com/calendar/',
      defaultName: 'Apple 日历',
      placeholder: '粘贴 webcal://p...-caldav.icloud.com/...',
      diagram: `
        <div class="gvis-row">
          <div class="gvis-col">
            <span class="gvis-step-badge">① iPhone / Mac 日历</span>
            <span class="gvis-muted">打开日历列表</span>
            <span class="gvis-highlight">点日历右侧 ⓘ 图标</span>
          </div>
          <div class="gvis-arrow">→</div>
          <div class="gvis-col" style="flex:1.45;">
            <span class="gvis-step-badge">② 开启共享链接</span>
            <span class="gvis-muted">打开「公共日历」开关</span>
            <span class="gvis-highlight">点「共享链接 / 拷贝」webcal:// 📋</span>
          </div>
        </div>`,
      steps: [
        '在 iPhone / Mac「日历」App 或 iCloud 网页里，点开对应日历右侧的 <strong>ⓘ</strong> 图标；',
        '打开<strong>「公共日历」</strong>开关，复制生成的 <code>webcal://</code> 链接；',
        '回到下方粘贴并点<strong>「一键同步到桌面」</strong>，以后会自动同步最新日程！'
      ]
    },
    other: {
      title: '同步学校课表 / 飞书 / Outlook 订阅链接',
      siteLabel: '看 GitHub 详细图解',
      siteUrl: 'https://github.com/WilliamsC0312/TotoSunny#日历导入教程',
      defaultName: '我的课表',
      placeholder: '粘贴 https://...ics 或 webcal://...',
      diagram: `
        <div class="gvis-row">
          <div class="gvis-col">
            <span class="gvis-step-badge">① 课表 / 邮箱</span>
            <span class="gvis-highlight">导出 / 订阅日历 (ICS)</span>
          </div>
          <div class="gvis-arrow">→</div>
          <div class="gvis-col" style="flex:1.45;">
            <span class="gvis-step-badge">② 复制订阅网址</span>
            <span class="gvis-highlight">https://...ics 或 webcal:// 📋</span>
          </div>
        </div>`,
      steps: [
        '在学校教务系统 / WakeUp 课表 / 飞书 / Outlook 中找到<strong>「日历订阅 / 导出 ICS 链接」</strong>；',
        '复制以 <code>https://</code> 或 <code>webcal://</code> 开头的订阅地址；',
        '粘贴到下方并点<strong>「一键同步到桌面」</strong>（若是下载到本地的 <code>.ics</code> 文件，请点上方第 4 张卡片）。'
      ]
    }
  };
  let activeGuideSrc = 'gcal';
  let detectedClipUrl = '';

  function switchGuideSource(src) {
    activeGuideSrc = src || 'gcal';
    document.querySelectorAll('[data-guide-src]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.guideSrc === activeGuideSrc);
    });
    const isFile = activeGuideSrc === 'file';
    const paneLink = $('gPaneLink');
    const paneFile = $('gPaneFile');
    if (paneLink) paneLink.classList.toggle('hidden', isFile);
    if (paneFile) paneFile.classList.toggle('hidden', !isFile);
    if (!isFile) {
      const cfg = GUIDE_SOURCES[activeGuideSrc] || GUIDE_SOURCES.gcal;
      if ($('guideDiagramTitle')) $('guideDiagramTitle').textContent = cfg.title;
      if ($('lblOpenSourceSite')) $('lblOpenSourceSite').textContent = cfg.siteLabel;
      if ($('guideVisualBox')) $('guideVisualBox').innerHTML = cfg.diagram;
      if ($('guideStepList')) $('guideStepList').innerHTML = cfg.steps.map((s) => `<li>${s}</li>`).join('');
      if ($('guideLinkUrl')) $('guideLinkUrl').placeholder = cfg.placeholder;
      const nameInput = $('guideLinkName');
      if (nameInput && (!nameInput.value.trim() || ['Google 日历', 'Apple 日历', '我的课表', '我的 Google 日历'].includes(nameInput.value.trim()))) {
        nameInput.value = cfg.defaultName;
      }
      probeClipboardForIcs();
    }
    refreshIcons();
  }

  async function probeClipboardForIcs() {
    const bar = $('btnPasteClipLink');
    if (!bar) return;
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) { bar.classList.add('hidden'); return; }
      const txt = (await navigator.clipboard.readText() || '').trim();
      const looksLikeIcs = /^(https?:\/\/|webcal:\/\/).+/i.test(txt) && (/\.ics(\?|$)/i.test(txt) || /calendar|ical|webcal/i.test(txt));
      if (looksLikeIcs && $('guideLinkUrl') && $('guideLinkUrl').value.trim() !== txt) {
        detectedClipUrl = txt;
        bar.classList.remove('hidden');
      } else {
        detectedClipUrl = '';
        bar.classList.add('hidden');
      }
    } catch {
      bar.classList.add('hidden');
    }
  }

  function switchGuideTier(tier) {
    const t = tier === 'simple' ? 'simple' : 'full';
    document.querySelectorAll('[data-guide-tier]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.guideTier === t);
    });
    if ($('gPaneFull')) $('gPaneFull').classList.toggle('hidden', t !== 'full');
    if ($('gPaneSimple')) $('gPaneSimple').classList.toggle('hidden', t !== 'simple');
    if (t === 'simple') switchGuideSource(activeGuideSrc || 'gcal');
    refreshIcons();
  }

  function openSyncGuideModal(defaultMode) {
    closeAllPopovers();
    updateGuideStatus();
    // 默认直接打开「完整功能版」（有编辑权限），仅当明确传 simple/file 时切到简单版
    const tier = (defaultMode === 'simple' || defaultMode === 'file') ? 'simple' : 'full';
    switchGuideTier(tier);
    if (defaultMode === 'file') switchGuideSource('file');
    $('syncGuideModal').classList.add('open');
    refreshIcons();
  }

  function applyTheme() {
    const mode = state.settings.theme || 'light';
    const isDark = mode === 'dark' || (mode === 'system' && state.isSystemDark);
    document.body.classList.toggle('theme-dark', isDark);
    if (state.settings.activeView === 'weather' && state.weather) {
      renderHourlyChart(state.weather.hourly || []);
    }
  }

  function updateSettingsUI() {
    const s = state.settings;
    $('lblWidthVal').textContent = s.logicalWidth + 'px';
    $('optLockTopRight').querySelector('.chk').textContent = s.lockTopRight ? '✓' : '';
    $('optKeepBottom').querySelector('.chk').textContent = s.keepBottomDesktop ? '✓' : '';
    $('optAutoExpand').querySelector('.chk').textContent = s.autoExpandHeight ? '✓' : '';
    $('optCellWeather').querySelector('.chk').textContent = s.showCellWeather ? '✓' : '';
    $('optStartup').querySelector('.chk').textContent = s.startupEnabled ? '✓' : '';
    $('btnCol1').classList.toggle('active', s.agendaColumns !== 2);
    $('btnCol2').classList.toggle('active', s.agendaColumns === 2);

    const th = s.theme || 'light';
    $('themeLight').classList.toggle('active', th === 'light');
    $('themeDark').classList.toggle('active', th === 'dark');
    $('themeSystem').classList.toggle('active', th === 'system');

    const hm = s.holidayMode || 'both';
    $('holBoth').classList.toggle('active', hm === 'both');
    $('holCn').classList.toggle('active', hm === 'cn');
    $('holJp').classList.toggle('active', hm === 'jp');
    $('holOff').classList.toggle('active', hm === 'off');

    if (typeof Mascot !== 'undefined') Mascot.syncMenuButtons();
  }

  function updateSegSlider() {
    const activeBtn = state.settings.activeView === 'weather' ? $('tabWeather') : $('tabCalendar');
    const slider = $('segSlider');
    if (!activeBtn || !slider) return;
    slider.style.width = activeBtn.offsetWidth + 'px';
    slider.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
  }

  function switchView(view, persist) {
    state.settings.activeView = view;
    const isCal = view !== 'weather';
    $('viewCalendar').classList.toggle('hidden', !isCal);
    $('viewWeather').classList.toggle('hidden', isCal);
    $('calHeaderControls').classList.toggle('hidden', !isCal);
    $('weatherHeaderControls').classList.toggle('hidden', isCal);
    $('tabCalendar').classList.toggle('active', isCal);
    $('tabWeather').classList.toggle('active', !isCal);
    requestAnimationFrame(updateSegSlider);

    if (isCal) {
      if (state.calendarDirty) {
        state.calendarDirty = false;
        renderCalendar();
      } else {
        updateDynamicWindowHeight();
      }
    } else {
      renderWeatherDashboard();
      sendDesiredHeight(state.settings.baseLogicalHeight);
      if (hourlyChart) requestAnimationFrame(() => { try { hourlyChart.resize(); } catch {} });
    }

    if (persist) {
      rpc('updateSettings', { activeView: view }).catch(() => {});
      if (Mascot) Mascot.onViewChanged(view);
    }
  }

  function sendDesiredHeight(h) {
    const clamped = Math.max(760, Math.min(state.maxLogicalHeight, Math.round(h)));
    if (Math.abs(clamped - state.lastSentHeight) < 4) return;
    state.lastSentHeight = clamped;
    rpc('setDesiredHeight', { height: clamped }).catch(() => {});
  }

  // ==================== 宽格网页版月历渲染（泳道跨天 + 格内未来天气） ====================
  function getVisibleUnifiedItems() {
    const evs = state.selectedCalendarId === '*'
      ? state.events
      : state.events.filter((e) => e.calendarId === state.selectedCalendarId);
    const tks = (state.selectedCalendarId === '*' || state.selectedCalendarId === '__tasks__')
      ? state.tasks
      : [];
    return evs.concat(tks);
  }

  function renderCalendar() {
    $('monthLabel').textContent = `${state.calYear}年 ${state.calMonth + 1}月`;

    const first = new Date(state.calYear, state.calMonth, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const weeks = Math.ceil((startOffset + daysInMonth) / 7);
    const todayStr = getLocalNow().dateStr;

    const weatherByDate = {};
    if (state.settings.showCellWeather && state.weather && Array.isArray(state.weather.daily)) {
      state.weather.daily.slice(0, 10).forEach((d) => { weatherByDate[d.date] = d; });
    }

    const allVisible = getVisibleUnifiedItems().filter((it) => it.isTask ? !!it.dueDate : !!it.startDate);
    const gridH = $('monthGridContainer').clientHeight || 660;
    const cellH = gridH / weeks;
    const maxSlots = Math.max(1, Math.min(6, Math.floor((cellH - 32) / 22)));
    state.dynamicMaxSlots = maxSlots;
    let html = '';

    for (let w = 0; w < weeks; w++) {
      const weekDates = [];
      for (let d = 0; d < 7; d++) {
        const dt = new Date(state.calYear, state.calMonth, 1 - startOffset + w * 7 + d);
        weekDates.push({ dt, key: fmtDateObj(dt), inMonth: dt.getMonth() === state.calMonth });
      }
      const wStart = weekDates[0].key;
      const wEnd = weekDates[6].key;

      const weekItems = allVisible
        .filter((it) => {
          const s = it.isTask ? it.dueDate : it.startDate;
          const e = it.isTask ? it.dueDate : (it.endDate || it.startDate);
          return e >= wStart && s <= wEnd;
        })
        .sort((a, b) => {
          const aMulti = !a.isTask && (a.endDate || a.startDate) > a.startDate;
          const bMulti = !b.isTask && (b.endDate || b.startDate) > b.startDate;
          if (aMulti !== bMulti) return aMulti ? -1 : 1;
          const gA = a.isTask ? 2 : (a.allDay ? 0 : 1);
          const gB = b.isTask ? 2 : (b.allDay ? 0 : 1);
          if (gA !== gB) return gA - gB;
          return (itemSortMinute(a) ?? 0) - (itemSortMinute(b) ?? 0);
        });

      const lanes = Array.from({ length: 7 }, () => []);
      for (const it of weekItems) {
        const s = it.isTask ? it.dueDate : it.startDate;
        const e = it.isTask ? it.dueDate : (it.endDate || it.startDate);
        const cols = [];
        for (let c = 0; c < 7; c++) {
          if (weekDates[c].key >= s && weekDates[c].key <= e) cols.push(c);
        }
        if (!cols.length) continue;
        let lane = 0;
        while (cols.some((c) => lanes[c][lane])) lane++;
        cols.forEach((c) => { lanes[c][lane] = it; });
      }

      let rowCells = '';
      for (let c = 0; c < 7; c++) {
        const { dt, key, inMonth } = weekDates[c];
        const isToday = key === todayStr;
        const isSel = key === state.selectedDate;
        const wf = weatherByDate[key];
        const colLanes = lanes[c];

        let evHtml = '';
        for (let l = 0; l < Math.min(colLanes.length, maxSlots); l++) {
          const it = colLanes[l];
          if (!it) {
            evHtml += '<div class="ev-slot-spacer"></div>';
            continue;
          }
          const color = it.color || '#1a73e8';
          const s = it.isTask ? it.dueDate : it.startDate;
          const e = it.isTask ? it.dueDate : (it.endDate || it.startDate);
          const isMulti = !it.isTask && e > s;
          const contL = isMulti && s < key && c > 0;
          const contR = isMulti && e > key && c < 6;

          if (it.isTask || it.allDay || isMulti) {
            const cls = [
              'ev-bar',
              contL ? 'cont-left' : '',
              contR ? 'cont-right' : '',
              it.completed ? 'done' : ''
            ].join(' ');
            const label = contL ? '&nbsp;' : ((it.isTask ? (it.completed ? '✓ ' : '○ ') : '') + escapeHtml(it.title));
            evHtml += `<div class="${cls}" data-kind="${it.isTask ? 'task' : 'event'}" data-id="${escapeHtml(it.id)}" data-parent="${escapeHtml(it.isTask ? it.listId : it.calendarId)}" style="background:${escapeHtml(color)};color:${contrastTextColor(color)}" title="${escapeHtml(it.title)}">${label}</div>`;
          } else {
            evHtml += `<div class="ev-timed" data-kind="event" data-id="${escapeHtml(it.id)}" data-parent="${escapeHtml(it.calendarId)}" title="${escapeHtml((it.startTime || '') + ' ' + it.title)}"><span class="ev-timed-dot" style="background:${escapeHtml(color)}"></span><span class="ev-timed-time">${escapeHtml(it.startTime || '')}</span><span class="ev-timed-title">${escapeHtml(it.title)}</span></div>`;
          }
        }

        const realCount = colLanes.filter(Boolean).length;
        if (realCount > maxSlots) {
          evHtml += `<div class="ev-more">+${realCount - maxSlots} 项</div>`;
        }

        const weatherTag = wf
          ? `<span class="cell-weather ${wf.pop >= 55 ? 'wet' : ''}" title="${escapeHtml(wf.desc)} · 降水概率 ${Math.round(wf.pop)}%">${weatherSvg(wf.icon, 16, true)}<span>${wf.high != null ? Math.round(wf.high) + '°' : ''}</span></span>`
          : '';
        const holidayTag = getHolidayBadge(key);

        rowCells += `
          <div class="cal-cell ${isSel ? 'selected' : ''}" data-date="${key}">
            <div class="cell-head">
              <div class="cell-head-left">
                <span class="day-num ${isToday ? 'today' : (!inMonth ? 'out-month' : '')}">${dt.getDate()}</span>
                ${holidayTag}
              </div>
              ${weatherTag}
            </div>
            <div class="cell-events">${evHtml}</div>
          </div>`;
      }

      html += `<div class="cal-week-row">${rowCells}</div>`;
    }

    $('monthGridContainer').innerHTML = html;
    renderAgenda();
  }

  // ==================== 下方详单渲染与平滑自动延展 ====================
  function getAgendaList() {
    if (state.agendaMode === 'incomplete') {
      return sortAgendaItems(state.tasks.filter((t) => !t.completed));
    }
    if (state.agendaMode === 'undated') {
      return sortAgendaItems(state.tasks.filter((t) => !t.dueDate));
    }
    const sel = state.selectedDate;
    const all = getVisibleUnifiedItems().filter((it) => {
      if (it.isTask) return it.dueDate === sel;
      return it.startDate && sel >= it.startDate && sel <= (it.endDate || it.startDate);
    });
    return sortAgendaItems(all);
  }

  function renderAgenda() {
    const list = getAgendaList();
    let heading = '';
    if (state.agendaMode === 'incomplete') {
      heading = `未完成 Tasks · ${list.length} 项`;
    } else if (state.agendaMode === 'undated') {
      heading = `无日期任务 · ${list.length} 项`;
    } else {
      const [y, m, d] = state.selectedDate.split('-').map(Number);
      const wds = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      const wd = wds[new Date(y, m - 1, d).getDay()];
      heading = `${m}月${d}日 ${wd} · ${list.length} 项`;
    }
    $('agendaHeading').textContent = heading;

    const wf = (state.agendaMode === 'day' && state.weather && Array.isArray(state.weather.daily))
      ? state.weather.daily.find((x) => x.date === state.selectedDate)
      : null;
    const chip = $('agendaDayWeather');
    if (wf) {
      chip.classList.remove('hidden');
      chip.innerHTML = `${weatherSvg(wf.icon, 18, true)}<span>${escapeHtml(wf.desc)} ${wf.high != null ? Math.round(wf.high) : '--'}°/${wf.low != null ? Math.round(wf.low) : '--'}°</span>${wf.pop >= 40 ? `<span class="wet-txt">· 降水 ${Math.round(wf.pop)}%</span>` : ''}`;
    } else {
      chip.classList.add('hidden');
    }

    const cols = state.settings.agendaColumns === 2 ? 2 : 1;
    const grid = $('agendaGrid');
    grid.className = 'agenda-grid cols-' + cols;

    if (!list.length) {
      grid.innerHTML = '<div class="agenda-empty">这一栏目前很清爽，没有安排。可在下方直接回车添加任务。</div>';
    } else {
      grid.innerHTML = list.map((it) => {
        if (it.isTask) {
          const dueLabel = it.dueDate ? it.dueDate.slice(5) : '无日期';
          return `
            <div class="agenda-card" data-kind="task" data-id="${escapeHtml(it.id)}" data-parent="${escapeHtml(it.listId)}">
              <button class="task-check-btn ${it.completed ? 'done' : ''}" type="button" data-toggle-task="${escapeHtml(it.id)}" data-list-id="${escapeHtml(it.listId)}" title="一键切换完成状态">
                <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clip-rule="evenodd"/></svg>
              </button>
              <div class="agenda-card-body">
                <div class="agenda-title ${it.completed ? 'done' : ''}">${escapeHtml(it.title)}</div>
                <div class="agenda-meta">${escapeHtml(it.listName || 'Google Tasks')} · ${dueLabel}${it.notes ? ' · ' + escapeHtml(it.notes) : ''}</div>
              </div>
              <span class="agenda-card-chevron">›</span>
            </div>`;
        }
        const inferred = itemSortMinute(it);
        const timeText = !it.allDay
          ? (it.startTime + (it.endTime ? '–' + it.endTime : ''))
          : (inferred !== null ? `${String(Math.floor(inferred / 60)).padStart(2, '0')}:${String(inferred % 60).padStart(2, '0')}` : '全天');
        const sub = [it.calendarName, it.location, it.description].filter(Boolean).join(' · ');
        return `
          <div class="agenda-card" data-kind="event" data-id="${escapeHtml(it.id)}" data-parent="${escapeHtml(it.calendarId)}">
            <div class="agenda-stripe" style="background:${escapeHtml(it.color || '#1a73e8')}"></div>
            <div class="agenda-card-body">
              <div class="agenda-card-top">
                <span class="agenda-time">${escapeHtml(timeText)}</span>
                <span class="agenda-title">${escapeHtml(it.title)}</span>
              </div>
              <div class="agenda-meta">${escapeHtml(sub || 'Google 日历')}</div>
            </div>
            <span class="agenda-card-chevron">›</span>
          </div>`;
      }).join('');
    }

    updateDynamicWindowHeight(list.length);
  }

  function updateDynamicWindowHeight(itemCount) {
    if (state.settings.activeView !== 'calendar') return;
    const count = typeof itemCount === 'number' ? itemCount : getAgendaList().length;
    const cols = state.settings.agendaColumns === 2 ? 2 : 1;
    const rows = Math.ceil(count / cols);
    const baseH = state.settings.baseLogicalHeight || 1120;
    const baseRows = 4;
    if (!state.settings.autoExpandHeight || rows <= baseRows) {
      $('expandBadge').classList.add('hidden');
      sendDesiredHeight(baseH);
      return;
    }
    const extra = (rows - baseRows) * 56;
    const target = Math.min(state.maxLogicalHeight, baseH + extra);
    $('expandBadge').classList.toggle('hidden', target <= baseH + 10);
    sendDesiredHeight(target);
  }

  // ==================== 天气顶部胶囊与一屏看板 ====================
  function renderHeaderWeather() {
    const loc = state.settings.currentLocation;
    $('hdrCityName').textContent = (loc && loc.name) ? loc.name : '文京区';
    $('btnCityPicker').title = '当前地区：' + formatLocDisplay(loc) + '（点击切换全球国家与地区）';

    const w = state.weather;
    if (w && w.current) {
      $('hdrWeatherIcon').innerHTML = weatherSvg(w.current.icon, 20, w.current.isDay);
      $('hdrTemp').textContent = w.current.temp != null ? Math.round(w.current.temp) + '°' : '--°';
      $('hdrRainTag').textContent = w.rainShortTag || w.current.desc || '';
      if (typeof Mascot !== 'undefined') Mascot.syncWeather(w);
    } else {
      $('hdrWeatherIcon').innerHTML = weatherSvg('partly', 20, true);
      $('hdrTemp').textContent = '--°';
      $('hdrRainTag').textContent = '获取中';
    }

    // 收藏城市快捷胶囊（支持长按/拖动排序，不截断显示）
    const saved = state.settings.savedLocations || [];
    $('favCityPills').innerHTML = saved.map((c) => {
      const active = loc && c.id === loc.id;
      return `<button class="fav-pill ${active ? 'active' : ''}" type="button" data-quick-city="${escapeHtml(c.id)}" title="${escapeHtml(formatLocDisplay(c))}（点击秒切，长按拖动调顺序）">${escapeHtml(c.name)}</button>`;
    }).join('');
  }

  function renderWeatherDashboard() {
    const loc = state.settings.currentLocation;
    const w = state.weather;
    const now = getLocalNow();

    $('wCountryTag').textContent = (loc && loc.country) ? loc.country : '地区';
    $('wCityHeading').textContent = formatLocDisplay(loc);
    $('wLocalTime').textContent = `${(w && w.timezone) ? w.timezone : (loc && loc.timezone ? loc.timezone : '')} · ${now.clockStr}`;

    if (!w || !w.current) {
      $('wSubStats').textContent = '正在获取该地区最新气象数据…';
      return;
    }

    const c = w.current;
    const heroCard = $('wHeroCard');
    if (heroCard) {
      const tone = !c.isDay ? 'sky-tone-night' : (c.icon === 'rain' || c.icon === 'storm' || c.icon === 'snow') ? 'sky-tone-rain' : c.icon === 'cloudy' ? 'sky-tone-cloudy' : 'sky-tone-sunny';
      heroCard.className = 'w-hero-card ' + tone;
    }
    $('wMainSvg').innerHTML = weatherSvg(c.icon, 74, c.isDay);
    $('wMainTemp').textContent = c.temp != null ? Math.round(c.temp) + '°' : '--°';
    $('wSubStats').textContent = `${c.desc} · 体感 ${c.feels != null ? Math.round(c.feels) + '°' : '--'} · 最高 ${c.high != null ? Math.round(c.high) + '°' : '--'} / 最低 ${c.low != null ? Math.round(c.low) + '°' : '--'}${w.offline ? ' · 离线缓存' : ''}`;
    $('wRainConclusion').textContent = w.rainAdvice || '暂无降雨数据。';
    $('wClothConclusion').textContent = w.clothingAdvice || '暂无穿衣建议。';
    $('wSunCountdown').textContent = w.sunCountdown || '';
    $('wRiseTxt').textContent = c.sunrise || '--:--';
    $('wSetTxt').textContent = c.sunset || '--:--';
    $('wHumVal').textContent = c.humidity != null ? Math.round(c.humidity) + '%' : '--%';
    $('wWindVal').textContent = c.wind != null ? Number(c.wind).toFixed(1) + ' m/s' : '-- m/s';
    $('wRainTotalVal').textContent = (c.rain24mm != null ? Number(c.rain24mm).toFixed(1) : '0.0') + ' mm';

    // 日出日落太阳圆点位置
    updateSunDotPosition(c.sunrise, c.sunset, now);

    // 区域扩展卡片（日本气象厅 vs 全球时区提示）
    const jmaBtn = $('btnOpenJmaUrl');
    if (w.jma && Array.isArray(w.jma.lines) && w.jma.lines.length > 0) {
      $('wExtraTitle').innerHTML = `<i data-lucide="landmark" class="ic-sm"></i><span>${escapeHtml(w.jma.title || '日本气象厅 1 个月趋势')}</span>`;
      jmaBtn.classList.remove('hidden');
      jmaBtn.dataset.url = w.jma.url || '';
      $('wExtraBody').innerHTML = `
        <div>${w.jma.lines.map((l) => escapeHtml(l)).join(' · ')}</div>
        <div class="w-extra-muted">${escapeHtml(w.jma.seasonTip || '')}</div>`;
    } else {
      jmaBtn.classList.add('hidden');
      const offsetHrs = Math.round((w.utcOffsetSeconds || 0) / 3600 * 10) / 10;
      const utcLabel = 'UTC' + (offsetHrs >= 0 ? '+' + offsetHrs : offsetHrs);
      $('wExtraTitle').innerHTML = `<i data-lucide="globe" class="ic-sm"></i><span>区域与时区 · ${escapeHtml(loc ? (loc.country || loc.name) : '')}</span>`;
      $('wExtraBody').innerHTML = `
        <div>当前时区：<strong>${escapeHtml(w.timezone || '')}（${utcLabel}）</strong></div>
        <div class="w-extra-muted">由 Open-Meteo 全球气象实时驱动，日历日期格已同步该地区未来预报。</div>`;
    }
    refreshIcons();

    renderHourlyChart(w.hourly || []);
    render10Days(w.daily || []);
  }

  function updateSunDotPosition(riseStr, setStr, now) {
    const dot = $('sunDot');
    if (!dot || !riseStr || !setStr || !riseStr.includes(':') || !setStr.includes(':')) return;
    const toMin = (s) => { const p = s.split(':').map(Number); return p[0] * 60 + p[1]; };
    const r = toMin(riseStr), s = toMin(setStr), n = now.hour * 60 + now.minute;
    const t = s > r ? Math.max(0, Math.min(1, (n - r) / (s - r))) : 0.5;
    // 二次贝塞尔曲线 P0(12,32), P1(90,-6), P2(168,32)
    const u = 1 - t;
    const x = u * u * 12 + 2 * u * t * 90 + t * t * 168;
    const y = u * u * 32 + 2 * u * t * (-6) + t * t * 32;
    dot.setAttribute('cx', x.toFixed(1));
    dot.setAttribute('cy', y.toFixed(1));
  }

  let hourlyChart = null;
  let latestHourlyPts = [];

  function renderHourlyChart(hours) {
    const box = $('hourlyChartBox');
    if (!hours || !hours.length) {
      latestHourlyPts = [];
      if (hourlyChart) {
        try { hourlyChart.dispose(); } catch {}
        hourlyChart = null;
      }
      box.innerHTML = '<div style="text-align:center;padding-top:78px;color:#94a3b8;">暂无逐小时预报数据</div>';
      return;
    }

    if (typeof window.echarts === 'undefined') {
      box.innerHTML = '<div style="text-align:center;padding-top:78px;color:#94a3b8;">图表引擎加载中…</div>';
      return;
    }

    const pts = hours.slice(0, 24);
    latestHourlyPts = pts;
    const labels = pts.map((h) => h.label || '');
    const temps = pts.map((h) => (h.temp != null ? Math.round(h.temp * 10) / 10 : 0));
    const pops = pts.map((h) => Math.round(h.pop || 0));
    const minT = Math.floor(Math.min(...temps) - 2);
    const maxT = Math.ceil(Math.max(...temps) + 2);

    const isDark = document.body.classList.contains('theme-dark');
    const txtPrimary = isDark ? '#f1f5f9' : '#1e293b';
    const txtMuted = isDark ? '#94a3b8' : '#64748b';
    const splitLine = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)';
    const axisLine = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(15,23,42,0.1)';

    if (!hourlyChart || hourlyChart.getDom() !== box) {
      box.innerHTML = '';
      hourlyChart = window.echarts.init(box, null, { renderer: 'canvas' });
      hourlyChart.on('updateAxisPointer', (ev) => {
        const info = ev && ev.axesInfo && ev.axesInfo[0];
        if (!info || typeof info.value !== 'number') return;
        const h = latestHourlyPts[info.value];
        if (!h) return;
        $('chartHoverReadout').innerHTML = `<strong>${escapeHtml(h.label)}</strong> · ${escapeHtml(h.desc)} · 气温 <strong style="color:#f59e0b">${Math.round(h.temp)}°C</strong> · 降水 <strong style="color:#0ea5e9">${Math.round(h.pop)}% (${Number(h.mm || 0).toFixed(1)}mm)</strong>`;
      });
    }

    const option = {
      animationDuration: 520,
      animationEasing: 'cubicOut',
      grid: { top: 28, right: 16, bottom: 24, left: 32, containLabel: false },
      tooltip: {
        trigger: 'axis',
        confine: true,
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)',
        borderColor: isDark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(15, 23, 42, 0.1)',
        borderWidth: 1,
        padding: [8, 12],
        textStyle: { color: txtPrimary, fontSize: 12, fontFamily: 'Segoe UI Variable, Microsoft YaHei UI, sans-serif' },
        extraCssText: 'border-radius:11px;backdrop-filter:blur(10px);box-shadow:0 12px 28px rgba(15,23,42,0.18);',
        axisPointer: {
          type: 'line',
          lineStyle: { color: isDark ? 'rgba(96,165,250,0.55)' : 'rgba(37,99,235,0.4)', width: 1.4, type: 'dashed' }
        },
        formatter: (params) => {
          const idx = params && params[0] ? params[0].dataIndex : 0;
          const h = pts[idx];
          if (!h) return '';
          return `<div style="font-weight:700;margin-bottom:4px;">${escapeHtml(h.label)} · ${escapeHtml(h.desc)}</div>` +
            `<div style="display:flex;gap:12px;align-items:center;font-variant-numeric:tabular-nums;">` +
            `<span><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#f59e0b;margin-right:5px;"></span>气温 <strong>${Math.round(h.temp)}°C</strong></span>` +
            `<span><span style="display:inline-block;width:7px;height:7px;border-radius:2px;background:#0ea5e9;margin-right:5px;"></span>降水 <strong>${Math.round(h.pop)}%</strong> (${Number(h.mm || 0).toFixed(1)}mm)</span>` +
            `</div>`;
        }
      },
      xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: true,
        axisLine: { lineStyle: { color: axisLine } },
        axisTick: { show: false },
        axisLabel: {
          color: txtMuted,
          fontSize: 11,
          interval: (idx) => idx % 3 === 0 || idx === labels.length - 1
        }
      },
      yAxis: [
        {
          type: 'value',
          min: minT,
          max: maxT,
          splitNumber: 3,
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { lineStyle: { color: splitLine, type: 'dashed' } },
          axisLabel: { color: txtMuted, fontSize: 10.5, formatter: '{value}°' }
        },
        {
          type: 'value',
          min: 0,
          max: 100,
          show: false
        }
      ],
      series: [
        {
          name: '降水概率',
          type: 'bar',
          yAxisIndex: 1,
          barMaxWidth: 14,
          data: pops,
          itemStyle: {
            borderRadius: [5, 5, 0, 0],
            color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: isDark ? 'rgba(129, 140, 248, 0.72)' : 'rgba(99, 102, 241, 0.56)' },
              { offset: 0.55, color: isDark ? 'rgba(56, 189, 248, 0.44)' : 'rgba(56, 189, 248, 0.34)' },
              { offset: 1, color: isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(129, 140, 248, 0.06)' }
            ])
          },
          emphasis: {
            itemStyle: {
              color: isDark ? 'rgba(167, 139, 250, 0.92)' : 'rgba(109, 93, 252, 0.8)'
            }
          }
        },
        {
          name: '气温',
          type: 'line',
          yAxisIndex: 0,
          smooth: 0.42,
          showSymbol: true,
          symbol: 'circle',
          symbolSize: (val, p) => (p.dataIndex % 3 === 0 ? 6 : 0),
          data: temps,
          lineStyle: {
            width: 2.8,
            color: new window.echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#f59e0b' },
              { offset: 0.55, color: '#f472b6' },
              { offset: 1, color: '#8b5cf6' }
            ]),
            shadowColor: 'rgba(244, 114, 182, 0.3)',
            shadowBlur: 10,
            shadowOffsetY: 3
          },
          itemStyle: {
            color: isDark ? '#171c3c' : '#ffffff',
            borderColor: '#f472b6',
            borderWidth: 2.4
          },
          emphasis: {
            scale: 1.65,
            itemStyle: { color: '#f472b6', borderColor: '#ffffff', borderWidth: 2.5 }
          },
          label: {
            show: true,
            position: 'top',
            distance: 6,
            color: txtPrimary,
            fontSize: 10.5,
            fontWeight: 600,
            formatter: (p) => (p.dataIndex % 3 === 0 ? Math.round(p.value) + '°' : '')
          },
          areaStyle: {
            color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: isDark ? 'rgba(244, 114, 182, 0.28)' : 'rgba(244, 114, 182, 0.2)' },
              { offset: 0.65, color: isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.06)' },
              { offset: 1, color: 'rgba(139, 92, 246, 0.01)' }
            ])
          }
        }
      ]
    };

    hourlyChart.setOption(option, true);
    requestAnimationFrame(() => { try { hourlyChart.resize(); } catch {} });
  }

  function render10Days(days) {
    const list = days.slice(0, 10);
    if (!list.length) { $('w10DaysList').innerHTML = ''; return; }
    const lows = list.map((d) => d.low != null ? d.low : 0);
    const highs = list.map((d) => d.high != null ? d.high : 10);
    const minAll = Math.min(...lows);
    const maxAll = Math.max(...highs);
    const span = Math.max(1, maxAll - minAll);

    $('w10DaysList').innerHTML = list.map((d, idx) => {
      const lo = d.low != null ? d.low : minAll;
      const hi = d.high != null ? d.high : maxAll;
      const left = ((lo - minAll) / span * 100).toFixed(1);
      const width = Math.max(10, ((hi - lo) / span * 100)).toFixed(1);
      const pop = Math.round(d.pop || 0);
      return `
        <div class="day10-row">
          <span class="day10-wk ${idx === 0 ? 'today' : ''}">${escapeHtml(d.weekday)}</span>
          <span class="day10-date">${escapeHtml(d.shortDate)}</span>
          <div class="day10-cond">${weatherSvg(d.icon, 22, true)}<span>${escapeHtml(d.desc)}</span></div>
          <span class="day10-pop ${pop >= 50 ? 'wet' : ''}">${pop}%</span>
          <span class="day10-lo">${Math.round(lo)}°</span>
          <div class="day10-track"><div class="day10-fill" style="left:${left}%;width:${width}%"></div></div>
          <span class="day10-hi">${Math.round(hi)}°</span>
        </div>`;
    }).join('');
  }

  // ==================== 日历平铺选择器 & 日历管理 ====================
  function updateCalendarPickerLabel() {
    if (state.selectedCalendarId === '*') {
      $('calPickerDot').style.background = '#1a73e8';
      $('calPickerText').textContent = '全部日历';
    } else if (state.selectedCalendarId === '__tasks__') {
      $('calPickerDot').style.background = '#0284c7';
      $('calPickerText').textContent = '仅 Google Tasks';
    } else {
      const found = state.calendars.find((c) => c.id === state.selectedCalendarId);
      $('calPickerDot').style.background = found ? found.color : '#1a73e8';
      $('calPickerText').textContent = found ? found.name : '全部日历';
    }
  }

  function renderCalPickerPopup() {
    const opts = [{ id: '*', name: '全部日历', color: '#1a73e8' }]
      .concat(state.calendars.map((c) => ({ id: c.id, name: c.name, color: c.color || '#1a73e8' })))
      .concat([{ id: '__tasks__', name: '仅 Google Tasks', color: '#0284c7' }]);

    $('calPickerGrid').innerHTML = opts.map((o) => `
      <button class="cal-opt-btn ${state.selectedCalendarId === o.id ? 'active' : ''}" type="button" data-pick-cal="${escapeHtml(o.id)}">
        <span class="color-dot" style="background:${escapeHtml(o.color)}"></span>
        <span class="cal-opt-name">${escapeHtml(o.name)}</span>
      </button>`).join('');
  }

  function openCalManageModal() {
    closeAllPopovers();
    $('calManageModal').classList.add('open');
    renderCalManageList();
    renderIcsFeedList();
  }

  function renderIcsFeedList() {
    const feeds = state.settings.icsFeeds || [];
    if (!feeds.length) {
      $('icsFeedList').innerHTML = '<div style="text-align:center;padding:12px;color:#94a3b8;font-size:11.5px;">暂无外部 .ics 订阅，粘贴链接即可自动同步课表或共享日历。</div>';
      return;
    }
    $('icsFeedList').innerHTML = feeds.map((f) => `
      <div class="ics-feed-row">
        <span class="color-dot" style="background:${escapeHtml(f.color || '#7c3aed')}"></span>
        <div class="ics-feed-info">
          <div class="ics-feed-name">${escapeHtml(f.name)}</div>
          <div class="ics-feed-url">${escapeHtml(f.url)}</div>
        </div>
        <button class="city-del-btn" type="button" data-del-ics="${escapeHtml(f.id)}" title="移除订阅">✕</button>
      </div>`).join('');
  }

  function openSearchModal() {
    closeAllPopovers();
    $('searchModal').classList.add('open');
    $('eventSearchInput').value = '';
    renderEventSearch('');
    setTimeout(() => $('eventSearchInput').focus({ preventScroll: true }), 120);
  }

  function renderEventSearch(query) {
    const q = (query || '').trim().toLowerCase();
    const all = state.events.concat(state.tasks);
    const hits = q
      ? all.filter((it) => {
          const hay = [it.title, it.location, it.description, it.notes, it.calendarName, it.listName].join(' ').toLowerCase();
          return hay.includes(q);
        })
      : all.slice(0, 12);

    const list = hits.slice(0, 30);
    if (!list.length) {
      $('eventSearchList').innerHTML = '<div style="text-align:center;padding:40px;color:#94a3b8;font-size:12px;">没有找到匹配的日程或任务</div>';
      return;
    }
    $('eventSearchList').innerHTML = list.map((it) => {
      const dateStr = it.isTask ? (it.dueDate || '无日期') : (it.startDate || '');
      const color = it.color || '#1a73e8';
      return `
        <div class="search-hit-item" data-hit-kind="${it.isTask ? 'task' : 'event'}" data-hit-id="${escapeHtml(it.id)}" data-hit-parent="${escapeHtml(it.isTask ? it.listId : it.calendarId)}" data-hit-date="${escapeHtml(dateStr)}">
          <span class="color-dot" style="background:${escapeHtml(color)}"></span>
          <div class="agenda-card-body">
            <div class="agenda-title ${it.completed ? 'done' : ''}">${escapeHtml(it.title)}</div>
            <div class="agenda-meta">${escapeHtml(dateStr)}${it.startTime ? ' ' + escapeHtml(it.startTime) : ''} · ${escapeHtml(it.isTask ? (it.listName || '任务') : (it.calendarName || '日历'))}${it.location ? ' · ' + escapeHtml(it.location) : ''}</div>
          </div>
          <span style="color:#94a3b8;font-size:14px;">›</span>
        </div>`;
    }).join('');
  }

  const FALLBACK_CAL_COLORS = [
    { id: '1', hex: '#ac725e' }, { id: '2', hex: '#d06b64' }, { id: '3', hex: '#f83a22' }, { id: '4', hex: '#fa573c' },
    { id: '5', hex: '#ff7537' }, { id: '6', hex: '#ffad46' }, { id: '7', hex: '#42d692' }, { id: '8', hex: '#16a765' },
    { id: '9', hex: '#7bd148' }, { id: '10', hex: '#b3dc6c' }, { id: '11', hex: '#fbe983' }, { id: '12', hex: '#fad165' },
    { id: '13', hex: '#92e1c0' }, { id: '14', hex: '#9fe1e7' }, { id: '15', hex: '#9fc6e7' }, { id: '16', hex: '#4986e7' },
    { id: '17', hex: '#9a9cff' }, { id: '18', hex: '#b99aff' }, { id: '19', hex: '#c2c2c2' }, { id: '20', hex: '#cabdbf' },
    { id: '21', hex: '#cca6ac' }, { id: '22', hex: '#f691b2' }, { id: '23', hex: '#cd74e6' }, { id: '24', hex: '#a47ae2' }
  ];

  function renderCalManageList() {
    if (!state.calendars.length) {
      $('calManageList').innerHTML = '<div style="text-align:center;padding:24px;color:#94a3b8;font-size:12px;">暂无可管理日历。</div>';
      return;
    }
    const palette = (state.calendarColors && state.calendarColors.length >= 16) ? state.calendarColors : FALLBACK_CAL_COLORS;
    $('calManageList').innerHTML = state.calendars.map((c) => {
      const curHex = (c.color || '#4986e7').toLowerCase();
      const canDelete = !c.primary;
      const delLabel = c.isIcs ? '移除订阅' : (c.role === 'owner' ? '删除' : '取消订阅');
      return `
      <div class="cal-manage-row">
        <div class="cal-manage-top">
          <span class="color-dot" style="background:${escapeHtml(c.color || '#4986e7')}"></span>
          <input class="cal-manage-input" type="text" value="${escapeHtml(c.name)}" data-rename-input="${escapeHtml(c.id)}" ${c.isIcs ? 'disabled' : ''} />
          ${!c.isIcs ? `<button class="btn-secondary-xs" type="button" data-rename-save="${escapeHtml(c.id)}" data-role="${escapeHtml(c.role || 'owner')}">改名</button>` : ''}
          ${canDelete
            ? `<button class="btn-danger-xs" type="button" data-del-cal="${escapeHtml(c.id)}" data-role="${escapeHtml(c.role || 'owner')}" data-primary="${c.primary ? '1' : '0'}" data-local="${c.isLocal ? '1' : '0'}">${delLabel}</button>`
            : '<span class="cal-primary-badge">主日历</span>'}
        </div>
        <div class="swatch-row">
          ${palette.map((col) => `<button type="button" class="swatch-dot ${col.hex.toLowerCase() === curHex ? 'active' : ''}" style="background:${escapeHtml(col.hex)}" data-color-cal="${escapeHtml(c.id)}" data-color-id="${escapeHtml(col.id)}" data-color-hex="${escapeHtml(col.hex)}" data-local="${c.isLocal ? '1' : '0'}" title="${escapeHtml(col.hex)}"></button>`).join('')}
          <label class="swatch-custom-wrap" title="自定义任意颜色（支持蓝/紫/粉等全色域）">
            <input class="swatch-custom-input" type="color" value="${escapeHtml(/^#[0-9a-f]{6}$/i.test(curHex) ? curHex : '#6366f1')}" data-custom-color-cal="${escapeHtml(c.id)}" data-local="${c.isLocal ? '1' : '0'}" />
          </label>
        </div>
      </div>`;
    }).join('');
  }

  // ==================== Flatpickr 日期与时间选择器 ====================
  const pickers = {};

  function initPickers() {
    if (typeof window.flatpickr !== 'function') return;
    const zhLocale = (window.flatpickr.l10ns && window.flatpickr.l10ns.zh) ? window.flatpickr.l10ns.zh : 'default';
    const dateOpts = {
      locale: zhLocale,
      dateFormat: 'Y-m-d',
      disableMobile: true,
      animate: true,
      monthSelectorType: 'static'
    };
    const timeOpts = {
      locale: zhLocale,
      enableTime: true,
      noCalendar: true,
      dateFormat: 'H:i',
      time_24hr: true,
      minuteIncrement: 5,
      disableMobile: true
    };
    pickers.startDate = window.flatpickr($('edStartDate'), dateOpts);
    pickers.endDate = window.flatpickr($('edEndDate'), dateOpts);
    pickers.taskDue = window.flatpickr($('edTaskDue'), dateOpts);
    pickers.startTime = window.flatpickr($('edStartTime'), timeOpts);
    pickers.endTime = window.flatpickr($('edEndTime'), timeOpts);
  }

  function setPickerValue(key, elId, val) {
    const p = pickers[key];
    if (p) {
      if (val) p.setDate(val, false);
      else p.clear(false);
    } else if ($(elId)) {
      $(elId).value = val || '';
    }
  }

  function closeAllPickers() {
    Object.values(pickers).forEach((p) => { if (p && p.isOpen) p.close(); });
  }

  // ==================== 滑出式编辑抽屉（日程 & 任务） ====================
  function renderDrawerCalendarCombo() {
    const writable = state.calendars.filter((c) => c.role === 'owner' || c.role === 'writer');
    const selected = writable.find((c) => c.id === state.drawerCalendarId) || writable[0] || null;
    if (selected) {
      state.drawerCalendarId = selected.id;
      const color = selected.color || '#1a73e8';
      $('edCalDot').style.background = color;
      $('edCalName').textContent = selected.name;
      $('drawerColorDot').style.background = color;
    } else {
      $('edCalDot').style.background = '#94a3b8';
      $('edCalName').textContent = '暂无可编辑日历';
      $('drawerColorDot').style.background = '#94a3b8';
    }

    $('edCalMenu').innerHTML = writable.map((c) => {
      const active = selected && c.id === selected.id;
      const color = c.color || '#1a73e8';
      return `
        <button type="button" class="color-combo-opt ${active ? 'active' : ''}" data-ed-cal-id="${escapeHtml(c.id)}">
          <span class="color-dot-lg" style="background:${escapeHtml(color)}"></span>
          <span class="color-combo-opt-name">${escapeHtml(c.name)}</span>
          ${active ? '<span class="color-combo-check">✓</span>' : ''}
        </button>`;
    }).join('');
  }

  function renderDrawerTaskListCombo(disabled) {
    const lists = state.taskLists.length ? state.taskLists : [{ id: 'local-tasks', name: '本地待办' }];
    const selected = lists.find((l) => l.id === state.drawerTaskListId) || lists[0];
    state.drawerTaskListId = selected.id;
    $('edTaskListName').textContent = selected.name;
    $('edTaskListComboBtn').disabled = !!disabled;
    $('edTaskListMenu').innerHTML = lists.map((l) => {
      const active = l.id === selected.id;
      return `
        <button type="button" class="color-combo-opt ${active ? 'active' : ''}" data-ed-tasklist-id="${escapeHtml(l.id)}">
          <span class="color-dot-lg" style="background:#0284c7"></span>
          <span class="color-combo-opt-name">${escapeHtml(l.name)}</span>
          ${active ? '<span class="color-combo-check">✓</span>' : ''}
        </button>`;
    }).join('');
  }

  function openDrawer(mode, item) {
    state.drawerMode = mode;
    state.editingItem = item || null;
    state.confirmDelete = false;
    $('edHint').textContent = '';
    $('btnDrawerDelete').textContent = '删除';
    $('edCalMenu').classList.remove('open');
    $('edTaskListMenu').classList.remove('open');
    closeAllPickers();

    const isTask = mode === 'task';
    $('eventOnlyFields').classList.toggle('hidden', isTask);
    $('taskOnlyFields').classList.toggle('hidden', !isTask);
    $('btnDrawerDelete').classList.toggle('hidden', !item);
    $('btnDrawerSave').textContent = state.googleConnected ? '保存到 Google' : '保存到本地';

    if (!isTask) {
      const prefix = state.googleConnected ? 'Google ' : '本地';
      $('drawerHeading').textContent = item ? `编辑${prefix}日程` : `新建${prefix}日程`;
      const writable = state.calendars.filter((c) => c.role === 'owner' || c.role === 'writer');
      const defaultCal = item
        ? writable.find((c) => c.id === item.calendarId)
        : (writable.find((c) => c.id === state.selectedCalendarId) || writable.find((c) => c.primary) || writable[0]);
      state.drawerCalendarId = defaultCal ? defaultCal.id : (item ? item.calendarId : '');
      renderDrawerCalendarCombo();
      if (item && !defaultCal) {
        const cColor = item.color || '#7c3aed';
        $('edCalDot').style.background = cColor;
        $('drawerColorDot').style.background = cColor;
        $('edCalName').textContent = item.calendarName || '只读订阅日历';
      }
      $('edNewCalName').value = '';

      $('edTitle').value = item ? item.title : '';
      const allDay = item ? !!item.allDay : true;
      $('edAllDay').checked = allDay;
      $('edStartTimeWrap').classList.toggle('hidden', allDay);
      $('edEndTimeWrap').classList.toggle('hidden', allDay);
      setPickerValue('startDate', 'edStartDate', item ? item.startDate : state.selectedDate);
      setPickerValue('endDate', 'edEndDate', item ? (item.endDate || item.startDate) : state.selectedDate);
      setPickerValue('startTime', 'edStartTime', (item && item.startTime) ? item.startTime : '09:00');
      setPickerValue('endTime', 'edEndTime', (item && item.endTime) ? item.endTime : '10:00');
      $('edLocation').value = item ? (item.location || '') : '';
      $('edNotes').value = item ? (item.description || '') : '';
      if (item && item.readOnlySpecial) {
        $('edHint').textContent = item.isIcs ? '此日程来自外部 .ics 订阅（只读）。' : '此日程含受邀人或为特殊事件，建议在 Google 日历网页编辑。';
      }
    } else {
      const prefix = state.googleConnected ? 'Google ' : '本地';
      $('drawerHeading').textContent = item ? `编辑${prefix}任务` : `新建${prefix}任务`;
      $('drawerColorDot').style.background = '#0284c7';
      state.drawerTaskListId = (item && item.listId) ? item.listId : (state.taskLists[0] ? state.taskLists[0].id : 'local-tasks');
      renderDrawerTaskListCombo(!!item);
      $('edTitle').value = item ? item.title : '';
      const hasDue = item ? !!item.dueDate : (state.agendaMode === 'day');
      $('edTaskDated').checked = hasDue;
      $('edTaskDueWrap').classList.toggle('hidden', !hasDue);
      setPickerValue('taskDue', 'edTaskDue', (item && item.dueDate) ? item.dueDate : state.selectedDate);
      $('edTaskCompleted').checked = item ? !!item.completed : false;
      $('edNotes').value = item ? (item.notes || '') : '';
    }

    $('drawerBackdrop').classList.add('open');
    if (Mascot) Mascot.onDrawerChanged(true);
    if (!item) {
      setTimeout(() => {
        if ($('drawerBackdrop').classList.contains('open')) {
          $('edTitle').focus({ preventScroll: true });
        }
      }, 240);
    }
  }

  function closeDrawer() {
    closeAllPickers();
    $('edCalMenu').classList.remove('open');
    $('edTaskListMenu').classList.remove('open');
    $('drawerBackdrop').classList.remove('open');
    if (Mascot) Mascot.onDrawerChanged(false);
  }

  async function saveDrawer() {
    const btn = $('btnDrawerSave');
    if (btn.disabled) return;
    $('edHint').textContent = '';

    if (state.drawerMode === 'event') {
      const calId = state.drawerCalendarId;
      const calObj = state.calendars.find((c) => c.id === calId);
      const payload = {
        id: state.editingItem ? state.editingItem.id : '',
        etag: state.editingItem ? state.editingItem.etag : '',
        originalCalendarId: state.editingItem ? state.editingItem.calendarId : calId,
        calendarId: calId,
        calendarName: calObj ? calObj.name : '',
        color: calObj ? calObj.color : '#1a73e8',
        title: $('edTitle').value.trim(),
        allDay: $('edAllDay').checked,
        startDate: $('edStartDate').value,
        endDate: $('edEndDate').value || $('edStartDate').value,
        startTime: $('edStartTime').value || '09:00',
        endTime: $('edEndTime').value || '10:00',
        location: $('edLocation').value.trim(),
        description: $('edNotes').value
      };
      if (!payload.title) { $('edHint').textContent = '请输入日程标题。'; return; }

      btn.disabled = true;
      btn.textContent = '保存中…';
      try {
        const saved = await rpc('saveEvent', payload);
        saved.isTask = false;
        if (state.editingItem) {
          state.events = state.events.filter((e) => !(e.id === state.editingItem.id && e.calendarId === state.editingItem.calendarId));
        }
        state.events.push(saved);
        renderCalendar();
        closeDrawer();
        showToast(state.googleConnected ? '已保存到 Google 日历 ✓' : '已保存到本地日历 ✓');
        if (Mascot && !state.editingItem) Mascot.onItemSaved('event', saved.title);
      } catch (err) {
        $('edHint').textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = '保存到 Google';
      }
    } else {
      const listId = state.drawerTaskListId || (state.taskLists[0] ? state.taskLists[0].id : 'local-tasks');
      const listObj = state.taskLists.find((l) => l.id === listId);
      const payload = {
        id: state.editingItem ? state.editingItem.id : '',
        etag: state.editingItem ? state.editingItem.etag : '',
        listId: listId,
        listName: listObj ? listObj.name : 'Google Tasks',
        title: $('edTitle').value.trim(),
        dueDate: $('edTaskDated').checked ? $('edTaskDue').value : '',
        completed: $('edTaskCompleted').checked,
        completedAt: state.editingItem ? state.editingItem.completedAt : '',
        notes: $('edNotes').value
      };
      if (!payload.title) { $('edHint').textContent = '请输入任务名称。'; return; }

      btn.disabled = true;
      btn.textContent = '保存中…';
      try {
        const saved = await rpc('saveTask', payload);
        saved.isTask = true;
        if (state.editingItem) {
          state.tasks = state.tasks.filter((t) => !(t.id === state.editingItem.id && t.listId === state.editingItem.listId));
        }
        state.tasks.push(saved);
        renderCalendar();
        closeDrawer();
        showToast(state.googleConnected ? '已同步到 Google Tasks ✓' : '已保存到本地待办 ✓');
        if (Mascot) {
          if (saved.completed) {
            const todayStr = getLocalNow().dateStr;
            const rem = state.tasks.filter((t) => !t.completed && t.dueDate === todayStr).length;
            Mascot.onTaskCompleted(saved, rem, null);
          } else if (!state.editingItem) {
            Mascot.onItemSaved('task', saved.title);
          }
        }
      } catch (err) {
        $('edHint').textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = state.googleConnected ? '保存到 Google' : '保存到本地';
      }
    }
  }

  async function deleteDrawerItem() {
    if (!state.editingItem) return;
    if (!state.confirmDelete) {
      state.confirmDelete = true;
      $('btnDrawerDelete').textContent = '确认删除';
      $('edHint').textContent = '再点一次「确认删除」即可从 Google 移除。';
      return;
    }
    try {
      if (state.drawerMode === 'event') {
        await rpc('deleteEvent', { id: state.editingItem.id, calendarId: state.editingItem.calendarId, etag: state.editingItem.etag });
        state.events = state.events.filter((e) => !(e.id === state.editingItem.id && e.calendarId === state.editingItem.calendarId));
      } else {
        await rpc('deleteTask', { id: state.editingItem.id, listId: state.editingItem.listId, etag: state.editingItem.etag });
        state.tasks = state.tasks.filter((t) => !(t.id === state.editingItem.id && t.listId === state.editingItem.listId));
      }
      renderCalendar();
      closeDrawer();
      showToast('已删除 ✓');
    } catch (err) {
      $('edHint').textContent = err.message;
    }
  }

  // ==================== Tasks 一键乐观勾选 & 极速回车新建 ====================
  async function toggleTaskQuick(taskId, listId) {
    const task = state.tasks.find((t) => t.id === taskId && t.listId === listId);
    if (!task) return;
    const prev = task.completed;
    task.completed = !prev;
    renderCalendar();
    const popped = $('agendaGrid').querySelector(`[data-toggle-task="${CSS.escape(taskId)}"][data-list-id="${CSS.escape(listId)}"]`);
    if (popped) popped.classList.add('just-toggled');
    if (task.completed && Mascot) {
      const todayStr = getLocalNow().dateStr;
      const rem = state.tasks.filter((t) => !t.completed && t.dueDate === todayStr).length;
      const cardEl = popped ? popped.closest('.agenda-card') : null;
      Mascot.onTaskCompleted(task, rem, cardEl);
    }
    try {
      const updated = await rpc('saveTask', {
        id: task.id,
        etag: task.etag,
        listId: task.listId,
        listName: task.listName,
        title: task.title,
        notes: task.notes,
        dueDate: task.dueDate,
        completed: task.completed,
        completedAt: task.completed ? '' : ''
      });
      Object.assign(task, updated, { isTask: true });
      renderCalendar();
      showToast(task.completed ? '已完成并同步 Google Tasks ✓' : '已标为未完成');
    } catch (err) {
      task.completed = prev;
      renderCalendar();
      showToast('同步失败：' + err.message);
    }
  }

  async function quickAddTask() {
    const inp = $('quickAddInput');
    const title = inp.value.trim();
    if (!title) return;
    const list = state.taskLists[0] || { id: 'local-tasks', name: '本地待办' };
    const dueDate = state.agendaMode === 'undated' ? '' : state.selectedDate;
    inp.value = '';
    try {
      const created = await rpc('saveTask', {
        id: '',
        listId: list.id,
        listName: list.name,
        title,
        notes: '',
        dueDate,
        completed: false
      });
      created.isTask = true;
      state.tasks.unshift(created);
      renderCalendar();
      showToast(state.googleConnected ? '已添加并同步至 Google Tasks ✓' : '已添加到本地待办 ✓');
      if (Mascot) Mascot.onItemSaved('task', created.title);
    } catch (err) {
      inp.value = title;
      showToast('添加失败：' + err.message);
    }
  }

  // ==================== 全球地区搜索与切换 ====================
  let searchDebounce = null;

  function openCityModal() {
    closeAllPopovers();
    $('cityModal').classList.add('open');
    $('citySearchInput').value = '';
    $('searchResultsSection').classList.add('hidden');
    renderSavedCities();
    renderPresetCities();
    setTimeout(() => $('citySearchInput').focus({ preventScroll: true }), 120);
  }

  function renderSavedCities() {
    const saved = state.settings.savedLocations || [];
    const curId = state.settings.currentLocation ? state.settings.currentLocation.id : '';
    $('savedCityList').innerHTML = saved.map((c) => `
      <div class="city-card ${c.id === curId ? 'active' : ''}" data-select-saved="${escapeHtml(c.id)}" title="点击切换，长按拖动调整排序">
        <div>
          <div class="city-card-name">${escapeHtml(formatLocDisplay(c))}</div>
          <div class="city-card-sub">${escapeHtml(c.country || '')}${c.timezone && c.timezone !== 'auto' ? ' · ' + escapeHtml(c.timezone) : ''}</div>
        </div>
        ${saved.length > 1 ? `<button class="city-del-btn" type="button" data-del-saved="${escapeHtml(c.id)}" title="移除收藏">✕</button>` : ''}
      </div>`).join('');
  }

  function renderPresetCities() {
    $('presetCityList').innerHTML = PRESET_CITIES.map((c, idx) =>
      `<button class="preset-pill" type="button" data-preset-idx="${idx}">${escapeHtml(c.country)} · ${escapeHtml(c.name)}</button>`
    ).join('');
  }

  let lastSearchResults = [];
  function renderCitySearchCards(list, note) {
    lastSearchResults = list;
    const head = note ? `<div style="grid-column:1/-1;color:#64748b;font-size:11px;padding:0 2px 4px;">${note}</div>` : '';
    if (!list.length) {
      $('citySearchList').innerHTML = head + '<div style="grid-column:1/-1;color:#94a3b8;font-size:12px;padding:8px 2px;">按回车键联网搜索全球完整地址或地标…</div>';
      return;
    }
    $('citySearchList').innerHTML = head + list.map((c, idx) => {
      const sub = c.subtitle || [c.country, c.admin1].filter((x) => x && x !== c.name).join(' · ') || c.timezone || '';
      return `
      <div class="city-card" data-search-idx="${idx}">
        <div>
          <div class="city-card-name">${escapeHtml(c.name)}</div>
          <div class="city-card-sub">${escapeHtml(sub)}</div>
        </div>
      </div>`;
    }).join('');
  }

  async function runOnlineCitySearch(q) {
    $('citySearchList').innerHTML = '<div style="grid-column:1/-1;color:#64748b;font-size:12px;padding:8px 2px;">正在联网检索全球地区…</div>';
    try {
      const res = await rpc('searchLocations', { query: q });
      const list = Array.isArray(res) ? res : [];
      if (!list.length) {
        $('citySearchList').innerHTML = '<div style="grid-column:1/-1;color:#94a3b8;font-size:12px;padding:8px 2px;">未找到匹配地区，可尝试用中文、日文或英文城市名搜索。</div>';
        return;
      }
      renderCitySearchCards(list, '');
    } catch (err) {
      $('citySearchList').innerHTML = `<div style="grid-column:1/-1;color:#dc2626;font-size:12px;">搜索失败：${escapeHtml(err.message)}</div>`;
    }
  }

  function handleCitySearchInput(val) {
    const q = val.trim();
    clearTimeout(searchDebounce);
    if (!q) {
      $('searchResultsSection').classList.add('hidden');
      return;
    }
    $('searchResultsSection').classList.remove('hidden');

    // 1. 0ms 优先检索内置离线词库（不打外部接口、零限流！）
    const low = q.toLowerCase();
    const localHits = OFFLINE_CITIES.filter((c) => {
      const hay = [c.name, c.admin1, c.country, c.alias || ''].join(' ').toLowerCase();
      return hay.includes(low) || low.includes(c.name.toLowerCase());
    });
    if (localHits.length > 0) {
      renderCitySearchCards(localHits, '离线词库秒速命中（按回车可联网搜更精细地标）');
      return;
    }

    // 2. 离线未命中时，停顿 550ms 自动联网查一次（或用户直接按回车立即查）
    renderCitySearchCards([], '');
    searchDebounce = setTimeout(() => runOnlineCitySearch(q), 550);
  }

  async function selectLocation(loc) {
    if (!loc) return;
    $('cityModal').classList.remove('open');

    const reqSeq = ++state.weatherReqSeq;
    const prevId = state.settings.currentLocation ? state.settings.currentLocation.id : '';
    state.settings.currentLocation = loc;

    // 1. 立即乐观切换 UI（0ms 响应）：如果内存里已有缓存，直接秒显！
    const memEntry = state.weatherCache[loc.id];
    const isFresh = memEntry && (Date.now() - memEntry.fetchedAt < 5 * 60 * 1000);
    if (memEntry && memEntry.data) {
      state.weather = memEntry.data;
    } else if (prevId !== loc.id) {
      state.weather = null;
    }

    renderHeaderWeather();
    if (state.settings.activeView === 'weather') {
      renderWeatherDashboard();
      state.calendarDirty = true;
    } else {
      renderCalendar();
    }
    if (Mascot && prevId !== loc.id) Mascot.onLocationChanged(loc, state.weather);

    // 2. 极速持久化并读取磁盘缓存（后端不阻塞联网）
    try {
      const res = await rpc('setLocation', { location: loc });
      if (reqSeq !== state.weatherReqSeq) return;
      if (res.settings) {
        state.settings = res.settings;
        renderHeaderWeather();
      }
      if (res.weather && !memEntry) {
        state.weatherCache[loc.id] = { data: res.weather, fetchedAt: 0 };
        state.weather = res.weather;
        renderHeaderWeather();
        if (state.settings.activeView === 'weather') renderWeatherDashboard();
        else renderCalendar();
      }
    } catch (err) {
      showToast('切换地区失败：' + err.message);
      return;
    }

    // 3. 若 5 分钟内已拉过最新天气，直接结束零请求；否则后台静默拉最新并局部更新
    if (isFresh) return;
    try {
      const fresh = await rpc('fetchWeather', { location: loc, forceJma: false });
      state.weatherCache[loc.id] = { data: fresh, fetchedAt: Date.now() };
      if (reqSeq !== state.weatherReqSeq) return;
      state.weather = fresh;
      renderHeaderWeather();
      if (state.settings.activeView === 'weather') {
        renderWeatherDashboard();
        state.calendarDirty = true;
      } else {
        renderCalendar();
      }
    } catch (err) {
      if (reqSeq === state.weatherReqSeq && !state.weather) {
        showToast('获取天气失败：' + err.message);
      }
    }
  }

  // 后台低优先级预热其他收藏地区的天气，保证点击顶部胶囊 0ms 瞬切
  async function warmSavedLocations() {
    const saved = (state.settings.savedLocations || []).slice(0, 8);
    const curId = state.settings.currentLocation ? state.settings.currentLocation.id : '';
    for (const loc of saved) {
      if (!loc || loc.id === curId) continue;
      if (state.weatherCache[loc.id] && (Date.now() - state.weatherCache[loc.id].fetchedAt < 10 * 60 * 1000)) continue;
      try {
        const data = await rpc('fetchWeather', { location: loc, forceJma: false });
        state.weatherCache[loc.id] = { data, fetchedAt: Date.now() };
      } catch {}
    }
  }

  // ==================== 通用丝滑长按/拖拽地区排序 ====================
  let suppressCityClickUntil = 0;

  function setupSortableCities(container, itemSelector, idAttr, isHorizontal) {
    let dragState = null;

    function clearTargetHints() {
      container.querySelectorAll('.drag-target-before, .drag-target-after').forEach((el) => {
        el.classList.remove('drag-target-before', 'drag-target-after');
      });
    }

    function startDragging(st, e) {
      if (st.active) return;
      st.active = true;
      const rect = st.sourceEl.getBoundingClientRect();
      const ghost = st.sourceEl.cloneNode(true);
      ghost.classList.add('drag-ghost');
      ghost.style.width = rect.width + 'px';
      ghost.style.height = rect.height + 'px';
      ghost.style.left = (e.clientX - st.offsetX) + 'px';
      ghost.style.top = (e.clientY - st.offsetY) + 'px';
      document.body.appendChild(ghost);
      st.ghost = ghost;
      st.sourceEl.classList.add('drag-source');
    }

    function cleanup(commit) {
      if (!dragState) return;
      const st = dragState;
      dragState = null;
      clearTimeout(st.holdTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      clearTargetHints();
      if (st.sourceEl) st.sourceEl.classList.remove('drag-source');
      if (st.ghost) st.ghost.remove();

      if (st.active) {
        suppressCityClickUntil = Date.now() + 260;
        if (commit && st.targetId && st.targetId !== st.sourceId) {
          const list = (state.settings.savedLocations || []).slice();
          const fromIdx = list.findIndex((x) => x.id === st.sourceId);
          let toIdx = list.findIndex((x) => x.id === st.targetId);
          if (fromIdx >= 0 && toIdx >= 0) {
            const [moved] = list.splice(fromIdx, 1);
            toIdx = list.findIndex((x) => x.id === st.targetId);
            if (st.insertAfter) toIdx += 1;
            list.splice(toIdx, 0, moved);
            state.settings.savedLocations = list;
            renderHeaderWeather();
            if ($('cityModal').classList.contains('open')) renderSavedCities();
            rpc('reorderSavedLocations', { ids: list.map((x) => x.id) })
              .then((next) => { if (next) state.settings = next; })
              .catch(() => {});
            showToast('已更新地区显示顺序 ✓');
          }
        }
      }
    }

    function onMove(e) {
      if (!dragState) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (!dragState.active && Math.hypot(dx, dy) > 6) {
        clearTimeout(dragState.holdTimer);
        startDragging(dragState, e);
      }
      if (!dragState.active) return;

      dragState.ghost.style.left = (e.clientX - dragState.offsetX) + 'px';
      dragState.ghost.style.top = (e.clientY - dragState.offsetY) + 'px';

      clearTargetHints();
      dragState.targetId = null;
      const els = Array.from(container.querySelectorAll(itemSelector));
      let best = null;
      let bestDist = Infinity;
      for (const el of els) {
        const id = el.getAttribute(idAttr);
        if (!id || id === dragState.sourceId) continue;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dist = isHorizontal ? Math.abs(e.clientX - cx) : Math.hypot(e.clientX - cx, e.clientY - cy);
        if (dist < bestDist) {
          bestDist = dist;
          best = { el, id, after: isHorizontal ? e.clientX > cx : (e.clientY > cy || (Math.abs(e.clientY - cy) < r.height / 2 && e.clientX > cx)) };
        }
      }
      if (best && bestDist < 160) {
        dragState.targetId = best.id;
        dragState.insertAfter = best.after;
        best.el.classList.add(best.after ? 'drag-target-after' : 'drag-target-before');
      }
    }

    function onUp() { cleanup(true); }
    function onCancel() { cleanup(false); }

    container.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('[data-del-saved]')) return;
      const el = e.target.closest(itemSelector);
      if (!el) return;
      const id = el.getAttribute(idAttr);
      if (!id) return;
      const rect = el.getBoundingClientRect();
      dragState = {
        sourceEl: el,
        sourceId: id,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        active: false,
        ghost: null,
        targetId: null,
        insertAfter: false,
        holdTimer: setTimeout(() => {
          if (dragState) startDragging(dragState, { clientX: dragState.startX, clientY: dragState.startY });
        }, 180)
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    });
  }

  // ==================== 同步与后台刷新 ====================
  async function refreshAll(showFeedback) {
    if (state.syncing) return;
    state.syncing = true;
    const svg = $('refreshSvg');
    svg.classList.add('spinning');
    try {
      const curLoc = state.settings.currentLocation;
      const [wRes, gRes] = await Promise.allSettled([
        rpc('fetchWeather', { location: curLoc, forceJma: !!showFeedback }),
        rpc('syncGoogle', { year: state.calYear, month: state.calMonth + 1 })
      ]);
      if (wRes.status === 'fulfilled' && wRes.value) {
        if (curLoc) state.weatherCache[curLoc.id] = { data: wRes.value, fetchedAt: Date.now() };
        state.weather = wRes.value;
        renderHeaderWeather();
        if (state.settings.activeView === 'weather') {
          renderWeatherDashboard();
          state.calendarDirty = true;
        }
      }
      if (gRes.status === 'fulfilled' && gRes.value) {
        applyCalendarSnapshot(gRes.value);
      } else if (state.settings.activeView === 'calendar') {
        renderCalendar();
      }
      if (showFeedback) showToast('已静默同步最新日历与天气 ✓');
    } finally {
      state.syncing = false;
      svg.classList.remove('spinning');
    }
  }

  function handleHostEvent(name, payload) {
    if (name === 'triggerRefresh') refreshAll(true);
    else if (name === 'backgroundTick') refreshAll(false);
    else if (name === 'settingsUpdated' && payload) {
      state.settings = payload;
      updateSettingsUI();
      applyTheme();
    } else if (name === 'systemThemeChanged' && payload) {
      state.isSystemDark = !!payload.isSystemDark;
      applyTheme();
    } else if (name === 'updateProgress' && payload) {
      renderUpdateProgress(payload);
    }
  }

  function closeAllPopovers() {
    $('calPickerPopup').classList.remove('open');
    $('settingsMenu').classList.remove('open');
    if ($('mascotContextMenu')) $('mascotContextMenu').classList.remove('open');
  }

  // ==================== 事件绑定 ====================
  function bindEvents() {
    // 顶部栏空白处支持自由模式下拖动窗口
    $('topBar').addEventListener('mousedown', (e) => {
      if (e.button !== 0 || state.settings.lockTopRight) return;
      if (e.target.closest('button, input, select, .popover')) return;
      rpc('startDrag').catch(() => {});
    });

    $('tabCalendar').onclick = () => switchView('calendar', true);
    $('tabWeather').onclick = () => switchView('weather', true);
    $('btnToggleWeatherQuick').onclick = () => switchView(state.settings.activeView === 'weather' ? 'calendar' : 'weather', true);
    $('btnCityPicker').onclick = openCityModal;
    $('btnWeatherSwitchCity').onclick = openCityModal;
    $('btnCloseCityModal').onclick = () => $('cityModal').classList.remove('open');
    $('cityModal').addEventListener('click', (e) => { if (e.target === $('cityModal')) $('cityModal').classList.remove('open'); });
    $('citySearchInput').addEventListener('input', (e) => handleCitySearchInput(e.target.value));
    $('citySearchInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = e.target.value.trim();
        if (q) {
          clearTimeout(searchDebounce);
          $('searchResultsSection').classList.remove('hidden');
          runOnlineCitySearch(q);
        }
      }
    });

    // 四边四角原生窗口缩放
    document.querySelectorAll('.resize-handle').forEach((handle) => {
      handle.addEventListener('mousedown', async (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        try {
          const updated = await rpc('startResize', { edge: handle.dataset.resize });
          if (updated) {
            state.settings = updated;
            state.lastSentHeight = updated.baseLogicalHeight || state.lastSentHeight;
            updateSettingsUI();
            renderCalendar();
          }
        } catch {}
      });
    });

    // 全局日程与任务搜索
    $('btnSearchEvents').onclick = openSearchModal;
    $('btnCloseSearchModal').onclick = () => $('searchModal').classList.remove('open');
    $('searchModal').addEventListener('click', (e) => { if (e.target === $('searchModal')) $('searchModal').classList.remove('open'); });
    $('eventSearchInput').addEventListener('input', (e) => renderEventSearch(e.target.value));
    $('eventSearchList').addEventListener('click', (e) => {
      const hit = e.target.closest('.search-hit-item');
      if (!hit) return;
      $('searchModal').classList.remove('open');
      const dateStr = hit.dataset.hitDate;
      if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const [y, m] = dateStr.split('-').map(Number);
        state.calYear = y;
        state.calMonth = m - 1;
        state.selectedDate = dateStr;
        state.agendaMode = 'day';
        syncAgendaModeButtons();
        switchView('calendar', false);
        renderCalendar();
      }
      openItemByKey(hit.dataset.hitKind, hit.dataset.hitId, hit.dataset.hitParent);
    });

    $('citySearchList').addEventListener('click', (e) => {
      const card = e.target.closest('[data-search-idx]');
      if (card) selectLocation(lastSearchResults[Number(card.dataset.searchIdx)]);
    });
    $('savedCityList').addEventListener('click', async (e) => {
      if (Date.now() < suppressCityClickUntil) return;
      const del = e.target.closest('[data-del-saved]');
      if (del) {
        e.stopPropagation();
        state.settings = await rpc('removeSavedLocation', { id: del.dataset.delSaved });
        renderSavedCities();
        renderHeaderWeather();
        return;
      }
      const card = e.target.closest('[data-select-saved]');
      if (card) {
        const loc = (state.settings.savedLocations || []).find((x) => x.id === card.dataset.selectSaved);
        if (loc) selectLocation(loc);
      }
    });
    $('presetCityList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset-idx]');
      if (btn) selectLocation(PRESET_CITIES[Number(btn.dataset.presetIdx)]);
    });
    $('favCityPills').addEventListener('click', (e) => {
      if (Date.now() < suppressCityClickUntil) return;
      const btn = e.target.closest('[data-quick-city]');
      if (!btn) return;
      const loc = (state.settings.savedLocations || []).find((x) => x.id === btn.dataset.quickCity);
      if (loc) selectLocation(loc);
    });

    // 绑定顶部收藏胶囊条 + 弹窗收藏卡片的长按/拖拽排序
    setupSortableCities($('favCityPills'), '.fav-pill', 'data-quick-city', true);
    setupSortableCities($('savedCityList'), '.city-card', 'data-select-saved', false);

    // 日历翻月 & 今天
    $('btnPrevMonth').onclick = () => changeMonth(-1);
    $('btnNextMonth').onclick = () => changeMonth(1);
    $('btnToday').onclick = async () => {
      const now = getLocalNow();
      state.calYear = now.year;
      state.calMonth = now.month;
      state.selectedDate = now.dateStr;
      state.agendaMode = 'day';
      syncAgendaModeButtons();
      renderCalendar();
      if (state.googleConnected && state.syncedRangeStart && (now.dateStr < state.syncedRangeStart || now.dateStr > state.syncedRangeEnd)) {
        try {
          const snap = await rpc('syncGoogle', { year: state.calYear, month: state.calMonth + 1 });
          applyCalendarSnapshot(snap);
        } catch (err) {
          showToast('同步今天日程失败：' + err.message);
        }
      }
    };

    // 平铺日历选择器
    $('btnCalPicker').onclick = (e) => {
      e.stopPropagation();
      const willOpen = !$('calPickerPopup').classList.contains('open');
      closeAllPopovers();
      if (willOpen) { renderCalPickerPopup(); $('calPickerPopup').classList.add('open'); }
    };
    $('calPickerGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-cal]');
      if (!btn) return;
      state.selectedCalendarId = btn.dataset.pickCal;
      updateCalendarPickerLabel();
      $('calPickerPopup').classList.remove('open');
      renderCalendar();
    });
    $('btnOpenCalManage').onclick = openCalManageModal;
    $('btnCloseCalManage').onclick = () => $('calManageModal').classList.remove('open');
    $('calManageModal').addEventListener('click', (e) => { if (e.target === $('calManageModal')) $('calManageModal').classList.remove('open'); });

    $('btnManageCreateCal').onclick = async () => {
      const inp = $('manageNewCalName');
      const name = inp.value.trim();
      if (!name) return;
      try {
        const created = await rpc('createCalendar', { name });
        state.calendars.push(created);
        inp.value = '';
        renderCalManageList();
        showToast(`已创建日历「${created.name}」`);
      } catch (err) { showToast(err.message); }
    };
    $('calManageList').addEventListener('click', async (e) => {
      const saveBtn = e.target.closest('[data-rename-save]');
      if (saveBtn) {
        const id = saveBtn.dataset.renameSave;
        const input = $('calManageList').querySelector(`[data-rename-input="${CSS.escape(id)}"]`);
        const newName = input ? input.value.trim() : '';
        if (!newName) return;
        try {
          await rpc('renameCalendar', { id, role: saveBtn.dataset.role, name: newName });
          const c = state.calendars.find((x) => x.id === id);
          if (c) c.name = newName;
          state.events.forEach((ev) => { if (ev.calendarId === id) ev.calendarName = newName; });
          updateCalendarPickerLabel();
          renderCalendar();
          showToast(`已重命名为「${newName}」`);
        } catch (err) { showToast(err.message); }
        return;
      }
      const delBtn = e.target.closest('[data-del-cal]');
      if (delBtn) {
        if (!delBtn.classList.contains('confirming')) {
          delBtn.classList.add('confirming');
          delBtn.textContent = '确认删除？';
          setTimeout(() => {
            if (delBtn.isConnected && delBtn.classList.contains('confirming')) {
              delBtn.classList.remove('confirming');
              delBtn.textContent = delBtn.dataset.role === 'owner' ? '删除' : '取消订阅';
            }
          }, 3500);
          return;
        }
        const id = delBtn.dataset.delCal;
        delBtn.disabled = true;
        delBtn.textContent = '删除中…';
        try {
          const res = await rpc('deleteCalendar', {
            id,
            role: delBtn.dataset.role,
            primary: delBtn.dataset.primary === '1',
            isLocal: delBtn.dataset.local === '1'
          });
          if (res && res.settings) state.settings = res.settings;
          state.calendars = state.calendars.filter((x) => x.id !== id);
          state.events = state.events.filter((ev) => ev.calendarId !== id);
          if (state.selectedCalendarId === id) state.selectedCalendarId = '*';
          renderCalManageList();
          renderIcsFeedList();
          updateCalendarPickerLabel();
          renderCalendar();
          showToast('已删除该日历 ✓');
        } catch (err) {
          delBtn.disabled = false;
          delBtn.classList.remove('confirming');
          delBtn.textContent = '重试删除';
          showToast(err.message);
        }
        return;
      }
      const sw = e.target.closest('[data-color-cal]');
      if (sw) {
        const id = sw.dataset.colorCal;
        try {
          const res = await rpc('updateCalendarColor', {
            id,
            colorId: sw.dataset.colorId,
            customHex: id.startsWith('ics-') ? sw.dataset.colorHex : '',
            isLocal: sw.dataset.local === '1'
          });
          const c = state.calendars.find((x) => x.id === id);
          if (c) c.color = res.color;
          state.events.forEach((ev) => { if (ev.calendarId === id) ev.color = res.color; });
          renderCalManageList();
          updateCalendarPickerLabel();
          renderCalendar();
          showToast('已更新日历颜色 ✓');
        } catch (err) { showToast(err.message); }
      }
    });
    $('calManageList').addEventListener('change', async (e) => {
      const picker = e.target.closest('[data-custom-color-cal]');
      if (!picker) return;
      const id = picker.dataset.customColorCal;
      const hex = picker.value;
      try {
        const res = await rpc('updateCalendarColor', { id, colorId: '', customHex: hex, isLocal: picker.dataset.local === '1' });
        const c = state.calendars.find((x) => x.id === id);
        if (c) c.color = res.color;
        state.events.forEach((ev) => { if (ev.calendarId === id) ev.color = res.color; });
        renderCalManageList();
        updateCalendarPickerLabel();
        renderCalendar();
        showToast('已应用自定义颜色 ✓');
      } catch (err) { showToast(err.message); }
    });

    // ICS 订阅添加与删除
    $('btnAddIcsFeed').onclick = async () => {
      const name = $('icsNameInput').value.trim();
      const url = $('icsUrlInput').value.trim();
      if (!name || !url) { showToast('请填写订阅名称和 .ics 链接'); return; }
      showToast('正在拉取订阅日历…');
      try {
        const res = await rpc('addIcsFeed', { name, url, color: '#7c3aed' });
        if (res.settings) state.settings = res.settings;
        $('icsNameInput').value = '';
        $('icsUrlInput').value = '';
        renderIcsFeedList();
        const snap = await rpc('syncGoogle', { year: state.calYear, month: state.calMonth + 1 });
        applyCalendarSnapshot(snap);
        showToast(`已订阅「${name}」（共 ${(res.events || []).length} 条日程）✓`);
      } catch (err) {
        showToast(err.message);
      }
    };
    $('icsFeedList').addEventListener('click', async (e) => {
      const del = e.target.closest('[data-del-ics]');
      if (!del) return;
      try {
        state.settings = await rpc('removeIcsFeed', { id: del.dataset.delIcs });
        renderIcsFeedList();
        const snap = await rpc('syncGoogle', { year: state.calYear, month: state.calMonth + 1 });
        applyCalendarSnapshot(snap);
        showToast('已移除订阅日历');
      } catch (err) { showToast(err.message); }
    });

    // 月历格子与日程点击 + 双击日期格直接新建日程
    $('monthGridContainer').addEventListener('click', (e) => {
      const evEl = e.target.closest('[data-kind]');
      if (evEl) {
        e.stopPropagation();
        openItemByKey(evEl.dataset.kind, evEl.dataset.id, evEl.dataset.parent);
        return;
      }
      const cell = e.target.closest('.cal-cell');
      if (cell) {
        const pickedDate = cell.dataset.date;
        state.selectedDate = pickedDate;
        state.agendaMode = 'day';
        syncAgendaModeButtons();
        renderCalendar();
        if (Mascot) {
          const dayCount = getAgendaList().length;
          const dw = (state.weather && Array.isArray(state.weather.daily))
            ? state.weather.daily.find((d) => d.date === pickedDate)
            : null;
          const freshCell = $('monthGridContainer').querySelector(`.cal-cell[data-date="${pickedDate}"]`);
          Mascot.onDateSelected(pickedDate, dayCount, dw, freshCell);
        }
      }
    });
    $('monthGridContainer').addEventListener('dblclick', (e) => {
      if (e.target.closest('[data-kind]')) return;
      const cell = e.target.closest('.cal-cell');
      if (!cell) return;
      state.selectedDate = cell.dataset.date;
      state.agendaMode = 'day';
      syncAgendaModeButtons();
      renderCalendar();
      openDrawer('event', null);
    });

    // 详单点击与一键勾 Tasks
    $('agendaGrid').addEventListener('click', (e) => {
      const chk = e.target.closest('[data-toggle-task]');
      if (chk) {
        e.stopPropagation();
        toggleTaskQuick(chk.dataset.toggleTask, chk.dataset.listId);
        return;
      }
      const card = e.target.closest('.agenda-card');
      if (card) {
        openItemByKey(card.dataset.kind, card.dataset.id, card.dataset.parent);
      }
    });

    $('btnCol1').onclick = () => updateSettingPatch({ agendaColumns: 1 });
    $('btnCol2').onclick = () => updateSettingPatch({ agendaColumns: 2 });
    $('btnAgDay').onclick = () => { state.agendaMode = 'day'; syncAgendaModeButtons(); renderAgenda(); };
    $('btnAgTodo').onclick = () => { state.agendaMode = 'incomplete'; syncAgendaModeButtons(); renderAgenda(); };
    $('btnAgUndated').onclick = () => { state.agendaMode = 'undated'; syncAgendaModeButtons(); renderAgenda(); };
    $('btnNewEvent').onclick = () => openDrawer('event', null);
    $('btnNewTask').onclick = () => openDrawer('task', null);
    $('quickAddInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') quickAddTask(); });

    // 编辑抽屉控件
    $('btnCloseDrawer').onclick = closeDrawer;
    $('drawerBackdrop').addEventListener('click', (e) => { if (e.target === $('drawerBackdrop')) closeDrawer(); });
    $('edAllDay').onchange = () => {
      const all = $('edAllDay').checked;
      $('edStartTimeWrap').classList.toggle('hidden', all);
      $('edEndTimeWrap').classList.toggle('hidden', all);
    };
    $('edTaskDated').onchange = () => {
      $('edTaskDueWrap').classList.toggle('hidden', !$('edTaskDated').checked);
    };
    $('edCalComboBtn').onclick = (e) => {
      e.stopPropagation();
      $('edTaskListMenu').classList.remove('open');
      $('edCalMenu').classList.toggle('open');
    };
    $('edCalMenu').addEventListener('click', (e) => {
      const opt = e.target.closest('[data-ed-cal-id]');
      if (!opt) return;
      state.drawerCalendarId = opt.dataset.edCalId;
      renderDrawerCalendarCombo();
      $('edCalMenu').classList.remove('open');
    });
    $('edTaskListComboBtn').onclick = (e) => {
      e.stopPropagation();
      if ($('edTaskListComboBtn').disabled) return;
      $('edCalMenu').classList.remove('open');
      $('edTaskListMenu').classList.toggle('open');
    };
    $('edTaskListMenu').addEventListener('click', (e) => {
      const opt = e.target.closest('[data-ed-tasklist-id]');
      if (!opt) return;
      state.drawerTaskListId = opt.dataset.edTasklistId;
      renderDrawerTaskListCombo(false);
      $('edTaskListMenu').classList.remove('open');
    });
    $('btnInlineCreateCal').onclick = async () => {
      const name = $('edNewCalName').value.trim();
      if (!name) return;
      try {
        const created = await rpc('createCalendar', { name });
        state.calendars.push(created);
        state.drawerCalendarId = created.id;
        renderDrawerCalendarCombo();
        $('edNewCalName').value = '';
        showToast(`已创建并选中「${created.name}」`);
      } catch (err) { $('edHint').textContent = err.message; }
    };
    $('btnOpenMap').onclick = () => {
      const loc = $('edLocation').value.trim();
      if (loc) rpc('openUrl', { url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(loc) });
    };
    $('btnDrawerSave').onclick = saveDrawer;
    $('btnDrawerDelete').onclick = deleteDrawerItem;

    // 刷新、最小化、设置菜单
    $('btnRefresh').onclick = () => refreshAll(true);
    $('btnMinimize').onclick = () => rpc('minimizeToTray');
    $('btnOpenJmaUrl').onclick = () => {
      const url = $('btnOpenJmaUrl').dataset.url;
      if (url) rpc('openUrl', { url });
    };

    $('btnSettings').onclick = (e) => {
      e.stopPropagation();
      const willOpen = !$('settingsMenu').classList.contains('open');
      closeAllPopovers();
      if (willOpen) { updateSettingsUI(); $('settingsMenu').classList.add('open'); }
    };
    $('themeLight').onclick = () => updateSettingPatch({ theme: 'light' });
    $('themeDark').onclick = () => updateSettingPatch({ theme: 'dark' });
    $('themeSystem').onclick = () => updateSettingPatch({ theme: 'system' });
    $('mascotRoam').onclick = () => Mascot && Mascot.setMode('roam');
    $('mascotStay').onclick = () => Mascot && Mascot.setMode('stay');
    $('mascotMini').onclick = () => Mascot && Mascot.setMode('mini');
    $('mascotOff').onclick = () => Mascot && Mascot.setMode('off');
    $('optImportLive2D').onclick = handleImportLive2D;
    $('holBoth').onclick = () => updateSettingPatch({ holidayMode: 'both' });
    $('holCn').onclick = () => updateSettingPatch({ holidayMode: 'cn' });
    $('holJp').onclick = () => updateSettingPatch({ holidayMode: 'jp' });
    $('holOff').onclick = () => updateSettingPatch({ holidayMode: 'off' });

    $('btnWidthMinus').onclick = () => updateSettingPatch({ logicalWidth: Math.max(540, state.settings.logicalWidth - 40) });
    $('btnWidthPlus').onclick = () => updateSettingPatch({ logicalWidth: Math.min(1400, state.settings.logicalWidth + 40) });
    $('optLockTopRight').onclick = () => updateSettingPatch({ lockTopRight: !state.settings.lockTopRight });
    $('optKeepBottom').onclick = () => updateSettingPatch({ keepBottomDesktop: !state.settings.keepBottomDesktop });
    $('optAutoExpand').onclick = () => updateSettingPatch({ autoExpandHeight: !state.settings.autoExpandHeight });
    $('optCellWeather').onclick = () => updateSettingPatch({ showCellWeather: !state.settings.showCellWeather });
    $('optStartup').onclick = () => updateSettingPatch({ startupEnabled: !state.settings.startupEnabled });
    $('optOpenSyncGuide').onclick = () => openSyncGuideModal('full');
    $('btnFooterSync').onclick = () => openSyncGuideModal('full');
    $('btnBannerGuide').onclick = () => openSyncGuideModal('full');
    $('btnBannerDismiss').onclick = () => {
      try { localStorage.setItem('totosunny_guide_dismissed_v1', '1'); } catch {}
      $('authBanner').classList.add('hidden');
    };
    $('btnCloseSyncGuide').onclick = () => $('syncGuideModal').classList.remove('open');
    $('syncGuideModal').addEventListener('click', (e) => {
      if (e.target === $('syncGuideModal')) $('syncGuideModal').classList.remove('open');
    });
    document.querySelectorAll('[data-guide-tier]').forEach((btn) => {
      btn.onclick = () => switchGuideTier(btn.dataset.guideTier);
    });
    document.querySelectorAll('[data-guide-src]').forEach((btn) => {
      btn.onclick = () => switchGuideSource(btn.dataset.guideSrc);
    });
    if ($('btnOpenSourceSite')) {
      $('btnOpenSourceSite').onclick = () => {
        const cfg = GUIDE_SOURCES[activeGuideSrc] || GUIDE_SOURCES.gcal;
        rpc('openUrl', { url: cfg.siteUrl });
      };
    }
    if ($('btnOpenGithubGuide')) {
      $('btnOpenGithubGuide').onclick = () => rpc('openUrl', { url: 'https://github.com/WilliamsC0312/TotoSunny#日历导入教程' });
    }
    if ($('btnPasteClipLink')) {
      $('btnPasteClipLink').onclick = () => {
        if (detectedClipUrl && $('guideLinkUrl')) {
          $('guideLinkUrl').value = detectedClipUrl;
          $('btnPasteClipLink').classList.add('hidden');
          showToast('已一键填入剪贴板中的日历链接 ✓');
        }
      };
    }
    window.addEventListener('focus', () => {
      if ($('syncGuideModal') && $('syncGuideModal').classList.contains('open')) probeClipboardForIcs();
    });
    if ($('btnFooterVersion')) $('btnFooterVersion').onclick = () => openUpdateModal(true);
    $('guideLinkColors').addEventListener('click', (e) => {
      const d = e.target.closest('[data-gcol]');
      if (!d) return;
      guideLinkColor = d.dataset.gcol;
      $('guideLinkColors').querySelectorAll('[data-gcol]').forEach((x) => x.classList.toggle('active', x === d));
    });
    $('guideFileColors').addEventListener('click', (e) => {
      const d = e.target.closest('[data-gcol]');
      if (!d) return;
      guideFileColor = d.dataset.gcol;
      $('guideFileColors').querySelectorAll('[data-gcol]').forEach((x) => x.classList.toggle('active', x === d));
    });
    $('btnOpenGcloud').onclick = () => rpc('openUrl', { url: 'https://console.cloud.google.com/apis/credentials' });
    $('btnGuideSyncLink').onclick = async () => {
      const name = $('guideLinkName').value.trim() || '我的日历';
      const url = $('guideLinkUrl').value.trim();
      if (!url) { showToast('请先粘贴日历的 iCal / .ics 链接'); return; }
      const btn = $('btnGuideSyncLink');
      btn.disabled = true;
      btn.textContent = '正在同步日历…';
      try {
        const res = await rpc('addIcsFeed', { name, url, color: guideLinkColor });
        if (res.settings) state.settings = res.settings;
        $('guideLinkUrl').value = '';
        $('syncGuideModal').classList.remove('open');
        const snap = await rpc('syncGoogle', { year: state.calYear, month: state.calMonth + 1 });
        applyCalendarSnapshot(snap);
        showToast(`已免登录同步「${name}」（共 ${(res.events || []).length} 条日程）✓`);
        if (Mascot) Mascot.onItemSaved('event', name);
      } catch (err) {
        showToast(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = '添加只读日历订阅（仅查看）';
      }
    };
    $('btnGuideImportFile').onclick = async () => {
      const name = $('guideFileName').value.trim();
      try {
        const res = await rpc('importIcsFile', { name, color: guideFileColor });
        if (!res || res.cancelled) return;
        $('guideFileName').value = '';
        $('syncGuideModal').classList.remove('open');
        const snap = await rpc('syncGoogle', { year: state.calYear, month: state.calMonth + 1 });
        applyCalendarSnapshot(snap);
        showToast(`已导入「${res.calendar ? res.calendar.name : '本地日历'}」（共 ${res.count || 0} 条可编辑日程）✓`);
        if (Mascot) Mascot.onItemSaved('event', res.calendar ? res.calendar.name : '本地日历');
      } catch (err) {
        showToast(err.message);
      }
    };
    $('btnGuideImportCreds').onclick = handleImportCredentials;
    $('btnGuideLoginGoogle').onclick = handleLoginGoogle;
    $('optCalManage').onclick = openCalManageModal;
    $('optDisconnectGoogle').onclick = async () => {
      closeAllPopovers();
      const localSnap = await rpc('disconnectGoogle');
      applyCalendarSnapshot(localSnap);
      showToast('已断开 Google，已无缝切回纯本地模式');
    };
    $('optCheckUpdate').onclick = () => openUpdateModal(true);
    $('btnCloseUpdateModal').onclick = () => {
      if (!state.updatingNow) $('updateModal').classList.remove('open');
    };
    $('updateModal').addEventListener('click', (e) => {
      if (e.target === $('updateModal') && !state.updatingNow) $('updateModal').classList.remove('open');
    });
    $('btnUpdRecheck').onclick = () => runUpdateCheck(false);
    $('btnUpdOpenRelease').onclick = () => {
      if (state.updateInfo && state.updateInfo.releaseUrl) rpc('openUrl', { url: state.updateInfo.releaseUrl });
    };
    $('btnUpdInstall').onclick = () => triggerInstallUpdate();
    $('optMinimize').onclick = () => { closeAllPopovers(); rpc('minimizeToTray'); };
    $('optQuit').onclick = () => rpc('quitApp');

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.popover, #btnCalPicker, #btnSettings, #mascotContextMenu')) closeAllPopovers();
      if (!e.target.closest('#edCalCombo')) $('edCalMenu').classList.remove('open');
      if (!e.target.closest('#edTaskListCombo')) $('edTaskListMenu').classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
        return;
      }
      if (e.key === 'Escape') {
        closeAllPopovers();
        $('edCalMenu').classList.remove('open');
        $('edTaskListMenu').classList.remove('open');
        $('cityModal').classList.remove('open');
        $('calManageModal').classList.remove('open');
        $('searchModal').classList.remove('open');
        $('syncGuideModal').classList.remove('open');
        if ($('drawerBackdrop').classList.contains('open')) closeDrawer();
        return;
      }
      // 输入框或弹窗打开时不拦截字母/方向快捷键
      if (e.target.closest('input, textarea, select')) return;
      if ($('cityModal').classList.contains('open') || $('calManageModal').classList.contains('open') || $('searchModal').classList.contains('open') || $('drawerBackdrop').classList.contains('open')) return;
      if (state.settings.activeView === 'calendar') {
        if (e.key === 'ArrowLeft') changeMonth(-1);
        else if (e.key === 'ArrowRight') changeMonth(1);
        else if (e.key.toLowerCase() === 't') $('btnToday').click();
      }
    });

    window.addEventListener('resize', () => {
      updateSegSlider();
      if (hourlyChart && state.settings.activeView === 'weather') {
        try { hourlyChart.resize(); } catch {}
      }
      if (typeof Mascot !== 'undefined') Mascot.clampPosition();
    });

    // 监听月历区高度变化，动态适配每格显示条数（拖大自动显示5-6条，拖小自动2-3条不截字）
    if (typeof ResizeObserver !== 'undefined') {
      let resizeRaf = 0;
      const ro = new ResizeObserver(() => {
        if (state.settings.activeView !== 'calendar') return;
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
          const gridH = $('monthGridContainer').clientHeight || 660;
          const first = new Date(state.calYear, state.calMonth, 1);
          const startOffset = (first.getDay() + 6) % 7;
          const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
          const weeks = Math.ceil((startOffset + daysInMonth) / 7);
          const nextSlots = Math.max(1, Math.min(6, Math.floor((gridH / weeks - 32) / 22)));
          if (nextSlots !== state.dynamicMaxSlots) renderCalendar();
        });
      });
      ro.observe($('monthGridContainer'));
    }

    // 每分钟刷新当地时钟显示
    setInterval(() => {
      if (state.settings.activeView === 'weather' && state.weather) {
        const now = getLocalNow();
        $('wLocalTime').textContent = `${state.weather.timezone || ''} · ${now.clockStr}`;
      }
    }, 30000);
  }

  function syncAgendaModeButtons() {
    $('btnAgDay').classList.toggle('active', state.agendaMode === 'day');
    $('btnAgTodo').classList.toggle('active', state.agendaMode === 'incomplete');
    $('btnAgUndated').classList.toggle('active', state.agendaMode === 'undated');
  }

  function openItemByKey(kind, id, parentId) {
    if (kind === 'task') {
      const task = state.tasks.find((t) => t.id === id && t.listId === parentId);
      if (task) openDrawer('task', task);
    } else {
      const ev = state.events.find((e) => e.id === id && e.calendarId === parentId);
      if (ev) openDrawer('event', ev);
    }
  }

  async function changeMonth(delta) {
    const dt = new Date(state.calYear, state.calMonth + delta, 1);
    state.calYear = dt.getFullYear();
    state.calMonth = dt.getMonth();
    state.selectedDate = fmtDateObj(dt);
    state.agendaMode = 'day';
    syncAgendaModeButtons();
    renderCalendar();
    const gridEl = $('monthGridContainer');
    gridEl.classList.remove('animate-month');
    void gridEl.offsetWidth;
    gridEl.classList.add('animate-month');

    // 若翻月超出已缓存的前后半年范围，自动静默补拉
    const viewKey = fmtDateObj(dt);
    if (state.googleConnected && state.syncedRangeStart && (viewKey < state.syncedRangeStart || viewKey > state.syncedRangeEnd)) {
      try {
        const snap = await rpc('syncGoogle', { year: state.calYear, month: state.calMonth + 1 });
        applyCalendarSnapshot(snap);
      } catch (err) {
        showToast('同步该月日程失败：' + err.message);
      }
    }
  }

  async function updateSettingPatch(patch) {
    try {
      const next = await rpc('updateSettings', patch);
      state.settings = next;
      updateSettingsUI();
      applyTheme();
      renderCalendar();
      if (state.settings.activeView === 'weather') renderWeatherDashboard();
    } catch (err) {
      showToast('修改设置失败：' + err.message);
    }
  }

  async function handleImportCredentials() {
    closeAllPopovers();
    try {
      const res = await rpc('importGoogleCredentials');
      if (res && !res.cancelled) {
        state.googleConfigured = !!res.configured;
        updateAuthBanner();
        updateGuideStatus();
        showToast('凭据已导入，请点击第 2 步「连接 Google」完成授权');
      }
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleLoginGoogle() {
    closeAllPopovers();
    showToast('请在浏览器完成 Google 授权…');
    try {
      const snap = await rpc('loginGoogle', { year: state.calYear, month: state.calMonth + 1 });
      applyCalendarSnapshot(snap);
      $('syncGuideModal').classList.remove('open');
      showToast('Google 日历与 Tasks 已连接同步 ✓');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleImportLive2D() {
    closeAllPopovers();
    try {
      const res = await rpc('importLive2DModel');
      if (!res || res.cancelled) return;
      if (res.settings) state.settings = res.settings;
      if (Mascot) {
        if (Mascot.setMode) Mascot.setMode('roam');
        const ok = await Mascot.loadLive2DModel(res.modelUrl, res.modelName, false);
        if (ok) showToast(`已载入 Live2D 模型「${res.modelName}」✓`);
      }
    } catch (err) {
      showToast('导入 Live2D 失败：' + err.message);
    }
  }

  async function handleClearLive2D() {
    try {
      const res = await rpc('clearLive2DModel');
      if (res && res.settings) state.settings = res.settings;
      if (Mascot) Mascot.unloadLive2DModel(false);
    } catch (err) {
      showToast(err.message);
    }
  }

  // ==================== 内置版本检查与自动更新 ====================
  function updateVersionBadges() {
    const lbl = $('lblAppVersion');
    const dot = $('settingsUpdateDot');
    const fPill = $('btnFooterVersion');
    const fTxt = $('footerVerText');
    const info = state.updateInfo;
    const hasNew = !!(info && info.hasUpdate && info.latestVersion);
    if (lbl) {
      lbl.textContent = hasNew ? ('新版 v' + info.latestVersion) : ('v' + (state.appVersion || '1.0.2'));
      lbl.classList.toggle('has-new', hasNew);
    }
    if (fTxt) fTxt.textContent = hasNew ? ('↑ 更新 v' + info.latestVersion) : ('v' + (state.appVersion || '1.0.2'));
    if (fPill) {
      fPill.classList.toggle('has-new', hasNew);
      fPill.title = hasNew ? `发现新版本 v${info.latestVersion}，点击立即更新` : '当前版本，点击检查更新';
    }
    if (dot) dot.classList.toggle('hidden', !hasNew);
  }

  function renderUpdateModalState(info, errMsg) {
    const curEl = $('updCurVer');
    const latEl = $('updLatestVer');
    const statusEl = $('updStatusText');
    const notesWrap = $('updNotesWrap');
    const notesText = $('updNotesText');
    const btnInstall = $('btnUpdInstall');
    const btnRelease = $('btnUpdOpenRelease');

    if (curEl) curEl.textContent = 'v' + (state.appVersion || '1.0.0');
    if (errMsg) {
      if (latEl) latEl.textContent = '连接超时';
      if (statusEl) statusEl.textContent = errMsg + '（若当前网络无法直连 GitHub，可直接点下方按钮用浏览器打开下载页）';
      if (notesWrap) notesWrap.classList.add('hidden');
      if (btnInstall) btnInstall.classList.add('hidden');
      if (btnRelease) {
        btnRelease.classList.remove('hidden');
        btnRelease.textContent = '浏览器打开下载页 ↗';
        btnRelease.onclick = () => rpc('openUrl', { url: 'https://github.com/WilliamsC0312/TotoSunny/releases/latest' });
      }
      return;
    }
    if (!info) {
      if (latEl) latEl.textContent = '检查中…';
      if (statusEl) statusEl.textContent = '正在连接发布服务器检查最新版本…';
      if (notesWrap) notesWrap.classList.add('hidden');
      if (btnInstall) btnInstall.classList.add('hidden');
      if (btnRelease) btnRelease.classList.add('hidden');
      return;
    }

    if (latEl) latEl.textContent = info.configured ? ('v' + (info.latestVersion || state.appVersion)) : '未配置仓库';
    if (statusEl) statusEl.textContent = info.message || (info.hasUpdate ? `发现新版本 v${info.latestVersion}` : '当前已是最新版本');

    if (info.releaseNotes && info.releaseNotes.trim()) {
      if (notesText) notesText.textContent = info.releaseNotes.trim();
      if (notesWrap) notesWrap.classList.remove('hidden');
    } else if (notesWrap) {
      notesWrap.classList.add('hidden');
    }

    if (btnRelease) btnRelease.classList.toggle('hidden', !info.releaseUrl);
    if (btnInstall) {
      const canInstall = !!(info.hasUpdate && info.downloadUrl);
      btnInstall.classList.toggle('hidden', !canInstall);
      btnInstall.disabled = state.updatingNow;
      btnInstall.textContent = (info.platform === 'darwin' || !info.canAutoInstall)
        ? '下载新版 .dmg 安装包'
        : '立即自动更新并重启';
    }
  }

  function renderUpdateProgress(p) {
    const wrap = $('updProgressWrap');
    const bar = $('updProgressBar');
    const text = $('updProgressText');
    if (!wrap) return;
    wrap.classList.remove('hidden');
    const pct = typeof p.percent === 'number' ? p.percent : -1;
    const recMb = ((p.received || 0) / (1024 * 1024)).toFixed(1);
    const totMb = p.total > 0 ? ((p.total || 0) / (1024 * 1024)).toFixed(1) : '?';
    if (bar && pct >= 0) bar.style.width = Math.min(100, Math.max(2, pct)) + '%';
    if (text) {
      text.textContent = pct >= 0
        ? `正在下载更新包… ${pct}% (${recMb} MB / ${totMb} MB)`
        : `正在下载更新包… ${recMb} MB`;
    }
  }

  async function runUpdateCheck(silent) {
    if (!silent) renderUpdateModalState(null, null);
    try {
      const info = await rpc('checkForUpdates');
      state.updateInfo = info;
      if (info && info.currentVersion) state.appVersion = info.currentVersion;
      updateVersionBadges();
      try { localStorage.setItem('totosunny_last_update_check', String(Date.now())); } catch {}
      if (!silent) renderUpdateModalState(info, null);
      else if (info && info.hasUpdate && Mascot && Mascot.say) {
        Mascot.say(`发现 TotoSunny 新版 v${info.latestVersion} 啦，点右上角设置就能升级～`, 6500);
      }
    } catch (err) {
      if (!silent) renderUpdateModalState(null, '检查更新失败：' + err.message);
    }
  }

  function openUpdateModal(autoCheck) {
    closeAllPopovers();
    const wrap = $('updProgressWrap');
    if (wrap && !state.updatingNow) wrap.classList.add('hidden');
    $('updateModal').classList.add('open');
    refreshIcons();
    if (autoCheck || !state.updateInfo) runUpdateCheck(false);
    else renderUpdateModalState(state.updateInfo, null);
  }

  async function triggerInstallUpdate() {
    if (state.updatingNow || !state.updateInfo || !state.updateInfo.downloadUrl) return;
    state.updatingNow = true;
    const btn = $('btnUpdInstall');
    if (btn) { btn.disabled = true; btn.textContent = '下载中…'; }
    renderUpdateProgress({ percent: 2, received: 0, total: state.updateInfo.assetSize || 0 });
    try {
      const res = await rpc('installUpdate', {
        downloadUrl: state.updateInfo.downloadUrl,
        assetName: state.updateInfo.assetName || ''
      });
      if (res && res.openedDmg) {
        state.updatingNow = false;
        if (btn) { btn.disabled = false; btn.textContent = '已下载并打开 .dmg ✓'; }
        showToast('已下载并打开新版 .dmg，请将其拖入「应用程序」覆盖即可');
      } else {
        showToast('更新包下载完成，正在自动升级并重启 TotoSunny…');
      }
    } catch (err) {
      state.updatingNow = false;
      if (btn) { btn.disabled = false; btn.textContent = '重试更新'; }
      showToast('自动更新失败：' + err.message);
    }
  }

  function scheduleSilentUpdateCheck() {
    if (!state.updateConfigured) return;
    try {
      const last = Number(localStorage.getItem('totosunny_last_update_check') || '0');
      if (Date.now() - last < 12 * 3600 * 1000) return;
    } catch {}
    setTimeout(() => runUpdateCheck(true), 8000);
  }

  // ==================== 启动入口 ====================
  async function init() {
    refreshIcons();
    initPickers();
    bindEvents();
    try {
      const boot = await rpc('bootstrap');
      if (boot.settings) state.settings = boot.settings;
      if (typeof boot.isSystemDark === 'boolean') state.isSystemDark = boot.isSystemDark;
      if (boot.maxLogicalHeight) state.maxLogicalHeight = boot.maxLogicalHeight;
      if (boot.appVersion) state.appVersion = boot.appVersion;
      if (boot.platform) state.platform = boot.platform;
      if (typeof boot.updateConfigured === 'boolean') state.updateConfigured = boot.updateConfigured;
      updateVersionBadges();
      // Mac 端标记 platform-darwin 适配顶部交通灯留白，并替换更贴合 Mac 的开关文字
      if (state.platform === 'darwin') {
        document.body.classList.add('platform-darwin');
        const lockEl = $('optLockTopRight');
        const botEl = $('optKeepBottom');
        const stEl = $('optStartup');
        const minEl = $('optMinimize');
        if (lockEl) lockEl.classList.add('hidden');
        if (botEl) botEl.classList.add('hidden');
        if (stEl) { const s = stEl.querySelector('span'); if (s) s.textContent = '开机自动启动'; }
        if (minEl) { const s = minEl.querySelector('span'); if (s) s.textContent = '收起到顶部菜单栏'; }
      }
      if (boot.weather) {
        state.weather = boot.weather;
        if (state.settings.currentLocation) {
          state.weatherCache[state.settings.currentLocation.id] = { data: boot.weather, fetchedAt: 0 };
        }
      }

      const now = getLocalNow();
      state.calYear = now.year;
      state.calMonth = now.month;
      state.selectedDate = now.dateStr;

      updateSettingsUI();
      applyTheme();
      renderHeaderWeather();
      applyCalendarSnapshot(boot.calendar);
      switchView(state.settings.activeView || 'calendar', false);
      refreshIcons();
      requestAnimationFrame(updateSegSlider);
      if (Mascot) {
        Mascot.init({
          getState: () => state,
          getLocalNow,
          openItemByKey,
          switchView,
          showToast,
          importLive2D: handleImportLive2D,
          clearLive2D: handleClearLive2D,
          saveLive2DScale: (scale) => rpc('updateSettings', { live2dScale: scale }).catch(() => {})
        });
        if (state.weather) Mascot.syncWeather(state.weather);
      }

      // 首屏秒显缓存后，立即后台静默拉取最新实时数据，随后预热其余收藏地区缓存与静默版本检查
      refreshAll(false).then(() => setTimeout(warmSavedLocations, 1200));
      scheduleSilentUpdateCheck();
    } catch (err) {
      showToast('初始化异常：' + err.message);
    }
  }

  init();
})();
