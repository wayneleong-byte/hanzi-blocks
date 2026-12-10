import { PARTS, USAGE } from './data.js';
import { $, el, esc, sfx } from './core.js';
import { partDrawer } from './analyze.js';

let query = '', filter = 'all', sort = 'usage';

const SORTS = {
  usage: { label: '重用次數', fn: (a, b) => count(b) - count(a) },
  glyph: { label: '部件筆畫序', fn: (a, b) => PARTS.indexOf(a) - PARTS.indexOf(b) },
  py: { label: '讀音', fn: (a, b) => a.py.localeCompare(b.py) },
};
function count(p) { return (USAGE.get(p.ch) || []).length; }

function render() {
  const q = query.trim().toLowerCase();
  let list = PARTS.filter((p) => {
    if (filter === 'char' && !p.standalone) return false;
    if (filter === 'rad' && p.standalone) return false;
    if (filter === 'supp' && !p.supplement) return false;
    if (!q) return true;
    return p.ch.includes(q) || p.name.toLowerCase().includes(q) || p.py.toLowerCase().includes(q);
  });
  list = [...list].sort(SORTS[sort].fn);
  const max = Math.max(...PARTS.map(count), 1);
  const grid = $('#atlasGrid');
  grid.innerHTML = '';
  $('#atlasCount').textContent = `${list.length} 個部件`;
  if (!list.length) {
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><b>搵唔到部件</b>試吓「木」、「三點水」或者 mù。</div>';
    return;
  }
  list.forEach((p) => {
    const n = count(p);
    const card = el('button', 'pcard');
    card.type = 'button';
    card.innerHTML = `<div class="g">${esc(p.ch)}</div>
      <div class="n">${esc(p.name)}</div>
      <div class="b">${esc(p.py)} · ${n} 字</div>
      <div class="bar"><i style="width:${(n / max) * 100}%"></i></div>
      <div style="position:absolute;top:7px;right:7px;display:flex;gap:3px">
        ${p.standalone ? '<span class="tag qing" style="font-size:8px;padding:1px 4px">成字</span>' : '<span class="tag mute" style="font-size:8px;padding:1px 4px">偏旁</span>'}
        ${p.supplement ? '<span class="tag dian" style="font-size:8px;padding:1px 4px">補</span>' : ''}
      </div>`;
    card.addEventListener('click', () => partDrawer(p.ch));
    grid.appendChild(card);
  });
}

function chart() {
  const top = [...PARTS].sort((a, b) => count(b) - count(a)).slice(0, 16);
  const max = Math.max(...top.map(count), 1);
  const W = 720, H = 260, pad = 34, bw = (W - pad * 2) / top.length;
  const hues = ['#FF4A2B', '#FFB020', '#23D9A4', '#4C8DFF', '#FF3D8A', '#FF7A54'];
  const bars = top.map((p, i) => {
    const h = (count(p) / max) * (H - 66);
    const x = pad + i * bw, y = H - 34 - h;
    const c = hues[i % hues.length];
    return `<g>
      <rect x="${x + 3}" y="${y}" width="${bw - 6}" height="${h}" rx="3" fill="${c}" opacity=".82"/>
      <rect x="${x + 3}" y="${y}" width="${bw - 6}" height="${Math.min(h, 5)}" rx="2.5" fill="#F3E8D2" opacity=".5"/>
      <text class="lab" x="${x + bw / 2}" y="${y - 8}" text-anchor="middle" fill="${c}">${esc(p.ch)}</text>
      <text x="${x + bw / 2}" y="${H - 18}" text-anchor="middle">${count(p)}</text>
      <text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" style="font-size:8px">${esc(p.name.slice(0, 3))}</text>
    </g>`;
  }).join('');
  $('#atlasChart').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="部件重用次數排行">
    <line x1="${pad}" y1="${H - 34}" x2="${W - pad}" y2="${H - 34}" stroke="rgba(243,232,210,.2)"/>
    ${bars}</svg>
    <div class="legend">${top.slice(0, 6).map((p, i) => `<span><i style="background:${hues[i]}"></i>${esc(p.ch)} ${esc(p.name)}</span>`).join('')}
    <span class="dim">· 每條柱直接標咗部件同次數，唔使靠顏色分辨</span></div>`;
}

export function mountAtlas(root) {
  const standalone = PARTS.filter((p) => p.standalone).length;
  root.innerHTML = `
    <div class="view-head">
      <div style="flex:1;min-width:260px">
        <div class="eyebrow">Atlas · 部件圖鑑</div>
        <h1>88 個部件，<em>邊個最值得早啲教</em></h1>
        <p>照錄原文部件表，另補訂「衤」。重用次數越高，代表教識呢個部件之後，小朋友喺越多新字入面認得佢。</p>
      </div>
      <div class="stat-row" style="min-width:260px">
        <div class="stat z"><div class="v">${PARTS.length}</div><div class="k">部件總數（含補訂）</div></div>
        <div class="stat q"><div class="v">${standalone}</div><div class="k">本身可以成字</div></div>
        <div class="stat d"><div class="v">${PARTS.length - standalone}</div><div class="k">純偏旁</div></div>
      </div>
    </div>
    <div class="panel" style="margin-bottom:16px">
      <div class="panel-title"><b>重用排行</b><span class="dim mono">教具收錄字形之中，含此部件嘅字數</span></div>
      <div id="atlasChart"></div>
    </div>
    <div class="panel">
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;align-items:center">
        <input class="field" id="atlasSearch" style="flex:1;min-width:160px" placeholder="搜尋部件、名稱或讀音" aria-label="搜尋部件">
        <div class="seg" id="atlasFilter">
          <button data-f="all" class="on">全部</button>
          <button data-f="char">成字</button>
          <button data-f="rad">偏旁</button>
          <button data-f="supp">補訂</button>
        </div>
        <select class="field" id="atlasSort" style="width:auto" aria-label="排序方式">
          ${Object.entries(SORTS).map(([k, v]) => `<option value="${k}">排序：${v.label}</option>`).join('')}
        </select>
        <span class="mono dim" id="atlasCount"></span>
      </div>
      <div class="card-grid" id="atlasGrid"></div>
      <div class="hr"></div>
      <div class="dim" style="font-size:12px">撳任何一個部件，會列出佢喺教具內出現嘅全部字，同埋課文常見但整字未全拆嘅字。</div>
    </div>`;

  $('#atlasSearch').addEventListener('input', (e) => { query = e.target.value; render(); });
  document.querySelectorAll('#atlasFilter button').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f;
    document.querySelectorAll('#atlasFilter button').forEach((x) => x.classList.toggle('on', x === b));
    render(); sfx.tap();
  }));
  $('#atlasSort').addEventListener('change', (e) => { sort = e.target.value; render(); sfx.tap(); });
  chart();
  render();
}