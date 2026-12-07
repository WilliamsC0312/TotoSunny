(function () {
  'use strict';

  const STORAGE_KEY = 'totosunny_gemini_mascot_v3';
  const SPRITE_URLS = {
    idle: './mascot/idle.png',
    side: './mascot/side.png',
    walk1: './mascot/walk1.png',
    walk2: './mascot/walk2.png',
    sleepy: './mascot/sleepy.png',
    back: './mascot/back.png'
  };

  // 四帧连贯行走序列：站立过渡 -> 左脚迈步摆臂 -> 收脚过渡 -> 右臂前摆轻快步态
  const WALK_FRAMES = ['side', 'walk1', 'side', 'walk2'];
  const SPARK_COLORS = ['#818cf8', '#c084fc', '#f472b6', '#fbbf24', '#38bdf8'];
  const SPARK_GLYPHS = ['✦', '✧', '⋆'];

  const CHEER_LINES = [
    '完成得漂亮 ✦',
    '又划掉一项，继续保持节奏～',
    '效率拉满！离今日全清更近一步啦 ✦',
    '太棒啦，记得偶尔伸个懒腰哦～'
  ];

  const IDLE_CHAT_LINES = [
    '我在底部安静陪着你，不会挡住日历的 ✦',
    '右键点我可以调整大小、小憩或者收起我哦～',
    '有快到点的日程时，我会第一时间冒出来提醒你 ✦',
    '今天也按自己的节奏慢慢来吧～'
  ];

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function createGeminiMascot() {
    let ctxProvider = null;
    let cfg = { mode: 'roam', mini: false }; // mode: 'roam' | 'stay' | 'off'

    // DOM refs
    let layerEl, actorEl, stageEl, canvasEl, live2dCanvasEl, ctx, shadowEl, bubbleEl, bubbleTextEl, bubbleActEl, fxEl, ctxMenuEl;

    // Real Live2D Cubism (PixiJS WebGL) runtime state
    let pixiApp = null;
    let live2dModel = null;
    let live2dActive = false;
    let live2dScale = 1.0;
    let live2dModelName = '';
    let live2dExprIdx = 0;
    let live2dTickerRegistered = false;

    const imgs = {};

    // Physics coordinates: x = actor left px, y = feet baseline px from viewport top
    let x = 620;
    let y = 980;
    let facing = -1; // -1 = left (native side/walk art), 1 = right (mirrored)

    // Current rendered sprite + smooth cross-fade buffer (eliminates hard pop between frames!)
    let curSprite = 'idle';
    let prevSprite = 'idle';
    let fadeT = 1;
    let fadeDur = 0.14;

    // Coherent finite state machine:
    // 'idle' | 'turn' | 'walk' | 'crouch' | 'jump' | 'sleep' | 'drag'
    let action = 'idle';
    let currentRailId = 'home';

    // Smooth 2.5D turnaround transition state
    let turnFromSprite = 'idle';
    let turnToSprite = 'side';
    let turnFromFacing = -1;
    let turnToFacing = -1;
    let turnT = 0;
    let turnDur = 0.24;
    let turnSwapped = false;
    let turnOnDone = null;

    // Walk state
    let walkTargetX = 0;
    let walkSpeed = 76; // 舒缓自然的步行速度（像真正散步，不是急躁乱窜）
    let walkCycleT = 0;
    let walkFrameIdx = 0;

    // Jump state
    let crouchTimer = 0;
    let pendingJump = null;
    let jumpStartX = 0, jumpStartY = 0;
    let jumpEndX = 0, jumpEndY = 0;
    let jumpArcH = 56;
    let jumpT = 0;
    let jumpDur = 0.54;
    let jumpTargetRail = null;
    let jumpOnLand = null;

    // Smooth whole-body spring dynamics (clean & subtle — ZERO jagged strip slicing, ZERO fake face ovals!)
    let animTime = 0;
    let lastTs = 0;
    let scaleX = 1, scaleY = 1;
    let velSX = 0, velSY = 0;
    let leanAngle = 0;
    let targetLean = 0;
    let talkTimer = 0;

    let dragActive = false;
    let dragMoved = false;
    let dragSwing = 0;
    let dragPrevX = 0;
    let manualSleep = false;
    let isRainMood = false;

    let typeTimer = null;
    let bubbleHideTimer = null;
    let strollTimer = null;
    let reminderTimer = null;
    let alertedEventKeys = new Set();
    let pokeIdx = 0;

    function actorW() {
      if (live2dActive) return Math.round((cfg.mini ? 148 : 210) * live2dScale);
      return cfg.mini ? 84 : 112;
    }
    function actorH() {
      if (live2dActive) return Math.round((cfg.mini ? 184 : 260) * live2dScale);
      return cfg.mini ? 110 : 146;
    }

    // ==================== 真 60fps Live2D Cubism 2/3/4/5 渲染核心 ====================
    function fitLive2DModel() {
      if (!pixiApp || !live2dModel || !actorEl) return;
      actorEl.style.setProperty('--l2d-scale', String(live2dScale));
      const w = actorW();
      const h = actorH();
      pixiApp.renderer.resize(w, h);
      live2dModel.scale.set(1);
      const rawW = Math.max(1, live2dModel.width);
      const rawH = Math.max(1, live2dModel.height);
      const s = Math.min((w * 0.94) / rawW, (h * 0.96) / rawH);
      live2dModel.scale.set(s);
      live2dModel.anchor.set(0.5, 1.0);
      live2dModel.position.set(w / 2, h * 0.99);
    }

    async function loadLive2DModel(modelUrl, modelName, silent) {
      if (!modelUrl || !live2dCanvasEl) return false;
      if (!window.PIXI || !window.PIXI.live2d || !window.PIXI.live2d.Live2DModel) {
        if (!silent && ctxProvider && ctxProvider.showToast) {
          ctxProvider.showToast('Live2D 运行时未就绪，请重试');
        }
        return false;
      }
      try {
        const L2D = window.PIXI.live2d.Live2DModel;
        if (!live2dTickerRegistered && typeof L2D.registerTicker === 'function') {
          L2D.registerTicker(window.PIXI.Ticker);
          live2dTickerRegistered = true;
        }
        if (!pixiApp) {
          pixiApp = new window.PIXI.Application({
            view: live2dCanvasEl,
            width: 210,
            height: 260,
            backgroundAlpha: 0,
            antialias: true,
            autoDensity: true,
            resolution: Math.min(2, window.devicePixelRatio || 1)
          });
        }
        if (live2dModel) {
          pixiApp.stage.removeChild(live2dModel);
          try { live2dModel.destroy(); } catch {}
          live2dModel = null;
        }

        const loaded = await L2D.from(modelUrl, { autoInteract: false, autoUpdate: true });
        live2dModel = loaded;
        live2dActive = true;
        live2dModelName = modelName || 'Live2D 模型';
        live2dExprIdx = 0;

        pixiApp.stage.addChild(live2dModel);
        canvasEl.classList.add('hidden');
        live2dCanvasEl.classList.remove('hidden');
        actorEl.classList.add('live2d-active');
        actorEl.classList.remove('is-sleepy');
        action = 'idle';

        fitLive2DModel();
        placeAtHome(true);
        syncContextMenu();
        updateLive2DSettingsLabel();

        if (!silent) {
          spawnSparkles(10);
          say(`Live2D 模型「${live2dModelName}」已上线！动动鼠标看看我的眼神跟随吧 ✦`, { duration: 4800 });
        }
        return true;
      } catch (err) {
        live2dActive = false;
        if (canvasEl) canvasEl.classList.remove('hidden');
        if (live2dCanvasEl) live2dCanvasEl.classList.add('hidden');
        if (actorEl) actorEl.classList.remove('live2d-active');
        if (ctxProvider && ctxProvider.showToast) {
          ctxProvider.showToast('加载 Live2D 模型失败：' + (err && err.message ? err.message : '请检查模型文件是否完整'));
        }
        return false;
      }
    }

    function unloadLive2DModel(silent) {
      if (pixiApp && live2dModel) {
        pixiApp.stage.removeChild(live2dModel);
        try { live2dModel.destroy(); } catch {}
        live2dModel = null;
      }
      live2dActive = false;
      live2dModelName = '';
      if (live2dCanvasEl) live2dCanvasEl.classList.add('hidden');
      if (canvasEl) canvasEl.classList.remove('hidden');
      if (actorEl) actorEl.classList.remove('live2d-active');
      placeAtHome(true);
      syncContextMenu();
      updateLive2DSettingsLabel();
      if (!silent) say('已切回内置立绘模式 ✦', { duration: 2400 });
    }

    function triggerLive2DMotion() {
      if (!live2dActive || !live2dModel) return;
      try {
        const mgr = live2dModel.internalModel && live2dModel.internalModel.motionManager;
        const defs = mgr && mgr.definitions ? Object.keys(mgr.definitions) : [];
        const nonIdle = defs.filter((k) => !/idle/i.test(k));
        const pool = nonIdle.length ? nonIdle : defs;
        if (pool.length) {
          const group = pool[Math.floor(Math.random() * pool.length)];
          live2dModel.motion(group);
        }
      } catch {}
    }

    function triggerLive2DExpression() {
      if (!live2dActive || !live2dModel) return;
      try {
        const mgr = live2dModel.internalModel && live2dModel.internalModel.motionManager;
        const em = mgr && mgr.expressionManager;
        const defs = em && Array.isArray(em.definitions) ? em.definitions : [];
        if (defs.length) {
          live2dExprIdx = (live2dExprIdx + 1) % defs.length;
          live2dModel.expression(live2dExprIdx);
          const name = defs[live2dExprIdx].Name || defs[live2dExprIdx].name || ('表情 ' + (live2dExprIdx + 1));
          say(`切换表情：${name} ✦`, { duration: 2200 });
        } else {
          live2dModel.expression();
        }
      } catch {}
    }

    function adjustLive2DScale(delta) {
      live2dScale = Math.max(0.55, Math.min(1.8, Math.round((live2dScale + delta) * 100) / 100));
      fitLive2DModel();
      clampPosition();
      if (ctxProvider && ctxProvider.saveLive2DScale) ctxProvider.saveLive2DScale(live2dScale);
    }

    function updateLive2DSettingsLabel() {
      const lbl = document.getElementById('lblLive2DState');
      if (lbl) lbl.textContent = live2dActive ? '已载入' : '';
    }

    function loadCfg() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && ['roam', 'stay', 'off'].includes(p.mode)) cfg.mode = p.mode;
          if (p && typeof p.mini === 'boolean') cfg.mini = p.mini;
        }
      } catch {}
    }

    function saveCfg() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch {}
    }

    function loadSprites() {
      Object.keys(SPRITE_URLS).forEach((k) => {
        const im = new Image();
        im.src = SPRITE_URLS[k];
        imgs[k] = im;
      });
    }

    function switchSprite(nextName, blendSec) {
      if (curSprite === nextName) return;
      prevSprite = curSprite;
      curSprite = nextName;
      fadeDur = Math.max(0.05, blendSec || 0.12);
      fadeT = 0;
    }

    function isModalOrDrawerOpen() {
      return ['cityModal', 'searchModal', 'calManageModal', 'drawerBackdrop'].some((id) => {
        const el = document.getElementById(id);
        return el && el.classList.contains('open');
      });
    }

    function isDrawerOpen() {
      const el = document.getElementById('drawerBackdrop');
      return !!(el && el.classList.contains('open'));
    }

    // ==================== 仅扫描「安全不挡字」的建筑边沿（绝不跳到用户点的日期格上！） ====================
    function scanSafeRails() {
      const vw = window.innerWidth || 760;
      const vh = window.innerHeight || 1100;
      const aw = actorW();
      const ah = actorH();
      const minSafeY = ah + 16;
      const maxSafeY = vh - 10;
      const drawerOpen = isDrawerOpen();
      const rightEdge = drawerOpen ? Math.max(aw + 20, vw - 374) : (vw - 14);
      const rails = [];

      // 1. 底部安全走廊（位于底部快捷输入框上方，永远不遮挡日历与任务正文）
      const footer = document.querySelector('.agenda-footer');
      const homeY = (footer && footer.offsetParent !== null)
        ? Math.min(maxSafeY, Math.max(minSafeY, Math.round(footer.getBoundingClientRect().top + 4)))
        : (vh - 16);

      rails.push({
        id: 'home',
        name: '底部走廊',
        y: homeY,
        minX: 16,
        maxX: Math.max(16, rightEdge - aw),
        el: null
      });

      const st = ctxProvider ? ctxProvider.getState() : null;
      const view = st && st.settings ? st.settings.activeView : 'calendar';

      if (view !== 'weather') {
        // 2. 日历与详单之间的分隔横栏（仅限右侧留白或抽屉打开时的左侧安全区，绝不覆盖日历格）
        const agendaSec = document.getElementById('agendaSection');
        if (agendaSec && agendaSec.offsetParent !== null) {
          const r = agendaSec.getBoundingClientRect();
          const ry = Math.round(r.top);
          if (ry >= minSafeY && ry <= maxSafeY) {
            const minX = drawerOpen ? 16 : Math.max(16, Math.round(vw * 0.56));
            const maxX = Math.max(minX, rightEdge - aw);
            if (maxX >= minX) {
              rails.push({ id: 'agenda-seam', name: '详单分隔栏', y: ry, minX, maxX, el: agendaSec });
            }
          }
        }
      } else {
        // 天气视图：仅在卡片右上角空隙处轻落，绝不遮挡曲线与文字
        const chartCard = document.querySelector('.w-chart-card');
        if (chartCard && chartCard.offsetParent !== null) {
          const r = chartCard.getBoundingClientRect();
          const ry = Math.round(r.top);
          if (ry >= minSafeY && ry <= maxSafeY) {
            const minX = Math.max(16, Math.round(r.right - aw - 110));
            const maxX = Math.max(minX, Math.round(r.right - aw - 12));
            rails.push({ id: 'weather-chart', name: '天气曲线栏', y: ry, minX, maxX, el: chartCard });
          }
        }
      }

      return rails;
    }

    function getActiveRail() {
      const rails = scanSafeRails();
      return rails.find((r) => r.id === currentRailId) || rails[0];
    }

    // ==================== 柔光星尘特效 ====================
    function spawnSparkles(count) {
      if (!fxEl || cfg.mode === 'off') return;
      const n = count || 5;
      for (let i = 0; i < n; i++) {
        const el = document.createElement('span');
        el.className = 'mascot-spark';
        el.textContent = SPARK_GLYPHS[Math.floor(Math.random() * SPARK_GLYPHS.length)];
        el.style.color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
        const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
        const dist = 24 + Math.random() * 30;
        el.style.setProperty('--tx', Math.round(Math.cos(angle) * dist) + 'px');
        el.style.setProperty('--ty', Math.round(Math.sin(angle) * dist - 14) + 'px');
        el.style.fontSize = (9 + Math.floor(Math.random() * 5)) + 'px';
        fxEl.appendChild(el);
        setTimeout(() => el.remove(), 860);
      }
    }

    function spawnLandRing() {
      if (!fxEl || cfg.mode === 'off') return;
      const ring = document.createElement('div');
      ring.className = 'mascot-land-ring';
      fxEl.appendChild(ring);
      setTimeout(() => ring.remove(), 540);
    }

    // ==================== 类 Codex Dot 打字机气泡 ====================
    function say(text, opts) {
      if (!bubbleEl || !bubbleTextEl || cfg.mode === 'off') return;
      const o = opts || {};
      clearInterval(typeTimer);
      clearTimeout(bubbleHideTimer);

      const full = String(text || '');
      bubbleTextEl.textContent = '';
      if (bubbleActEl) {
        if (Array.isArray(o.actions) && o.actions.length) {
          bubbleActEl.innerHTML = '';
          o.actions.forEach((act) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mascot-act-btn' + (act.ghost ? ' ghost' : '');
            btn.textContent = act.label;
            btn.onclick = (e) => {
              e.stopPropagation();
              hideBubble();
              if (typeof act.onClick === 'function') act.onClick();
            };
            bubbleActEl.appendChild(btn);
          });
          bubbleActEl.classList.remove('hidden');
        } else {
          bubbleActEl.innerHTML = '';
          bubbleActEl.classList.add('hidden');
        }
      }

      bubbleEl.classList.add('show');
      talkTimer = Math.min(2.0, Math.max(0.5, full.length * 0.038));

      let idx = 0;
      typeTimer = setInterval(() => {
        idx += 2;
        bubbleTextEl.textContent = full.slice(0, idx);
        if (idx >= full.length) {
          clearInterval(typeTimer);
          typeTimer = null;
        }
      }, 24);

      const dur = o.duration || (o.actions && o.actions.length ? 8500 : 4400);
      bubbleHideTimer = setTimeout(hideBubble, dur);
    }

    function hideBubble() {
      clearInterval(typeTimer);
      clearTimeout(bubbleHideTimer);
      if (bubbleEl) bubbleEl.classList.remove('show');
    }

    // ==================== 连贯丝滑的转身 / 步行 / 轻跳动作编排 ====================
    function impulseSquash(sx, sy) {
      scaleX = sx;
      scaleY = sy;
    }

    // 240ms 平滑转身过渡（彻底解决正面↔侧面生硬突变！）
    function startTurn(toSprite, toFacing, onDone) {
      action = 'turn';
      turnFromSprite = curSprite;
      turnToSprite = toSprite;
      turnFromFacing = facing;
      turnToFacing = toFacing;
      turnT = 0;
      turnDur = 0.24;
      turnSwapped = false;
      turnOnDone = onDone || null;
    }

    function walkSmoothlyTo(targetX, onArrive) {
      if (dragActive || action === 'sleep' || cfg.mode === 'off') return;
      const rail = getActiveRail();
      const tx = Math.max(rail.minX, Math.min(rail.maxX, targetX));
      if (Math.abs(tx - x) < 24) {
        if (typeof onArrive === 'function') onArrive();
        return;
      }
      const dir = tx > x ? 1 : -1;

      const beginWalk = () => {
        action = 'walk';
        facing = dir;
        walkTargetX = tx;
        walkSpeed = 74;
        walkCycleT = 0;
        walkFrameIdx = 1; // 直接进入迈步帧 walk1，连贯感拉满！
        switchSprite(WALK_FRAMES[walkFrameIdx], 0.09);
        turnOnDone = onArrive || null;
      };

      // 先做 240ms 丝滑转身到行进方向，再迈步出发
      if (curSprite === 'side' && facing === dir) {
        beginWalk();
      } else {
        startTurn('side', dir, beginWalk);
      }
    }

    function jumpToRail(rail, targetX, onLand) {
      if (!rail || dragActive || cfg.mode === 'off') return;
      if (action === 'sleep') setSleep(false, true);
      const tx = Math.max(rail.minX, Math.min(rail.maxX, typeof targetX === 'number' ? targetX : rail.maxX));
      const dir = Math.abs(tx - x) > 20 ? (tx > x ? 1 : -1) : facing;

      const doCrouch = () => {
        pendingJump = { rail, tx, ty: rail.y, dir, onLand };
        action = 'crouch';
        crouchTimer = 0.13;
        facing = dir;
        impulseSquash(1.12, 0.88);
      };

      if (Math.abs(tx - x) > 40 && curSprite === 'idle') {
        startTurn('side', dir, doCrouch);
      } else {
        doCrouch();
      }
    }

    function launchPendingJump() {
      if (!pendingJump) return;
      const p = pendingJump;
      pendingJump = null;
      action = 'jump';
      jumpStartX = x;
      jumpStartY = y;
      jumpEndX = p.tx;
      jumpEndY = p.ty;
      const dist = Math.hypot(jumpEndX - jumpStartX, jumpEndY - jumpStartY);
      jumpArcH = Math.max(38, Math.min(108, 36 + dist * 0.18));
      jumpDur = Math.max(0.42, Math.min(0.68, 0.4 + dist / 1000));
      jumpT = 0;
      jumpTargetRail = p.rail;
      jumpOnLand = p.onLand || null;
      if (Math.abs(jumpEndX - jumpStartX) > 36) switchSprite('walk2', 0.08);
      impulseSquash(0.92, 1.1);
      spawnSparkles(4);
    }

    function hopInPlace(cheer) {
      if (dragActive || cfg.mode === 'off') return;
      if (action === 'sleep') setSleep(false, true);
      const rail = getActiveRail();
      pendingJump = {
        rail: rail || { id: currentRailId, y, minX: x, maxX: x },
        tx: x,
        ty: rail ? rail.y : y,
        dir: -1,
        onLand: () => {
          if (cheer) spawnSparkles(9);
          else spawnSparkles(5);
        }
      };
      action = 'crouch';
      crouchTimer = 0.1;
      impulseSquash(1.1, 0.89);
    }

    function setSleep(flag, silent) {
      manualSleep = !!flag;
      if (manualSleep) {
        action = 'sleep';
        facing = -1;
        switchSprite('sleepy', 0.24);
        actorEl.classList.add('is-sleepy');
        if (!silent) say('抱紧尾巴小憩一会儿…有事随时点我叫醒 zzz', { duration: 3000 });
      } else {
        action = 'idle';
        facing = -1;
        switchSprite('idle', 0.22);
        actorEl.classList.remove('is-sleepy');
        impulseSquash(0.95, 1.06);
        if (!silent) say('休息好啦，继续陪你 ✦', { duration: 2400 });
      }
      syncContextMenu();
    }

    // ==================== 从容自然的自主散步节奏（22–36 秒一次，绝不烦躁乱跳） ====================
    function scheduleStroll() {
      clearTimeout(strollTimer);
      const delay = 22000 + Math.random() * 14000;
      strollTimer = setTimeout(() => {
        if (cfg.mode === 'roam' && !live2dActive && action === 'idle' && !dragActive && !isModalOrDrawerOpen()) {
          const rails = scanSafeRails();
          const cur = rails.find((r) => r.id === currentRailId) || rails[0];
          const r = Math.random();

          if (r < 0.72 && cur && (cur.maxX - cur.minX) > 90) {
            // 沿底部安全走廊从容散步一小段（约 110~220px）
            const delta = (Math.random() < 0.5 ? -1 : 1) * (110 + Math.random() * 110);
            let tx = x + delta;
            if (tx < cur.minX + 12) tx = Math.min(cur.maxX - 12, x + 150);
            if (tx > cur.maxX - 12) tx = Math.max(cur.minX + 12, x - 150);
            walkSmoothlyTo(tx);
          } else if (rails.length > 1) {
            // 偶尔轻盈跃上另一条安全边沿（绝不遮挡正文）
            const others = rails.filter((l) => l.id !== currentRailId);
            const target = others[Math.floor(Math.random() * others.length)];
            jumpToRail(target, target.maxX - 8);
          }
        }
        scheduleStroll();
      }, delay);
    }

    // ==================== 超纯净 HiDPI Canvas 渲染（零撕裂、零假椭圆画眼） ====================
    function drawImageClean(im, cx, footY, drawH, sx, sy, rot, skewY, alpha) {
      if (!im || !im.complete || !im.naturalWidth || alpha <= 0.01) return;
      const drawW = drawH * (im.naturalWidth / im.naturalHeight);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(cx, footY);
      if (rot) ctx.rotate(rot);
      if (skewY) ctx.transform(1, skewY, 0, 1, 0, 0);
      ctx.scale(sx, sy);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
    }

    function renderFrame(dt) {
      if (!ctx || !canvasEl) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.round(canvasEl.clientWidth * dpr) || 240;
      const ch = Math.round(canvasEl.clientHeight * dpr) || 300;
      if (canvasEl.width !== cw || canvasEl.height !== ch) {
        canvasEl.width = cw;
        canvasEl.height = ch;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // 柔和弹性恢复 scaleX/scaleY
      const k = 135, damp = 15;
      velSX += ((1 - scaleX) * k - velSX * damp) * dt;
      velSY += ((1 - scaleY) * k - velSY * damp) * dt;
      scaleX += velSX * dt;
      scaleY += velSY * dt;

      leanAngle += (targetLean - leanAngle) * Math.min(1, dt * 6);

      // 自然平缓的呼吸起伏（克制优雅，绝不夸张晃动）
      const isSleep = action === 'sleep';
      const breathe = Math.sin(animTime * (isSleep ? 1.3 : 1.75));
      const bScaleY = 1 + breathe * (isSleep ? 0.016 : 0.011);
      const bScaleX = 1 - breathe * 0.005;

      // 步行脚步自然起伏（与 4 帧步态同步）
      const walkLift = action === 'walk' ? Math.abs(Math.sin(walkCycleT * Math.PI * 2)) * 3.4 : 0;
      const talkLift = talkTimer > 0 ? Math.abs(Math.sin(animTime * 11)) * 1.1 : 0;

      const drawH = ch * 0.83;
      const cx = cw * 0.5;
      const footY = ch * 0.945 - (walkLift + talkLift) * dpr;

      // 移除纸片式水平压扁，改为纯粹柔和跨帧淡入淡出过渡
      let liftY = 0;
      if (action === 'turn') {
        const p = easeInOutSine(Math.min(1, turnT));
        liftY = Math.sin(p * Math.PI) * 2.5 * dpr;
      }

      let rot = leanAngle * 0.02;
      if (action === 'walk') rot = 0.02 * facing;
      else if (action === 'jump') rot = (jumpT < 0.5 ? -0.04 : 0.035) * (facing || 1);
      else if (action === 'drag') rot = Math.max(-0.24, Math.min(0.24, dragSwing));
      else if (isSleep) rot = Math.sin(animTime * 1.1) * 0.015;

      const isSideLike = (s) => (s === 'side' || s === 'walk1' || s === 'walk2');
      const flipCur = (isSideLike(curSprite) && facing > 0) ? -1 : 1;
      const flipPrev = (isSideLike(prevSprite) && facing > 0) ? -1 : 1;

      const finalSX = scaleX * bScaleX;
      const finalSY = scaleY * bScaleY;

      if (fadeT < 1) {
        fadeT = Math.min(1, fadeT + dt / fadeDur);
        const a = easeInOutSine(fadeT);
        drawImageClean(imgs[prevSprite], cx, footY - liftY, drawH, flipPrev * finalSX, finalSY, rot, 0, 1 - a);
        drawImageClean(imgs[curSprite], cx, footY - liftY, drawH, flipCur * finalSX, finalSY, rot, 0, a);
      } else {
        drawImageClean(imgs[curSprite], cx, footY - liftY, drawH, flipCur * finalSX, finalSY, rot, 0, 1);
      }
    }

    // ==================== 60fps 主状态机与物理步进 ====================
    function tick(ts) {
      requestAnimationFrame(tick);
      if (cfg.mode === 'off') return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      animTime += dt;
      if (talkTimer > 0) talkTimer = Math.max(0, talkTimer - dt);

      if (action === 'turn') {
        turnT += dt / turnDur;
        if (!turnSwapped && turnT >= 0.5) {
          turnSwapped = true;
          facing = turnToFacing;
          switchSprite(turnToSprite, 0.08);
        }
        if (turnT >= 1) {
          action = 'idle';
          const cb = turnOnDone;
          turnOnDone = null;
          if (typeof cb === 'function') cb();
        }
      } else if (action === 'walk') {
        const diff = walkTargetX - x;
        const step = Math.sign(diff) * walkSpeed * dt;
        if (Math.abs(diff) <= Math.abs(step) + 1) {
          x = walkTargetX;
          const arriveCb = turnOnDone;
          turnOnDone = null;
          // 到达目标后先落回站姿，再 240ms 丝滑转回正面！
          startTurn('idle', -1, () => {
            action = 'idle';
            if (typeof arriveCb === 'function') arriveCb();
          });
        } else {
          x += step;
          // 推进 4 帧真实行走动画（每秒约 5.5 帧，柔和自然）
          walkCycleT += dt * 1.45;
          const nextIdx = Math.floor(walkCycleT * WALK_FRAMES.length) % WALK_FRAMES.length;
          if (nextIdx !== walkFrameIdx) {
            walkFrameIdx = nextIdx;
            switchSprite(WALK_FRAMES[walkFrameIdx], 0.08);
          }
        }
      } else if (action === 'crouch') {
        crouchTimer -= dt;
        if (crouchTimer <= 0) launchPendingJump();
      } else if (action === 'jump') {
        jumpT += dt / jumpDur;
        if (jumpT >= 1) {
          x = jumpEndX;
          y = jumpEndY;
          action = 'idle';
          if (jumpTargetRail) currentRailId = jumpTargetRail.id;
          impulseSquash(1.12, 0.88);
          spawnLandRing();
          const cb = jumpOnLand;
          jumpOnLand = null;
          if (curSprite !== 'idle') {
            startTurn('idle', -1, cb);
          } else if (typeof cb === 'function') {
            cb();
          }
        } else {
          const ease = 1 - Math.pow(1 - jumpT, 1.4);
          x = jumpStartX + (jumpEndX - jumpStartX) * ease;
          const linY = jumpStartY + (jumpEndY - jumpStartY) * jumpT;
          y = linY - 4 * jumpT * (1 - jumpT) * jumpArcH;
        }
      } else if (action === 'drag') {
        dragSwing *= Math.pow(0.04, dt);
      }

      const ah = actorH();
      const topPx = y - ah;
      actorEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(topPx)}px, 0)`;
      actorEl.classList.toggle('bubble-right', x < 210);
      actorEl.classList.toggle('bubble-below', topPx < 130);

      if (shadowEl) {
        const air = action === 'jump' ? (4 * jumpT * (1 - jumpT)) : (action === 'drag' ? 0.8 : 0);
        const ss = Math.max(0.45, 1 - air * 0.45);
        const sa = Math.max(0.12, 0.38 - air * 0.24);
        shadowEl.style.transform = `translateX(-50%) scale(${ss.toFixed(2)})`;
        shadowEl.style.opacity = sa.toFixed(2);
      }

      if (!live2dActive) renderFrame(dt);
    }

    // ==================== 类 Codex Dot 主动日程提醒与状态播报 ====================
    function buildSmartStatus() {
      if (!ctxProvider) return { text: IDLE_CHAT_LINES[0] };
      const st = ctxProvider.getState();
      const now = ctxProvider.getLocalNow();
      const todayStr = now.dateStr;
      const nowMin = now.hour * 60 + now.minute;

      const upcoming = (st.events || [])
        .filter((e) => !e.allDay && e.startDate === todayStr && e.startTime)
        .map((e) => {
          const [h, m] = e.startTime.split(':').map(Number);
          return { ev: e, diff: (h * 60 + (m || 0)) - nowMin };
        })
        .filter((it) => it.diff >= -5 && it.diff <= 90)
        .sort((a, b) => a.diff - b.diff);

      if (upcoming.length) {
        const nxt = upcoming[0];
        const msg = nxt.diff <= 0
          ? `✦ 「${nxt.ev.title}」正在进行中哦`
          : `✦ 还有 ${nxt.diff} 分钟到「${nxt.ev.title}」（${nxt.ev.startTime}）`;
        return {
          text: msg,
          actions: [{ label: '查看日程', onClick: () => ctxProvider.openItemByKey('event', nxt.ev.id, nxt.ev.calendarId) }]
        };
      }

      const todayTodo = (st.tasks || []).filter((t) => !t.completed && t.dueDate === todayStr);
      const w = st.weather;
      const wetSoon = w && Array.isArray(w.hourly) && w.hourly.slice(0, 6).some((h) => (h.pop || 0) >= 55);

      const pool = [];
      if (todayTodo.length > 0) {
        const first = todayTodo[0];
        pool.push({
          text: `今天还有 ${todayTodo.length} 项待办，接下来是「${first.title}」✦`,
          actions: [{ label: '打开任务', onClick: () => ctxProvider.openItemByKey('task', first.id, first.listId) }]
        });
      }
      if (isRainMood || wetSoon) {
        pool.push({
          text: '接下来有降雨可能，出门记得带伞哦 ✦',
          actions: [{ label: '看天气曲线', ghost: true, onClick: () => ctxProvider.switchView('weather', true) }]
        });
      }

      pokeIdx++;
      if (pool.length && pokeIdx % 2 === 1) {
        return pool[Math.floor(pokeIdx / 2) % pool.length];
      }
      return { text: IDLE_CHAT_LINES[pokeIdx % IDLE_CHAT_LINES.length] };
    }

    function checkProactiveReminders() {
      if (!ctxProvider || cfg.mode === 'off' || isModalOrDrawerOpen()) return;
      const st = ctxProvider.getState();
      const now = ctxProvider.getLocalNow();
      const todayStr = now.dateStr;
      const nowMin = now.hour * 60 + now.minute;

      const soon = (st.events || [])
        .filter((e) => !e.allDay && e.startDate === todayStr && e.startTime)
        .map((e) => {
          const [h, m] = e.startTime.split(':').map(Number);
          return { ev: e, diff: (h * 60 + (m || 0)) - nowMin };
        })
        .filter((it) => it.diff >= 0 && it.diff <= 20)
        .sort((a, b) => a.diff - b.diff);

      for (const item of soon) {
        const key = `${todayStr}|${item.ev.id}|${item.diff <= 5 ? 'now' : 'soon'}`;
        if (alertedEventKeys.has(key)) continue;
        alertedEventKeys.add(key);

        if (action === 'sleep') setSleep(false, true);
        hopInPlace(false);
        const msg = item.diff <= 2
          ? `✦ 「${item.ev.title}」马上开始了！`
          : `✦ 还有 ${item.diff} 分钟：「${item.ev.title}」（${item.ev.startTime}）`;
        say(msg, {
          duration: 9500,
          actions: [
            { label: '查看详情', onClick: () => ctxProvider.openItemByKey('event', item.ev.id, item.ev.calendarId) },
            { label: '知道啦', ghost: true }
          ]
        });
        break;
      }
    }

    // ==================== 右键菜单与交互绑定 ====================
    function syncContextMenu() {
      const r = document.getElementById('ctxMascotRoam');
      const m = document.getElementById('ctxMascotMini');
      const s = document.getElementById('ctxMascotSleep');
      const l2dBlock = document.getElementById('ctxLive2DOnly');
      if (l2dBlock) l2dBlock.classList.toggle('hidden', !live2dActive);
      if (r) r.querySelector('.chk').textContent = cfg.mode === 'roam' ? '✓' : '';
      if (m) m.querySelector('.chk').textContent = cfg.mini ? '✓' : '';
      if (s) s.querySelector('.chk').textContent = action === 'sleep' ? '✓' : '';
    }

    function openContextMenu(clientX, clientY) {
      if (!ctxMenuEl) return;
      syncContextMenu();
      const mw = 186, mh = live2dActive ? 310 : 196;
      const left = Math.max(8, Math.min(window.innerWidth - mw - 8, clientX));
      const top = Math.max(8, Math.min(window.innerHeight - mh - 8, clientY));
      ctxMenuEl.style.left = left + 'px';
      ctxMenuEl.style.top = top + 'px';
      ctxMenuEl.classList.add('open');
    }

    function bindEvents() {
      // 真 Live2D 全窗口 60fps 眼神/头部/身体物理追踪 + 2D 柔和感应
      window.addEventListener('pointermove', (e) => {
        if (cfg.mode === 'off') return;
        if (live2dActive && live2dModel && live2dCanvasEl) {
          const r = live2dCanvasEl.getBoundingClientRect();
          try { live2dModel.focus(e.clientX - r.left, e.clientY - r.top); } catch {}
          return;
        }
        if (action !== 'idle') { targetLean = 0; return; }
        const cx = x + actorW() / 2;
        const cy = y - actorH() * 0.55;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        if (Math.hypot(dx, dy) < 260) {
          targetLean = Math.max(-1, Math.min(1, dx / 220));
        } else {
          targetLean = 0;
        }
      });

      // 右键弹出专属选项菜单（含导入 Live2D 模型 / 动作 / 表情 / 缩放 / 隐藏）
      stageEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openContextMenu(e.clientX, e.clientY);
      });

      const ctxImport = document.getElementById('ctxImportLive2D');
      const ctxMot = document.getElementById('ctxL2DMotion');
      const ctxExp = document.getElementById('ctxL2DExpr');
      const ctxZIn = document.getElementById('ctxL2DZoomIn');
      const ctxZOut = document.getElementById('ctxL2DZoomOut');
      const ctxClr = document.getElementById('ctxL2DClear');
      const ctxRoam = document.getElementById('ctxMascotRoam');
      const ctxMini = document.getElementById('ctxMascotMini');
      const ctxSleep = document.getElementById('ctxMascotSleep');
      const ctxHide = document.getElementById('ctxMascotHide');

      if (ctxImport) ctxImport.onclick = () => {
        ctxMenuEl.classList.remove('open');
        if (ctxProvider && ctxProvider.importLive2D) ctxProvider.importLive2D();
      };
      if (ctxMot) ctxMot.onclick = () => { ctxMenuEl.classList.remove('open'); triggerLive2DMotion(); };
      if (ctxExp) ctxExp.onclick = () => { ctxMenuEl.classList.remove('open'); triggerLive2DExpression(); };
      if (ctxZIn) ctxZIn.onclick = () => { ctxMenuEl.classList.remove('open'); adjustLive2DScale(0.15); };
      if (ctxZOut) ctxZOut.onclick = () => { ctxMenuEl.classList.remove('open'); adjustLive2DScale(-0.15); };
      if (ctxClr) ctxClr.onclick = () => {
        ctxMenuEl.classList.remove('open');
        if (ctxProvider && ctxProvider.clearLive2D) ctxProvider.clearLive2D();
      };

      if (ctxRoam) ctxRoam.onclick = () => {
        ctxMenuEl.classList.remove('open');
        setMode(cfg.mode === 'roam' ? 'stay' : 'roam');
      };
      if (ctxMini) ctxMini.onclick = () => {
        ctxMenuEl.classList.remove('open');
        cfg.mini = !cfg.mini;
        saveCfg();
        applyVisualMode();
      };
      if (ctxSleep) ctxSleep.onclick = () => {
        ctxMenuEl.classList.remove('open');
        setSleep(action !== 'sleep', false);
      };
      if (ctxHide) ctxHide.onclick = () => {
        ctxMenuEl.classList.remove('open');
        setMode('off');
        if (ctxProvider && ctxProvider.showToast) {
          ctxProvider.showToast('已隐藏 Gemini 娘，可在右上角设置菜单随时恢复');
        }
      };

      // 拖拽移动并吸附到最近安全边沿
      let sx = 0, sy = 0, ox = 0, oy = 0;
      stageEl.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        dragActive = true;
        dragMoved = false;
        sx = e.clientX; sy = e.clientY;
        dragPrevX = e.clientX;
        ox = x; oy = y;
        stageEl.setPointerCapture(e.pointerId);
      });

      stageEl.addEventListener('pointermove', (e) => {
        if (!dragActive) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (!dragMoved && Math.hypot(dx, dy) > 6) {
          dragMoved = true;
          action = 'drag';
          facing = -1;
          switchSprite('idle', 0.1);
          hideBubble();
          actorEl.classList.add('is-dragging');
          actorEl.classList.remove('is-sleepy');
        }
        if (!dragMoved) return;
        const stepDx = e.clientX - dragPrevX;
        dragPrevX = e.clientX;
        dragSwing = Math.max(-0.26, Math.min(0.26, dragSwing * 0.78 + stepDx * 0.012));
        x = Math.max(10, Math.min(window.innerWidth - actorW() - 10, ox + dx));
        y = Math.max(actorH() + 12, Math.min(window.innerHeight - 10, oy + dy));
      });

      function endDrag(e) {
        if (!dragActive) return;
        dragActive = false;
        try { stageEl.releasePointerCapture(e.pointerId); } catch {}
        actorEl.classList.remove('is-dragging');
        if (dragMoved) {
          action = 'idle';
          if (live2dActive) {
            // Live2D 模型直接自然停留在用户拖放的位置，不触发纸片跳
            x = Math.max(10, Math.min(window.innerWidth - actorW() - 10, x));
            y = Math.max(actorH() + 12, Math.min(window.innerHeight - 10, y));
            return;
          }
          const rails = scanSafeRails();
          let best = rails[0];
          let bestDist = Infinity;
          for (const r of rails) {
            const d = Math.abs(r.y - y);
            if (d < bestDist) { bestDist = d; best = r; }
          }
          jumpToRail(best, x);
        }
      }
      stageEl.addEventListener('pointerup', endDrag);
      stageEl.addEventListener('pointercancel', endDrag);

      // 左键单击互动（Live2D 触发真实骨骼点击动作 + 问日程/天气）
      let clickTimer = null;
      stageEl.addEventListener('click', (e) => {
        if (dragMoved) return;
        if (ctxMenuEl) ctxMenuEl.classList.remove('open');
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => {
          if (live2dActive && live2dModel && live2dCanvasEl) {
            const r = live2dCanvasEl.getBoundingClientRect();
            try { live2dModel.tap(e.clientX - r.left, e.clientY - r.top); } catch {}
            triggerLive2DMotion();
            const reply = buildSmartStatus();
            say(reply.text, { actions: reply.actions });
            return;
          }
          if (action === 'sleep') {
            setSleep(false, false);
            return;
          }
          const reply = buildSmartStatus();
          hopInPlace(false);
          say(reply.text, { actions: reply.actions });
        }, 170);
      });

      // 双击切换小憩
      stageEl.addEventListener('dblclick', () => {
        clearTimeout(clickTimer);
        setSleep(action !== 'sleep', false);
      });
    }

    function applyVisualMode() {
      if (!layerEl) return;
      layerEl.classList.toggle('mascot-hidden', cfg.mode === 'off');
      layerEl.classList.toggle('mascot-mini', !!cfg.mini);
      if (live2dActive) fitLive2DModel();
      syncMenuButtons();
      syncContextMenu();
      clampPosition();
    }

    function placeAtHome(immediate) {
      const rails = scanSafeRails();
      const home = rails[0];
      if (!home) return;
      currentRailId = home.id;
      if (immediate) {
        x = home.maxX;
        y = home.y;
      } else {
        walkSmoothlyTo(home.maxX);
      }
    }

    function clampPosition() {
      if (cfg.mode === 'off') return;
      const rail = getActiveRail();
      if (!rail) return;
      x = Math.max(rail.minX, Math.min(rail.maxX, x));
      y = rail.y;
    }

    function syncMenuButtons() {
      const roamBtn = document.getElementById('mascotRoam');
      const stayBtn = document.getElementById('mascotStay');
      const miniBtn = document.getElementById('mascotMini');
      const offBtn = document.getElementById('mascotOff');
      if (roamBtn) roamBtn.classList.toggle('active', cfg.mode === 'roam' && !cfg.mini);
      if (stayBtn) stayBtn.classList.toggle('active', cfg.mode === 'stay' && !cfg.mini);
      if (miniBtn) miniBtn.classList.toggle('active', cfg.mode !== 'off' && cfg.mini);
      if (offBtn) offBtn.classList.toggle('active', cfg.mode === 'off');
    }

    function setMode(mode) {
      if (mode === 'mini') {
        cfg.mini = true;
        if (cfg.mode === 'off') cfg.mode = 'roam';
      } else if (mode === 'roam' || mode === 'stay') {
        cfg.mode = mode;
        cfg.mini = false;
      } else if (mode === 'off') {
        cfg.mode = 'off';
      }
      saveCfg();
      applyVisualMode();
      if (cfg.mode === 'off') {
        hideBubble();
        return;
      }
      if (mode === 'stay') placeAtHome(false);
    }

    // ==================== 克制、不挡字的界面联动钩子 ====================
    function syncWeather(w) {
      if (!actorEl || !w || !w.current) return;
      const ic = w.current.icon;
      isRainMood = (ic === 'rain' || ic === 'storm' || ic === 'drizzle');
      actorEl.classList.toggle('mood-rain', isRainMood);
    }

    function onViewChanged() {
      if (cfg.mode === 'off' || dragActive) return;
      setTimeout(() => {
        const rails = scanSafeRails();
        const home = rails[0];
        if (!home) return;
        currentRailId = home.id;
        jumpToRail(home, Math.min(home.maxX, Math.max(home.minX, x)));
      }, 100);
    }

    // 点击日历格时：绝不跳去挡住用户点击的格子！只在原地轻轻转眸留意
    function onDateSelected() {
      if (cfg.mode === 'off' || action !== 'idle') return;
      impulseSquash(1.03, 0.97);
    }

    function onLocationChanged(loc, w) {
      if (cfg.mode === 'off' || !loc) return;
      syncWeather(w);
      const t = w && w.current && w.current.temp != null ? `${Math.round(w.current.temp)}° ${w.current.desc || ''}` : '更新中';
      say(`已切换至「${loc.name}」· ${t} ✦`, { duration: 3000 });
    }

    // 完成任务：Live2D 触发真实动作 + 欢呼，绝不盖住任务卡片！
    function onTaskCompleted(task, remainingToday) {
      if (cfg.mode === 'off') return;
      if (live2dActive) {
        triggerLive2DMotion();
        spawnSparkles(10);
      } else {
        hopInPlace(true);
      }
      const line = remainingToday === 0
        ? '今日待办全部清零啦，超级棒 ✦'
        : `${CHEER_LINES[Math.floor(Math.random() * CHEER_LINES.length)]}（今日剩余 ${remainingToday} 项）`;
      say(line, { duration: 3600 });
    }

    function onItemSaved(kind, title) {
      if (cfg.mode === 'off') return;
      if (live2dActive) triggerLive2DMotion();
      else hopInPlace(false);
      say(`记好啦：「${title}」，到点我提醒你 ✦`, { duration: 3000 });
    }

    // 打开右侧编辑抽屉时：礼貌地让路，绝不挡住输入框
    function onDrawerChanged(open) {
      if (cfg.mode === 'off' || dragActive) return;
      if (open && x > window.innerWidth - 385) {
        const rail = scanSafeRails()[0];
        if (rail) {
          const safeX = Math.max(rail.minX, Math.min(rail.maxX, 24));
          if (live2dActive) x = safeX;
          else walkSmoothlyTo(safeX);
        }
      }
    }

    function init(provider) {
      ctxProvider = provider;
      layerEl = document.getElementById('mascotLayer');
      actorEl = document.getElementById('mascotActor');
      stageEl = document.getElementById('mascotStage');
      canvasEl = document.getElementById('mascotCanvas');
      live2dCanvasEl = document.getElementById('live2dCanvas');
      shadowEl = document.getElementById('mascotShadow');
      bubbleEl = document.getElementById('mascotBubble');
      bubbleTextEl = document.getElementById('mascotBubbleText');
      bubbleActEl = document.getElementById('mascotBubbleActions');
      fxEl = document.getElementById('mascotFx');
      ctxMenuEl = document.getElementById('mascotContextMenu');
      if (!layerEl || !actorEl || !canvasEl) return;
      ctx = canvasEl.getContext('2d');

      loadCfg();
      loadSprites();
      const st = ctxProvider ? ctxProvider.getState() : null;
      if (st && st.settings && typeof st.settings.live2dScale === 'number') {
        live2dScale = Math.max(0.55, Math.min(1.8, st.settings.live2dScale));
      }
      applyVisualMode();
      placeAtHome(true);
      bindEvents();
      scheduleStroll();

      requestAnimationFrame(tick);
      reminderTimer = setInterval(checkProactiveReminders, 45000);

      // 若之前已导入 Live2D 模型，启动自动秒载入！
      if (st && st.settings && st.settings.live2dModelPath) {
        loadLive2DModel('https://live2d.totosunny.local/' + st.settings.live2dModelPath, st.settings.live2dModelName, true);
      }

      setTimeout(() => {
        if (cfg.mode === 'off') return;
        const now = ctxProvider ? ctxProvider.getLocalNow() : { hour: 12 };
        if (!live2dActive && (now.hour >= 23 || now.hour < 5)) {
          setSleep(true, true);
        } else {
          const curSt = ctxProvider ? ctxProvider.getState() : null;
          const todayTodo = curSt ? (curSt.tasks || []).filter((t) => !t.completed && t.dueDate === now.dateStr).length : 0;
          if (todayTodo > 0) {
            say(`欢迎回来 ✦ 今天有 ${todayTodo} 项待办，右键我可导入 Live2D 模型或收起`, { duration: 4200 });
          }
        }
        setTimeout(checkProactiveReminders, 5000);
      }, 1000);
    }

    return {
      init,
      setMode,
      syncMenuButtons,
      syncWeather,
      onViewChanged,
      onDateSelected,
      onLocationChanged,
      onTaskCompleted,
      onItemSaved,
      onDrawerChanged,
      clampPosition,
      loadLive2DModel,
      unloadLive2DModel,
      triggerLive2DMotion,
      triggerLive2DExpression
    };
  }

  window.GeminiMascot = createGeminiMascot();
})();
