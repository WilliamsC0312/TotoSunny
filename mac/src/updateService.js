'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

function parseSemver(raw) {
  const clean = String(raw || '0.0.0').trim().replace(/^v/i, '').split('-')[0];
  const parts = clean.split('.').map((x) => parseInt(x, 10) || 0);
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

class UpdateService {
  constructor(configPath, fallbackVersion) {
    this.configPath = configPath;
    this.fallbackVersion = fallbackVersion || '1.0.0';
  }

  loadConfig() {
    const cfg = {
      version: this.fallbackVersion,
      githubRepo: '',
      mirrorBaseUrl: ''
    };
    try {
      if (fs.existsSync(this.configPath)) {
        const raw = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
        if (raw.version) cfg.version = String(raw.version).trim().replace(/^v/i, '');
        if (raw.githubRepo) cfg.githubRepo = String(raw.githubRepo).trim().replace(/^\/+|\/+$/g, '');
        if (raw.mirrorBaseUrl) cfg.mirrorBaseUrl = String(raw.mirrorBaseUrl).trim().replace(/\/+$/g, '');
      }
    } catch {}
    cfg.isConfigured = Boolean(cfg.githubRepo || cfg.mirrorBaseUrl);
    return cfg;
  }

  async checkForUpdates() {
    const cfg = this.loadConfig();
    const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
    const result = {
      configured: cfg.isConfigured,
      currentVersion: cfg.version,
      latestVersion: cfg.version,
      hasUpdate: false,
      platform: 'darwin',
      arch,
      canAutoInstall: false,
      githubRepo: cfg.githubRepo,
      releaseName: '',
      releaseNotes: '',
      releaseUrl: '',
      downloadUrl: '',
      assetName: '',
      assetSize: 0,
      publishedAt: '',
      message: ''
    };

    if (!cfg.isConfigured) {
      result.message = '尚未绑定 GitHub 发布仓库：推到 GitHub 并用 Actions 打包后会自动启用在线更新。';
      return result;
    }

    const apiUrl = cfg.mirrorBaseUrl
      ? `${cfg.mirrorBaseUrl}/latest.json`
      : `https://api.github.com/repos/${cfg.githubRepo}/releases/latest`;

    const resp = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'TotoSunny-Updater/1.0',
        Accept: 'application/vnd.github+json'
      },
      signal: AbortSignal.timeout(18000)
    });

    if (resp.status === 404) {
      result.message = '仓库尚未发布任何 Release 版本。';
      return result;
    }
    if (!resp.ok) throw new Error(`检查更新失败 (HTTP ${resp.status})`);
    const data = await resp.json();

    const latest = String(data.tag_name || data.version || cfg.version).trim().replace(/^v/i, '');
    const assets = Array.isArray(data.assets) ? data.assets : [];

    // 优先精准匹配当前 Mac 架构 (arm64 / x64) 的 .dmg
    let picked = null;
    for (const a of assets) {
      const name = String(a.name || '');
      const lower = name.toLowerCase();
      if (!lower.endsWith('.dmg')) continue;
      if (lower.includes(arch)) {
        picked = a;
        break;
      }
      if (!picked) picked = a;
    }

    let downloadUrl = picked ? picked.browser_download_url : '';
    if (cfg.mirrorBaseUrl && downloadUrl && downloadUrl.startsWith('https://github.com/')) {
      downloadUrl = `${cfg.mirrorBaseUrl}/download?url=${encodeURIComponent(downloadUrl)}`;
    }

    const hasUpdate = compareSemver(latest, cfg.version) > 0;
    result.latestVersion = latest;
    result.hasUpdate = hasUpdate;
    result.releaseName = data.name || `v${latest}`;
    result.releaseNotes = data.body || data.notes || '';
    result.releaseUrl = data.html_url || (cfg.githubRepo ? `https://github.com/${cfg.githubRepo}/releases/latest` : '');
    result.downloadUrl = downloadUrl;
    result.assetName = picked ? picked.name : `TotoSunny-${latest}-mac-${arch}.dmg`;
    result.assetSize = picked ? Number(picked.size || 0) : 0;
    result.publishedAt = data.published_at || '';
    result.message = hasUpdate
      ? `发现新版本 v${latest}（已匹配 ${arch === 'arm64' ? 'Apple Silicon M 芯片' : 'Intel 芯片'} .dmg）`
      : `当前已是最新版本 (v${cfg.version})`;
    return result;
  }

  async downloadDmg(downloadUrl, assetName, onProgress) {
    if (!downloadUrl || !/^https?:\/\//i.test(downloadUrl)) {
      throw new Error('更新包下载地址无效。');
    }
    const safeName = path.basename(assetName || 'TotoSunny-Update.dmg');
    const dlDir = path.join(os.homedir(), 'Downloads');
    fs.mkdirSync(dlDir, { recursive: true });
    const destPath = path.join(dlDir, safeName);

    const resp = await fetch(downloadUrl, {
      headers: { 'User-Agent': 'TotoSunny-Updater/1.0' },
      signal: AbortSignal.timeout(8 * 60 * 1000)
    });
    if (!resp.ok) throw new Error(`下载更新包失败 (HTTP ${resp.status})`);
    const total = Number(resp.headers.get('content-length') || 0);
    const reader = resp.body.getReader();
    const out = fs.createWriteStream(destPath);
    let received = 0;
    let lastPct = -1;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        out.write(Buffer.from(value));
        received += value.byteLength;
        const pct = total > 0 ? Math.min(100, Math.floor((received * 100) / total)) : -1;
        if (onProgress && (pct !== lastPct || received === total)) {
          lastPct = pct;
          onProgress(pct, received, total);
        }
      }
      await new Promise((resolve, reject) => {
        out.end((err) => (err ? reject(err) : resolve()));
      });
    } catch (err) {
      out.destroy();
      throw err;
    }

    return destPath;
  }
}

module.exports = { UpdateService };
