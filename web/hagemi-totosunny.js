(function () {
  'use strict';

  const STORAGE_KEY = 'totosunny_hagemi_pet_v1';
  const ART_BASE = './hagemi/art/';

  const UI_STRINGS = {
    zhs: {
      talk: '说点什么',
      pat: '摸摸头',
      language_en: 'English',
      language_zhs: '简体中文',
      language_auto: '跟随应用语言',
      size_xs: '迷你',
      size_s: '小',
      size_m: '中',
      size_l: '大',
      size_xl: '超大',
      mute: '不要说话',
      ai: '日程自动提醒',
      settings: '设置…',
      update_menu: '🐾 哈基米状态…',
      update_available_menu: '✨ 哈基米状态…',
      update_title: 'TotoSunny · 哈基米桌宠',
      update_check: '🐾 刷新今日状态',
      update_status_idle: '已与 TotoSunny 日历、待办与天气实时联动喵~',
      update_status_current: '本喵精神满满，正在帮你盯紧今天的日程和天气喵~',
      autoCheckUpdates: '自动提醒临近日程',
      hide: '隐藏 1 小时',
      section_pet: '哈基米桌宠',
      section_ai: '提醒设置',
      section_licenses: '致谢与许可',
      license_code: '桌宠引擎：hagemi-pet-agy（MIT 许可，作者 KCFindstr）。',
      license_art: '角色美术：来自 CrossPet（CC BY-NC-SA 4.0，仅限非商业使用）。',
      license_inspired: '已本地集成至 TotoSunny，实时联动你的日程、待办小鱼干与天气。',
      license_fan: '非官方同人项目，与 Google 无关。',
      license_link_crosspet: 'CrossPet 原项目',
      license_link_art: '查看 CC BY-NC-SA 4.0',
      settings_title: '哈基米设置',
      close: '关闭',
      language: '语言',
      size: '大小',
      animation: '动画质量',
      animation_smooth: '流畅 (60fps)',
      animation_balanced: '均衡',
      animation_saver: '省电',
      chattiness: '话量',
      chattiness_quiet: '安静',
      chattiness_normal: '正常',
      chattiness_chatty: '话痨',
      followCursor: '目光跟随鼠标',
      quotaHoverDelayMs: '悬停显示小鱼干面板延迟（毫秒）',
      ai_enabled: '临近日程主动提醒',
      ai_model: '伴聊模式',
      ai_minIntervalMin: '提醒间隔（分钟）',
      ai_maxPerHour: '每小时上限',
      ai_maxPerDay: '每日上限',
      ai_dailyTokenBudget: '小鱼干目标',
      ai_pauseBelowQuota: '安静阈值（%）',
      ai_contextLevel: '联动范围',
      context_minimal: '仅统计数量',
      context_titles: '含日程标题',
      context_snippets: '日程 + 天气全联动',
      ai_onlyWhenFocused: '仅窗口前台时说话',
      ai_personaExtra: '备注'
    },
    en: {
      talk: 'Say something',
      pat: 'Pat her head',
      language_en: 'English',
      language_zhs: '简体中文',
      language_auto: 'Follow app language',
      size_xs: 'Tiny',
      size_s: 'Small',
      size_m: 'Medium',
      size_l: 'Large',
      size_xl: 'Huge',
      mute: 'Mute comments',
      ai: 'Smart reminders',
      settings: 'Settings…',
      update_menu: '🐾 Status…',
      update_title: 'TotoSunny · Hagemi Pet',
      update_check: '🐾 Refresh status',
      update_status_idle: 'Synced with TotoSunny calendar, tasks & weather, nya~',
      update_status_current: 'All ears on your schedule and weather!',
      autoCheckUpdates: 'Proactive event reminders',
      hide: 'Hide for 1 hour',
      section_pet: 'Pet',
      section_ai: 'Reminders',
      section_licenses: 'Credits & licenses',
      license_code: 'Pet engine: hagemi-pet-agy (MIT, by KCFindstr).',
      license_art: 'Character art: CrossPet (CC BY-NC-SA 4.0, non-commercial).',
      license_inspired: 'Integrated locally into TotoSunny.',
      license_fan: 'Unofficial fan project, not affiliated with Google.',
      license_link_crosspet: 'CrossPet on GitHub',
      license_link_art: 'CC BY-NC-SA 4.0',
      settings_title: 'Hagemi settings',
      close: 'Close',
      language: 'Language',
      size: 'Size',
      animation: 'Animation',
      animation_smooth: 'Smooth (60fps)',
      animation_balanced: 'Balanced',
      animation_saver: 'Power saver',
      chattiness: 'Chattiness',
      chattiness_quiet: 'Quiet',
      chattiness_normal: 'Normal',
      chattiness_chatty: 'Chatty',
      followCursor: 'Watch the cursor',
      quotaHoverDelayMs: 'Hover HUD delay (ms)'
    }
  };

  const TOUCH_LINES = {
    zhs: {
      pet: ['呼噜噜…算你识相喵~', '摸头加分！本喵会好好帮你盯日程的。', '嗯哼，极其舒服喵~', '再摸一下本喵就要开始呼噜了。'],
      poke: ['喂！戳本喵干嘛呀！', '干嘛干嘛，本喵在帮你盯着日程呢。', '戳一下扣一条小鱼干哦！'],
      annoyed: ['不要再戳了喵！本喵很忙的！', '喂大号猫猫，手别乱戳啦！'],
      puffed: ['气鼓鼓！本喵要炸毛了哦！', '再戳本喵就不帮你提醒日程啦！'],
      redhot: ['喵呜——！！炸毛了！！', '警告！红温哈基米已上线！！'],
      sulk: ['哼！本喵生气了，不理你了！摸摸头才原谅你。', '背过身去生闷气中…除非你摸摸我头。'],
      coax: ['哼…看在你摸得这么诚恳的份上，原谅你啦喵~', '好吧好吧，下不为例哦大号猫猫。'],
      grab: ['诶诶诶！轻点拎本喵后颈啦！', '要把本喵放到哪里去呀？'],
      shaken: ['转晕了转晕了…小鱼干都在天上飞了喵…', '停下停下！世界在转圈圈了！']
    },
    en: {
      pet: ['Purrrr... acceptable.', 'Head pats noted. I will watch your schedule extra closely.', 'Extremely cozy, nya~'],
      poke: ['Hey! No poking the cat!', 'Poke me again and that costs one dried fish.'],
      annoyed: ['Stop poking, big cat! I am busy!'],
      puffed: ['Puffed up! One more poke and I go on strike!'],
      redhot: ['NYAAA!! Maximum floof alert!!'],
      sulk: ['Hmph. Not talking to you. Pet my head to apologize.'],
      coax: ['Fine... I forgive you. Just this once, nya.'],
      grab: ['Whoa! Careful with the scruff!'],
      shaken: ['Dizzy... flying dried fish everywhere...']
    }
  };

  const DONE_LINES = {
    zhs: [
      '搞定！极其搞定，快摸摸本喵~',
      '又划掉一项，小鱼干存量 +1 喵 ✦',
      '漂亮！大号猫猫今天效率拉满！',
      '轻松拿下！离今日全清更近一步啦喵~'
    ],
    en: [
      'Done! Extremely done. Pet me.',
      'Another task down! Dried fish stash boosted ✦',
      'Clean work, big cat!'
    ]
  };

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function detectFestival(dateStr) {
    if (!dateStr || dateStr.length < 10) return null;
    const md = dateStr.slice(5);
    if (md === '01-01') return { pose: 'fest_newyear', zhs: '新年快乐喵！新日历，新目标，小鱼干管够！', en: 'Happy New Year! Fresh calendar, fresh dried fish!' };
    if (md === '10-01' || md === '10-02' || md === '10-03') return { pose: 'fest_national', zhs: '假期快乐喵！今天可以好好休息一下吧？', en: 'Holiday! You could rest today, just saying.' };
    if (md === '10-31') return { pose: 'fest_halloween', zhs: '不给小鱼干就捣蛋喵！', en: 'Trick or treat! Dried fish preferred.' };
    if (md === '12-24' || md === '12-25') return { pose: 'fest_christmas', zhs: '圣诞快乐喵！本喵许愿圣诞老人多送点小鱼干！', en: 'Merry Christmas! Asked Santa for extra dried fish.' };
    // 2026 农历节日
    if (dateStr >= '2026-02-16' && dateStr <= '2026-02-20') return { pose: 'fest_spring', zhs: '春节快乐喵！祝大号猫猫新的一年诸事顺遂！', en: 'Happy Spring Festival!' };
    if (dateStr === '2026-03-03') return { pose: 'fest_lantern', zhs: '元宵节快乐喵！这盏灯笼是本喵飘上去挂的！', en: 'Happy Lantern Festival!' };
    if (dateStr === '2026-06-19') return { pose: 'fest_dragonboat', zhs: '端午安康喵！给你留了半个粽子…大部分吧。', en: 'Happy Dragon Boat Festival!' };
    if (dateStr === '2026-09-25') return { pose: 'fest_midautumn', zhs: '中秋快乐喵！今晚一起赏月吃月饼吧！', en: 'Happy Mid-Autumn Festival!' };
    return null;
  }

  function createHagemiBridge() {
    let provider = null;
    let pet = null;
    let bootQueue = [];
    let suspendedForLive2D = false;
    let drawerOpen = false;
    let reminderTimer = null;
    let factsTimer = null;
    let alertedEvents = new Set();
    const artCache = new Map();

    let settings = {
      language: 'zhs',
      size: 's',
      hidden: false,
      hiddenUntil: 0,
      muted: false,
      animation: 'smooth',
      chattiness: 'normal',
      followCursor: true,
      autoCheckUpdates: true,
      quotaHoverDelayMs: 320,
      position: null,
      ai: {
        enabled: true,
        model: 'TotoSunny 本地伴聊',
        contextLevel: 'snippets',
        minIntervalMin: 2,
        maxPerHour: 30,
        maxPerDay: 300,
        dailyTokenBudget: 100,
        pauseBelowQuota: 0.1,
        onlyWhenFocused: true,
        personaExtra: ''
      }
    };

    function lang() {
      if (settings.language === 'en') return 'en';
      return 'zhs';
    }

    function loadSettings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            settings = Object.assign({}, settings, parsed, {
              ai: Object.assign({}, settings.ai, parsed.ai || {})
            });
          }
        }
      } catch {}
    }

    function saveSettings() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {}
    }

    function pick(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    function isHiddenNow() {
      if (suspendedForLive2D) return true;
      return !!(settings.hidden || (settings.hiddenUntil && Date.now() < settings.hiddenUntil));
    }

    function pushSettings() {
      if (!pet) return;
      const effective = Object.assign({}, settings, { hidden: isHiddenNow() });
      pet.receive({ t: 'settings', settings: effective, ui: UI_STRINGS[lang()] });
      syncTotoMenuButtons();
    }

    async function serveArt(name) {
      if (!pet || !name) return;
      if (artCache.has(name)) {
        pet.receive({ t: 'art', name, data: artCache.get(name) });
        return;
      }
      try {
        const resp = await fetch(ART_BASE + name + '.webp');
        if (!resp.ok) {
          artCache.set(name, null);
          pet.receive({ t: 'art', name, data: null });
          return;
        }
        const b64 = arrayBufferToBase64(await resp.arrayBuffer());
        artCache.set(name, b64);
        pet.receive({ t: 'art', name, data: b64 });
      } catch {
        pet.receive({ t: 'art', name, data: null });
      }
    }

    // ==================== 汇总 TotoSunny 实时状态 -> 小鱼干进度 + 悬停 HUD ====================
    function computeFacts() {
      if (!provider) return null;
      const st = provider.getState();
      const now = provider.getLocalNow();
      const todayStr = now.dateStr;
      const nowMin = now.hour * 60 + now.minute;

      const todayTasks = (st.tasks || []).filter((t) => t.dueDate === todayStr);
      const doneToday = todayTasks.filter((t) => t.completed).length;
      const todoToday = todayTasks.length - doneToday;
      const allTodo = (st.tasks || []).filter((t) => !t.completed).length;

      // 小鱼干鱼盘进度：今天没任务默认满盘(1.0)，有任务时按已完成比例实时填满小鱼干！
      const fishLevel = todayTasks.length > 0 ? (doneToday / todayTasks.length) : 1.0;
      const fishLabel = todayTasks.length > 0 ? `${doneToday}/${todayTasks.length}` : '已清空';

      const upcoming = (st.events || [])
        .filter((e) => !e.allDay && e.startDate === todayStr && e.startTime)
        .map((e) => {
          const [h, m] = e.startTime.split(':').map(Number);
          return { ev: e, diff: (h * 60 + (m || 0)) - nowMin };
        })
        .filter((it) => it.diff >= -10)
        .sort((a, b) => a.diff - b.diff);

      const nextEv = upcoming[0] || null;
      const w = st.weather;
      const loc = st.settings && st.settings.currentLocation;
      const weatherStr = (w && w.current)
        ? `${loc ? loc.name : ''} ${w.current.temp != null ? Math.round(w.current.temp) + '°' : ''} ${w.current.desc || ''}`.trim()
        : '刷新中';

      const isLate = now.hour >= 1 && now.hour < 5;
      let liveState = 'idle';
      if (drawerOpen) liveState = 'writing';
      else if (nextEv && nextEv.diff >= 0 && nextEv.diff <= 15) liveState = 'asking';
      else if (todoToday >= 5) liveState = 'busy';
      else if (isLate) liveState = 'tired';

      const quotaStatus = (todayTasks.length > 0 && fishLevel < 0.25) ? 'low' : 'ok';
      const isZh = lang() === 'zhs';

      const hud = [
        {
          label: isZh ? '今日小鱼干' : 'Today fish',
          level: fishLevel,
          value: fishLabel
        },
        {
          label: isZh ? '剩余待办' : 'Pending',
          value: isZh ? `${allTodo} 项` : `${allTodo} left`
        },
        {
          label: isZh ? '当前天气' : 'Weather',
          value: weatherStr
        },
        {
          label: isZh ? '下个日程' : 'Next event',
          value: nextEv ? `${nextEv.ev.startTime} ${nextEv.ev.title.slice(0, 10)}` : (isZh ? '今日清爽' : 'All clear')
        }
      ];

      return {
        t: 'facts',
        state: liveState,
        quota: quotaStatus,
        late: isLate,
        stashLevel: fishLevel,
        stashLabel: fishLabel,
        subagents: Math.min(4, todoToday),
        hud
      };
    }

    function pushFacts() {
      if (!pet || isHiddenNow()) return;
      const f = computeFacts();
      if (f) pet.receive(f);
    }

    function saySmartStatus(force) {
      if (!pet || !provider || isHiddenNow()) return;
      const st = provider.getState();
      const now = provider.getLocalNow();
      const todayStr = now.dateStr;
      const nowMin = now.hour * 60 + now.minute;
      const isZh = lang() === 'zhs';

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
        const text = isZh
          ? (nxt.diff <= 0 ? `「${nxt.ev.title}」正在进行中喵，加油！` : `大号猫猫，还有 ${nxt.diff} 分钟就到「${nxt.ev.title}」（${nxt.ev.startTime}）啦！`)
          : (nxt.diff <= 0 ? `"${nxt.ev.title}" is happening right now, nya!` : `${nxt.diff} min until "${nxt.ev.title}" (${nxt.ev.startTime})!`);
        pet.receive({ t: 'say', text, mood: 'surprised', ai: true, force: !!force });
        return;
      }

      const todayTodo = (st.tasks || []).filter((t) => !t.completed && t.dueDate === todayStr);
      const w = st.weather;
      const wetSoon = w && Array.isArray(w.hourly) && w.hourly.slice(0, 6).some((h) => (h.pop || 0) >= 55);

      if (wetSoon && Math.random() < 0.45) {
        const text = isZh ? '本喵看了眼雷达，接下来几小时可能要下雨，出门记得带伞喵~' : 'Rain might show up soon—bring an umbrella, big cat!';
        pet.receive({ t: 'say', text, mood: 'worried', ai: true, force: !!force });
        return;
      }

      if (todayTodo.length > 0) {
        const first = todayTodo[0];
        const text = isZh
          ? `今天还有 ${todayTodo.length} 项待办没喂小鱼干呢，先搞定「${first.title}」吧喵~`
          : `${todayTodo.length} tasks left today—maybe tackle "${first.title}" next?`;
        pet.receive({ t: 'say', text, mood: 'happy', ai: true, force: !!force });
        return;
      }

      const idlePool = isZh
        ? [
            '今天的小鱼干盘子极其清爽！可以把我拖到窗口边上探头玩哦~',
            '把鼠标停在我身上，就能偷看今日小鱼干进度和天气喵~',
            '摸摸本喵的头会呼噜哦，不过一直戳本喵是会炸毛的！',
            '一切尽在本喵掌握中，大号猫猫继续加油喵~'
          ]
        : [
            'Today looks super clean! Try docking me on the window edge to peek~',
            'Hover over me to inspect your fish progress & weather!',
            'Pat my head for purrs. Poke me too much and I puff up!'
          ];
      pet.receive({ t: 'say', text: pick(idlePool), mood: 'happy', force: !!force });
    }

    function checkProactiveReminders() {
      if (!pet || !provider || isHiddenNow() || !settings.ai?.enabled) return;
      const st = provider.getState();
      const now = provider.getLocalNow();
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
        if (alertedEvents.has(key)) continue;
        alertedEvents.add(key);

        pet.receive({ t: 'react', state: 'asking', gesture: 'hop', burst: 'sparkles', ms: 4200 });
        const text = lang() === 'zhs'
          ? (item.diff <= 2 ? `喂！大号猫猫！「${item.ev.title}」马上开始了喵！` : `提醒一下喵！还有 ${item.diff} 分钟就到「${item.ev.title}」（${item.ev.startTime}）啦！`)
          : `Heads up! "${item.ev.title}" starts in ${item.diff} min (${item.ev.startTime})!`;
        pet.receive({ t: 'say', text, mood: 'surprised', ai: true, ms: 7500 });
        break;
      }
    }

    function handlePetMessage(msg) {
      if (!msg || !msg.type) return;
      if (!pet) {
        // HAGEMI.boot 在返回 pet 实例前会同步发送 art('idle') 与 ready，必须先入队等待 pet 就绪！
        bootQueue.push(msg);
        return;
      }
      switch (msg.type) {
        case 'art':
          serveArt(msg.name);
          break;
        case 'ready': {
          const effective = Object.assign({}, settings, { hidden: isHiddenNow() });
          pet.receive({ t: 'hello', settings: effective, ui: UI_STRINGS[lang()] });
          pet.receive({ t: 'update', update: { phase: 'current', currentVersion: '0.1.1', canInstall: false } });
          pushFacts();

          // 启动时按时段 / 节日打招呼
          setTimeout(() => {
            if (isHiddenNow() || !provider) return;
            const now = provider.getLocalNow();
            const fest = detectFestival(now.dateStr);
            if (fest) {
              pet.receive({ t: 'react', state: fest.pose, gesture: 'hop', burst: 'sparkles', ms: 4800 });
              pet.receive({ t: 'say', text: fest[lang()] || fest.zhs, mood: 'happy', ai: true });
              return;
            }
            const h = now.hour;
            let scene = 'greet_afternoon', text = '下午好喵！本喵来帮你盯着今日日程和小鱼干了~';
            if (h >= 5 && h < 11) { scene = 'greet_morning'; text = '早安大号猫猫！先伸个懒腰，再开始今天的日程吧喵~'; }
            else if (h >= 11 && h < 14) { scene = 'greet_noon'; text = '中午好喵！大号猫猫也要记得按时干饭补充能量哦~'; }
            else if (h >= 18 && h < 22) { scene = 'greet_evening'; text = '傍晚好喵！今天的小鱼干进度怎么样啦？'; }
            else if (h >= 22 || h < 1) { scene = 'greet_night'; text = '夜深啦喵…整理完明天日程就早点休息吧~'; }
            else { scene = 'greet_dawn'; text = '都凌晨啦！连猫猫都该睡了，大号猫猫也快去睡吧喵~'; }
            pet.receive({ t: 'react', state: scene, gesture: 'hop', burst: 'sparkles', ms: 3800 });
            pet.receive({ t: 'say', text, mood: 'happy' });
          }, 700);
          break;
        }
        case 'settings':
          if (msg.patch) {
            settings = Object.assign({}, settings, msg.patch, {
              ai: Object.assign({}, settings.ai, msg.patch.ai || {})
            });
            saveSettings();
            pushSettings();
            pushFacts();
          }
          break;
        case 'touch': {
          const table = TOUCH_LINES[lang()] || TOUCH_LINES.zhs;
          const pool = table[msg.kind];
          if (pool && pool.length) {
            const moodMap = { pet: 'love', poke: 'surprised', annoyed: 'angry', puffed: 'angry', redhot: 'angry', sulk: 'sad', coax: 'embarrassed', grab: 'surprised', shaken: 'shocked' };
            pet.receive({ t: 'say', text: pick(pool), mood: moodMap[msg.kind] || null });
          }
          break;
        }
        case 'talk':
          saySmartStatus(true);
          break;
        case 'update_check':
          pushFacts();
          pet.receive({ t: 'update', update: { phase: 'current', currentVersion: '0.1.1', canInstall: false } });
          saySmartStatus(true);
          break;
        default:
          break;
      }
    }

    function syncTotoMenuButtons() {
      const roamBtn = document.getElementById('mascotRoam');
      const stayBtn = document.getElementById('mascotStay');
      const miniBtn = document.getElementById('mascotMini');
      const offBtn = document.getElementById('mascotOff');
      const hidden = isHiddenNow();
      if (roamBtn) roamBtn.classList.toggle('active', !hidden && settings.size === 'm');
      if (stayBtn) stayBtn.classList.toggle('active', !hidden && settings.size === 's');
      if (miniBtn) miniBtn.classList.toggle('active', !hidden && settings.size === 'xs');
      if (offBtn) offBtn.classList.toggle('active', hidden);
    }

    // ==================== 暴露与 TotoSunny app.js 兼容的统一控制接口 ====================
    async function init(p) {
      provider = p;
      loadSettings();

      // 隐藏旧版自研静态 Canvas 层（仅在用户主动载入 Live2D 模型时才启用 Live2D 层）
      const oldLayer = document.getElementById('mascotLayer');
      const st = provider ? provider.getState() : null;
      const hasLive2D = !!(st && st.settings && st.settings.live2dModelPath);

      if (hasLive2D && window.GeminiMascotLegacy) {
        suspendedForLive2D = true;
        window.GeminiMascotLegacy.init(provider);
      } else if (oldLayer) {
        oldLayer.classList.add('mascot-hidden');
      }

      if (window.HAGEMI && typeof window.HAGEMI.boot === 'function') {
        try {
          bootQueue = [];
          pet = await window.HAGEMI.boot(handlePetMessage, { standalone: true });
          if (pet) {
            const hostEl = document.getElementById('hagemi-pet-host');
            if (hostEl) hostEl.style.zIndex = '55';
            const queued = bootQueue.slice();
            bootQueue = [];
            for (const m of queued) handlePetMessage(m);
          } else if (oldLayer && !hasLive2D) {
            oldLayer.classList.remove('mascot-hidden');
            if (window.GeminiMascotLegacy) window.GeminiMascotLegacy.init(provider);
          }
        } catch (err) {
          console.error('Hagemi boot failed:', err);
          if (oldLayer && !hasLive2D) {
            oldLayer.classList.remove('mascot-hidden');
            if (window.GeminiMascotLegacy) window.GeminiMascotLegacy.init(provider);
          }
        }
      }
      syncTotoMenuButtons();

      factsTimer = setInterval(pushFacts, 30000);
      reminderTimer = setInterval(checkProactiveReminders, 45000);
      setTimeout(checkProactiveReminders, 6000);
    }

    function setMode(mode) {
      if (suspendedForLive2D && window.GeminiMascotLegacy) {
        window.GeminiMascotLegacy.setMode(mode);
        return;
      }
      if (mode === 'off') {
        settings.hidden = true;
      } else {
        settings.hidden = false;
        settings.hiddenUntil = 0;
        if (mode === 'mini') settings.size = 'xs';
        else if (mode === 'stay') settings.size = 's';
        else if (mode === 'roam') settings.size = 'm';
      }
      saveSettings();
      pushSettings();
      pushFacts();
    }

    function onTaskCompleted(task, remainingToday) {
      if (suspendedForLive2D && window.GeminiMascotLegacy) {
        window.GeminiMascotLegacy.onTaskCompleted(task, remainingToday);
        return;
      }
      if (!pet || isHiddenNow()) return;
      pushFacts();
      if (remainingToday === 0) {
        // 今日待办全部清空：礼盒 + 转圈 + 漫天小鱼干雨！
        pet.receive({ t: 'react', state: 'gift', gesture: 'spin', burst: ['fish', 'confetti'], ms: 4200 });
        const txt = lang() === 'zhs'
          ? '今日待办全部清空！小鱼干雨来啦，大号猫猫超级厉害喵 ✦'
          : 'All tasks cleared today! Fish rain for you, big cat ✦';
        pet.receive({ t: 'say', text: txt, mood: 'excited', ai: true, ms: 5200 });
      } else {
        pet.receive({ t: 'react', state: 'happy', gesture: 'bounce', burst: 'sparkles', ms: 2800 });
        const pool = DONE_LINES[lang()] || DONE_LINES.zhs;
        const suffix = lang() === 'zhs' ? `（今日还剩 ${remainingToday} 项）` : ` (${remainingToday} left today)`;
        pet.receive({ t: 'say', text: pick(pool) + suffix, mood: 'happy', ai: true });
      }
    }

    function onItemSaved(kind, title) {
      if (suspendedForLive2D && window.GeminiMascotLegacy) {
        window.GeminiMascotLegacy.onItemSaved(kind, title);
        return;
      }
      if (!pet || isHiddenNow()) return;
      pushFacts();
      pet.receive({ t: 'react', state: 'listening', gesture: 'nod', burst: 'notes', ms: 2200 });
      const txt = lang() === 'zhs'
        ? `收到！「${title}」已记进本喵的小鱼干账本，快到点提醒你喵~`
        : `Got it! "${title}" is on my fish ledger now~`;
      pet.receive({ t: 'say', text: txt, mood: 'happy' });
    }

    function onDrawerChanged(open) {
      drawerOpen = !!open;
      if (suspendedForLive2D && window.GeminiMascotLegacy) {
        window.GeminiMascotLegacy.onDrawerChanged(open);
        return;
      }
      pushFacts();
    }

    function onViewChanged(view) {
      if (suspendedForLive2D && window.GeminiMascotLegacy) {
        window.GeminiMascotLegacy.onViewChanged(view);
        return;
      }
      if (!pet || isHiddenNow()) return;
      pushFacts();
      if (view === 'weather' && provider) {
        const w = provider.getState().weather;
        const wet = w && Array.isArray(w.hourly) && w.hourly.slice(0, 8).some((h) => (h.pop || 0) >= 55);
        pet.receive({ t: 'react', state: 'searching', gesture: 'lookAround', ms: 2400 });
        if (wet) {
          pet.receive({ t: 'say', text: '本喵瞄了眼降雨曲线，待会儿可能会下雨，出门记得带伞喵~', mood: 'worried', ai: true });
        }
      }
    }

    function onLocationChanged(loc, w) {
      if (suspendedForLive2D && window.GeminiMascotLegacy) {
        window.GeminiMascotLegacy.onLocationChanged(loc, w);
        return;
      }
      if (!pet || isHiddenNow() || !loc) return;
      pushFacts();
      const t = w && w.current && w.current.temp != null ? `${Math.round(w.current.temp)}° ${w.current.desc || ''}` : '更新中';
      pet.receive({ t: 'react', state: 'searching', gesture: 'hop', ms: 2000 });
      pet.receive({ t: 'say', text: `切换去看「${loc.name}」的天气啦：${t} 喵~`, mood: 'happy' });
    }

    function syncWeather() {
      pushFacts();
    }

    function onDateSelected() {
      // 绝不跳去挡住用户点击的日期格，只在后台安静刷新状态
      pushFacts();
    }

    async function loadLive2DModel(url, name, silent) {
      if (!window.GeminiMascotLegacy) return false;
      suspendedForLive2D = true;
      pushSettings();
      const oldLayer = document.getElementById('mascotLayer');
      if (oldLayer) oldLayer.classList.remove('mascot-hidden');
      if (!window.__l2dLegacyInited) {
        window.__l2dLegacyInited = true;
        window.GeminiMascotLegacy.init(provider);
      }
      return await window.GeminiMascotLegacy.loadLive2DModel(url, name, silent);
    }

    function unloadLive2DModel(silent) {
      if (window.GeminiMascotLegacy) window.GeminiMascotLegacy.unloadLive2DModel(true);
      const oldLayer = document.getElementById('mascotLayer');
      if (oldLayer) oldLayer.classList.add('mascot-hidden');
      suspendedForLive2D = false;
      settings.hidden = false;
      saveSettings();
      pushSettings();
      pushFacts();
      if (!silent && pet) pet.receive({ t: 'say', text: '本喵哈基米回来啦！快摸摸头~', mood: 'happy' });
    }

    return {
      init,
      setMode,
      syncMenuButtons: syncTotoMenuButtons,
      syncWeather,
      onViewChanged,
      onDateSelected,
      onLocationChanged,
      onTaskCompleted,
      onItemSaved,
      onDrawerChanged,
      clampPosition: () => {},
      loadLive2DModel,
      unloadLive2DModel
    };
  }

  // 保留 Live2D 引擎备用引用，将默认桌宠切换为官方 WebGL2 哈基米桌宠！
  if (window.GeminiMascot) window.GeminiMascotLegacy = window.GeminiMascot;
  window.GeminiMascot = createHagemiBridge();
})();
