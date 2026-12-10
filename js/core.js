import { GEOM, PART_MAP, CHAR_MAP, LAYOUT_LABEL } from './data.js';

/* ── 小工具 ───────────────────────────────────── */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const rnd = (a) => a[Math.floor(Math.random() * a.length)];
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ── 儲存 ─────────────────────────────────────── */
const KEY = 'hanzi-blocks-v1';
const DEFAULTS = { sound: true, stamps: [], best: {}, plans: [], recent: [], labSaved: [] };
let store = { ...DEFAULTS };
try {
  const raw = localStorage.getItem(KEY);
  if (raw) store = { ...DEFAULTS, ...JSON.parse(raw) };
} catch { store = { ...DEFAULTS }; }

export const db = {
  get: () => store,
  set(patch) {
    store = { ...store, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* 無痕模式仍可運作 */ }
    document.dispatchEvent(new CustomEvent('db:change', { detail: store }));
  },
};

/* ── 音效（合成木魚 / 銅鈴 / 印章）───────────── */
let ctx = null, master = null;
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = store.sound ? 0.5 : 0;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function noiseBuf(c, dur) {
  const n = Math.floor(c.sampleRate * dur);
  const b = c.createBuffer(1, n, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  return b;
}
function tone(freq, dur, type = 'sine', vol = .3, slideTo = null, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + .008);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
function wood(freq = 1500, dur = .09, vol = .35) {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const s = c.createBufferSource(); s.buffer = noiseBuf(c, dur);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 3.5;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(bp); bp.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
}
export const sfx = {
  tap() { wood(2100, .05, .22); tone(430, .06, 'triangle', .12); },
  place() { wood(1250, .12, .4); tone(240, .13, 'sine', .22, 170); },
  pick() { wood(2600, .04, .16); },
  right() { tone(880, .3, 'sine', .26); tone(1320, .34, 'sine', .16, null, .045); tone(1760, .26, 'sine', .09, null, .09); },
  wrong() { tone(190, .22, 'sawtooth', .2, 96); wood(420, .12, .18); },
  stamp() { wood(300, .18, .5); tone(120, .22, 'sine', .3, 70); tone(660, .2, 'triangle', .12, null, .03); },
  level() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .34, 'triangle', .22, null, i * .085)); },
  lose() { [440, 349, 262].forEach((f, i) => tone(f, .38, 'sine', .22, null, i * .13)); },
  tick() { wood(3200, .03, .12); },
  swap() { wood(1700, .06, .2); tone(560, .07, 'triangle', .1); },
};
export function setSound(on) {
  db.set({ sound: on });
  if (master) master.gain.value = on ? .5 : 0;
  if (on) { ac(); sfx.tap(); }
}
export function soundOn() { return store.sound; }

/* ── 提示條 ───────────────────────────────────── */
export function toast(msg, kind = '', ms = 2600) {
  const box = $('#toasts');
  const t = el('div', `toast ${kind}`, msg);
  box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms);
}

/* ── 抽屜 / 彈窗 ──────────────────────────────── */
let drawerOpen = false, modalOpen = false;
function syncScrim() { $('#scrim').classList.toggle('show', drawerOpen || modalOpen); }
export function openDrawer(title, bodyHTML) {
  $('#drawerTitle').innerHTML = title;
  $('#drawerBody').innerHTML = bodyHTML;
  $('#drawer').classList.add('show');
  $('#drawer').setAttribute('aria-hidden', 'false');
  drawerOpen = true; syncScrim();
}
export function closeDrawer() {
  $('#drawer').classList.remove('show');
  $('#drawer').setAttribute('aria-hidden', 'true');
  drawerOpen = false; syncScrim();
}
export function openModal(html, onMount) {
  $('#modal').innerHTML = html;
  $('#modalWrap').classList.add('show');
  modalOpen = true; syncScrim();
  if (onMount) onMount($('#modal'));
}
export function closeModal() {
  $('#modalWrap').classList.remove('show');
  modalOpen = false; syncScrim();
}
export function initOverlays() {
  $('#scrim').addEventListener('click', () => { closeDrawer(); closeModal(); });
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#modalWrap').addEventListener('click', (e) => { if (e.target.id === 'modalWrap') closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDrawer(); closeModal(); }
  });
}

/* ── 米字格骨架 ───────────────────────────────── */
const GUIDES = `<svg class="guides" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <g stroke="rgba(255,74,43,.34)" stroke-width=".5" stroke-dasharray="3 3" fill="none">
    <line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/>
    <line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/>
  </g></svg>`;

const frameObs = new ResizeObserver((entries) => {
  entries.forEach((e) => {
    const w = e.contentRect.width;
    if (w > 0) e.target.style.setProperty('--fs', `${w}px`);
  });
});

export function makeFrame(opts = {}) {
  const f = el('div', `mizige${opts.paper ? ' paper' : ''}`);
  f.innerHTML = GUIDES;
  f.style.setProperty('--fs', '300px');
  frameObs.observe(f);
  return f;
}

/** 在米字格內畫出積木格。parts 可含 null 表示空格。 */
export function paintFrame(frame, op, parts, opts = {}) {
  [...frame.querySelectorAll('.slot,.real-han,.seal')].forEach((n) => n.remove());
  const geo = GEOM[op] || GEOM.lr;
  const slots = [];
  geo.forEach((g, i) => {
    const [x, y, w, h, outer] = g;
    const s = el('div', `slot${outer ? ' outer' : ''}`);
    s.style.left = `${x * 100}%`; s.style.top = `${y * 100}%`;
    s.style.width = `${w * 100}%`; s.style.height = `${h * 100}%`;
    s.dataset.i = i;
    const ch = parts[i];
    if (ch) {
      s.classList.add('filled');
      const span = el('span', 'han', esc(ch));
      const tf = `translate(-50%,-50%) scale(${outer ? 1 : w},${outer ? 1 : h})`;
      span.style.setProperty('--tf', tf);
      span.style.transform = tf;
      span.style.fontSize = 'var(--fs)';
      span.style.color = opts.color || '';
      s.appendChild(span);
    } else {
      s.classList.add('empty');
      s.dataset.ph = opts.placeholder === false ? '' : (i + 1);
      if (opts.showIdx !== false) s.appendChild(el('span', 'idx', String(i + 1)));
    }
    frame.appendChild(s);
    slots.push(s);
  });
  frame.dataset.op = op;
  return slots;
}

export function showReal(frame, ch, opts = {}) {
  let r = frame.querySelector('.real-han');
  if (!r) { r = el('div', 'real-han'); frame.appendChild(r); }
  r.textContent = ch;
  r.style.fontSize = 'calc(var(--fs) * .88)';
  r.style.color = opts.color || '';
  frame.classList.add('inked');
  requestAnimationFrame(() => r.classList.add('show'));
  return r;
}
export function hideReal(frame) {
  const r = frame.querySelector('.real-han');
  if (r) r.classList.remove('show');
  frame.classList.remove('inked');
}
export function stampSeal(frame, text = '識') {
  const s = el('div', 'seal', esc(text));
  const size = 34;
  s.style.width = `${size}%`; s.style.height = `${size}%`;
  s.style.right = '-6%'; s.style.bottom = '-6%';
  s.style.fontSize = 'calc(var(--fs) * .17)';
  frame.appendChild(s);
  requestAnimationFrame(() => s.classList.add('stamped'));
  return s;
}

/* ── 粒子（單一 rAF，閒置時停止）──────────────── */
export function makeFX(canvas) {
  const ctx2 = canvas.getContext('2d');
  let parts = [], raf = 0, dpr = 1;
  const COLORS = ['#FF4A2B', '#FFB020', '#23D9A4', '#4C8DFF', '#FF3D8A', '#F3E8D2'];
  function size() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.max(1, Math.round(r.width * dpr));
    const bh = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
      ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return r;
  }
  function loop() {
    const r = canvas.getBoundingClientRect();
    ctx2.clearRect(0, 0, r.width, r.height);
    parts = parts.filter((p) => p.life > 0);
    parts.forEach((p) => {
      p.life -= 1; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      const a = clamp(p.life / p.max, 0, 1);
      ctx2.save();
      ctx2.globalAlpha = a;
      ctx2.translate(p.x, p.y); ctx2.rotate(p.rot);
      ctx2.fillStyle = p.c;
      if (p.shape === 'rect') ctx2.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      else { ctx2.beginPath(); ctx2.arc(0, 0, p.s / 2, 0, 6.284); ctx2.fill(); }
      ctx2.restore();
    });
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = 0; ctx2.clearRect(0, 0, r.width, r.height); }
  }
  function spawn(x, y, n = 22, kind = 'confetti') {
    size();
    for (let i = 0; i < n; i++) {
      const ang = kind === 'ring' ? (i / n) * 6.284 : Math.random() * 6.284;
      const sp = kind === 'ring' ? 3.2 + Math.random() * 1.6 : 1.6 + Math.random() * 5.2;
      parts.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (kind === 'confetti' ? 2.4 : 0),
        g: kind === 'ring' ? .02 : .17, life: 42 + Math.random() * 30, max: 70,
        s: kind === 'confetti' ? 5 + Math.random() * 7 : 3 + Math.random() * 4,
        c: kind === 'ink' ? '#FF4A2B' : COLORS[Math.floor(Math.random() * COLORS.length)],
        rot: Math.random() * 6.284, vr: (Math.random() - .5) * .34,
        shape: kind === 'confetti' ? 'rect' : 'dot',
      });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  }
  const ro = new ResizeObserver(() => size());
  ro.observe(canvas);
  return {
    burstAt(node, n = 26, kind = 'confetti') {
      const cr = canvas.getBoundingClientRect(), nr = node.getBoundingClientRect();
      spawn(nr.left - cr.left + nr.width / 2, nr.top - cr.top + nr.height / 2, n, kind);
    },
    spawn,
    clear() { parts = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } const r = canvas.getBoundingClientRect(); ctx2.clearRect(0, 0, r.width, r.height); },
    destroy() { this.clear(); ro.disconnect(); },
  };
}

/* ── 資料查詢 ─────────────────────────────────── */
export function findMatches(op, parts) {
  const sig = `${op}:${parts.join('')}`;
  const out = [];
  CHAR_MAP.forEach((c) => {
    if (c.flat && `${c.flat.op}:${c.flat.parts.join('')}` === sig) out.push(c);
  });
  return out;
}
export function partName(ch) { return PART_MAP.get(ch)?.name || ch; }
export function layoutName(op) { return LAYOUT_LABEL[op] || op; }

export function charCardHTML(c) {
  return `<div style="display:flex;gap:14px;align-items:flex-start">
    <div class="han" style="font-size:56px;line-height:1;color:var(--zhu-2)">${esc(c.ch)}</div>
    <div style="flex:1;min-width:0">
      <div class="mono" style="font-size:14px;color:var(--huang)">${esc(c.py)}${c.jyut ? ` <span class="dim">· 粵 ${esc(c.jyut)}</span>` : ''}</div>
      <div style="font-size:13.5px;color:var(--fg-2)">${esc(c.gloss)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px">
        ${c.words.map((w) => `<span class="chip static"><span class="han">${esc(w)}</span></span>`).join('')}
      </div>
    </div></div>`;
}

/* ── 共用：部件磚 ─────────────────────────────── */
export function tileEl(ch, opts = {}) {
  const p = PART_MAP.get(ch);
  const b = el('button', `tile${opts.dark ? ' dark' : ''}`);
  b.type = 'button';
  b.dataset.ch = ch;
  b.title = `${ch} ${p ? p.name + ' · ' + p.py : ''}`;
  b.setAttribute('aria-label', `${ch} ${p ? p.name : ''}`);
  b.innerHTML = `<span class="t-glyph">${esc(ch)}</span>${opts.py === false ? '' : `<span class="t-py">${esc(p ? p.py : '')}</span>`}`;
  return b;
}