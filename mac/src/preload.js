'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// 通过独立全局变量 window.totosunnyHost 桥接 Electron 主进程，
// 避免与 Chromium 内置只读的 window.chrome 属性冲突。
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

contextBridge.exposeInMainWorld('totosunnyHost', {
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
});
