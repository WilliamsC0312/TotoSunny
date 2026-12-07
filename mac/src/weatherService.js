'use strict';

const fs = require('fs');
const path = require('path');

const JMA_MONTH_URL = 'https://www.jma.go.jp/bosai/season/data/P1M/010300.json';
const JMA_MONTH_PAGE = 'https://www.jma.go.jp/bosai/season/#area_type=offices&area_code=130000&term=1month';
const USER_AGENT = 'TotoSunny/1.0';

function safeId(id) {
  return String(id || 'default').replace(/[^a-zA-Z0-9_.-]/g, '_');
}

function isWetCode(c) {
  return (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
}

function describeCode(c) {
  if (c < 0) return '暂无数据';
  if (c === 0) return '晴';
  if (c === 1) return '晴间多云';
  if (c === 2) return '多云';
  if (c === 3) return '阴';
  if (c < 50) return '雾';
  if (c === 51) return '微雨';
  if (c === 53) return '毛毛雨';
  if (c === 55) return '密毛毛雨';
  if (c === 61) return '小雨';
  if (c === 63) return '中雨';
  if (c === 65) return '大雨';
  if (c === 66 || c === 67) return '冻雨';
  if (c < 70) return '雨';
  if (c < 80) return '雪';
  if (c === 80) return '小阵雨';
  if (c === 81) return '中阵雨';
  if (c === 82) return '强阵雨';
  if (c < 85) return '阵雨';
  if (c < 90) return '阵雪';
  return '雷雨';
}

function iconOf(c, isDay) {
  if (c === 0) return isDay ? 'sun' : 'moon';
  if (c === 1 || c === 2) return isDay ? 'partly' : 'cloudy';
  if (c === 3 || c === 45 || c === 48) return 'cloudy';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if (c >= 95) return 'storm';
  if (isWetCode(c)) return 'rain';
  return isDay ? 'partly' : 'cloudy';
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function extractClock(iso) {
  if (!iso || typeof iso !== 'string') return '—';
  const m = iso.match(/T(\d{2}:\d{2})/);
  return m ? m[1] : '—';
}

function weekdayZh(dateStr, localDateStr) {
  if (dateStr === localDateStr) return '今天';
  const parts = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[d.getUTCDay()];
}

function buildRainShortTag(curCode, hours) {
  if (isWetCode(curCode)) return '正在下雨';
  for (const h of hours) {
    if (isWetCode(h.code) || (h.pop || 0) >= 55) return h.label + '有雨';
  }
  return '无雨';
}

function buildRainAdvice(curCode, hours, days) {
  const curWet = isWetCode(curCode);
  let startIdx = -1;
  if (curWet && hours.length > 0) startIdx = 0;
  else {
    startIdx = hours.findIndex((h) => isWetCode(h.code) || (h.pop || 0) >= 60);
  }
  if (startIdx < 0) {
    for (const d of days.slice(1, 7)) {
      if ((d.pop || 0) >= 55 || isWetCode(d.code)) {
        return `未来 24 小时无雨；${d.weekday}（${d.shortDate}）降水概率 ${Math.round(d.pop || 0)}%，届时记得带伞。`;
      }
    }
    return '未来 24 小时暂未预报降雨，出门无需带伞。';
  }
  const start = hours[startIdx];
  let stop = null;
  for (let i = startIdx + 1; i < hours.length; i++) {
    if (!isWetCode(hours[i].code) && (hours[i].pop || 0) < 40) {
      stop = hours[i];
      break;
    }
  }
  const onset = curWet ? '当前正在降雨' : `预计 ${start.label} 左右开始有雨（降水概率 ${Math.round(start.pop || 0)}%）`;
  const tail = stop ? `，约 ${stop.label} 后转晴/停雨` : '，降雨将持续较长时间';
  return `${onset}${tail}，出门请带伞。`;
}

function buildClothingAdvice(feels, high, low, curCode, wind) {
  const t = typeof feels === 'number' ? feels : (typeof high === 'number' ? high : 18);
  let base;
  if (t <= 4) base = '天气寒冷，建议羽绒服 / 厚大衣搭配保暖内搭与围巾。';
  else if (t <= 10) base = '体感偏冷，建议毛呢大衣、厚夹克或冲锋衣配针织衫。';
  else if (t <= 16) base = '微凉舒适，推荐风衣、卫衣或薄外套，早晚注意添衣。';
  else if (t <= 22) base = '温度宜人，长袖衬衫、T 恤配轻薄开衫刚刚好。';
  else if (t <= 27) base = '温暖微热，短袖或透气夏装即可，注意适当防晒。';
  else base = '炎热偏晒，建议清凉透气夏装，做好防晒与补水。';
  const tips = [];
  if (typeof high === 'number' && typeof low === 'number' && (high - low) >= 9) {
    tips.push(`昼夜温差 ${Math.round(high - low)}°C，建议洋葱式穿衣`);
  }
  if (typeof wind === 'number' && wind >= 7.5) {
    tips.push(`阵风约 ${wind.toFixed(1)} m/s，注意防风`);
  }
  if (isWetCode(curCode)) tips.push('有降雨，建议穿防滑防水鞋');
  return tips.length ? `${base} ${tips.join('；')}。` : base;
}

function buildSunCountdown(todayRise, todaySet, localNowStr) {
  const rise = extractClock(todayRise);
  const set = extractClock(todaySet);
  if (rise === '—' || set === '—') return '';
  if (localNowStr < rise) return `日出 ${rise} · 日落 ${set}`;
  if (localNowStr < set) return `今日日落 ${set}`;
  return `明日日出 ${rise}`;
}

function seasonTip(month) {
  if (month === 12 || month <= 2) return '冬季干燥晴冷，注意分层保暖与室内加湿。';
  if (month <= 4) return '春季早晚温差大，留意花粉与樱花花期信息。';
  if (month <= 6) return '初夏至梅雨季注意潮湿与室内通风，随身备折叠伞。';
  if (month <= 8) return '盛夏注意防暑防晒及午后局地雷阵雨。';
  return '秋季早晚转凉，注意秋雨与台风动态。';
}

function parseForecast(rawJson, loc, offline) {
  const root = JSON.parse(rawJson);
  const cur = root.current || {};
  const h = root.hourly || {};
  const d = root.daily || {};

  const utcOffsetSec = Number.isFinite(root.utc_offset_seconds) ? root.utc_offset_seconds : 32400;
  const tzName = root.timezone || (loc && loc.timezone) || 'Asia/Tokyo';
  const localMs = Date.now() + utcOffsetSec * 1000;
  const localDt = new Date(localMs);
  const localDate = `${localDt.getUTCFullYear()}-${pad2(localDt.getUTCMonth() + 1)}-${pad2(localDt.getUTCDate())}`;
  const localTime = `${pad2(localDt.getUTCHours())}:${pad2(localDt.getUTCMinutes())}`;
  const startHourStr = `${localDate}T${pad2(localDt.getUTCHours())}:00`;

  const curCode = Number.isFinite(cur.weather_code) ? cur.weather_code : -1;
  const curIsDay = cur.is_day === 1;
  const curTemp = typeof cur.temperature_2m === 'number' ? cur.temperature_2m : null;
  const curFeels = typeof cur.apparent_temperature === 'number' ? cur.apparent_temperature : null;
  const curHum = typeof cur.relative_humidity_2m === 'number' ? cur.relative_humidity_2m : null;
  const curWind = typeof cur.wind_speed_10m === 'number' ? cur.wind_speed_10m : null;

  const hTimes = h.time || [];
  const allHours = [];
  for (let i = 0; i < hTimes.length; i++) {
    const tStr = String(hTimes[i] || '');
    if (tStr < startHourStr) continue;
    if (allHours.length >= 24) break;
    const rainA = Number((h.rain || [])[i] || 0);
    const showerA = Number((h.showers || [])[i] || 0);
    const code = Number.isFinite((h.weather_code || [])[i]) ? h.weather_code[i] : -1;
    const isDay = (h.is_day || [])[i] === 1;
    const hh = tStr.slice(11, 13) || '00';
    allHours.push({
      time: tStr.slice(0, 16),
      label: `${hh}时`,
      temp: typeof (h.temperature_2m || [])[i] === 'number' ? h.temperature_2m[i] : null,
      pop: Number((h.precipitation_probability || [])[i] || 0),
      mm: Math.round((rainA + showerA) * 10) / 10,
      code,
      desc: describeCode(code),
      icon: iconOf(code, isDay),
      isDay
    });
  }

  const dTimes = d.time || [];
  const allDays = [];
  let todayRise = '';
  let todaySet = '';
  let todayHigh = null;
  let todayLow = null;
  let todayPop = 0;

  for (let i = 0; i < dTimes.length; i++) {
    const dtStr = String(dTimes[i] || '');
    if (dtStr < localDate) continue;
    const code = Number.isFinite((d.weather_code || [])[i]) ? d.weather_code[i] : -1;
    const hi = typeof (d.temperature_2m_max || [])[i] === 'number' ? d.temperature_2m_max[i] : null;
    const lo = typeof (d.temperature_2m_min || [])[i] === 'number' ? d.temperature_2m_min[i] : null;
    const pop = Number((d.precipitation_probability_max || [])[i] || 0);
    const rise = String((d.sunrise || [])[i] || '');
    const set = String((d.sunset || [])[i] || '');
    if (dtStr === localDate) {
      todayHigh = hi;
      todayLow = lo;
      todayPop = pop;
      todayRise = rise;
      todaySet = set;
    }
    const parts = dtStr.split('-').map(Number);
    allDays.push({
      date: dtStr,
      shortDate: `${parts[1]}/${parts[2]}`,
      weekday: weekdayZh(dtStr, localDate),
      code,
      desc: describeCode(code),
      icon: iconOf(code, true),
      high: hi,
      low: lo,
      pop,
      sunrise: extractClock(rise),
      sunset: extractClock(set)
    });
  }

  const rain24Total = allHours.reduce((acc, x) => acc + (x.mm || 0), 0);

  return {
    offline: !!offline,
    timezone: tzName,
    utcOffsetSeconds: utcOffsetSec,
    localTime,
    localDate,
    location: loc,
    current: {
      time: cur.time || '',
      temp: curTemp,
      feels: curFeels,
      humidity: curHum,
      wind: curWind,
      code: curCode,
      desc: describeCode(curCode),
      icon: iconOf(curCode, curIsDay),
      isDay: curIsDay,
      high: todayHigh,
      low: todayLow,
      pop: todayPop,
      sunrise: extractClock(todayRise),
      sunset: extractClock(todaySet),
      rain24mm: Math.round(rain24Total * 10) / 10
    },
    rainAdvice: buildRainAdvice(curCode, allHours, allDays),
    rainShortTag: buildRainShortTag(curCode, allHours),
    clothingAdvice: buildClothingAdvice(curFeels ?? curTemp, todayHigh, todayLow, curCode, curWind),
    sunCountdown: buildSunCountdown(todayRise, todaySet, localTime),
    hourly: allHours,
    daily: allDays
  };
}

class WeatherService {
  constructor(cacheDir) {
    this.cacheDir = cacheDir;
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  cachePathFor(loc) {
    return path.join(this.cacheDir, `${safeId(loc && loc.id)}.json`);
  }

  loadCached(loc) {
    try {
      const p = this.cachePathFor(loc);
      if (!fs.existsSync(p)) return null;
      const raw = fs.readFileSync(p, 'utf8');
      const parsed = parseForecast(raw, loc, true);
      parsed.fetchedUtc = fs.statSync(p).mtime.toISOString();
      return parsed;
    } catch {
      return null;
    }
  }

  async fetchForecast(loc, forceJma = false) {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${Number(loc.latitude).toFixed(4)}` +
      `&longitude=${Number(loc.longitude).toFixed(4)}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m` +
      `&hourly=temperature_2m,precipitation_probability,weather_code,is_day,rain,showers` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset` +
      `&timezone=auto&forecast_days=14&wind_speed_unit=ms`;

    let raw = null;
    let offline = false;
    const p = this.cachePathFor(loc);
    try {
      const resp = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(18000) });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      raw = await resp.text();
      try { fs.writeFileSync(p, raw, 'utf8'); } catch {}
    } catch {
      if (fs.existsSync(p)) {
        raw = fs.readFileSync(p, 'utf8');
        offline = true;
      } else {
        throw new Error('暂时无法获取该地区天气，请检查网络后重试。');
      }
    }

    const result = parseForecast(raw, loc, offline);
    result.fetchedUtc = new Date().toISOString();
    result.jma = String(loc.countryCode || '').toUpperCase() === 'JP'
      ? await this.loadJmaSummary(forceJma)
      : null;
    return result;
  }

  async loadJmaSummary(force) {
    const p = path.join(this.cacheDir, 'jma-month.json');
    let raw = null;
    try {
      const useCache = !force && fs.existsSync(p) && (Date.now() - fs.statSync(p).mtimeMs) < 6 * 3600 * 1000;
      if (useCache) raw = fs.readFileSync(p, 'utf8');
      else {
        const resp = await fetch(JMA_MONTH_URL, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(12000) });
        if (resp.ok) {
          raw = await resp.text();
          try { fs.writeFileSync(p, raw, 'utf8'); } catch {}
        }
      }
    } catch {
      if (fs.existsSync(p)) {
        try { raw = fs.readFileSync(p, 'utf8'); } catch {}
      }
    }
    if (!raw) return null;
    try {
      const d = JSON.parse(raw);
      const issued = new Date(d.reportDatetime);
      const target = new Date(d.targetDatetime);
      const lines = [];
      for (const m of d.metInfos || []) {
        for (const x of m.items || []) {
          if (x.areaCode !== '010300' || x.above == null) continue;
          if (x.kind !== '気温' && x.kind !== '降水量') continue;
          const vals = [Number(x.below || 0), Number(x.normal || 0), Number(x.above || 0)];
          const best = vals.indexOf(Math.max(...vals));
          const names = x.kind === '気温'
            ? ['比往年偏冷', '与往年持平', '比往年偏暖']
            : ['比往年偏少', '与往年持平', '比往年偏多'];
          lines.push(`${x.kind === '気温' ? '气温' : '降水量'}：${names[best]}（${vals[best]}%）`);
        }
      }
      const jstNow = new Date(Date.now() + 9 * 3600 * 1000);
      return {
        title: '日本气象厅 1 个月趋势 · 关东甲信',
        subtitle: `${target.getMonth() + 1}/${target.getDate()} 起一个月 · ${issued.getMonth() + 1}/${issued.getDate()} ${pad2(issued.getHours())}:${pad2(issued.getMinutes())} 发布`,
        lines,
        seasonTip: seasonTip(jstNow.getUTCMonth() + 1),
        url: JMA_MONTH_PAGE
      };
    } catch {
      return null;
    }
  }

  async searchLocations(query) {
    const q = String(query || '').trim();
    if (!q) return [];
    const combined = [];
    const seen = new Set();

    const addUnique = (item) => {
      const key = `${item.countryCode}|${Number(item.latitude).toFixed(2)}|${Number(item.longitude).toFixed(2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    };

    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&addressdetails=1&limit=10`;
      const resp = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'zh-CN,zh;q=0.9,ja;q=0.8,en;q=0.7' },
        signal: AbortSignal.timeout(10000)
      });
      if (resp.ok) {
        const arr = await resp.json();
        for (const it of arr || []) {
          const lat = parseFloat(it.lat);
          const lon = parseFloat(it.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
          const addr = it.address || {};
          const name = String(it.name || addr.city || addr.town || addr.county || addr.suburb || q).split(/[;/]/)[0].trim();
          const admin1 = String(addr.state || addr.province || addr.region || '').split(/[;/]/)[0].trim();
          const country = String(addr.country || '').trim();
          const cc = String(addr.country_code || '').toUpperCase();
          addUnique({
            id: `osm-${it.place_id || `${lat.toFixed(3)}_${lon.toFixed(3)}`}`,
            name,
            admin1,
            country,
            countryCode: cc,
            latitude: lat,
            longitude: lon,
            timezone: 'auto'
          });
        }
      }
    } catch {}

    if (combined.length < 4) {
      for (const lang of ['zh', 'en']) {
        try {
          const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=${lang}&format=json`;
          const resp = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(10000) });
          if (!resp.ok) continue;
          const data = await resp.json();
          for (const r of data.results || []) {
            addUnique({
              id: `geo-${r.id || `${r.latitude}_${r.longitude}`}`,
              name: r.name || q,
              admin1: r.admin1 || '',
              country: r.country || '',
              countryCode: String(r.country_code || '').toUpperCase(),
              latitude: Number(r.latitude),
              longitude: Number(r.longitude),
              timezone: r.timezone || 'auto'
            });
          }
          if (combined.length > 0) break;
        } catch {}
      }
    }
    return combined.slice(0, 12);
  }
}

module.exports = { WeatherService, isWetCode };
