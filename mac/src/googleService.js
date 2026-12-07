'use strict';

const fs = require('fs');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { safeStorage, shell } = require('electron');

const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/tasks'
].join(' ');

class GoogleService {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.accountFile = path.join(dataDir, 'google-account.enc');
    this.cacheFile = path.join(dataDir, 'calendar-cache.json');
    this.account = this._loadAccount();
  }

  get configured() {
    return Boolean(this.account && this.account.clientId && this.account.clientSecret);
  }

  get connected() {
    return Boolean(this.configured && this.account.refreshToken);
  }

  _loadAccount() {
    try {
      if (!fs.existsSync(this.accountFile)) return {};
      const buf = fs.readFileSync(this.accountFile);
      const raw = safeStorage.isEncryptionAvailable()
        ? safeStorage.decryptString(buf)
        : buf.toString('utf8');
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  _saveAccount() {
    try {
      fs.mkdirSync(this.dataDir, { recursive: true });
      const raw = JSON.stringify(this.account || {});
      const out = safeStorage.isEncryptionAvailable()
        ? safeStorage.encryptString(raw)
        : Buffer.from(raw, 'utf8');
      fs.writeFileSync(this.accountFile, out);
    } catch {}
  }

  importCredentials(filePath) {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const node = raw.installed || raw.web || raw;
    if (!node.client_id || !node.client_secret) {
      throw new Error('所选 JSON 不是有效的 Google OAuth 桌面客户端凭据文件。');
    }
    this.account = {
      ...this.account,
      clientId: node.client_id,
      clientSecret: node.client_secret
    };
    this._saveAccount();
    return { configured: true };
  }

  disconnect() {
    if (this.account) {
      delete this.account.accessToken;
      delete this.account.refreshToken;
      delete this.account.expiresAt;
      this._saveAccount();
    }
    try { if (fs.existsSync(this.cacheFile)) fs.unlinkSync(this.cacheFile); } catch {}
  }

  loadCachedSnapshot() {
    try {
      if (!fs.existsSync(this.cacheFile)) return null;
      return JSON.parse(fs.readFileSync(this.cacheFile, 'utf8'));
    } catch {
      return null;
    }
  }

  async loginInteractive() {
    if (!this.configured) throw new Error('请先导入 Google OAuth 凭据 JSON 文件。');
    const state = crypto.randomBytes(16).toString('hex');

    const { code, redirectUri } = await new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => {
        try {
          const u = new URL(req.url, 'http://127.0.0.1');
          const c = u.searchParams.get('code');
          const err = u.searchParams.get('error');
          const st = u.searchParams.get('state');
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          if (err) {
            res.end('<h2>授权已取消</h2><p>可以关闭此页面返回 TotoSunny。</p>');
            server.close();
            reject(new Error('Google 授权被取消：' + err));
            return;
          }
          if (c && st === state) {
            res.end('<h2>TotoSunny 授权成功 ✓</h2><p>你可以关闭此标签页返回 TotoSunny。</p>');
            const port = server.address().port;
            server.close();
            resolve({ code: c, redirectUri: `http://127.0.0.1:${port}/callback` });
          } else {
            res.end('<p>无效回调请求</p>');
          }
        } catch (e) {
          server.close();
          reject(e);
        }
      });

      server.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        const redirect = `http://127.0.0.1:${port}/callback`;
        const authUrl =
          'https://accounts.google.com/o/oauth2/v2/auth?' +
          new URLSearchParams({
            client_id: this.account.clientId,
            redirect_uri: redirect,
            response_type: 'code',
            scope: SCOPES,
            access_type: 'offline',
            prompt: 'consent',
            state
          }).toString();
        shell.openExternal(authUrl);
      });

      setTimeout(() => {
        try { server.close(); } catch {}
        reject(new Error('Google 授权超时，请重试。'));
      }, 180000);
    });

    const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: this.account.clientId,
        client_secret: this.account.clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });
    const tok = await tokenResp.json();
    if (!tokenResp.ok || !tok.access_token) {
      throw new Error('换取 Google 令牌失败：' + (tok.error_description || tok.error || tokenResp.status));
    }
    this.account.accessToken = tok.access_token;
    if (tok.refresh_token) this.account.refreshToken = tok.refresh_token;
    this.account.expiresAt = Date.now() + Number(tok.expires_in || 3600) * 1000 - 60000;
    this._saveAccount();
  }

  async _ensureToken() {
    if (!this.connected) throw new Error('未连接 Google 账号。');
    if (this.account.accessToken && Date.now() < (this.account.expiresAt || 0)) {
      return this.account.accessToken;
    }
    const resp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: this.account.clientId,
        client_secret: this.account.clientSecret,
        refresh_token: this.account.refreshToken,
        grant_type: 'refresh_token'
      })
    });
    const tok = await resp.json();
    if (!resp.ok || !tok.access_token) {
      throw new Error('刷新 Google 登录态失败，请重新授权。');
    }
    this.account.accessToken = tok.access_token;
    this.account.expiresAt = Date.now() + Number(tok.expires_in || 3600) * 1000 - 60000;
    this._saveAccount();
    return this.account.accessToken;
  }

  async _api(url, opts = {}) {
    const token = await this._ensureToken();
    const resp = await fetch(url, {
      ...opts,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...(opts.headers || {})
      },
      signal: AbortSignal.timeout(20000)
    });
    if (resp.status === 204) return null;
    const text = await resp.text();
    const json = text ? JSON.parse(text) : {};
    if (!resp.ok) {
      throw new Error((json.error && json.error.message) || `Google API HTTP ${resp.status}`);
    }
    return json;
  }

  async syncAll(year, month) {
    const y = Number(year) || new Date().getFullYear();
    const m = Number(month) || (new Date().getMonth() + 1);
    const timeMin = new Date(Date.UTC(y, m - 2, 1)).toISOString();
    const timeMax = new Date(Date.UTC(y, m + 1, 1)).toISOString();

    const [calList, colorRes, tlRes] = await Promise.all([
      this._api('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader'),
      this._api('https://www.googleapis.com/calendar/v3/colors').catch(() => ({ calendar: {} })),
      this._api('https://tasks.googleapis.com/tasks/v1/users/@me/lists').catch(() => ({ items: [] }))
    ]);

    const calendarColors = Object.entries(colorRes.calendar || {})
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([id, c]) => ({ id, hex: c.background || '#1a73e8' }));

    const calendars = (calList.items || []).map((c) => ({
      id: c.id,
      name: c.summaryOverride || c.summary || '未命名日历',
      role: c.accessRole || 'reader',
      color: c.backgroundColor || '#1a73e8',
      colorId: c.colorId || '',
      primary: Boolean(c.primary)
    }));

    const events = [];
    for (const cal of calendars) {
      try {
        const q = new URLSearchParams({
          timeMin,
          timeMax,
          singleEvents: 'true',
          orderBy: 'startTime',
          maxResults: '250'
        });
        const evRes = await this._api(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events?${q}`);
        for (const it of evRes.items || []) {
          if (it.status === 'cancelled') continue;
          const allDay = Boolean(it.start && it.start.date);
          let startDate = '';
          let endDate = '';
          let startTime = '';
          let endTime = '';
          if (allDay) {
            startDate = it.start.date;
            endDate = it.end && it.end.date ? it.end.date : startDate;
            if (endDate > startDate) {
              const p = endDate.split('-').map(Number);
              const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] - 1));
              endDate = d.toISOString().slice(0, 10);
            }
          } else if (it.start && it.start.dateTime) {
            startDate = it.start.dateTime.slice(0, 10);
            startTime = it.start.dateTime.slice(11, 16);
            endDate = (it.end && it.end.dateTime ? it.end.dateTime : it.start.dateTime).slice(0, 10);
            endTime = (it.end && it.end.dateTime ? it.end.dateTime : it.start.dateTime).slice(11, 16);
          }
          events.push({
            id: it.id,
            etag: it.etag || '',
            calendarId: cal.id,
            calendarName: cal.name,
            color: cal.color,
            role: cal.role,
            title: it.summary || '(无标题)',
            location: it.location || '',
            description: it.description || '',
            allDay,
            startDate,
            endDate,
            startTime,
            endTime
          });
        }
      } catch {}
    }

    const taskLists = (tlRes.items || []).map((tl) => ({
      id: tl.id,
      name: tl.title || '待办',
      color: '#0284c7'
    }));

    const tasks = [];
    for (const tl of taskLists) {
      try {
        const tRes = await this._api(`https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(tl.id)}/tasks?showCompleted=true&showHidden=true&maxResults=100`);
        for (const t of tRes.items || []) {
          if (t.deleted) continue;
          tasks.push({
            id: t.id,
            etag: t.etag || '',
            listId: tl.id,
            listName: tl.name,
            taskListId: tl.id,
            taskListName: tl.name,
            color: tl.color,
            title: t.title || '(无标题)',
            notes: t.notes || '',
            dueDate: t.due ? String(t.due).slice(0, 10) : '',
            completed: t.status === 'completed',
            completedAt: t.completed || ''
          });
        }
      } catch {}
    }

    const snap = {
      configured: this.configured,
      connected: this.connected,
      calendars,
      calendarColors,
      events,
      taskLists,
      tasks,
      rangeStart: timeMin.slice(0, 10),
      rangeEnd: timeMax.slice(0, 10),
      syncedRangeStart: timeMin.slice(0, 10),
      syncedRangeEnd: timeMax.slice(0, 10)
    };
    try { fs.writeFileSync(this.cacheFile, JSON.stringify(snap), 'utf8'); } catch {}
    return snap;
  }

  async saveEvent(p) {
    const calId = p.calendarId || 'primary';
    const body = {
      summary: p.title,
      location: p.location || '',
      description: p.description || ''
    };
    if (p.allDay) {
      const endParts = (p.endDate || p.startDate).split('-').map(Number);
      const nextDay = new Date(Date.UTC(endParts[0], endParts[1] - 1, endParts[2] + 1)).toISOString().slice(0, 10);
      body.start = { date: p.startDate };
      body.end = { date: nextDay };
    } else {
      const tz = p.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai';
      body.start = { dateTime: `${p.startDate}T${p.startTime || '09:00'}:00`, timeZone: tz };
      body.end = { dateTime: `${p.endDate || p.startDate}T${p.endTime || '10:00'}:00`, timeZone: tz };
    }
    const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}/events`;
    const res = p.id
      ? await this._api(`${base}/${encodeURIComponent(p.id)}`, { method: 'PATCH', body: JSON.stringify(body) })
      : await this._api(base, { method: 'POST', body: JSON.stringify(body) });

    return {
      id: (res && res.id) || p.id || '',
      etag: (res && res.etag) || '',
      calendarId: calId,
      calendarName: p.calendarName || 'Google 日历',
      color: p.color || '#1a73e8',
      role: 'owner',
      isLocal: false,
      title: (res && res.summary) || p.title,
      location: (res && res.location) || p.location || '',
      description: (res && res.description) || p.description || '',
      allDay: Boolean(p.allDay),
      startDate: p.startDate || '',
      endDate: p.endDate || p.startDate || '',
      startTime: p.allDay ? '' : (p.startTime || '09:00'),
      endTime: p.allDay ? '' : (p.endTime || '10:00')
    };
  }

  async deleteEvent(calId, eventId) {
    await this._api(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}/events/${encodeURIComponent(eventId)}`, { method: 'DELETE' });
  }

  async saveTask(p) {
    const listId = p.listId || p.taskListId || '@default';
    const body = {
      title: p.title,
      notes: p.notes || '',
      status: p.completed ? 'completed' : 'needsAction'
    };
    if (p.dueDate) body.due = `${p.dueDate}T00:00:00.000Z`;
    else body.due = null;
    if (!p.completed) body.completed = null;
    const base = `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(listId)}/tasks`;
    const res = p.id
      ? await this._api(`${base}/${encodeURIComponent(p.id)}`, { method: 'PATCH', body: JSON.stringify(body) })
      : await this._api(base, { method: 'POST', body: JSON.stringify(body) });

    return {
      id: (res && res.id) || p.id || '',
      etag: (res && res.etag) || '',
      listId,
      listName: p.listName || p.taskListName || 'Google Tasks',
      taskListId: listId,
      taskListName: p.listName || p.taskListName || 'Google Tasks',
      color: '#0284c7',
      isLocal: false,
      title: (res && res.title) || p.title,
      notes: (res && res.notes) || p.notes || '',
      dueDate: (res && res.due) ? String(res.due).slice(0, 10) : (p.dueDate || ''),
      completed: res ? res.status === 'completed' : Boolean(p.completed),
      completedAt: (res && res.completed) || ''
    };
  }

  async deleteTask(listId, taskId) {
    await this._api(`https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(listId)}/tasks/${encodeURIComponent(taskId)}`, { method: 'DELETE' });
  }

  async createCalendar(name, color) {
    const created = await this._api('https://www.googleapis.com/calendar/v3/calendars', {
      method: 'POST',
      body: JSON.stringify({ summary: name })
    });
    let finalColor = color || '#1a73e8';
    if (color && created && created.id) {
      const colRes = await this.updateCalendarColor(created.id, '', color).catch(() => null);
      if (colRes && colRes.color) finalColor = colRes.color;
    }
    return {
      id: created.id,
      name: created.summary || name,
      role: 'owner',
      color: finalColor,
      primary: false,
      isLocal: false
    };
  }

  async renameCalendar(calId, name) {
    await this._api(`https://www.googleapis.com/calendar/v3/users/me/calendarList/${encodeURIComponent(calId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ summaryOverride: name })
    });
  }

  async updateCalendarColor(calId, colorId, backgroundColor) {
    const useRgb = Boolean(backgroundColor && backgroundColor.startsWith('#'));
    const qs = useRgb ? '?colorRgbFormat=true' : '';
    const body = useRgb ? { backgroundColor, foregroundColor: '#ffffff' } : { colorId };
    const res = await this._api(`https://www.googleapis.com/calendar/v3/users/me/calendarList/${encodeURIComponent(calId)}${qs}`, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
    return {
      id: calId,
      color: (res && res.backgroundColor) || backgroundColor || '#1a73e8'
    };
  }

  async deleteCalendar(calId) {
    try {
      await this._api(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}`, { method: 'DELETE' });
    } catch {
      await this._api(`https://www.googleapis.com/calendar/v3/users/me/calendarList/${encodeURIComponent(calId)}`, { method: 'DELETE' });
    }
  }
}

module.exports = { GoogleService };
