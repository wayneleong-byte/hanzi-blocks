import { ALL, PARTS, CHAR_MAP, PART_MAP } from './data.js';
import { $, el, esc, shuffle, makeFrame, paintFrame, showReal, stampSeal, sfx, toast, db, makeFX, openModal, closeModal, tileEl, layoutName } from './core.js';

const DIFF = {
  junior: { label: '幼班', lives: 5, time: 0, palette: 8, maxParts: 2, hints: 5, note: '兩個部件 · 不計時' },
  mid: { label: '初班', lives: 4, time: 150, palette: 12, maxParts: 3, hints: 3, note: '兩至三個部件 · 150 秒' },
  senior: { label: '高班', lives: 3, time: 110, palette: 16, maxParts: 4, hints: 2, note: '最多四個部件 · 110 秒' },
};
const WAVE = 6;

const G = {
  mode: 'split', diff: 'mid', status: 'ready',
  level: 1, score: 0, combo: 0, bestCombo: 0,
  lives: 4, time: 0, timeMax: 0, hints: 3,
  queue: [], idx: 0, cur: null, filled: [], palette: [], options: [],
  correct: 0, wrong: 0, timer: null, fx: null, frame: null, locked: false,
};

function cfg() { return DIFF[G.diff]; }
function pool() {
  const cap = Math.min(cfg().maxParts, G.level + 1);
  const p = ALL.filter((c) => c.flat && c.parts.length >= 2 && c.parts.length <= cap);
  return p.length ? p : ALL.filter((c) => c.flat);
}

function stopTimer() { if (G.timer) { clearInterval(G.timer); G.timer = null; } }
function startTimer() {
  stopTimer();
  if (!G.timeMax) return;
  G.timer = setInterval(() => {
    if (G.status !== 'playing') return;
    G.time -= 1;
    if (G.time <= 5 && G.time > 0) sfx.tick();
    paintHUD();
    if (G.time <= 0) { G.time = 0; lose('時間到'); }
  }, 1000);
}

function newWave(keepLevel = false) {
  if (!keepLevel) G.level = 1;
  G.queue = shuffle(pool()).slice(0, WAVE);
  G.idx = 0; G.correct = 0; G.wrong = 0;
  G.lives = cfg().lives; G.hints = cfg().hints;
  G.timeMax = cfg().time; G.time = cfg().time;
  G.combo = 0; G.bestCombo = 0; G.score = 0;
  G.status = 'ready'; G.locked = false;
  loadChar();
  paintHUD();
  paintBoard();
  paintBest();
  $('#playStart').textContent = '開始闖關';
  stopTimer();
}

function loadChar() {
  G.cur = G.queue[G.idx];
  G.filled = G.cur.parts.map(() => null);
  G.locked = false;
  if (G.mode === 'split') {
    const need = [...new Set(G.cur.parts)];
    const size = Math.max(cfg().palette, need.length + 3);
    const rest = shuffle(PARTS.map((p) => p.ch).filter((c) => !need.includes(c)));
    G.palette = shuffle([...need, ...rest.slice(0, size - need.length)]);
  } else {
    const others = shuffle(ALL.filter((c) => c.ch !== G.cur.ch && c.flat && Math.abs(c.parts.length - G.cur.parts.length) <= 1));
    G.options = shuffle([G.cur, ...others.slice(0, 3)]);
  }
}

function paintHUD() {
  $('#hudScore').textContent = G.score;
  $('#hudCombo').textContent = G.combo > 1 ? `×${(1 + Math.min(G.combo, 10) * .2).toFixed(1)}` : '×1.0';
  $('#hudLevel').textContent = `${G.level}-${Math.min(G.idx + 1, WAVE)}`;
  const t = $('#hudTime');
  t.textContent = G.timeMax ? `${Math.floor(G.time / 60)}:${String(G.time % 60).padStart(2, '0')}` : '∞';
  const bar = $('#timeBar');
  bar.parentElement.classList.toggle('low', G.timeMax && G.time / G.timeMax < .25);
  bar.style.width = G.timeMax ? `${(G.time / G.timeMax) * 100}%` : '100%';
  const h = $('#hudHearts');
  h.innerHTML = Array.from({ length: cfg().lives }, (_, i) =>
    `<span class="${i < G.lives ? '' : 'gone'}" style="color:${i < G.lives ? 'var(--zhu)' : 'var(--fg-3)'}">♥</span>`).join('');
  $('#hudHints').textContent = G.hints;
  $('#playHint').disabled = G.hints <= 0 || G.status === 'won' || G.status === 'lost';
  $$('.progress-dots i').forEach((d, i) => {
    d.className = i < G.idx ? 'done' : (i === G.idx ? 'now' : '');
  });
}

function flash(id) {
  const n = $(id);
  n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash');
}

function paintBoard() {
  const c = G.cur;
  const host = $('#playFrameHost');
  host.innerHTML = '';
  G.frame = makeFrame();
  host.appendChild(G.frame);

  if (G.mode === 'split') {
    paintFrame(G.frame, c.flat.op, G.filled, { placeholder: true });
    $('#playMeta').innerHTML = `
      <div class="target-word">${esc(c.words[0].replace(c.ch, '□'))}</div>
      <div class="dim" style="font-size:12.5px">${esc(c.gloss)}　·　${esc(layoutName(c.flat.op))}　·　${c.parts.length} 個部件</div>
      <div class="mono" style="font-size:12px;color:var(--dian)">讀音會喺砌好之後揭曉</div>`;
    const tray = $('#playRight');
    tray.innerHTML = `<div class="panel-title"><b>部件盤</b><span class="dim mono">撳你認為屬於呢個字嘅部件</span></div>
      <div class="tile-tray big" id="playTray"></div>`;
    const t = $('#playTray');
    G.palette.forEach((ch) => {
      const b = tileEl(ch);
      b.addEventListener('click', () => onPick(ch, b));
      t.appendChild(b);
    });
    syncTray();
  } else {
    paintFrame(G.frame, c.flat.op, c.flat.parts);
    $('#playMeta').innerHTML = `
      <div class="target-word">${esc(c.words[0].replace(c.ch, '□'))}</div>
      <div class="dim" style="font-size:12.5px">${esc(c.gloss)}　·　${esc(layoutName(c.flat.op))}</div>
      <div class="mono" style="font-size:12px;color:var(--dian)">呢堆部件砌成邊個字？</div>`;
    $('#playRight').innerHTML = `<div class="panel-title"><b>揀一個字</b><span class="dim mono">四個之中有一個啱</span></div>
      <div class="opt-grid" id="playOpts"></div>`;
    const o = $('#playOpts');
    G.options.forEach((opt) => {
      const b = el('button', 'opt', esc(opt.ch));
      b.type = 'button';
      b.setAttribute('aria-label', opt.ch);
      b.addEventListener('click', () => onOption(opt, b));
      o.appendChild(b);
    });
  }
  $('#playRight').insertAdjacentHTML('beforeend',
    `<div class="hr"></div><div class="panel-title"><b>本關已砌好</b><span class="dim mono" id="playDoneCount"></span></div><div id="playDone"></div>`);
  renderDone();
  paintHUD();
}

function renderDone() {
  const box = $('#playDone');
  if (!box) return;
  const done = G.queue.slice(0, G.idx);
  $('#playDoneCount').textContent = `${done.length} / ${WAVE}`;
  if (!done.length) {
    box.innerHTML = '<div class="dim" style="font-size:12.5px">砌好嘅字會排喺呢度，撳一下可以睇返佢嘅拆分。</div>';
    return;
  }
  box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:7px">${done.map((c) =>
    `<button class="chip" data-done="${esc(c.ch)}"><span class="han" style="font-size:17px;color:var(--qing)">${esc(c.ch)}</span>
      <span class="mono" style="font-size:9.5px">${esc(c.py)}</span></button>`).join('')}</div>`;
  box.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: b.dataset.done } }));
  }));
}

function syncTray() {
  if (G.mode !== 'split') return;
  const remaining = {};
  const need = {};
  G.cur.parts.forEach((p, i) => {
    need[p] = (need[p] || 0) + 1;
    if (!G.filled[i]) remaining[p] = (remaining[p] || 0) + 1;
  });
  document.querySelectorAll('#playTray .tile').forEach((b) => {
    const ch = b.dataset.ch;
    b.classList.toggle('used', Boolean(need[ch]) && !remaining[ch]);
  });
}

function ensurePlaying() {
  if (G.status === 'ready') {
    G.status = 'playing';
    $('#playStart').textContent = '暫停';
    startTimer();
    return true;
  }
  return G.status === 'playing';
}

function onPick(ch, btn) {
  if (G.locked || G.status === 'won' || G.status === 'lost' || G.status === 'paused') return;
  ensurePlaying();
  const i = G.cur.parts.findIndex((p, k) => p === ch && !G.filled[k]);
  if (i < 0) {
    btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
    setTimeout(() => btn.classList.remove('wrong'), 420);
    penalise(`「${ch}」唔屬於呢個字`);
    return;
  }
  G.filled[i] = ch;
  sfx.place();
  paintFrame(G.frame, G.cur.flat.op, G.filled, { placeholder: true });
  const slot = G.frame.querySelector(`.slot[data-i="${i}"]`);
  if (slot) { slot.classList.add('pop'); G.fx?.burstAt(slot, 8, 'ink'); }
  syncTray();
  if (G.filled.every(Boolean)) completeChar();
}

function onOption(opt, btn) {
  if (G.locked || G.status === 'won' || G.status === 'lost' || G.status === 'paused') return;
  ensurePlaying();
  if (opt.ch === G.cur.ch) {
    btn.classList.add('right');
    completeChar();
  } else {
    btn.classList.add('wrong');
    setTimeout(() => btn.classList.remove('wrong'), 450);
    penalise(`「${opt.ch}」唔係呢堆部件砌成嘅字`);
  }
}

function penalise(msg) {
  G.wrong += 1; G.combo = 0;
  G.lives -= 1;
  if (G.timeMax) G.time = Math.max(0, G.time - 5);
  sfx.wrong();
  paintHUD();
  const sp = $('#hudHearts').children[G.lives];
  if (sp) { sp.classList.add('hit'); G.fx?.burstAt(sp, 12, 'ink'); }
  toast(`${msg}　−1 ♥${G.timeMax ? ' · −5 秒' : ''}`, 'err', 1900);
  if (G.lives <= 0) lose('心心用晒');
  else if (G.timeMax && G.time <= 0) lose('時間到');
}

function completeChar() {
  G.locked = true;
  const c = G.cur;
  const mult = 1 + Math.min(G.combo, 10) * .2;
  const timeBonus = G.timeMax ? Math.round(G.time / G.timeMax * 40) : 20;
  const gain = Math.round((100 + timeBonus) * mult);
  G.score += gain; G.combo += 1; G.correct += 1;
  G.bestCombo = Math.max(G.bestCombo, G.combo);
  sfx.right();
  showReal(G.frame, c.ch);
  G.fx?.burstAt(G.frame, 34, 'confetti');
  setTimeout(() => { sfx.stamp(); stampSeal(G.frame, '識'); }, 300);
  const stamps = db.get().stamps;
  if (!stamps.includes(c.ch)) { db.set({ stamps: [...stamps, c.ch] }); renderStamps(); }
  $('#playMeta').innerHTML = `
    <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
      <span class="han" style="font-size:34px;color:var(--qing)">${esc(c.ch)}</span>
      <span class="mono" style="color:var(--huang);font-size:15px">${esc(c.py)}</span>
      ${c.jyut ? `<span class="tag dian">粵 ${esc(c.jyut)}</span>` : ''}
      <span class="tag qing">+${gain}</span>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
      ${c.words.map((w) => `<span class="chip static"><span class="han">${esc(w)}</span></span>`).join('')}
    </div>
    <div class="dim" style="font-size:12px;margin-top:6px">部件：${c.parts.map((p) => esc(p)).join(' + ')}　·　${esc(c.gloss)}</div>`;
  paintHUD(); flash('#hudScore'); flash('#hudCombo');
  setTimeout(() => {
    if (G.status === 'lost') return;
    G.idx += 1;
    if (G.idx >= G.queue.length) win();
    else { loadChar(); paintBoard(); }
  }, 1500);
}

function stars() {
  if (G.wrong === 0) return 3;
  if (G.wrong <= 2) return 2;
  return 1;
}

function win() {
  G.status = 'won'; stopTimer();
  const s = stars();
  const best = db.get().best;
  const prev = best[G.diff] || 0;
  if (G.score > prev) db.set({ best: { ...best, [G.diff]: G.score } });
  sfx.level();
  const shell = $('.game-shell');
  if (shell) G.fx?.spawn(shell.clientWidth / 2, shell.clientHeight / 2, 60, 'confetti');
  paintHUD();
  const grows = Math.min(cfg().maxParts, G.level + 2) > Math.min(cfg().maxParts, G.level + 1);
  renderDone();
  openModal(`
    <div class="eyebrow">Wave ${G.level} cleared</div>
    <h2>過關！砌好 ${G.correct} 個字</h2>
    <div class="stars">${'★'.repeat(s)}<span class="off">${'★'.repeat(3 - s)}</span></div>
    <div class="game-over-stats">
      <div class="stat"><div class="v">${G.score}</div><div class="k">本關分數</div></div>
      <div class="stat q"><div class="v">${G.bestCombo}</div><div class="k">最高連擊</div></div>
      <div class="stat z"><div class="v">${G.wrong}</div><div class="k">揀錯次數</div></div>
      <div class="stat d"><div class="v">${G.timeMax ? G.time + 's' : '∞'}</div><div class="k">剩餘時間</div></div>
    </div>
    ${G.score > prev ? `<div class="chip static" style="border-color:var(--huang);color:var(--huang)">新紀錄！舊紀錄 ${prev}</div>` : ''}
    <div class="hr"></div>
    <div style="display:flex;gap:9px;flex-wrap:wrap">
      <button class="btn primary" id="winNext">${grows ? '下一關（部件更多）' : '下一關（新字題）'}</button>
      <button class="btn" id="winAgain">重玩本關</button>
      <button class="btn ghost" id="winClose">返去睇印章</button>
    </div>`, (root) => {
    root.querySelector('#winNext').addEventListener('click', () => {
      closeModal(); G.level += 1; newWave(true); G.status = 'playing'; $('#playStart').textContent = '暫停'; startTimer();
    });
    root.querySelector('#winAgain').addEventListener('click', () => { closeModal(); newWave(true); });
    root.querySelector('#winClose').addEventListener('click', closeModal);
  });
}

function lose(reason) {
  if (G.status === 'lost') return;
  G.status = 'lost'; stopTimer(); G.locked = true;
  sfx.lose(); paintHUD();
  const best = db.get().best;
  if (G.score > (best[G.diff] || 0)) db.set({ best: { ...best, [G.diff]: G.score } });
  openModal(`
    <div class="eyebrow" style="color:var(--danger)">Game over</div>
    <h2>${esc(reason)}</h2>
    <p class="dim" style="margin:0 0 6px">第 ${G.level} 關，砌好咗 ${G.correct} / ${WAVE} 個字。錯咗嘅部件可以再練。</p>
    <div class="game-over-stats">
      <div class="stat"><div class="v">${G.score}</div><div class="k">本關分數</div></div>
      <div class="stat q"><div class="v">${G.bestCombo}</div><div class="k">最高連擊</div></div>
    </div>
    <div class="hr"></div>
    <div style="display:flex;gap:9px;flex-wrap:wrap">
      <button class="btn primary" id="loseRetry">再試一次</button>
      <button class="btn" id="loseEasy">轉幼班（不計時）</button>
      <button class="btn ghost" id="loseClose">關閉</button>
    </div>`, (root) => {
    root.querySelector('#loseRetry').addEventListener('click', () => { closeModal(); newWave(true); });
    root.querySelector('#loseEasy').addEventListener('click', () => {
      closeModal(); G.diff = 'junior';
      document.querySelectorAll('#playDiff button').forEach((b) => b.classList.toggle('on', b.dataset.d === 'junior'));
      newWave(); paintBoard();
    });
    root.querySelector('#loseClose').addEventListener('click', closeModal);
  });
}

function useHint() {
  if (G.hints <= 0 || G.locked) return;
  ensurePlaying();
  G.hints -= 1; G.score = Math.max(0, G.score - 50);
  if (G.mode === 'split') {
    const i = G.filled.findIndex((x) => !x);
    if (i < 0) return;
    const ch = G.cur.parts[i];
    G.filled[i] = ch;
    paintFrame(G.frame, G.cur.flat.op, G.filled, { placeholder: true });
    const slot = G.frame.querySelector(`.slot[data-i="${i}"]`);
    if (slot) slot.classList.add('pop');
    const tile = document.querySelector(`#playTray .tile[data-ch="${CSS.escape(ch)}"]`);
    if (tile) { tile.classList.add('hinted'); setTimeout(() => tile.classList.remove('hinted'), 2000); }
    syncTray();
    toast(`提示：第 ${i + 1} 格係「${ch}」（${PART_MAP.get(ch)?.name || ''}）　−50 分`, 'warn');
    if (G.filled.every(Boolean)) completeChar();
  } else {
    const btn = [...document.querySelectorAll('#playOpts .opt')].find((b) => b.textContent === G.cur.ch);
    if (btn) { btn.style.outline = '3px solid var(--huang)'; btn.style.outlineOffset = '3px'; setTimeout(() => { btn.style.outline = ''; }, 2200); }
    toast(`提示：讀音 ${G.cur.py}　−50 分`, 'warn');
  }
  sfx.swap(); paintHUD();
}

function renderStamps() {
  const s = db.get().stamps;
  $('#railStamps').textContent = s.length;
  const box = $('#stampBook');
  $('#stampCount').textContent = `${s.length} / ${ALL.length}`;
  if (!s.length) {
    box.innerHTML = '<div class="empty" style="padding:18px"><b>印章簿係空嘅</b>每砌好一個字就蓋一個印。儲落嚟可以睇到小朋友識咗幾多字形。</div>';
    return;
  }
  box.innerHTML = `<div class="stamp-book">${s.map((ch, i) =>
    `<button class="stamp" data-stamp="${esc(ch)}" title="${esc(CHAR_MAP.get(ch)?.py || '')}" style="animation-delay:${Math.min(i * 12, 400)}ms">${esc(ch)}</button>`).join('')}</div>`;
  box.querySelectorAll('[data-stamp]').forEach((b) => b.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: b.dataset.stamp } }));
  }));
}

function $$(s) { return [...document.querySelectorAll(s)]; }

export function mountPlay(root) {
  root.innerHTML = `
    <div class="view-head">
      <div style="flex:1;min-width:260px">
        <div class="eyebrow">Play · 部件闖關</div>
        <h1>見到個字，<em>搵返學過嘅部件</em></h1>
        <p>一關六個字。撳啱部件會即刻嵌入米字格，砌好就蓋印揭讀音。幼班不計時，適合初次接觸；高班部件多、時間緊。</p>
      </div>
    </div>

    <div class="panel" style="margin-bottom:14px">
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end">
        <div>
          <label class="lbl">玩法</label>
          <div class="seg" id="playMode">
            <button data-m="split" class="on">拆字：揀部件</button>
            <button data-m="build">砌字：揀字</button>
          </div>
        </div>
        <div>
          <label class="lbl">難度</label>
          <div class="seg" id="playDiff">
            ${Object.entries(DIFF).map(([k, v]) => `<button data-d="${k}" class="${k === 'mid' ? 'on' : ''}" title="${v.note}">${v.label}</button>`).join('')}
          </div>
        </div>
        <div style="flex:1"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn primary" id="playStart">開始闖關</button>
          <button class="btn" id="playHint">提示 <span class="mono" id="hudHints">3</span></button>
          <button class="btn ghost" id="playRestart">重新開始</button>
        </div>
      </div>
      <div class="dim" style="font-size:11.5px;margin-top:9px" id="diffNote"></div>
    </div>

    <div class="game-shell">
      <div class="hud">
        <div class="hud-cell score"><span class="k">Score</span><span class="v" id="hudScore">0</span></div>
        <div class="hud-cell combo"><span class="k">Combo</span><span class="v" id="hudCombo">×1.0</span></div>
        <div class="hud-cell level"><span class="k">Wave</span><span class="v" id="hudLevel">1-1</span></div>
        <div class="hud-cell time"><span class="k">Time</span><span class="v" id="hudTime">∞</span></div>
        <div class="timebar"><i id="timeBar" style="width:100%"></i></div>
        <div class="hud-cell"><span class="k">Lives</span><span class="hearts" id="hudHearts"></span></div>
      </div>
      <div class="play-grid">
        <div class="panel target-card">
          <div class="panel-title"><b>題目</b><span class="dim mono">${WAVE} 字一關</span></div>
          <div id="playFrameHost"></div>
          <div class="target-meta" id="playMeta"></div>
          <div class="progress-dots">${Array.from({ length: WAVE }, () => '<i></i>').join('')}</div>
        </div>
        <div class="panel" id="playRight"></div>
      </div>
      <canvas id="fx"></canvas>
    </div>

    <div class="panel" style="margin-top:16px">
      <div class="panel-title"><b>印章簿</b><span id="stampCount" class="mono dim"></span></div>
      <div id="stampBook"></div>
      <div class="hr"></div>
      <div class="stat-row">
        ${Object.entries(DIFF).map(([k, v]) => `<div class="stat"><div class="v" data-best="${k}">0</div><div class="k">${v.label}最佳分數</div></div>`).join('')}
      </div>
    </div>`;

  G.fx = makeFX($('#fx'));

  $$('#playMode button').forEach((b) => b.addEventListener('click', () => {
    G.mode = b.dataset.m;
    $$('#playMode button').forEach((x) => x.classList.toggle('on', x === b));
    newWave(true); sfx.tap();
  }));
  $$('#playDiff button').forEach((b) => b.addEventListener('click', () => {
    G.diff = b.dataset.d;
    $$('#playDiff button').forEach((x) => x.classList.toggle('on', x === b));
    newWave(); sfx.tap();
  }));
  $('#playStart').addEventListener('click', () => {
    if (G.status === 'playing') {
      G.status = 'paused'; stopTimer(); $('#playStart').textContent = '繼續';
      toast('已暫停。再撳一下繼續。', 'warn');
    } else if (G.status === 'paused') {
      G.status = 'playing'; startTimer(); $('#playStart').textContent = '暫停';
    } else if (G.status === 'won' || G.status === 'lost') {
      newWave(true); G.status = 'playing'; $('#playStart').textContent = '暫停'; startTimer();
    } else {
      G.status = 'playing'; $('#playStart').textContent = '暫停'; startTimer(); sfx.tap();
    }
  });
  $('#playHint').addEventListener('click', useHint);
  $('#playRestart').addEventListener('click', () => { newWave(); sfx.swap(); toast('由第一關重新開始。', 'ok'); });

  newWave();
  renderStamps();
  paintBest();
  document.addEventListener('db:change', paintBest);
}

function paintBest() {
  const best = db.get().best;
  document.querySelectorAll('[data-best]').forEach((n) => { n.textContent = best[n.dataset.best] || 0; });
  $('#railBest').textContent = Math.max(0, ...Object.values(best).map(Number), 0);
  $('#diffNote').textContent = `而家：${DIFF[G.diff].label} · ${DIFF[G.diff].note} · ${cfg().lives} 個心心 · ${cfg().hints} 次提示`;
}

export function playSuspend() {
  if (G.status === 'playing') {
    G.status = 'paused'; stopTimer();
    const b = $('#playStart'); if (b) b.textContent = '繼續';
  }
}
export function playCleanup() { stopTimer(); G.fx?.clear(); }