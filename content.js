// Bladdy in-page popup. Never reads page content; never steals focus.
(() => {
  if (window.__bladdyLoaded) return;
  window.__bladdyLoaded = true;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DROP = 'M50 8 C58 26 78 46 78 68 C78 85 66 94 50 94 C34 94 22 85 22 68 C22 46 42 26 50 8 Z';

  const ICONS = {
    seat: [
      ['rect', { x: 26, y: 6, width: 48, height: 18, rx: 6, class: 'c1' }],
      ['path', { 'fill-rule': 'evenodd', class: 'c1', d: 'M16 60 a34 36 0 1 0 68 0 a34 36 0 1 0 -68 0 Z M30 62 a20 22 0 1 0 40 0 a20 22 0 1 0 -40 0 Z' }],
      ['path', { class: 'c2', d: 'M50 52 C54 58 58 62 58 67 C58 71.5 54.5 74 50 74 C45.5 74 42 71.5 42 67 C42 62 46 58 50 52 Z' }]
    ],
    dropclock: [
      ['path', { class: 'c1', d: DROP }],
      ['path', { class: 'hand', d: 'M50 70 L50 52 M50 70 L62 76', fill: 'none', 'stroke-width': 6, 'stroke-linecap': 'round' }]
    ],
    drop: [
      ['path', { class: 'c1', d: DROP }],
      ['path', { class: 'hl', d: 'M37 68 C37 77 43 83 51 84', fill: 'none', 'stroke-width': 5, 'stroke-linecap': 'round' }]
    ],
    move: [
      ['circle', { class: 'c1', cx: 50, cy: 18, r: 11 }],
      ['path', { class: 'st', d: 'M50 32 L50 62 M50 40 L30 52 M50 40 L70 52 M50 62 L36 92 M50 62 L64 92', fill: 'none', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]
    ],
    eye: [
      ['path', { class: 'c1', d: 'M6 50 C22 24 78 24 94 50 C78 76 22 76 6 50 Z' }],
      ['circle', { class: 'c3', cx: 50, cy: 50, r: 15 }],
      ['circle', { class: 'c2', cx: 50, cy: 50, r: 7 }]
    ],
    capsule: [
      ['g', { transform: 'rotate(-40 50 50)' }, [
        ['rect', { x: 14, y: 32, width: 72, height: 36, rx: 18, class: 'c1' }],
        ['path', { class: 'c2', d: 'M50 32 H68 A18 18 0 0 1 68 68 H50 Z' }]
      ]]
    ]
  };

  // The extension's own copy of Vazirmatn, under a private name so the page's fonts are untouched.
  try {
    const face = new FontFace('HC Vazirmatn', `url("${chrome.runtime.getURL('fonts/vazirmatn.woff2')}")`, { weight: '100 900' });
    face.load().then((f) => document.fonts.add(f)).catch(() => {});
  } catch (e) { /* the system font is used instead */ }

  const CSS = `
    :host { all: initial; }
    .wrap { position: fixed; bottom: 20px; width: min(340px, calc(100vw - 40px)); z-index: 2147483647;
      font-family: 'HC Vazirmatn', Vazirmatn, Tahoma, sans-serif; }
    .card { --bg:#ffffff; --bd:#d9dbd6; --tx:#30342f; --sub:#666b66; --ic:#e3e7e1; --c1:#6f8271; --c2:#fdfdfb;
      --pbg:#56675a; --ptx:#fff; --sbd:#b9c0b8; --stx:#4b5c4f; --track:#e3e7e1; --hand:#fdfdfb;
      box-sizing: border-box; padding: 18px 18px 0; background: var(--bg); border: 1px solid var(--bd);
      border-radius: 20px; overflow: hidden; color: var(--tx); box-shadow: 0 8px 28px rgba(48,52,47,.2);
      opacity: 0; transform: translateY(14px); transition: opacity .6s ease, transform .6s ease; }
    @media (prefers-color-scheme: dark) {
      .card { --bg:#2a2e2a; --bd:#3e443e; --tx:#ecefea; --sub:#a9b0a8; --ic:#353b35; --c1:#9db3a0; --c2:#2a2e2a;
        --pbg:#a9bfac; --ptx:#1c211d; --sbd:#566057; --stx:#b9ccbb; --track:#3e443e; --hand:#2a2e2a;
        box-shadow: 0 8px 28px rgba(0,0,0,.45); }
    }
    .card.in { opacity: 1; transform: none; }
    .card.out { opacity: 0; transform: translateY(8px); transition-duration: .45s; }
    @media (prefers-reduced-motion: reduce) { .card { transform: none; transition: opacity .3s ease; } }
    .head { display: flex; align-items: center; gap: 10px; }
    .ic { width: 40px; height: 40px; border-radius: 20px; background: var(--ic); display: flex; align-items: center; justify-content: center; flex: none; }
    .c1 { fill: var(--c1); } .c2 { fill: var(--c2); } .c3 { fill: var(--bg); }
    .st { stroke: var(--c1); } .hand { stroke: var(--hand); } .hl { stroke: var(--c2); }
    .name { font-size: 13px; font-weight: 500; color: var(--sub); }
    .big { font-size: 16px; font-weight: 500; color: var(--tx); }
    .body { margin: 12px 0 14px; font-size: 16px; line-height: 1.7; font-weight: 500; }
    .gap { height: 14px; }
    .btns { display: flex; flex-direction: column; gap: 8px; }
    .row2 { display: flex; gap: 8px; }
    button { font-family: inherit; cursor: pointer; height: 44px; border-radius: 12px; font-size: 14px; }
    button:focus-visible { outline: 2px solid var(--stx); outline-offset: 2px; }
    .primary { width: 100%; border: 0; background: var(--pbg); color: var(--ptx); font-size: 15px; font-weight: 700; }
    .ghost { flex: 1; border: 1px solid var(--sbd); background: transparent; color: var(--stx); }
    .track { margin: 16px -18px 0; height: 3px; background: var(--track); }
    .fill { height: 3px; background: var(--c1); width: 100%; }
    @keyframes drain { from { width: 100%; } to { width: 0; } }
  `;

  function svg(tag, attrs, kids) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const k of Object.keys(attrs || {})) el.setAttribute(k, attrs[k]);
    for (const kid of kids || []) el.appendChild(svg(kid[0], kid[1], kid[2]));
    return el;
  }

  function iconEl(name) {
    const root = svg('svg', { width: 26, height: 26, viewBox: '0 0 100 100', 'aria-hidden': 'true' });
    for (const part of ICONS[name] || ICONS.drop) root.appendChild(svg(part[0], part[1], part[2]));
    return root;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function blip(volume) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.16);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, Math.min(volume || 0.25, 1) * 0.5), now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      setTimeout(() => ctx.close().catch(() => {}), 500);
    } catch (e) {
      // sound is optional
    }
  }

  function removeExisting() {
    const old = document.getElementById('bladdy-root');
    if (old) old.remove();
  }

  function show(p) {
    removeExisting();
    const host = document.createElement('div');
    host.id = 'bladdy-root';
    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = CSS;

    const wrap = el('div', 'wrap');
    wrap.setAttribute('dir', p.dir);
    wrap.style[p.dir === 'rtl' ? 'left' : 'right'] = '20px';

    const card = el('div', 'card');
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');

    const head = el('div', 'head');
    const ic = el('div', 'ic');
    ic.appendChild(iconEl(p.icon));
    head.appendChild(ic);
    head.appendChild(el('span', p.body ? 'name' : 'big', p.title));
    card.appendChild(head);

    card.appendChild(p.body ? el('p', 'body', p.body) : el('div', 'gap'));

    const btns = el('div', 'btns');
    const done = el('button', 'primary', p.buttons.done);
    done.type = 'button';
    const row = el('div', 'row2');
    const snooze = el('button', 'ghost', p.buttons.snooze);
    snooze.type = 'button';
    const skip = el('button', 'ghost', p.buttons.skip);
    skip.type = 'button';
    row.append(snooze, skip);
    btns.append(done, row);
    card.appendChild(btns);

    const track = el('div', 'track');
    track.setAttribute('aria-hidden', 'true');
    const fill = el('div', 'fill');
    track.appendChild(fill);
    card.appendChild(track);

    wrap.appendChild(card);
    shadow.append(style, wrap);
    (document.body || document.documentElement).appendChild(host);

    let finished = false;
    let timer = null;

    function finish(action) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      card.classList.remove('in');
      card.classList.add('out');
      setTimeout(() => host.remove(), 500);
      if (p.sample) return; // trying the popup out is not counted
      try {
        chrome.runtime.sendMessage({ type: 'action', id: p.id, action });
      } catch (e) {
        // extension was reloaded; nothing to report to
      }
    }

    function startTimer() {
      clearTimeout(timer);
      fill.style.animation = 'none';
      void fill.offsetWidth;
      fill.style.animation = 'drain ' + p.seconds + 's linear forwards';
      timer = setTimeout(() => finish('timeout'), p.seconds * 1000);
    }

    function pauseTimer() {
      clearTimeout(timer);
      fill.style.animation = 'none';
      fill.style.width = '100%';
    }

    done.addEventListener('click', () => finish('done'));
    snooze.addEventListener('click', () => finish('snooze'));
    skip.addEventListener('click', () => finish('skip'));
    card.addEventListener('mouseenter', pauseTimer);
    card.addEventListener('mouseleave', () => !finished && startTimer());
    card.addEventListener('focusin', pauseTimer);
    card.addEventListener('focusout', () => !finished && startTimer());

    requestAnimationFrame(() => {
      card.classList.add('in');
      startTimer();
    });
    if (p.sound && p.sound.on) blip(p.sound.volume);
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'show' && msg.payload) show(msg.payload);
  });
})();
