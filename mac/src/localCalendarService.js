'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_HEXES = [
  '#ac725e', '#d06b64', '#f83a22', '#fa573c', '#ff7537', '#ffad46',
  '#42d692', '#16a765', '#7bd148', '#b3dc6c', '#fbe983', '#fad165',
  '#92e1c0', '#9fe1e7', '#9fc6e7', '#4986e7', '#2563eb', '#1a73e8',
  '#6366f1', '#7c3aed', '#9a9cff', '#b99aff', '#f691b2', '#db2777'
];

function defaultPalette() {
  return DEFAULT_HEXES.map((hex, i) => ({ id: `local-${i}`, hex }));
}

function uid(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function unescapeIcs(s) {
  return String(s || '')
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parseIcsDateTime(rawVal, tzOffsetSec) {
  const val = String(rawVal || '').trim();
  // Pure date: YYYYMMDD
  const mDate = val.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (mDate) {
    return { allDay: true, date: `${mDate[1]}-${mDate[2]}-${mDate[3]}`, time: '' };
  }
  // Date-time: YYYYMMDDTHHMMSS(Z?)
  const mDt = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/i);
  if (mDt) {
    if (mDt[7]) {
      const utcMs = Date.UTC(+mDt[1], +mDt[2] - 1, +mDt[3], +mDt[4], +mDt[5], +mDt[6]);
      const local = new Date(utcMs + (tzOffsetSec || 0) * 1000);
      return {
        allDay: false,
        date: `${local.getUTCFullYear()}-${pad2(local.getUTCMonth() + 1)}-${pad2(local.getUTCDate())}`,
        time: `${pad2(local.getUTCHours())}:${pad2(local.getUTCMinutes())}`
      };
    }
    return {
      allDay: false,
      date: `${mDt[1]}-${mDt[2]}-${mDt[3]}`,
      time: `${mDt[4]}:${mDt[5]}`
    };
  }
  return null;
}

function minusOneDay(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - 1));
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

function parseIcsEvents(icsText, calId, calName, color, tzOffsetSec, isLocalEditable = false) {
  const unfolded = String(icsText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '');
  const lines = unfolded.split('\n');
  const events = [];
  let cur = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === 'BEGIN:VEVENT') {
      cur = {};
      continue;
    }
    if (trimmed === 'END:VEVENT' && cur) {
      const st = parseIcsDateTime(cur.DTSTART, tzOffsetSec);
      if (st && cur.SUMMARY) {
        const en = parseIcsDateTime(cur.DTEND, tzOffsetSec);
        let endDate = en ? en.date : st.date;
        if (st.allDay && en && endDate > st.date) {
          endDate = minusOneDay(endDate);
        }
        events.push({
          id: cur.UID ? `${calId}:${cur.UID}` : uid('ics_ev'),
          etag: '',
          calendarId: calId,
          calendarName: calName,
          color: color || '#7c3aed',
          role: isLocalEditable ? 'owner' : 'reader',
          isLocal: isLocalEditable,
          isIcs: !isLocalEditable,
          title: unescapeIcs(cur.SUMMARY),
          location: unescapeIcs(cur.LOCATION || ''),
          description: unescapeIcs(cur.DESCRIPTION || ''),
          allDay: st.allDay,
          startDate: st.date,
          endDate: endDate || st.date,
          startTime: st.allDay ? '' : st.time,
          endTime: st.allDay ? '' : (en ? en.time : st.time)
        });
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const colon = line.indexOf(':');
    if (colon <= 0) continue;
    const keyPart = line.slice(0, colon).toUpperCase().split(';')[0];
    const valPart = line.slice(colon + 1);
    if (keyPart === 'UID' || keyPart === 'SUMMARY' || keyPart === 'LOCATION' || keyPart === 'DESCRIPTION' || keyPart === 'DTSTART' || keyPart === 'DTEND') {
      cur[keyPart] = valPart;
    }
  }
  return events;
}

class LocalCalendarService {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.storePath = path.join(dataDir, 'local-store.json');
    this.store = null;
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.storePath)) {
        this.store = JSON.parse(fs.readFileSync(this.storePath, 'utf8'));
      }
    } catch {}
    if (!this.store || !Array.isArray(this.store.calendars)) {
      this.store = {
        calendars: [
          { id: 'local-personal', name: '个人日程', role: 'owner', color: '#2563eb', primary: true, isLocal: true },
          { id: 'local-work', name: '学习 / 工作', role: 'owner', color: '#0b8043', primary: false, isLocal: true }
        ],
        events: [],
        taskLists: [
          { id: 'local-tasks', name: '本地待办', color: '#0284c7', isLocal: true }
        ],
        tasks: []
      };
      this.save();
    }
  }

  save() {
    try {
      fs.mkdirSync(this.dataDir, { recursive: true });
      const tmp = this.storePath + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(this.store, null, 2), 'utf8');
      fs.renameSync(tmp, this.storePath);
    } catch {}
  }

  getSnapshot() {
    const normTasks = (this.store.tasks || []).map((t) => ({
      ...t,
      listId: t.listId || t.taskListId || 'local-tasks',
      listName: t.listName || t.taskListName || '本地待办',
      isLocal: true
    }));
    return {
      calendars: [...this.store.calendars],
      calendarColors: defaultPalette(),
      events: [...this.store.events],
      taskLists: [...this.store.taskLists],
      tasks: normTasks
    };
  }

  saveEvent(p) {
    const id = p.id || uid('loc_ev');
    const cal = this.store.calendars.find((c) => c.id === p.calendarId) || this.store.calendars[0];
    const title = String(p.title || '').trim();
    if (!title) throw new Error('请填写日程标题。');
    const allDay = p.allDay !== false;
    const item = {
      id,
      etag: '',
      calendarId: cal.id,
      calendarName: cal.name,
      color: cal.color || '#2563eb',
      role: 'owner',
      isLocal: true,
      title,
      location: String(p.location || ''),
      description: String(p.description || ''),
      allDay,
      startDate: p.startDate || '',
      endDate: p.endDate || p.startDate || '',
      startTime: allDay ? '' : (p.startTime || '09:00'),
      endTime: allDay ? '' : (p.endTime || '10:00')
    };
    this.store.events = this.store.events.filter((x) => x.id !== id);
    this.store.events.push(item);
    this.save();
    return item;
  }

  deleteEvent(id) {
    this.store.events = this.store.events.filter((x) => x.id !== id);
    this.save();
  }

  saveTask(p) {
    const id = p.id || uid('loc_tk');
    const reqListId = p.listId || p.taskListId;
    const tl = this.store.taskLists.find((x) => x.id === reqListId) || this.store.taskLists[0];
    const title = String(p.title || '').trim();
    if (!title) throw new Error('请填写任务名称。');
    const item = {
      id,
      etag: '',
      listId: tl.id,
      listName: tl.name,
      taskListId: tl.id,
      taskListName: tl.name,
      color: tl.color || '#0284c7',
      isLocal: true,
      title,
      notes: String(p.notes || ''),
      dueDate: String(p.dueDate || ''),
      completed: Boolean(p.completed),
      completedAt: Boolean(p.completed) ? new Date().toISOString() : ''
    };
    this.store.tasks = this.store.tasks.filter((x) => x.id !== id);
    this.store.tasks.push(item);
    this.save();
    return item;
  }

  deleteTask(id) {
    this.store.tasks = this.store.tasks.filter((x) => x.id !== id);
    this.save();
  }

  createCalendar(name, color) {
    const clean = String(name || '').trim();
    if (!clean) throw new Error('请输入日历名称。');
    const item = {
      id: uid('local-cal'),
      name: clean,
      role: 'owner',
      color: color || '#6366f1',
      primary: false,
      isLocal: true
    };
    this.store.calendars.push(item);
    this.save();
    return item;
  }

  renameCalendar(calId, name) {
    const clean = String(name || '').trim();
    if (!clean) throw new Error('请输入日历名称。');
    for (const c of this.store.calendars) {
      if (c.id === calId) c.name = clean;
    }
    for (const e of this.store.events) {
      if (e.calendarId === calId) e.calendarName = clean;
    }
    this.save();
  }

  updateCalendarColor(calId, hex, colorId) {
    let color = String(hex || '').trim();
    if (!color && colorId && String(colorId).startsWith('local-')) {
      const idx = parseInt(String(colorId).slice(6), 10);
      if (idx >= 0 && idx < DEFAULT_HEXES.length) color = DEFAULT_HEXES[idx];
    }
    if (!color) color = '#2563eb';
    for (const c of this.store.calendars) {
      if (c.id === calId) c.color = color;
    }
    for (const e of this.store.events) {
      if (e.calendarId === calId) e.color = color;
    }
    this.save();
    return { id: calId, color };
  }

  deleteCalendar(calId) {
    if (this.store.calendars.length <= 1) {
      throw new Error('至少需要保留一个本地日历。');
    }
    const target = this.store.calendars.find((c) => c.id === calId);
    if (!target) throw new Error('未找到要删除的日历。');
    if (target.primary) throw new Error('默认主日历不能删除。');
    this.store.calendars = this.store.calendars.filter((c) => c.id !== calId);
    this.store.events = this.store.events.filter((e) => e.calendarId !== calId);
    this.save();
  }

  importIcsFile(filePath, calName, color, tzOffsetSec) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const name = String(calName || path.basename(filePath, path.extname(filePath)) || '导入日历').trim();
    const cal = this.createCalendar(name, color || '#7c3aed');
    const parsed = parseIcsEvents(raw, cal.id, cal.name, cal.color, tzOffsetSec, true);
    for (const ev of parsed) this.store.events.push(ev);
    this.save();
    return { calendar: cal, importedCount: parsed.length };
  }

  async fetchIcsFeed(feed, tzOffsetSec) {
    let url = String(feed.url || '').trim();
    if (/^webcal:\/\//i.test(url)) url = 'https://' + url.slice(9);
    const resp = await fetch(url, { headers: { 'User-Agent': 'TotoSunny/1.0' }, signal: AbortSignal.timeout(20000) });
    if (!resp.ok) throw new Error(`订阅地址返回 HTTP ${resp.status}`);
    const text = await resp.text();
    if (!text.includes('BEGIN:VCALENDAR')) {
      throw new Error('链接内容不是有效的 iCalendar (.ics) 日历文件。');
    }
    const events = parseIcsEvents(text, feed.id, feed.name || '订阅日历', feed.color || '#7c3aed', tzOffsetSec, false);
    const cal = {
      id: feed.id,
      name: feed.name || '订阅日历',
      role: 'reader',
      color: feed.color || '#7c3aed',
      primary: false,
      isIcs: true,
      url: feed.url
    };
    return { calendar: cal, events };
  }
}

module.exports = { LocalCalendarService, defaultPalette };
