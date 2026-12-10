import { PARTS, ALL, CHAR_MAP, GEOM, TOP_LAYOUTS, PART_MAP } from './data.js';
import { $, el, esc, rnd, makeFrame, paintFrame, showReal, hideReal, stampSeal, sfx, toast, db, findMatches, tileEl, charCardHTML, layoutName, openModal, closeModal } from './core.js';

let op = 'lr_t';
let parts = ['木', '目', '心'];
let mode = 'free';
let target = null;
let selSlot = -1;
let history = [];
let query = '';
let filter = 'all';
let frame, slots = [];
let solved = 0;

function layoutSVG(o, active) {
  const geo = GEOM[o] || [];
  const rects = geo.map(([x, y, w, h, outer]) =>
    `<rect x="${x * 30 + 1.5}" y="${y * 30 + 1.5}" width="${w * 30 - 3}" height="${h * 30 - 3}"
      fill="${outer ? 'rgba(255,176,32,.16)' : (active ? 'rgba(255,74,43,.3)' : 'rgba(243,232,210,.1)')}"
      stroke="${outer ? '#FFB020' : (active ? '#FF7A54' : 'rgba(243,232,210,.3)')}" stroke-width="1" rx="1.5"/>`).join('');
  return `<svg viewBox="0 0 33 33" width="33" height="33" aria-hidden="true">${rects}</svg>`;
}

function snapshot() { history.push({ op, parts: [...parts] }); if (history.length > 40) history.shift(); }

function setOp(next, keep = true) {
  snapshot();
  op = next;
  const n = (GEOM[op] || []).length;
  const old = keep ? parts : [];
  parts = Array.from({ length: n }, (_, i) => old[i] ?? null);
  selSlot = -1;
  draw();
}

function fill(i, ch) {
  snapshot();
  parts[i] = ch;
  selSlot = -1;
  sfx.place();
  draw(true, i);
  liveHint();
}

function clearSlot(i) {
  if (!parts[i]) return;
  snapshot();
  parts[i] = null;
  sfx.swap();
  draw();
  liveHint();
}

function draw(pop = false, popIdx = -1) {
  slots = paintFrame(frame, op, parts, { placeholder: true });
  slots.forEach((s, i) => {
    s.classList.toggle('target', i === selSlot);
    if (pop && i === popIdx) s.classList.add('pop');
    s.addEventListener('click', () => {
      if (parts[i]) { clearSlot(i); return; }
      selSlot = selSlot === i ? -1 : i;
      sfx.pick();
      draw();
    });
    s.addEventListener('dragover', (e) => { e.preventDefault(); s.classList.add('hover'); });
    s.addEventListener('dragleave', () => s.classList.remove('hover'));
    s.addEventListener('drop', (e) => {
      e.preventDefault(); s.classList.remove('hover');
      const ch = e.dataTransfer.getData('text/plain');
      if (PART_MAP.has(ch)) fill(i, ch);
    });
  });
  hideReal(frame);
  $('#labState').textContent = `${layoutName(op)} · ${parts.filter(Boolean).length}/${parts.length} 格`;
  $('#labBuild').disabled = parts.some((p) => !p);
  $$('#labLayouts .lay-btn').forEach((b) => {
    const on = b.dataset.op === op;
    b.classList.toggle('on', on);
    b.innerHTML = layoutSVG(b.dataset.op, on) + `<span>${esc(b.dataset.label)}</span>`;
  });
}

function $$(s) { return [...document.querySelectorAll(s)]; }

function liveHint() {
  const box = $('#labLive');
  if (mode === 'quiz') { box.innerHTML = ''; return; }
  if (parts.some((p) => !p)) {
    const partial = parts.filter(Boolean);
    if (!partial.length) { box.innerHTML = '<span class="dim">揀部件放入格仔，砌好就撳「砌字」。</span>'; return; }
    box.innerHTML = `<span class="dim">已放 ${partial.length} 件，仲差 ${parts.length - partial.length} 格。</span>`;
    return;
  }
  const m = findMatches(op, parts);
  if (m.length) {
    box.innerHTML = `<span style="color:var(--qing)">呢個組合砌到 ${m.length} 個字：</span> ` +
      m.map((c) => `<span class="chip static"><span class="han">${esc(c.ch)}</span> ${esc(c.py)}</span>`).join(' ');
  } else {
    box.innerHTML = '<span style="color:var(--warn)">呢個組合喺字典未搵到字。試吓換部件或者轉結構。</span>';
  }
}

function build() {
  const m = findMatches(op, parts);
  const res = $('#labResult');
  if (!m.length) {
    sfx.wrong();
    frame.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }], { duration: 300 });
    res.innerHTML = `<div class="empty" style="padding:16px"><b>砌唔到字</b>
      「${esc(parts.join(''))}」用「${esc(layoutName(op))}」排，字典暫時冇收錄。
      可以轉結構，或者撳「提示」睇吓貼士。</div>`;
    return;
  }
  if (mode === 'quiz' && target && !m.some((c) => c.ch === target.ch)) {
    sfx.wrong();
    res.innerHTML = `<div class="empty" style="padding:16px;border-color:rgba(255,176,32,.5)"><b>砌到「${esc(m[0].ch)}」，不過題目唔係佢</b>
      題目詞語：${esc(clueText(target))}。再試吓部件嘅擺法。</div>`;
    return;
  }
  if (m.length > 1) { pickMatch(m); return; }
  reveal(m[0]);
}

function pickMatch(m) {
  openModal(`<h2>一個組合，${m.length} 個字</h2>
    <p class="dim" style="margin:0 0 14px">同樣部件、同樣擺法，筆畫長短唔同就係另一個字。揀你想教嗰個：</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      ${m.map((c) => `<button class="btn" data-pick="${esc(c.ch)}" style="flex-direction:column;padding:14px 20px">
        <span class="han" style="font-size:40px">${esc(c.ch)}</span>
        <span class="mono" style="font-size:11px">${esc(c.py)}</span></button>`).join('')}
    </div>`, (root) => {
    root.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
      closeModal(); reveal(CHAR_MAP.get(b.dataset.pick));
    }));
  });
}

function reveal(c) {
  sfx.right();
  showReal(frame, c.ch);
  setTimeout(() => { sfx.stamp(); stampSeal(frame, '識'); }, 320);
  const saved = db.get().labSaved;
  if (!saved.includes(c.ch)) db.set({ labSaved: [...saved, c.ch] });
  const stamps = db.get().stamps;
  if (!stamps.includes(c.ch)) db.set({ stamps: [...stamps, c.ch] });
  solved += 1;
  $('#labSolved').textContent = solved;
  $('#labResult').innerHTML = `<div class="panel" style="margin-top:12px;background:rgba(35,217,164,.07);border-color:rgba(35,217,164,.35)">
    ${charCardHTML(c)}
    <div class="hr"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn sm jade" id="labNext">${mode === 'quiz' ? '下一題' : '再砌一個'}</button>
      <button class="btn sm ghost" id="labToAnalyze">拆開睇吓</button>
      <span class="chip static"><span class="mono">${esc(layoutName(c.flat.op))}</span></span>
      ${c.parts.map((p) => `<span class="chip static"><span class="han">${esc(p)}</span></span>`).join('')}
    </div></div>`;
  $('#labNext').addEventListener('click', () => { mode === 'quiz' ? newQuiz() : reset(); });
  $('#labToAnalyze').addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: c.ch } }));
  });
  renderSaved();
  $('#labLive').innerHTML = '';
}

function clueText(c) {
  const w = c.words[0] || '';
  return w.replace(c.ch, '□');
}

function reset() {
  snapshot();
  parts = parts.map(() => null);
  selSlot = -1;
  $('#labResult').innerHTML = '';
  draw();
  liveHint();
}

function newQuiz() {
  const pool = ALL.filter((c) => c.flat && c.parts.length <= 4);
  target = rnd(pool);
  op = target.flat.op;
  parts = Array.from({ length: target.parts.length }, () => null);
  selSlot = -1;
  $('#labResult').innerHTML = '';
  draw();
  $('#labClue').innerHTML = `<div class="panel" style="background:rgba(255,176,32,.08);border-color:rgba(255,176,32,.35)">
    <div class="panel-title" style="margin-bottom:6px"><b>題目</b><span class="tag huang">${target.parts.length} 個部件</span></div>
    <div style="font-family:var(--ff-display);font-size:26px;font-weight:800;letter-spacing:.1em;color:var(--huang)">${esc(clueText(target))}</div>
    <div class="dim" style="font-size:12.5px">意思：${esc(target.gloss)}　·　結構：${esc(layoutName(op))}</div>
  </div>`;
  $('#labLive').innerHTML = '<span class="dim">估吓係邊個字，用部件砌出嚟。</span>';
}

function hint() {
  const empty = parts.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);
  if (!empty.length) { toast('格仔已經放滿，撳「砌字」睇結果。', 'warn'); return; }
  const i = empty[0];
  let ch;
  if (mode === 'quiz' && target) ch = target.parts[i];
  else {
    const cand = ALL.filter((c) => c.flat && c.flat.op === op && c.parts.length === parts.length
      && parts.every((p, k) => !p || p === c.parts[k]));
    if (!cand.length) { toast('而家呢個排法冇對應字，試吓清空或者轉結構。', 'warn'); return; }
    ch = rnd(cand).parts[i];
  }
  fill(i, ch);
  const t = $(`#labTray .tile[data-ch="${CSS.escape(ch)}"]`);
  if (t) { t.classList.add('hinted'); setTimeout(() => t.classList.remove('hinted'), 2100); }
  toast(`第 ${i + 1} 格係「${ch}」（${PART_MAP.get(ch)?.name || ''}）`, 'ok');
}

function renderTray() {
  const tray = $('#labTray');
  tray.innerHTML = '';
  const q = query.trim().toLowerCase();
  const list = PARTS.filter((p) => {
    if (filter === 'char' && !p.standalone) return false;
    if (filter === 'rad' && p.standalone) return false;
    if (!q) return true;
    return p.ch.includes(q) || p.name.toLowerCase().includes(q) || p.py.toLowerCase().includes(q);
  });
  if (!list.length) { tray.innerHTML = '<div class="empty" style="grid-column:1/-1"><b>搵唔到部件</b>試吓「水」、「三點水」或者拼音 shuǐ。</div>'; return; }
  list.forEach((p) => {
    const t = tileEl(p.ch);
    t.draggable = true;
    if (p.supplement) t.style.outline = '2px solid var(--dian)', t.style.outlineOffset = '2px';
    t.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', p.ch); e.dataTransfer.effectAllowed = 'copy'; });
    t.addEventListener('click', () => {
      const i = selSlot >= 0 ? selSlot : parts.findIndex((x) => !x);
      if (i < 0) { toast('格仔放滿咗。撳一下已放嘅格可以拎走部件。', 'warn'); return; }
      fill(i, p.ch);
    });
    tray.appendChild(t);
  });
  $('#labTrayCount').textContent = `${list.length} 件`;
}

function renderSaved() {
  const box = $('#labSaved');
  const saved = db.get().labSaved;
  $('#railStamps').textContent = db.get().stamps.length;
  if (!saved.length) {
    box.innerHTML = '<div class="empty" style="padding:18px"><b>未砌過字</b>砌成功嘅字會收喺呢度，可以隨時重溫。</div>';
    return;
  }
  box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:7px">
    ${saved.map((ch) => `<button class="chip" data-saved="${esc(ch)}"><span class="han">${esc(ch)}</span><span class="mono" style="font-size:10px">${esc(CHAR_MAP.get(ch)?.py || '')}</span></button>`).join('')}
    </div><div class="hr"></div><button class="btn sm ghost" id="labClearSaved">清空字庫</button>`;
  box.querySelectorAll('[data-saved]').forEach((b) => b.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: b.dataset.saved } }));
  }));
  $('#labClearSaved').addEventListener('click', () => {
    const prev = db.get().labSaved;
    db.set({ labSaved: [] }); renderSaved();
    toast('已清空字庫', 'warn', 4000);
    const t = $('#toasts .toast:last-child');
    if (t) {
      const u = el('button', 'btn sm ghost', '復原');
      u.style.marginLeft = '8px';
      u.addEventListener('click', () => { db.set({ labSaved: prev }); renderSaved(); t.remove(); toast('已復原字庫', 'ok'); });
      t.appendChild(u);
    }
  });
}

export function mountLab(root) {
  root.innerHTML = `
    <div class="view-head">
      <div style="flex:1;min-width:260px">
        <div class="eyebrow">Build · 活字印刷台</div>
        <h1>積木工坊：<em>部件砌落米字格</em></h1>
        <p>揀部件、揀擺法，砌出一個真字。砌成功會蓋印，收入你嘅字庫。老師可以用「出題挑戰」叫小朋友由詞語估字。</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <div class="seg" id="labMode">
          <button data-m="free" class="on">自由拼砌</button>
          <button data-m="quiz">出題挑戰</button>
        </div>
        <div class="stat z" style="min-width:86px"><div class="v" id="labSolved">0</div><div class="k">本次砌成</div></div>
      </div>
    </div>
    <div class="grid lab-grid">
      <div>
        <div class="panel">
          <div class="panel-title"><b>砌字台</b><span id="labState" class="mono"></span></div>
          <div id="labFrameHost"></div>
          <div id="labClue" style="margin-top:12px"></div>
          <div id="labLive" style="margin-top:12px;font-size:12.5px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;min-height:24px"></div>
          <div class="hr"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn primary" id="labBuild" disabled>砌字</button>
            <button class="btn" id="labHint">提示</button>
            <button class="btn ghost" id="labUndo">復原</button>
            <button class="btn ghost" id="labClear">清空</button>
            <button class="btn jade" id="labRandom">隨機出題</button>
          </div>
          <div id="labResult"></div>
        </div>
        <div class="panel" style="margin-top:16px">
          <div class="panel-title"><b>結構</b><span class="dim mono">點一下轉擺法</span></div>
          <div id="labLayouts" class="layout-grid"></div>
        </div>
      </div>
      <div>
        <div class="panel">
          <div class="panel-title"><b>部件盤</b><span id="labTrayCount" class="mono"></span></div>
          <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
            <input class="field" id="labSearch" style="flex:1;min-width:150px" placeholder="搜尋：水 / 三點水 / shuǐ" aria-label="搜尋部件">
            <div class="seg" id="labFilter">
              <button data-f="all" class="on">全部</button>
              <button data-f="char">成字</button>
              <button data-f="rad">偏旁</button>
            </div>
          </div>
          <div id="labTray" class="tile-tray big"></div>
          <div class="hr"></div>
          <div class="dim" style="font-size:11.5px">藍框嘅「衤」係補訂部件：原文部件表列「礻」，但「裡」嘅左旁實為衣字旁。</div>
        </div>
        <div class="panel" style="margin-top:16px">
          <div class="panel-title"><b>我的字庫</b><span class="dim mono">撳字去拆字探測</span></div>
          <div id="labSaved"></div>
        </div>
      </div>
    </div>`;

  frame = makeFrame();
  $('#labFrameHost').appendChild(frame);

  const lay = $('#labLayouts');
  TOP_LAYOUTS.forEach((l) => {
    const b = el('button', 'lay-btn');
    b.type = 'button'; b.dataset.op = l.op; b.dataset.label = l.label;
    b.title = `${l.label}（${(GEOM[l.op] || []).length} 格）`;
    b.addEventListener('click', () => { setOp(l.op); sfx.tap(); liveHint(); });
    lay.appendChild(b);
  });

  $('#labBuild').addEventListener('click', build);
  $('#labHint').addEventListener('click', hint);
  $('#labClear').addEventListener('click', () => { reset(); sfx.swap(); });
  $('#labUndo').addEventListener('click', () => {
    const h = history.pop();
    if (!h) { toast('冇嘢可以復原。', 'warn'); return; }
    op = h.op; parts = h.parts; selSlot = -1;
    $('#labResult').innerHTML = '';
    draw(); liveHint(); sfx.swap();
  });
  $('#labRandom').addEventListener('click', () => {
    mode = 'quiz';
    $$('#labMode button').forEach((b) => b.classList.toggle('on', b.dataset.m === 'quiz'));
    newQuiz(); sfx.tap();
  });
  $$('#labMode button').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.m;
    $$('#labMode button').forEach((x) => x.classList.toggle('on', x === b));
    $('#labClue').innerHTML = '';
    $('#labResult').innerHTML = '';
    if (mode === 'quiz') newQuiz(); else { target = null; reset(); }
    sfx.tap();
  }));
  $('#labSearch').addEventListener('input', (e) => { query = e.target.value; renderTray(); });
  $$('#labFilter button').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f;
    $$('#labFilter button').forEach((x) => x.classList.toggle('on', x === b));
    renderTray(); sfx.tap();
  }));

  draw();
  renderTray();
  renderSaved();
  liveHint();
  document.addEventListener('db:change', () => { $('#railStamps').textContent = db.get().stamps.length; });
}

export function labFocus(ch) {
  const c = CHAR_MAP.get(ch);
  if (!c || !c.flat) return;
  mode = 'free'; target = null;
  $$('#labMode button').forEach((b) => b.classList.toggle('on', b.dataset.m === 'free'));
  $('#labClue').innerHTML = '';
  op = c.flat.op;
  parts = [...c.flat.parts];
  $('#labResult').innerHTML = '';
  draw();
  reveal(c);
}