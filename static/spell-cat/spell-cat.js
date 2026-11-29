/* Spell Cat — a dependency-free browser companion, extracted from the original
 * guardian implementation. Preserve its physics, interactions and finite effects.
 * The default is a code-generated geometric placeholder, NOT the original cat
 * artwork. Original illustrated assets are not distributed or hotlinked here.
 * No status requests are made unless the host explicitly supplies a source.
 * Load spell-cat.css separately; classic script/link use needs no build step.
 */
(function (global) {
  'use strict';

  var CELL = 384;
  var COLS = 4;
  // Original stabilized atlas: opaque eye patches keep the rest of the body still.
  var BLINK_RECTS = [[163, 147, 64, 34], [240, 135, 40, 36]];
  var POLL_MS = 60000;
  var STALE_S = 600;
  var PREF_KEY = 'spell-cat:v1';
  var placeholderArt = null;

  // A neutral box robot, generated solely by this project's MIT-licensed code.
  // It is not a cat, a traced silhouette, or a replacement license for any
  // original artwork. Only basic geometry is emitted: no images, fonts, links,
  // external resources, ears or wizard hat. The legacy eye-patch regions and
  // 4-column, 384px cell layout stay compatible with the unchanged renderer.
  function createPlaceholderArt() {
    function frame(index) {
      var sleeping = index >= 3 && index <= 5;
      var walking = index >= 6 && index <= 9;
      var casting = index === 10;
      var blink = index === 1 ? 3 : index === 2 || sleeping ? 0 : 8;
      var bob = (sleeping && index === 4 || walking && index % 2) ? 2 : 0;
      var step = walking ? (index % 2 ? 5 : -5) : 0;
      var eyes = blink
        ? '<ellipse cx="195" cy="158" rx="6" ry="' + blink + '"/><ellipse cx="257" cy="158" rx="6" ry="' + blink + '"/>'
        : '<path d="M189 158h12m50 0h12" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>';
      return '<g transform="translate(0 ' + bob + ')" stroke="#356a65" stroke-width="5" stroke-linejoin="round">' +
        '<rect x="214" y="201" width="24" height="37" rx="8" fill="#89bdb1"/>' +
        '<rect x="141" y="243" width="36" height="13" rx="6" fill="#89bdb1"/>' +
        '<rect x="112" y="238" width="30" height="78" rx="15" fill="#bedfd5"/>' +
        '<circle cx="127" cy="315" r="13" fill="#edf8f0"/>' +
        '<rect x="278" y="239" width="28" height="66" rx="14" fill="#bedfd5"/>' +
        '<rect x="171" y="231" width="112" height="96" rx="22" fill="#bedfd5"/>' +
        '<rect x="171" y="' + (315 + step) + '" width="42" height="30" rx="12" fill="#89bdb1"/>' +
        '<rect x="243" y="' + (315 - step) + '" width="42" height="30" rx="12" fill="#89bdb1"/>' +
        '<circle cx="227" cy="273" r="21" fill="' + (casting ? '#f3d47b' : '#edf8f0') + '"/>' +
        '<rect x="220" y="266" width="14" height="14" rx="3" fill="#70aa9d" stroke="none"/>' +
        '<path d="M224 116V98" fill="none" stroke-linecap="round"/>' +
        '<circle cx="224" cy="89" r="9" fill="#f3d47b"/>' +
        '<rect x="148" y="116" width="152" height="96" rx="24" fill="#d9f3e8"/>' +
        '<g color="#356a65" fill="currentColor" stroke="none">' + eyes + '</g>' +
        '<rect x="218" y="184" width="16" height="4" rx="2" fill="#70aa9d" stroke="none"/>' +
        '</g>';
    }
    function svg(width, height, content) {
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height +
        '" viewBox="0 0 ' + width + ' ' + height + '"><title>Code-only geometric placeholder</title>' + content + '</svg>');
    }
    var cells = [];
    for (var index = 0; index < 12; index++) {
      cells.push('<g data-frame="' + index + '" transform="translate(' + (index % COLS) * CELL + ' ' + Math.floor(index / COLS) * CELL + ')">' + frame(index) + '</g>');
    }
    return { sprite: svg(CELL * COLS, CELL * 3, cells.join('')), idle: svg(CELL, CELL, frame(0)) };
  }

  function placeholderURL(name) {
    if (!placeholderArt) placeholderArt = createPlaceholderArt();
    return placeholderArt[name];
  }

  var instanceID = 0;
  var UI = `<div class="guardian-pet" id="guardian-pet">
    <span class="guardian-hint" aria-hidden="true">A little magic? <span>✧</span></span>
    <button class="guardian-btn" type="button"
            aria-label="The spell cat. Click for magic; drag to move."
            aria-describedby="guardian-help">
      <span class="guardian-shadow" aria-hidden="true"></span>
      <span class="guardian-actor" aria-hidden="true">
        <span class="guardian-art">
          <img class="guardian-fallback" width="384" height="384" alt="" draggable="false" hidden>
          <canvas class="guardian-canvas" width="384" height="384"></canvas>
          <canvas class="guardian-detail" width="384" height="384" hidden></canvas>
        </span>
        <svg class="guardian-magic" viewBox="0 0 384 384" fill="none" focusable="false">
          <defs>
            <path id="guardian-spell-star" d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3Z" />
            <radialGradient id="guardian-shield-glow">
              <stop offset="0.5" stop-color="#dec5ff" stop-opacity="0" />
              <stop offset="0.9" stop-color="#dac0ff" stop-opacity="0.1" />
              <stop offset="1" stop-color="#d0acff" stop-opacity="0.22" />
            </radialGradient>
          </defs>
          <g class="guardian-spell-effect" data-effect="fish">
            <path class="guardian-trail guardian-trail--glow" d="M233 189 C275 151 308 194 335 142 S300 99 349 68" />
            <path class="guardian-trail" d="M233 189 C275 151 308 194 335 142 S300 99 349 68" />
            <g class="guardian-fish">
              <g transform="translate(365 49) rotate(-14)">
                <path d="M-24 0C-13-17 12-17 27 0C12 17-13 17-24 0ZM-24 0L-39-13V13Z" />
                <path d="M-5-11L-1-19L10-12M-6 12L1 19L10 12M3-9Q-4 0 3 9" />
                <circle cx="14" cy="-2" r="2" />
              </g>
            </g>
            <g class="guardian-sparks" stroke-linejoin="round">
              <path d="M310 94L314 105L325 109L314 113L310 124L306 113L295 109L306 105Z" />
              <path d="M350 12L353 21L362 24L353 27L350 36L347 27L338 24L347 21Z" />
              <path d="M278 145L280 151L286 153L280 155L278 161L276 155L270 153L276 151Z" />
              <circle cx="333" cy="75" r="2" /><circle cx="373" cy="90" r="2.5" />
            </g>
          </g>
          <g class="guardian-spell-effect" data-effect="stars">
            <path class="guardian-star-arc" d="M233 189C296 182 268 132 324 105S365 51 339 37" />
            <g transform="translate(271 66)"><g class="guardian-star" style="--star-delay:0.1s;--star-drift:-16px"><use href="#guardian-spell-star" /></g></g>
            <g transform="translate(323 88)"><g class="guardian-star" style="--star-delay:0.3s;--star-drift:12px"><use href="#guardian-spell-star" /></g></g>
            <g transform="translate(367 42)"><g class="guardian-star" style="--star-delay:0.5s;--star-drift:20px"><use href="#guardian-spell-star" /></g></g>
            <g transform="translate(296 133)"><g class="guardian-star guardian-star--small" style="--star-delay:0.65s;--star-drift:-13px"><use href="#guardian-spell-star" /></g></g>
            <g transform="translate(351 157)"><g class="guardian-star guardian-star--small" style="--star-delay:0.4s;--star-drift:15px"><use href="#guardian-spell-star" /></g></g>
            <g transform="translate(231 31)"><g class="guardian-star guardian-star--small" style="--star-delay:0.7s;--star-drift:-18px"><use href="#guardian-spell-star" /></g></g>
            <g transform="translate(388 112)"><g class="guardian-star guardian-star--small" style="--star-delay:0.2s;--star-drift:5px"><use href="#guardian-spell-star" /></g></g>
          </g>
          <g class="guardian-spell-effect" data-effect="shield">
            <g class="guardian-shield">
              <ellipse cx="192" cy="219" rx="147" ry="150" fill="url(#guardian-shield-glow)" />
              <ellipse class="guardian-shield-edge" cx="192" cy="219" rx="147" ry="150" />
              <g class="guardian-shield-runes">
                <ellipse cx="192" cy="219" rx="135" ry="138" />
                <path d="m57 210 6 9-6 9-6-9Zm270 0 6 9-6 9-6-9ZM183 357l9-6 9 6-9 6Z" />
              </g>
              <path class="guardian-shield-moon" d="M208 62a27 27 0 1 0 17 44 24 24 0 0 1-17-44Z" />
            </g>
          </g>
          <g class="guardian-spell-effect" data-effect="puff">
            <path class="guardian-puff-whiff" d="M233 189q22-1 32-14t30-15" />
            <g transform="translate(64 -2)"><g class="guardian-puff-cloud">
              <path d="M262 151c-20 4-34-10-29-26-19-15-8-39 13-38 2-24 34-31 48-12 20-14 46 0 44 22 26 0 36 30 16 43 5 23-28 35-42 18-15 17-41 13-50-7Z" />
              <path class="guardian-puff-swirl" d="M257 120c-14-17 10-31 18-16m37 26c15-12 27 4 16 12m-41-10c-12 11-2 27 13 18" />
              <circle cx="235" cy="162" r="7" /><circle cx="354" cy="72" r="6" />
            </g></g>
            <g class="guardian-puff-question">
              <g class="guardian-readable">
                <path d="M318 62c0-10 8-16 18-16s17 6 17 15c0 12-17 12-17 24v3m0 12v2" />
              </g>
            </g>
            <path class="guardian-puff-pop" d="m249 63-6-10m64 118 4 11m58-46 11 3" />
          </g>
        </svg>
      </span>
      <span class="guardian-zzz" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></span>
    </button>
  </div>
  <div class="guardian-bubble" id="guardian-bubble" role="dialog" aria-label="Spell cat settings" hidden>
    <div class="guardian-eyebrow"><span aria-hidden="true">☾</span><span class="guardian-name">THE SPELL CAT</span><i aria-hidden="true"></i></div>
    <button class="guardian-panel-close guardian-icon-btn" type="button" aria-label="Close" title="Close">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8" /></svg>
    </button>
    <p class="guardian-spell-name"></p>
    <div class="guardian-spell-picker" role="group" aria-label="Choose a spell">
      <button type="button" data-spell-select="fish" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12c4-7 11-7 15 0-4 7-11 7-15 0L2 7v10Z"/><circle cx="17" cy="11" r="0.7"/></svg><span>Little fish</span></button>
      <button type="button" data-spell-select="stars" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/></svg><span>Stardust</span></button>
      <button type="button" data-spell-select="shield" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 4v7c0 4-4 7-8 9-4-2-8-5-8-9V6Z"/><path d="M14 7a4 4 0 1 0 2 6 4 4 0 0 1-2-6Z"/></svg><span>Moonshield</span></button>
      <button type="button" data-spell-select="puff" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a5 5 0 1 1-1-10 6 6 0 0 1 11-2 6 6 0 0 1 1 12Z"/><path d="M9 12c-2-3 4-4 4-1s-3 1-2 4m0 2v.5"/></svg><span>Oops, a puff</span></button>
    </div>
    <p class="guardian-message" role="status" aria-live="polite" aria-atomic="true"></p>
    <p class="guardian-stats" hidden></p>
    <div class="guardian-actions">
      <button class="guardian-cast" type="button">Cast spell <span aria-hidden="true">✧</span></button>
      <button class="guardian-roam" type="button">Stay here</button>
      <button class="guardian-visibility" type="button" aria-controls="guardian-pet" aria-expanded="true">Hide the cat</button>
    </div>
    <p class="guardian-help" id="guardian-help">Click the cat to cast · moon for settings</p>
  </div>
  <button class="guardian-toggle" type="button" aria-label="Spell cat settings" title="Spell cat settings"
          aria-controls="guardian-bubble" aria-expanded="false" aria-haspopup="dialog">
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M22 7a10 10 0 1 0 3 15A9 9 0 0 1 22 7Z" />
      <path d="m24 4 1.5 4.5L30 10l-4.5 1.5L24 16l-1.5-4.5L18 10l4.5-1.5Z" />
    </svg>
  </button>`;
  var SPELL_IDS = ['fish', 'stars', 'shield', 'puff'];
  var IDLE_ACTIONS = {
    // Let each gesture linger; blink keyframes and CSS share the same longer timeline.
    'slow-blink': { duration: 2600, eyes: [[0, 400], [1, 280], [2, 840], [1, 280], [0, 800]] },
    'double-blink': { duration: 2500, eyes: [[0, 240], [1, 140], [2, 180], [1, 140], [0, 300], [1, 140], [2, 180], [1, 140], [0, 1040]] },
    look: { duration: 7200, part: 'head' },
    tail: { duration: 5600, part: 'tail' },
    stretch: { duration: 4800 },
    shake: { duration: 2200 },
    doze: { duration: 9600, frame: 3 }
  };
  // Masks follow transparent gaps; the attachment points overlap by six pixels.
  var IDLE_PARTS = {
    head: {
      pivot: [226, 217], angle: 3,
      cut: [[48,0],[350,0],[350,205],[280,205],[261,210],[247,210],[239,213],[229,214],[220,211],[210,208],[192,206],[177,206],[168,209],[133,207],[48,204]],
      part: [[48,0],[350,0],[350,205],[280,205],[261,216],[247,216],[239,219],[229,220],[220,217],[210,214],[192,212],[177,212],[168,209],[133,207],[48,204]]
    },
    tail: {
      pivot: [146, 332], angle: 5,
      cut: [[48,209],[155,209],[158,239],[156,253],[150,266],[139,278],[130,291],[126,307],[129,320],[130,332],[133,343],[140,352],[149,357],[149,363],[48,363]],
      part: [[48,209],[155,209],[158,239],[156,253],[150,266],[139,278],[130,291],[126,307],[135,320],[136,332],[139,343],[146,352],[155,357],[155,363],[48,363]]
    }
  };
  var mounted = new WeakMap();
  var sequences = {
    idle: [[0, 2400], [1, 70], [2, 100], [1, 70]],
    sleep: [[3, 780], [4, 370], [5, 600], [4, 480]],
    walk: [[6, 130], [7, 130], [8, 130], [9, 130]],
    cast: [[10, 3400]]
  };
  var copy = {
    en: {
      label: 'The spell cat. Click for magic; drag to move.',
      name: 'THE SPELL CAT', hint: 'A little magic?',
      hide: 'Hide the cat', restore: 'Bring back the wizard cat', close: 'Close',
      settings: 'Spell cat settings', selected: 'Selected: ', choose: 'Choose a spell',
      cast: 'Cast spell', stay: 'Stay here', wander: 'Wander a little',
      help: 'Click the cat to cast · drag to move · moon for settings',
      touchHelp: 'Tap the cat to cast · drag to move · moon for settings',
      spells: {
        fish: ['LITTLE FISH', 'Mew… one little fish, and a little extra luck.'],
        stars: ['STARDUST', 'Stars, assemble! A bright idea is on its way.'],
        shield: ['MOONSHIELD', 'A moonlit shield. May your next deadline be gentle.'],
        puff: ['OOPS, A PUFF', 'Poof… that was meant to be a fish. Nothing to see here.']
      },
      idle: 'Keeping a little magic in the margins.',
      sleep: 'Shh… collecting dreams for tomorrow.',
      busy: 'Watching over a very busy little server.',
      deploy: 'A fresh page, a fresh little spell.',
      stats: '%n visitors today', load: 'load'
    },
    zh: {
      label: '念咒猫。点我施法，拖动可以换个位置。',
      name: '巫师的念咒猫', hint: '要来一点魔法吗？',
      hide: '收起猫咪', restore: '请念咒猫回来', close: '关闭',
      settings: '念咒猫设置', selected: '已选择：', choose: '选择魔法',
      cast: '施放一次', stay: '乖乖待着', wander: '去散散步',
      help: '点击猫咪施放所选魔法 · 拖动移动 · 月亮打开设置',
      touchHelp: '轻点猫咪施放所选魔法 · 拖动移动 · 月亮打开设置',
      spells: {
        fish: ['变小鱼', '喵呜……变出一条小鱼，再加一点点好运。'],
        stars: ['星星雨', '星星集合！愿你的下一个灵感闪闪发亮。'],
        shield: ['月光护盾', '月光护盾展开。愿下一个截止日期对你温柔一点。'],
        puff: ['施法翻车', '噗……本来想变小鱼的。这团烟你就当没看见。']
      },
      idle: '在页边，悄悄守着一点魔法。',
      sleep: '嘘……正在收集明天要用的好梦。',
      busy: '服务器忙碌中，本喵正在认真守护。',
      deploy: '新页面上线，补上一点新魔法。',
      stats: '今天有 %n 位访客', load: '负载'
    }
  };

  function clockMood() {
    var hour = new Date().getHours();
    return hour >= 1 && hour < 7 ? 'sleep' : 'idle';
  }

  function freshStatus(status, nowS) {
    return !!status && typeof status === 'object' &&
      Number.isFinite(status.ts) && nowS - status.ts >= -60 && nowS - status.ts < STALE_S;
  }

  function moodFromStatus(status, nowS) {
    if (!freshStatus(status, nowS)) return clockMood();
    return ['idle', 'sleep', 'busy', 'deploy'].indexOf(status.mood) !== -1
      ? status.mood : clockMood();
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(Math.max(min, max), n)); }
  function random(min, max) { return min + Math.random() * (max - min); }

  function readPrefs(key, opts) {
    var prefs = { collapsed: false, roam: true, seen: false, spell: 'fish' };
    try {
      var saved = key === false ? null : JSON.parse(global.localStorage.getItem(key));
      if (saved && typeof saved === 'object') {
        Object.keys(prefs).forEach(function (key) {
          if (typeof prefs[key] === 'boolean' && typeof saved[key] === 'boolean') prefs[key] = saved[key];
        });
        if (SPELL_IDS.indexOf(saved.spell) !== -1) prefs.spell = saved.spell;
      }
    } catch (err) { /* Storage may be disabled. The cat still works. */ }
    // Explicit initial options override saved preferences for this instance.
    ['collapsed', 'roam'].forEach(function (name) {
      if (typeof opts[name] === 'boolean') prefs[name] = opts[name];
    });
    if (SPELL_IDS.indexOf(opts.spell) !== -1) prefs.spell = opts.spell;
    return prefs;
  }

  function sequenceFrame(name, time, reduced) {
    var seq = typeof name === 'string' ? sequences[name] : name;
    if (reduced) return seq[0][0];
    var duration = seq.reduce(function (sum, item) { return sum + item[1]; }, 0);
    var phase = time % duration;
    for (var i = 0; i < seq.length; i++) {
      if (phase < seq[i][1]) return seq[i][0];
      phase -= seq[i][1];
    }
    return seq[0][0];
  }

  // Namespace the original SSR/SVG IDs as well as the generated UI. Two cats
  // must never share a dialog, help description, star path or shield gradient.
  function scopeIDs(el) {
    var prefix = 'spell-cat-' + (++instanceID) + '-';
    var ids = Object.create(null);
    el.querySelectorAll('[id]').forEach(function (node, index) {
      var old = node.id;
      node.id = prefix + index;
      ids[old] = node.id;
    });
    el.querySelectorAll('*').forEach(function (node) {
      ['aria-controls', 'aria-describedby', 'aria-labelledby'].forEach(function (name) {
        if (node.hasAttribute(name)) node.setAttribute(name, node.getAttribute(name).split(/\s+/).map(function (id) { return ids[id] || id; }).join(' '));
      });
      ['href', 'xlink:href', 'fill', 'stroke', 'filter', 'clip-path', 'mask', 'style'].forEach(function (name) {
        if (!node.hasAttribute(name)) return;
        var value = node.getAttribute(name);
        if (value.charAt(0) === '#' && ids[value.slice(1)]) value = '#' + ids[value.slice(1)];
        Object.keys(ids).forEach(function (id) { value = value.split('url(#' + id + ')').join('url(#' + ids[id] + ')'); });
        node.setAttribute(name, value);
      });
    });
  }

  function mount(el, options) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el || el.nodeType !== 1 || el.ownerDocument !== document) return null;
    if (mounted.has(el)) return mounted.get(el);
    var opts = options || {};
    // Empty containers need no site template. Existing full data-guardian SSR
    // roots keep their DOM (including the exact original magic-effect paths).
    if (!el.children.length) el.innerHTML = UI;
    var btn = el.querySelector('.guardian-btn');
    var canvas = el.querySelector('.guardian-canvas');
    var pet = el.querySelector('.guardian-pet');
    var panel = el.querySelector('.guardian-bubble');
    var toggleBtn = el.querySelector('.guardian-toggle');
    if (!btn || !canvas || !pet || !panel || !toggleBtn ||
        !el.querySelector('.guardian-fallback') || !el.querySelector('.guardian-magic') ||
        !el.querySelector('.guardian-message') || !el.querySelector('.guardian-spell-name') ||
        !el.querySelector('.guardian-stats') || !el.querySelector('.guardian-roam') ||
        !el.querySelector('.guardian-cast') || !el.querySelector('.guardian-visibility') ||
        !el.querySelector('.guardian-panel-close') || !el.querySelector('.guardian-spell-picker') ||
        !el.querySelector('.guardian-name') || !el.querySelector('.guardian-hint') ||
        !el.querySelector('.guardian-help') || SPELL_IDS.some(function (id) {
          return !el.querySelector('[data-spell-select="' + id + '"] span');
        })) return null;
    el.classList.add('guardian');
    el.setAttribute('data-guardian', '');
    scopeIDs(el);

    var ctx = canvas.getContext && canvas.getContext('2d');
    var fallback = el.querySelector('.guardian-fallback');
    var magic = el.querySelector('.guardian-magic');
    var detail = el.querySelector('.guardian-detail');
    var detailCtx = detail && detail.getContext('2d');
    var message = el.querySelector('.guardian-message');
    var spellName = el.querySelector('.guardian-spell-name');
    var stats = el.querySelector('.guardian-stats');
    var roamBtn = el.querySelector('.guardian-roam');
    var castBtn = el.querySelector('.guardian-cast');
    var visibilityBtn = el.querySelector('.guardian-visibility');
    var spellChoices = el.querySelectorAll('[data-spell-select]');
    var closeBtn = el.querySelector('.guardian-panel-close');
    var zh = /^zh\b/i.test(opts.lang || el.getAttribute('data-lang') || document.documentElement.lang);
    var txt = copy[zh ? 'zh' : 'en'];
    var reduceQuery = global.matchMedia('(prefers-reduced-motion: reduce)');
    var compactQuery = global.matchMedia('(max-width: 640px)');
    var reduced = reduceQuery.matches;
    var compact = compactQuery.matches;
    var storageKey = opts.storageKey === false ? false : opts.storageKey || el.getAttribute('data-storage-key') || PREF_KEY;
    var prefs = readPrefs(storageKey, opts);
    var statusURL = opts.statusURL === false ? '' : opts.statusURL || el.getAttribute('data-status-url') || '';
    var statusProvider = typeof opts.statusProvider === 'function' ? opts.statusProvider : null;
    var pollMS = Number.isFinite(opts.pollInterval) ? Math.max(1000, opts.pollInterval) : POLL_MS;
    var atlas = new Image();
    var artRequested = false;
    var artReady = false;
    var ready = false;
    var destroyed = false;
    var raf = 0;
    var lastTick = 0;
    var drawnFrame = -1;
    var sequenceStart = 0;
    var castTimer = 0;
    var wakeTimer = 0;
    var introTimer = 0;
    var pollTimer = 0;
    var fetchTimeout = 0;
    var fetchController = null;
    var fetching = false;
    var lastPoll = 0;
    var casting = false;
    var wakeUntil = 0;
    var idleBag = [];
    var splitPart = null;
    var hovered = false;
    var focused = false;
    var pointer = null;
    var suppressClickUntil = 0;
    var DOCK_SIZE = 44;
    var DOCK_SPACING = 12;
    var creatureW = 164;
    var creatureH = 164;
    var safeBottom = 0;
    var gap = 16;
    var homeX = 0;
    var previousPos = null;
    var disposers = [];
    var pos = { x: 0, y: 0 };
    var state = { status: opts.status || null, mood: 'idle', pose: 'idle', spell: null, selectedSpell: prefs.spell, frame: 0, clock: opts.freeze || 0,
      idleAction: null, lastIdleAction: null, idleStartedAt: 0, idleUntil: 0, nextIdleAt: random(2000, 4000) };
    var motion = { mode: 'idle', target: 0, pauseUntil: 18000, velocity: 0 };

    function listen(target, type, fn, options) {
      target.addEventListener(type, fn, options);
      disposers.push(function () { target.removeEventListener(type, fn, options); });
    }

    function savePrefs() {
      if (storageKey === false) return;
      try { global.localStorage.setItem(storageKey, JSON.stringify(prefs)); }
      catch (err) { /* Private browsing and storage restrictions are harmless. */ }
    }

    function attr(name, fallbackValue) {
      return el.getAttribute('data-' + name) || fallbackValue;
    }

    function viewport() {
      var visual = global.visualViewport;
      return visual ? { w: visual.width, h: visual.height, x: visual.offsetLeft, y: visual.offsetTop }
        : { w: global.innerWidth, h: global.innerHeight, x: 0, y: 0 };
    }
    function minX() { return viewport().x + gap; }
    function minY() { return viewport().y + gap; }
    function floorY() { var vp = viewport(); return Math.max(minY(), vp.y + vp.h - creatureH - gap - safeBottom); }
    function maxX() {
      var vp = viewport();
      return Math.max(minX(), vp.x + vp.w - creatureW - gap - DOCK_SIZE - DOCK_SPACING);
    }

    function measure() {
      var vp = viewport();
      safeBottom = parseFloat(global.getComputedStyle(el).getPropertyValue('--pet-safe-bottom')) || 0;
      gap = compact ? 12 : 16;
      var room = Math.min(vp.w - gap * 2 - DOCK_SIZE - DOCK_SPACING, vp.h - gap * 2 - safeBottom);
      el.style.setProperty('--pet-room', Math.max(44, room) + 'px');
      el.style.setProperty('--pet-viewport-width', vp.w + 'px');
      creatureW = creatureH = parseFloat(global.getComputedStyle(pet).width) || (compact ? 108 : 164);
    }

    function facing(direction) { el.style.setProperty('--pet-facing', direction < 0 ? '-1' : '1'); }
    function faceInward() { var vp = viewport(); facing(pos.x + creatureW / 2 > vp.x + vp.w / 2 ? -1 : 1); }

    function place() {
      var vp = viewport();
      // Only the pet moves; the moon stays pinned to the visible bottom-right corner.
      pet.style.transform = 'translate3d(' + Math.round(pos.x) + 'px,' + Math.round(pos.y) + 'px,0)';
      var dockX = Math.max(vp.x + gap, vp.x + vp.w - DOCK_SIZE - gap);
      var dockY = Math.max(vp.y + gap, vp.y + vp.h - DOCK_SIZE - gap - safeBottom);
      toggleBtn.style.transform = 'translate3d(' + Math.round(dockX) + 'px,' + Math.round(dockY) + 'px,0)';
      el.classList.toggle('is-right', pos.x + creatureW / 2 > vp.x + vp.w / 2);
      el.classList.toggle('is-low', pos.y < vp.y + 80);
      if (!panel.hidden) {
        // The settings belong to the fixed moon, not the movable or hidden pet.
        var width = Math.max(44, Math.min(264, vp.w - 24));
        panel.style.width = width + 'px';
        panel.style.maxHeight = Math.max(44, dockY - vp.y - 20) + 'px';
        panel.style.left = clamp(dockX + DOCK_SIZE - width, vp.x + 12, vp.x + vp.w - width - 12) + 'px';
        var height = panel.getBoundingClientRect().height;
        panel.style.top = clamp(dockY - height - 12, vp.y + 8, vp.y + vp.h - height - 8) + 'px';
      }
    }

    function idleFor(ms) {
      motion.mode = 'idle';
      motion.velocity = 0;
      motion.pauseUntil = state.clock + (ms || random(16000, 30000));
      el.classList.remove('is-falling');
      faceInward();
    }

    function canIdle() {
      return !destroyed && artReady && ctx && ready && !casting && !reduced && !prefs.collapsed && !document.hidden &&
        !state.idleAction && !pointer && !hovered && !(focused && el.querySelector(':focus-visible')) &&
        panel.hidden && motion.mode === 'idle' && effectiveMood() !== 'sleep';
    }

    function pickIdle() {
      if (!idleBag.length) {
        idleBag = Object.keys(IDLE_ACTIONS);
        for (var i = idleBag.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var item = idleBag[i]; idleBag[i] = idleBag[j]; idleBag[j] = item;
        }
      }
      if (idleBag[0] === state.lastIdleAction && idleBag.length > 1) {
        var first = idleBag[0]; idleBag[0] = idleBag[1]; idleBag[1] = first;
      }
      return idleBag.shift();
    }

    function finishIdle(redraw) {
      if (!state.idleAction) return;
      state.idleAction = null;
      splitPart = null;
      delete el.dataset.idleAction;
      if (detail) detail.hidden = true;
      state.nextIdleAt = state.clock + random(compact ? 7000 : 5000, compact ? 12000 : 10000);
      motion.pauseUntil = state.clock + random(16000, 30000);
      sequenceStart = state.clock;
      drawnFrame = -1;
      if (redraw !== false) draw(true);
    }

    function beginIdle(name) {
      if (!canIdle()) return false;
      var id = name || pickIdle();
      var action = Object.prototype.hasOwnProperty.call(IDLE_ACTIONS, id) && IDLE_ACTIONS[id];
      if (!action || (action.part && !detailCtx)) return false;
      state.idleAction = state.lastIdleAction = id;
      state.idleStartedAt = state.clock;
      state.idleUntil = state.clock + action.duration;
      motion.pauseUntil = state.idleUntil + 16000;
      el.style.setProperty('--idle-duration', action.duration + 'ms');
      el.dataset.idleAction = id;
      draw(true);
      return true;
    }

    function polygon(context, points) {
      context.beginPath();
      points.forEach(function (point, index) {
        if (index) context.lineTo(point[0], point[1]);
        else context.moveTo(point[0], point[1]);
      });
      context.closePath();
    }

    function splitIdlePart(name) {
      var part = IDLE_PARTS[name];
      detailCtx.clearRect(0, 0, CELL, CELL);
      detailCtx.save();
      polygon(detailCtx, part.part);
      detailCtx.clip();
      detailCtx.drawImage(canvas, 0, 0);
      detailCtx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      polygon(ctx, part.cut);
      ctx.fill();
      ctx.restore();
      detail.style.transformOrigin = part.pivot[0] / CELL * 100 + '% ' + part.pivot[1] / CELL * 100 + '%';
      detail.style.setProperty('--idle-angle', (compact ? part.angle * 0.8 : part.angle) + 'deg');
      detail.hidden = false;
      splitPart = name;
    }

    function effectiveMood() {
      return state.mood === 'sleep' && performance.now() < wakeUntil ? 'idle' : state.mood;
    }

    function draw(force) {
      if (state.idleAction && (casting || effectiveMood() === 'sleep')) finishIdle(false);
      var action = IDLE_ACTIONS[state.idleAction];
      var nap = action && action.frame === 3;
      var pose = casting ? 'cast' : motion.mode === 'walk' ? 'walk' : nap || effectiveMood() === 'sleep' ? 'sleep' : 'idle';
      if (pose !== state.pose) {
        state.pose = pose;
        sequenceStart = state.clock;
      }
      var blink = pose === 'idle' && action && action.eyes;
      var index = nap ? 3 : sequenceFrame(blink || pose, state.clock - (blink ? state.idleStartedAt : sequenceStart), reduced);
      state.frame = index;
      el.dataset.pose = pose;
      el.dataset.mood = state.mood;
      el.classList.toggle('is-sleeping', pose === 'sleep');
      if (!artReady || !ctx || (!force && drawnFrame === index)) return;
      if (pose === 'idle') {
        // Retain one body image: even WebP quantization must not flicker outside the eyes.
        var reset = force || drawnFrame < 0 || drawnFrame > 2;
        if (reset) {
          splitPart = null;
          if (detail) detail.hidden = true;
          ctx.clearRect(0, 0, CELL, CELL);
          ctx.drawImage(atlas, 0, 0, CELL, CELL, 0, 0, CELL, CELL);
        }
        var eyeContext = splitPart === 'head' ? detailCtx : ctx;
        BLINK_RECTS.forEach(function (rect) {
          var x = rect[0], y = rect[1], width = rect[2], height = rect[3];
          // Clip explicitly: GPU texture filtering must not bleed beyond either eye patch.
          eyeContext.save();
          eyeContext.beginPath();
          eyeContext.rect(x, y, width, height);
          eyeContext.clip();
          eyeContext.drawImage(atlas, index * CELL + x, y, width, height, x, y, width, height);
          eyeContext.restore();
        });
        if (reset && action && action.part) splitIdlePart(action.part);
      } else {
        splitPart = null;
        if (detail) detail.hidden = true;
        ctx.clearRect(0, 0, CELL, CELL);
        ctx.drawImage(atlas, (index % COLS) * CELL, Math.floor(index / COLS) * CELL,
          CELL, CELL, 0, 0, CELL, CELL);
      }
      drawnFrame = index;
    }

    function canWander() {
      return artReady && prefs.roam && !compact && !reduced && !casting && !state.idleAction &&
        !hovered && !focused && panel.hidden &&
        (effectiveMood() === 'idle' || effectiveMood() === 'deploy');
    }

    function advance(dt) {
      state.clock += dt;
      if (state.idleAction) {
        if (state.clock >= state.idleUntil || motion.mode !== 'idle' || effectiveMood() === 'sleep') finishIdle(false);
        else return;
      }
      if (motion.mode === 'drag') return;
      if (motion.mode === 'fall') {
        motion.velocity += 1100 * dt / 1000;
        pos.y += motion.velocity * dt / 1000;
        if (pos.y >= floorY()) { pos.y = floorY(); idleFor(12000); }
        place();
        return;
      }
      if (motion.mode === 'walk') {
        if (!canWander()) { idleFor(); return; }
        var distance = motion.target - pos.x;
        var stride = 28 * dt / 1000;
        if (Math.abs(distance) <= stride) { pos.x = motion.target; idleFor(); }
        else { facing(distance); pos.x += distance < 0 ? -stride : stride; }
        place();
        return;
      }
      if (canIdle() && state.clock >= state.nextIdleAt) { beginIdle(); return; }
      if (canWander() && state.clock > motion.pauseUntil) {
        // Short strolls near its chosen spot, rather than crossing the article.
        motion.target = random(Math.max(minX(), homeX - 180), Math.min(maxX(), homeX + 180));
        if (Math.abs(motion.target - pos.x) > 32) motion.mode = 'walk';
        else idleFor();
      }
    }

    function tick(ts) {
      raf = 0;
      if (destroyed || document.hidden || prefs.collapsed || reduced || !ready) return;
      if (!lastTick) lastTick = ts;
      var dt = ts - lastTick;
      if (dt >= 32) {
        lastTick = ts;
        advance(clamp(dt, 0, 80));
        draw(false);
      }
      raf = global.requestAnimationFrame(tick);
    }

    function stop() {
      if (raf) global.cancelAnimationFrame(raf);
      raf = 0;
      lastTick = 0;
    }

    function start() {
      if (!raf && !destroyed && ready && !reduced && !prefs.collapsed && !document.hidden && opts.freeze == null) {
        lastTick = 0;
        raf = global.requestAnimationFrame(tick);
      }
    }

    function activate() {
      if (destroyed || ready) return;
      ready = true;
      el.hidden = false;
      measure();
      pos.x = maxX();
      pos.y = floorY();
      homeX = pos.x;
      faceInward();
      place();
      draw(true);
      start();
      if (!prefs.collapsed && !prefs.seen) {
        el.classList.add('is-new');
        introTimer = global.setTimeout(markSeen, 5000);
      }
    }

    function loadArt() {
      if (artRequested) return;
      artRequested = true;
      atlas.onload = function () {
        if (destroyed) return;
        artReady = true;
        canvas.hidden = !ctx;
        if (ctx) fallback.hidden = true;
        else showFallback();
        activate();
        draw(true);
      };
      atlas.onerror = showFallback;
      atlas.decoding = 'async';
      atlas.fetchPriority = 'low';
      atlas.src = opts.sprite || attr('sprite', '') || placeholderURL('sprite');
    }

    function showFallback() {
      if (destroyed) return;
      canvas.hidden = true;
      fallback.hidden = false;
      fallback.onload = activate;
      fallback.onerror = function () {
        if (destroyed) return;
        artRequested = false;
        setCollapsed(true, false); // Keep the moon available so a later click can retry.
      };
      fallback.src = opts.idle || attr('idle', '') || placeholderURL('idle');
    }

    function markSeen() {
      global.clearTimeout(introTimer);
      el.classList.remove('is-new');
      if (!prefs.seen) { prefs.seen = true; savePrefs(); }
    }

    function updateStats() {
      var parts = [];
      var s = state.status;
      if (freshStatus(s, Date.now() / 1000)) {
        if (Number.isFinite(s.visitors) && s.visitors >= 0) parts.push(attr('stats', txt.stats).replace('%n', Math.floor(s.visitors)));
        if (Number.isFinite(s.load) && s.load >= 0) parts.push(attr('load', txt.load) + ' ' + s.load.toFixed(2));
      }
      stats.textContent = parts.join(' · ');
      stats.hidden = !parts.length;
    }

    function updateRoamButton() {
      roamBtn.textContent = prefs.roam ? txt.stay : txt.wander;
      roamBtn.hidden = compact || reduced;
    }

    function selectSpell(id, persist) {
      if (destroyed || SPELL_IDS.indexOf(id) === -1) return false;
      state.selectedSpell = prefs.spell = id;
      el.dataset.selectedSpell = id;
      btn.setAttribute('aria-label', attr('label', txt.label) + ' ' + txt.selected + txt.spells[id][0]);
      toggleBtn.setAttribute('aria-label', txt.settings + ' · ' + txt.selected + txt.spells[id][0]);
      spellChoices.forEach(function (choice) {
        choice.setAttribute('aria-pressed', String(choice.dataset.spellSelect === id));
      });
      spellName.textContent = txt.selected + txt.spells[id][0];
      spellName.hidden = false;
      message.textContent = txt.spells[id][1];
      if (persist !== false) savePrefs();
      return true;
    }

    function openPanel() {
      if (destroyed) return;
      markSeen();
      finishIdle(false);
      idleFor();
      updateStats();
      panel.hidden = false;
      el.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      draw(true);
      place();
      var selected = panel.querySelector('[aria-pressed="true"]');
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: 'nearest' });
    }

    function closePanel(refocus) {
      panel.hidden = true;
      el.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      motion.pauseUntil = state.clock + 16000;
      if (refocus) toggleBtn.focus({ preventScroll: true });
    }

    function finishCast() {
      casting = false;
      el.classList.remove('is-casting');
      draw(true);
    }

    function cast() {
      if (destroyed || prefs.collapsed || !ready) return;
      if (motion.mode === 'drag' || motion.mode === 'fall') return;
      finishIdle(false);
      markSeen();
      idleFor(16000);
      wakeUntil = performance.now() + 16000;
      casting = true;
      el.classList.remove('is-casting');
      // Casting never changes the user's choice or opens settings.
      var spell = state.selectedSpell;
      state.spell = spell;
      el.dataset.spell = spell;
      spellName.textContent = txt.selected + txt.spells[spell][0];
      spellName.hidden = false;
      message.textContent = txt.spells[spell][1];
      // Restart finite CSS effects on repeat clicks; there are no particle loops.
      void magic.getBoundingClientRect();
      el.classList.add('is-casting');
      draw(true);
      global.clearTimeout(castTimer);
      global.clearTimeout(wakeTimer);
      castTimer = global.setTimeout(finishCast, reduced ? 1800 : 3400);
      wakeTimer = global.setTimeout(function () { draw(true); }, 16100);
    }

    function applyStatus(next) {
      if (destroyed) return;
      // Hand-fed/provider statuses may omit ts; explicit timestamps still obey
      // the original freshness rules. Never mutate the host's status object.
      if (next && typeof next === 'object' && !Object.prototype.hasOwnProperty.call(next, 'ts')) {
        next = Object.assign({}, next, { ts: Date.now() / 1000 });
      }
      var oldMood = state.mood;
      state.status = next;
      state.mood = opts.mood || moodFromStatus(next, Date.now() / 1000);
      updateStats();
      if (oldMood !== state.mood && !casting && !panel.hidden) {
        message.textContent = attr('mood-' + state.mood, txt[state.mood]);
      }
      if (!canWander() && motion.mode === 'walk') idleFor();
      draw(true);
      if (!panel.hidden) place();
    }

    function loadStatus() {
      if (destroyed || prefs.collapsed || document.hidden) return;
      // The default timer refreshes only the visitor's local clock and expires
      // old manual statuses. Merely mounting never opts a host into networking.
      if (opts.demo || (!statusProvider && (!statusURL || !global.fetch))) {
        applyStatus(state.status);
        return;
      }
      if (fetching) return;
      fetching = true;
      lastPoll = Date.now();
      fetchController = global.AbortController ? new global.AbortController() : null;
      var controller = fetchController;
      if (controller) fetchTimeout = global.setTimeout(function () { controller.abort(); }, 8000);
      Promise.resolve().then(function () {
        if (destroyed) return null;
        if (statusProvider) return statusProvider({ signal: controller ? controller.signal : undefined, element: el });
        var url = new URL(statusURL, document.baseURI);
        url.searchParams.set('t', String(Date.now()));
        return global.fetch(url.href, {
          cache: 'no-store', signal: controller ? controller.signal : undefined
        }).then(function (res) { return res.ok ? res.json() : null; });
      }).then(applyStatus)
        .catch(function () { applyStatus(null); })
        .finally(function () {
          fetching = false;
          fetchController = null;
          global.clearTimeout(fetchTimeout);
        });
    }

    function setCollapsed(collapsed, shouldFocus) {
      if (destroyed) return;
      if (collapsed && !prefs.collapsed) previousPos = { x: pos.x, y: pos.y };
      prefs.collapsed = collapsed;
      finishIdle(false);
      finishCast();
      pointer = null;
      el.classList.remove('is-dragging', 'is-falling', 'is-new');
      el.hidden = false;
      pet.hidden = collapsed;
      el.classList.toggle('is-collapsed', collapsed);
      var label = collapsed ? txt.restore : txt.hide;
      visibilityBtn.textContent = label;
      visibilityBtn.setAttribute('aria-expanded', String(!collapsed));
      measure();
      if (collapsed) {
        stop();
      } else {
        pos.x = previousPos ? clamp(previousPos.x, minX(), maxX()) : maxX();
        pos.y = floorY();
        homeX = pos.x;
        idleFor(18000);
        loadArt();
        loadStatus();
        start();
      }
      savePrefs();
      place();
      if (shouldFocus) toggleBtn.focus({ preventScroll: true });
    }

    function onDown(ev) {
      if (!ev.isPrimary || ev.button !== 0 || pointer) return;
      finishIdle(true);
      suppressClickUntil = 0; // A new gesture must not inherit the previous drag's click guard.
      pointer = { id: ev.pointerId, startX: ev.clientX, startY: ev.clientY,
        dx: ev.clientX - pos.x, dy: ev.clientY - pos.y, dragging: false };
      idleFor();
      try { btn.setPointerCapture(ev.pointerId); } catch (err) { /* Optional pointer capture. */ }
    }

    function onMove(ev) {
      if (!pointer || ev.pointerId !== pointer.id) return;
      var distance = Math.hypot(ev.clientX - pointer.startX, ev.clientY - pointer.startY);
      if (!pointer.dragging && distance < 6) return;
      if (!pointer.dragging) {
        pointer.dragging = true;
        markSeen();
        closePanel(false);
        finishCast();
        motion.mode = 'drag';
        el.classList.add('is-dragging');
      }
      pos.x = clamp(ev.clientX - pointer.dx, minX(), maxX());
      pos.y = clamp(ev.clientY - pointer.dy, minY(), floorY());
      faceInward();
      place();
      draw(false);
    }

    function onUp(ev) {
      if (!pointer || ev.pointerId !== pointer.id) return;
      var dragged = pointer.dragging;
      pointer = null;
      try { if (btn.hasPointerCapture(ev.pointerId)) btn.releasePointerCapture(ev.pointerId); }
      catch (err) { /* The browser may have released capture already. */ }
      el.classList.remove('is-dragging');
      if (dragged || ev.type === 'pointercancel') suppressClickUntil = performance.now() + 500;
      homeX = pos.x;
      if (dragged && !reduced && pos.y < floorY() - 1) {
        motion.mode = 'fall';
        motion.velocity = 0;
        el.classList.add('is-falling');
      } else {
        pos.y = floorY();
        idleFor(16000);
      }
      place();
      draw(true);
    }

    function onResize() {
      compact = compactQuery.matches;
      measure();
      pos.x = prefs.collapsed ? maxX() : clamp(pos.x, minX(), maxX());
      pos.y = floorY();
      homeX = clamp(homeX, minX(), maxX());
      if (pointer) { pointer = null; suppressClickUntil = performance.now() + 500; }
      el.classList.remove('is-dragging');
      idleFor();
      updateRoamButton();
      el.querySelector('.guardian-help').textContent = compact ? txt.touchHelp : txt.help;
      place();
      draw(true);
    }

    function onMotionPreference() {
      reduced = reduceQuery.matches;
      if (reduced) { finishIdle(false); stop(); }
      onResize();
      start();
    }

    btn.setAttribute('aria-label', attr('label', txt.label));
    panel.setAttribute('aria-label', txt.settings);
    toggleBtn.setAttribute('aria-label', txt.settings);
    toggleBtn.title = txt.settings;
    el.querySelector('.guardian-spell-picker').setAttribute('aria-label', txt.choose);
    el.querySelector('.guardian-name').textContent = txt.name;
    el.querySelector('.guardian-hint').replaceChildren(document.createTextNode(txt.hint + '  ✧'));
    el.querySelector('.guardian-help').textContent = compact ? txt.touchHelp : txt.help;
    castBtn.replaceChildren(document.createTextNode(txt.cast + '  ✧'));
    closeBtn.setAttribute('aria-label', txt.close);
    closeBtn.title = txt.close;
    updateRoamButton();
    selectSpell(prefs.spell, false);
    if (ctx) { canvas.width = canvas.height = CELL; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
    if (detailCtx) { detail.width = detail.height = CELL; detailCtx.imageSmoothingEnabled = true; detailCtx.imageSmoothingQuality = 'high'; }

    listen(btn, 'pointerdown', onDown);
    listen(global, 'pointermove', onMove, { passive: true });
    listen(global, 'pointerup', onUp);
    listen(global, 'pointercancel', onUp);
    listen(btn, 'lostpointercapture', function (ev) {
      if (pointer && pointer.id === ev.pointerId) onUp(ev);
    });
    listen(btn, 'click', function (ev) {
      if (ev.detail !== 0 && performance.now() < suppressClickUntil) return;
      cast();
    });
    listen(castBtn, 'click', function () { closePanel(true); cast(); });
    listen(closeBtn, 'click', function () { closePanel(true); });
    listen(toggleBtn, 'click', function () { if (panel.hidden) openPanel(); else closePanel(true); });
    listen(toggleBtn, 'keydown', function (ev) {
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); openPanel(); }
    });
    listen(visibilityBtn, 'click', function () { setCollapsed(!prefs.collapsed, false); });
    spellChoices.forEach(function (choice) {
      choice.querySelector('span').textContent = txt.spells[choice.dataset.spellSelect][0];
      listen(choice, 'click', function () { selectSpell(choice.dataset.spellSelect); closePanel(true); });
    });
    listen(roamBtn, 'click', function () {
      prefs.roam = !prefs.roam;
      savePrefs();
      updateRoamButton();
      idleFor();
    });
    listen(pet, 'pointerenter', function (ev) { if (ev.pointerType !== 'touch') { hovered = true; if (motion.mode === 'walk') idleFor(); } });
    listen(pet, 'pointerleave', function () { hovered = false; motion.pauseUntil = state.clock + 16000; });
    listen(el, 'focusin', function () { focused = true; finishIdle(true); if (motion.mode === 'walk') idleFor(); });
    listen(el, 'focusout', function (ev) { focused = el.contains(ev.relatedTarget); });
    listen(document, 'pointerdown', function (ev) {
      if (!panel.contains(ev.target) && !toggleBtn.contains(ev.target)) closePanel(false);
    }, { passive: true });
    listen(document, 'keydown', function (ev) {
      if (ev.key === 'Escape' && !panel.hidden) closePanel(el.contains(document.activeElement));
    });
    listen(global, 'resize', onResize);
    if (global.visualViewport) {
      listen(global.visualViewport, 'resize', onResize);
      listen(global.visualViewport, 'scroll', onResize);
    }
    listen(reduceQuery, 'change', onMotionPreference);
    listen(document, 'visibilitychange', function () {
      el.classList.toggle('is-paused', document.hidden);
      if (document.hidden) stop();
      else { start(); if (Date.now() - lastPoll > pollMS) loadStatus(); }
    });

    var api = {
      element: el,
      setStatus: applyStatus, paint: function () { if (!destroyed) { draw(true); place(); } },
      openSettings: openPanel, closeSettings: function () { if (!destroyed) closePanel(false); },
      setRoam: function (enabled) {
        if (destroyed) return;
        prefs.roam = !!enabled; savePrefs(); updateRoamButton(); idleFor();
      },
      cast: cast, selectSpell: selectSpell, hide: function () { setCollapsed(true, false); },
      show: function () { setCollapsed(false, false); },
      idle: beginIdle, stopIdle: function () { finishIdle(true); },
      state: state, pos: pos, motion: motion,
      destroy: function () {
        if (destroyed) return;
        finishIdle(false);
        destroyed = true;
        stop();
        [castTimer, wakeTimer, introTimer, fetchTimeout].forEach(global.clearTimeout.bind(global));
        global.clearInterval(pollTimer);
        if (fetchController) fetchController.abort();
        disposers.forEach(function (dispose) { dispose(); });
        if (pointer) {
          try { if (btn.hasPointerCapture(pointer.id)) btn.releasePointerCapture(pointer.id); }
          catch (err) { /* Optional pointer capture. */ }
          pointer = null;
        }
        atlas.onload = atlas.onerror = fallback.onload = fallback.onerror = null;
        atlas.removeAttribute('src');
        panel.hidden = true;
        toggleBtn.setAttribute('aria-expanded', 'false');
        el.classList.remove('is-open', 'is-casting', 'is-dragging', 'is-falling', 'is-new', 'is-paused');
        mounted.delete(el);
        el.hidden = true;
      }
    };
    mounted.set(el, api);
    applyStatus(opts.status || null);
    setCollapsed(prefs.collapsed, false);
    pollTimer = global.setInterval(function () { loadStatus(); }, pollMS);
    return api;
  }

  function autoMount() {
    document.querySelectorAll('[data-guardian]:not([data-demo]):not([data-spell-cat-manual]), [data-spell-cat]:not([data-demo]):not([data-spell-cat-manual])').forEach(function (el) { mount(el); });
  }

  global.SpellCat = { mount: mount, autoMount: autoMount, moodFromStatus: moodFromStatus };
  // Drop-in API for hosts whose progressive navigation already calls Guardian.
  // Do not overwrite a different, deliberately preloaded Guardian implementation.
  if (!global.Guardian) global.Guardian = global.SpellCat;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount, { once: true });
  else autoMount();
})(window);
