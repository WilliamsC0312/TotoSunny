'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// 提供与 Windows WebView2 100% 兼容的 window.chrome.webview 桥接，
// 让 web/ 目录零改动同时运行在 Windows 和 macOS 上。
const listeners = new Set();

ipcRenderer.on('totosunny:message', (_event, data) => {
  const evt = { data };
  for (const fn of Array.from(listeners)) {
    try {
      fn(evt);
    } catch (err) {
      console.error('[TotoSunny preload]', err);
    }
  }
});

contextBridge.exposeInMainWorld('chrome', {
  webview: {
    postMessage(msg) {
      ipcRenderer.send('totosunny:rpc', msg);
    },
    addEventListener(type, fn) {
      if (type === 'message' && typeof fn === 'function') {
        listeners.add(fn);
      }
    },
    removeEventListener(type, fn) {
      if (type === 'message' && typeof fn === 'function') {
        listeners.delete(fn);
      }
    }
  }
});
