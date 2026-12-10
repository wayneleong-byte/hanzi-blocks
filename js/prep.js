import { ALL, PARTS, CHAR_MAP, productivity } from './data.js';
import { $, el, esc, sfx, toast, db, openModal, closeModal } from './core.js';

let basket = [];
let query = '', filter = 'all', sort = 'prod';
let dragIdx = -1;

const SORTS = {
  prod: { label: '部件生產力', fn: (a, b) => productivity(b.ch) - productivity(a.ch) },
  parts: { label: '部件數（少至多）', fn: (a, b) => a.parts.length - b.parts.length },
  key: { label: '42 關鍵字優先', fn: (a, b) => (b.kind === 'key') - (a.kind === 'key') },
  py: { label: '讀音', fn: (a, b) => a.py.localeCompare(b.py) },
};

function covered() {
  const s = new Set();
  basket.forEach((ch) => CHAR_MAP.get(ch)?.parts.forEach((p) => s.add(p)));
  return s;
}

function renderPicker() {
  const q = query.trim().toLowerCase();
  let list = ALL.filter((c) => {
    if (filter === 'key' && c.kind !== 'key') return false;
    if (filter === 'combo' && c.kind !== 'combo') return false;
    if (!q) return true;
    return c.ch.includes(q) || c.py.toLowerCase().includes(q) || c.gloss.includes(q)
      || c.words.some((w) => w.includes(q)) || c.parts.some((p) => p.includes(q));
  });
  list = [...list].sort(SORTS[sort].fn).slice(0, 120);
  const box = $('#prepPicker');
  $('#prepPickCount').textContent = `${list.length} 個字`;
  if (!list.length) { box.innerHTML = '<div class="empty"><b>搵唔到字</b>試吓字、詞語、讀音或者部件，例如「木」。</div>'; return; }
  box.innerHTML = '';
  list.forEach((c) => {
    const inB = basket.includes(c.ch);
    const row = el('div', 'row');
    row.innerHTML = `<span class="g">${esc(c.ch)}</span>
      <span class="m"><b>${esc(c.words.join(' · '))}</b>
        <small>${esc(c.py)} · ${c.parts.map((p) => esc(p)).join('＋')} · ${esc(c.gloss)}</small></span>
      <span class="r" title="部件生產力">${productivity(c.ch)}</span>`;
    const btn = el('button', `btn sm ${inB ? 'jade' : 'ghost'}`, inB ? '已選' : '加入');
    btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(c.ch); });
    row.appendChild(btn);
    row.addEventListener('click', () => document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: c.ch } })));
    box.appendChild(row);
  });
}

function toggle(ch) {
  if (basket.includes(ch)) { basket = basket.filter((x) => x !== ch); sfx.swap(); }
  else { basket.push(ch); sfx.place(); }
  renderBasket(); renderPicker();
}

function renderBasket() {
  const box = $('#prepBasket');
  $('#prepBasketCount').textContent = `${basket.length} 個字`;
  if (!basket.length) {
    box.innerHTML = '<div class="empty" style="padding:20px"><b>教案仲係空嘅</b>喺左邊揀字加入。系統會即刻計部件覆蓋，同建議下一課教乜。</div>';
  } else {
    box.innerHTML = '';
    basket.forEach((ch, i) => {
      const c = CHAR_MAP.get(ch);
      const row = el('div', 'row');
      row.draggable = true;
      row.dataset.i = i;
      row.style.cursor = 'grab';
      row.innerHTML = `<span class="mono dim" style="width:18px;font-size:11px">${i + 1}</span>
        <span class="g">${esc(ch)}</span>
        <span class="m"><b>${esc(c.words[0])}</b><small>${c.parts.map((p) => esc(p)).join('＋')}</small></span>`;
      const up = el('button', 'btn sm ghost', '↑');
      up.title = '上移';
      up.addEventListener('click', (e) => { e.stopPropagation(); if (i > 0) { [basket[i - 1], basket[i]] = [basket[i], basket[i - 1]]; renderBasket(); sfx.swap(); } });
      const del = el('button', 'btn sm ghost', '✕');
      del.title = '移除';
      del.addEventListener('click', (e) => { e.stopPropagation(); toggle(ch); });
      row.append(up, del);
      row.addEventListener('dragstart', () => { dragIdx = i; row.style.opacity = '.4'; });
      row.addEventListener('dragend', () => { dragIdx = -1; row.style.opacity = ''; });
      row.addEventListener('dragover', (e) => { e.preventDefault(); row.style.borderColor = 'var(--huang)'; });
      row.addEventListener('dragleave', () => { row.style.borderColor = ''; });
      row.addEventListener('drop', (e) => {
        e.preventDefault(); row.style.borderColor = '';
        if (dragIdx < 0 || dragIdx === i) return;
        const [m] = basket.splice(dragIdx, 1);
        basket.splice(i, 0, m);
        renderBasket(); sfx.swap();
      });
      box.appendChild(row);
    });
  }
  const cov = covered();
  $('#prepCoverage').innerHTML = PARTS.map((p) =>
    `<div class="cov ${cov.has(p.ch) ? 'hit' : ''}" title="${esc(p.name)}">${esc(p.ch)}</div>`).join('');
  $('#prepCovStat').textContent = `${cov.size} / ${PARTS.length}`;
  $('#prepCovBar').style.width = `${(cov.size / PARTS.length) * 100}%`;
  renderSuggest();
  renderScatter();
  $('#prepPrint').disabled = !basket.length;
  $('#prepCsv').disabled = !basket.length;
  $('#prepSave').disabled = !basket.length;
}

function renderSuggest() {
  const cov = covered();
  const box = $('#prepSuggest');
  if (!basket.length) {
    box.innerHTML = '<div class="dim" style="font-size:12.5px">揀咗字之後，呢度會建議下一課教乜，令小朋友可以重用已經學過嘅部件。</div>';
    return;
  }
  const cand = ALL.filter((c) => !basket.includes(c.ch)).map((c) => {
    const uniq = [...new Set(c.parts)];
    const reuse = uniq.filter((p) => cov.has(p)).length;
    const fresh = uniq.length - reuse;
    return { c, reuse, fresh, score: reuse * 3 - fresh * 1.2 + productivity(c.ch) * .04 };
  }).sort((a, b) => b.score - a.score).slice(0, 6);
  box.innerHTML = `<div class="rowlist">${cand.map(({ c, reuse, fresh }) => `
    <div class="row" data-sug="${esc(c.ch)}">
      <span class="g">${esc(c.ch)}</span>
      <span class="m"><b>${esc(c.words[0])}</b>
        <small>重用 ${reuse} 個學過嘅部件${fresh ? ` · 新學 ${fresh} 個` : ' · 全部學過'}</small></span>
      <span class="r">${c.parts.map((p) => esc(p)).join('')}</span>
    </div>`).join('')}</div>`;
  box.querySelectorAll('[data-sug]').forEach((r) => r.addEventListener('click', () => toggle(r.dataset.sug)));
}

function renderScatter() {
  const host = $('#prepScatter');
  const pts = basket.map((ch) => CHAR_MAP.get(ch)).filter(Boolean);
  const W = 640, H = 240, pad = 40;
  if (!pts.length) {
    host.innerHTML = '<div class="empty" style="padding:20px"><b>未有數據</b>加入字之後，呢度會畫出「部件數 × 生產力」分佈：右下角嘅字（部件少、帶出多）最值得早啲教。</div>';
    return;
  }
  const maxP = Math.max(4, ...pts.map((c) => c.parts.length));
  const maxR = Math.max(10, ...pts.map((c) => productivity(c.ch)));
  const X = (n) => pad + (n / maxP) * (W - pad * 2);
  const Y = (n) => H - pad - (n / maxR) * (H - pad * 2);
  const hues = ['#FF4A2B', '#FFB020', '#23D9A4', '#4C8DFF', '#FF3D8A', '#FF7A54', '#2BD9C4', '#B98CFF'];
  host.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="部件數與生產力分佈">
    <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="rgba(243,232,210,.2)"/>
    <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${H - pad}" stroke="rgba(243,232,210,.2)"/>
    <text x="${W - pad}" y="${H - 12}" text-anchor="end">部件數 →</text>
    <text x="${pad - 8}" y="${pad - 12}">↑ 生產力</text>
    ${pts.map((c, i) => {
      const x = X(c.parts.length), y = Y(productivity(c.ch)), col = hues[i % hues.length];
      return `<g><circle cx="${x}" cy="${y}" r="13" fill="${col}" opacity=".22"/>
        <circle cx="${x}" cy="${y}" r="5" fill="${col}"/>
        <text class="lab" x="${x}" y="${y - 16}" text-anchor="middle" fill="${col}">${esc(c.ch)}</text>
        <text x="${x}" y="${y + 24}" text-anchor="middle">${productivity(c.ch)}</text></g>`;
    }).join('')}
  </svg>
  <div class="legend">${pts.slice(0, 8).map((c, i) => `<span><i style="background:${hues[i % hues.length]}"></i>${esc(c.ch)}（${c.parts.length} 件 · 帶出 ${productivity(c.ch)}）</span>`).join('')}</div>`;
}

function worksheet() {
  const area = $('#print-area');
  const grid = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <g stroke="#C0392B" stroke-width=".7" stroke-dasharray="4 4" fill="none" opacity=".7">
      <line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/>
      <line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></g></svg>`;
  area.innerHTML = `
    <div class="ws-head">
      <h1>漢字積木 · 部件工作紙</h1>
      <p>姓名：____________　班別：______　日期：__________　　共 ${basket.length} 題</p>
      <p>指示：先喺米字格寫出個字，再喺下面空格填返佢嘅部件，最後用詞語造一句。</p>
    </div>
    ${basket.map((ch, i) => {
      const c = CHAR_MAP.get(ch);
      return `<div class="ws-item">
        <div class="ws-grid">${grid}<div class="g">${esc(ch)}</div></div>
        <div class="ws-info">
          <b>${i + 1}. ${esc(c.words.join('、'))}</b>　<span style="color:#666">${esc(c.py)}</span>
          <div style="color:#444;margin-top:2px">意思：${esc(c.gloss)}　·　結構：${esc(c.flat ? c.flat.op : '')}</div>
          <div class="ws-parts">${c.parts.map(() => '<span class="ws-blank"></span>').join('')}
            <span style="border:none;width:auto;font-size:12px;color:#666;align-self:center">（${c.parts.length} 個部件）</span></div>
          <div class="ws-line"></div>
        </div>
      </div>`;
    }).join('')}
    <div style="margin-top:20px;border-top:1px solid #999;padding-top:8px;font-size:11px;color:#666">
      部件表依據黃沛榮（2003）《漢字教學的理論與實踐》，樂學書局，頁 102–112。
    </div>`;
  window.print();
}

function exportCSV() {
  const rows = [['次序', '字', '拼音', '粵拼', '部件', '部件數', '結構', '釋義', '詞語', '部件生產力']];
  basket.forEach((ch, i) => {
    const c = CHAR_MAP.get(ch);
    rows.push([i + 1, c.ch, c.py, c.jyut || '', c.parts.join(' '), c.parts.length,
      c.flat ? c.flat.op : '', c.gloss, c.words.join(' / '), productivity(c.ch)]);
  });
  const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = el('a');
  a.href = url; a.download = `漢字積木教案_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('已匯出 CSV 教案清單。', 'ok');
}

function renderPlans() {
  const plans = db.get().plans;
  const box = $('#prepPlans');
  if (!plans.length) {
    box.innerHTML = '<div class="dim" style="font-size:12.5px">未儲存過教案。砌好一份字單之後撳「儲存教案」，下次可以直接載入。</div>';
    return;
  }
  box.innerHTML = `<div class="rowlist">${plans.map((p, i) => `
    <div class="row">
      <span class="g han">${esc(p.chars[0] || '·')}</span>
      <span class="m"><b>${esc(p.name)}</b><small>${p.chars.length} 個字 · ${esc(p.date)} · ${p.chars.map((c) => esc(c)).join(' ')}</small></span>
      <button class="btn sm" data-load="${i}">載入</button>
      <button class="btn sm ghost" data-del="${i}">刪除</button>
    </div>`).join('')}</div>`;
  box.querySelectorAll('[data-load]').forEach((b) => b.addEventListener('click', () => {
    basket = [...plans[+b.dataset.load].chars];
    renderBasket(); renderPicker(); sfx.place();
    toast(`已載入「${plans[+b.dataset.load].name}」`, 'ok');
  }));
  box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.del;
    const prev = db.get().plans;
    const removed = prev[i];
    db.set({ plans: prev.filter((_, k) => k !== i) });
    renderPlans();
    toast(`已刪除「${removed.name}」`, 'warn', 5000);
    const t = $('#toasts .toast:last-child');
    if (t) {
      const u = el('button', 'btn sm ghost', '復原');
      u.style.marginLeft = '8px';
      u.addEventListener('click', () => { db.set({ plans: prev }); renderPlans(); t.remove(); toast('已復原教案', 'ok'); });
      t.appendChild(u);
    }
  }));
}

function savePlan() {
  openModal(`<h2>儲存教案</h2>
    <p class="dim" style="margin:0 0 12px">呢份字單有 ${basket.length} 個字：${basket.map((c) => esc(c)).join(' ')}</p>
    <label class="lbl">教案名稱</label>
    <input class="field" id="planName" value="第 ${db.get().plans.length + 1} 課 · ${basket.slice(0, 3).join('')}" maxlength="30">
    <div class="hr"></div>
    <div style="display:flex;gap:9px"><button class="btn primary" id="planOk">儲存</button>
    <button class="btn ghost" id="planNo">取消</button></div>`, (root) => {
    const save = () => {
      const name = root.querySelector('#planName').value.trim() || '未命名教案';
      db.set({ plans: [...db.get().plans, { name, chars: [...basket], date: new Date().toLocaleDateString('zh-Hant') }] });
      closeModal(); renderPlans(); sfx.stamp(); toast(`已儲存「${name}」`, 'ok');
    };
    root.querySelector('#planOk').addEventListener('click', save);
    root.querySelector('#planNo').addEventListener('click', closeModal);
    root.querySelector('#planName').addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    setTimeout(() => root.querySelector('#planName').select(), 60);
  });
}

export function mountPrep(root) {
  root.innerHTML = `
    <div class="view-head">
      <div style="flex:1;min-width:260px">
        <div class="eyebrow">Lesson · 備課地圖</div>
        <h1>揀字編課，<em>令下一課接得住上一課</em></h1>
        <p>黃沛榮建議優先教「本身常用、部件又會再出現」嘅字。呢度幫你計部件覆蓋、排教學次序，同輸出可列印嘅工作紙。</p>
      </div>
    </div>
    <div class="grid split-grid">
      <div class="panel">
        <div class="panel-title"><b>字庫</b><span id="prepPickCount" class="mono dim"></span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <input class="field" id="prepSearch" style="flex:1;min-width:140px" placeholder="搜尋字 / 詞語 / 部件" aria-label="搜尋字">
          <select class="field" id="prepSort" style="width:auto" aria-label="排序">
            ${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}
          </select>
        </div>
        <div class="seg" id="prepFilter" style="margin-bottom:10px">
          <button data-f="all" class="on">全部 ${ALL.length}</button>
          <button data-f="key">42 關鍵字</button>
          <button data-f="combo">組合字</button>
        </div>
        <div class="rowlist" id="prepPicker" style="max-height:560px;overflow-y:auto;padding-right:4px"></div>
      </div>
      <div>
        <div class="panel">
          <div class="panel-title"><b>今課字單</b><span id="prepBasketCount" class="mono dim"></span></div>
          <div class="basket" id="prepBasket"></div>
          <div class="dim" style="font-size:11px;margin-top:8px">可以拖曳排序，或者用 ↑ 調整教學次序。</div>
          <div class="hr"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn primary" id="prepPrint">列印工作紙</button>
            <button class="btn" id="prepSave">儲存教案</button>
            <button class="btn" id="prepCsv">匯出 CSV</button>
            <button class="btn ghost" id="prepClear">清空</button>
          </div>
        </div>
        <div class="panel" style="margin-top:16px">
          <div class="panel-title"><b>部件覆蓋</b><span id="prepCovStat" class="mono dim"></span></div>
          <div class="timebar" style="margin-bottom:10px"><i id="prepCovBar" style="width:0%"></i></div>
          <div class="coverage" id="prepCoverage"></div>
        </div>
        <div class="panel" style="margin-top:16px">
          <div class="panel-title"><b>建議下一課</b><span class="dim mono">重用最多學過部件</span></div>
          <div id="prepSuggest"></div>
        </div>
        <div class="panel" style="margin-top:16px">
          <div class="panel-title"><b>部件數 × 生產力</b><span class="dim mono">右下角最值得早教</span></div>
          <div id="prepScatter"></div>
        </div>
        <div class="panel" style="margin-top:16px">
          <div class="panel-title"><b>已儲存教案</b></div>
          <div id="prepPlans"></div>
        </div>
      </div>
    </div>`;

  $('#prepSearch').addEventListener('input', (e) => { query = e.target.value; renderPicker(); });
  $('#prepSort').addEventListener('change', (e) => { sort = e.target.value; renderPicker(); sfx.tap(); });
  document.querySelectorAll('#prepFilter button').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f;
    document.querySelectorAll('#prepFilter button').forEach((x) => x.classList.toggle('on', x === b));
    renderPicker(); sfx.tap();
  }));
  $('#prepPrint').addEventListener('click', worksheet);
  $('#prepCsv').addEventListener('click', exportCSV);
  $('#prepSave').addEventListener('click', savePlan);
  $('#prepClear').addEventListener('click', () => {
    if (!basket.length) return;
    const prev = [...basket];
    basket = []; renderBasket(); renderPicker();
    toast('已清空字單', 'warn', 5000);
    const t = $('#toasts .toast:last-child');
    if (t) {
      const u = el('button', 'btn sm ghost', '復原');
      u.style.marginLeft = '8px';
      u.addEventListener('click', () => { basket = prev; renderBasket(); renderPicker(); t.remove(); toast('已復原字單', 'ok'); });
      t.appendChild(u);
    }
  });

  basket = ['想', '理', '相', '枝', '村', '林'];
  renderPicker(); renderBasket(); renderPlans();
}