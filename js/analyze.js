import { CHAR_MAP, PART_MAP, PARTS, USAGE, OUTSIDE, RADAR, productivity, ALL, LAYOUT_LABEL } from './data.js';
import { $, el, esc, makeFrame, paintFrame, showReal, hideReal, sfx, db, openDrawer, partName, layoutName } from './core.js';

const CJK = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]|[\uD840-\uD87F][\uDC00-\uDFFF]/g;

function knownParts(ch) {
  const c = CHAR_MAP.get(ch);
  if (c) return { full: true, parts: [...new Set(c.parts)], c };
  const o = OUTSIDE.get(ch);
  if (o) return { full: false, parts: o.filter((p) => PART_MAP.has(p)) };
  return { full: false, parts: [] };
}

function reuseOf(part) {
  const inDB = USAGE.get(part) || [];
  const out = [];
  OUTSIDE.forEach((ps, ch) => { if (ps.includes(part) && !CHAR_MAP.has(ch)) out.push(ch); });
  (RADAR.find((r) => r.part === part)?.chars || []).forEach((ch) => {
    if (!inDB.includes(ch) && !out.includes(ch)) out.push(ch);
  });
  return { inDB, out };
}

export function partDrawer(part) {
  const p = PART_MAP.get(part);
  if (!p) return;
  const { inDB, out } = reuseOf(part);
  const rows = inDB.map((ch) => {
    const c = CHAR_MAP.get(ch);
    return `<button class="row" data-go="${esc(ch)}">
      <span class="g">${esc(ch)}</span>
      <span class="m"><b>${esc(c.words.join(' · '))}</b><small>${esc(c.py)} · ${esc(c.gloss)}</small></span>
      <span class="r">${c.parts.length} 件</span></button>`;
  }).join('');
  openDrawer(`<span style="font-size:34px">${esc(part)}</span> <span style="font-size:14px;color:var(--fg-3)">${esc(p.name)} · ${esc(p.py)}</span>`,
    `<div class="stat-row" style="margin-bottom:14px">
      <div class="stat z"><div class="v">${inDB.length}</div><div class="k">教具內含此部件</div></div>
      <div class="stat d"><div class="v">${out.length}</div><div class="k">課文常見字</div></div>
      <div class="stat q"><div class="v">${p.standalone ? '成字' : '偏旁'}</div><div class="k">${p.standalone ? '本身可以讀' : '唔單獨成字'}</div></div>
    </div>
    ${p.supplement ? '<div class="empty" style="padding:12px;margin-bottom:12px;border-color:rgba(76,141,255,.4)">補訂部件：原文部件表列「礻」，「裡」左旁實為衣字旁，故補入「衤」。</div>' : ''}
    <div class="panel-title"><b>教具收錄（${inDB.length}）</b></div>
    <div class="rowlist">${rows || '<div class="empty">暫無</div>'}</div>
    ${out.length ? `<div class="hr"></div><div class="panel-title"><b>課文常見（部件認得，整字未全拆）</b></div>
      <div style="display:flex;flex-wrap:wrap;gap:7px">${out.map((ch) => `<button class="chip" data-go="${esc(ch)}"><span class="han">${esc(ch)}</span></button>`).join('')}</div>` : ''}
    <div class="hr"></div>
    <button class="btn primary" id="drawerBuild">用「${esc(part)}」去砌字</button>`);
  document.querySelectorAll('#drawerBody [data-go]').forEach((b) => b.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: b.dataset.go } }));
  }));
  $('#drawerBuild').addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'lab', part } }));
  });
  sfx.tap();
}

function charPanel(ch) {
  const info = knownParts(ch);
  const wrap = el('div', 'panel');
  if (info.full) {
    const c = info.c;
    const prod = productivity(ch);
    wrap.innerHTML = `
      <div class="grid split-grid" style="gap:18px">
        <div>
          <div class="panel-title"><b>${esc(layoutName(c.flat.op))}</b><span class="tag zhu">${c.parts.length} 個部件</span></div>
          <div data-frame></div>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
            <button class="btn sm" data-toggle>合字 / 部件</button>
            <button class="btn sm ghost" data-tolab>去砌字台</button>
          </div>
        </div>
        <div>
          <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">
            <span class="han" style="font-size:52px;line-height:1;color:var(--zhu-2)">${esc(ch)}</span>
            <span class="mono" style="font-size:17px;color:var(--huang)">${esc(c.py)}</span>
            ${c.jyut ? `<span class="tag dian">粵 ${esc(c.jyut)}</span>` : ''}
            ${c.kind === 'key' ? '<span class="tag qing">42 關鍵字</span>' : '<span class="tag mute">組合字</span>'}
          </div>
          <p style="margin:8px 0 10px;color:var(--fg-2);font-size:13.5px">${esc(c.gloss)}</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
            ${c.words.map((w) => `<span class="chip static"><span class="han">${esc(w)}</span></span>`).join('')}
          </div>
          <div class="panel-title"><b>拆出嚟嘅部件</b><span class="dim mono">撳一下睇重用</span></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap" data-pills></div>
          <div class="hr"></div>
          <div class="stat-row">
            <div class="stat z"><div class="v">${prod}</div><div class="k">部件生產力（可帶出嘅其他字）</div></div>
            <div class="stat q"><div class="v">${c.parts.length}</div><div class="k">部件數</div></div>
          </div>
          <div class="hr"></div>
          <div class="panel-title"><b>組合路徑</b></div>
          <div class="mono" style="font-size:13px;color:var(--fg-2);word-break:break-all">${esc(c.struct.replace(/([a-z_]+)\(/g, (m, o) => `${LAYOUT_LABEL[o] || o}(`))}</div>
        </div>
      </div>`;
    const host = wrap.querySelector('[data-frame]');
    const f = makeFrame();
    host.appendChild(f);
    paintFrame(f, c.flat.op, c.flat.parts);
    let merged = false;
    wrap.querySelector('[data-toggle]').addEventListener('click', (e) => {
      merged = !merged;
      if (merged) showReal(f, c.ch); else hideReal(f);
      e.target.textContent = merged ? '部件 / 合字' : '合字 / 部件';
      sfx.swap();
    });
    wrap.querySelector('[data-tolab]').addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'lab', ch } }));
    });
    const pills = wrap.querySelector('[data-pills]');
    [...new Set(c.parts)].forEach((p) => {
      const b = el('button', 'part-pill');
      b.type = 'button';
      b.innerHTML = `<span class="g">${esc(p)}</span><span class="n">${esc(partName(p))}</span>`;
      b.addEventListener('click', () => partDrawer(p));
      pills.appendChild(b);
    });
  } else if (info.parts.length) {
    wrap.innerHTML = `
      <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">
        <span class="han" style="font-size:46px;line-height:1;color:var(--huang)">${esc(ch)}</span>
        <span class="tag huang">部分辨認</span>
      </div>
      <p style="color:var(--fg-2);font-size:13.5px;margin:8px 0 12px">
        呢個字未收錄完整拆分（唔能夠全部拆成 88 個部件），但小朋友已經認得下面幾個部分。
        教學時可以問：「邊一部分你見過？」</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap" data-pills></div>`;
    const pills = wrap.querySelector('[data-pills]');
    info.parts.forEach((p) => {
      const b = el('button', 'part-pill');
      b.type = 'button';
      b.innerHTML = `<span class="g">${esc(p)}</span><span class="n">${esc(partName(p))}</span>`;
      b.addEventListener('click', () => partDrawer(p));
      pills.appendChild(b);
    });
  } else {
    const near = ALL.filter((c) => c.words.some((w) => w.includes(ch))).slice(0, 6);
    wrap.innerHTML = `<div class="empty"><b>「${esc(ch)}」未有拆分紀錄</b>
      教具只收錄可以由 88 個部件組成嘅字形。呢個字含有部件表以外嘅結構，暫時拆唔到。
      ${near.length ? `<div style="margin-top:10px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap">
        ${near.map((c) => `<button class="chip" data-go="${esc(c.ch)}"><span class="han">${esc(c.ch)}</span></button>`).join('')}</div>` : ''}
      </div>`;
    wrap.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => analyze(b.dataset.go)));
  }
  return wrap;
}

function analyze(text) {
  const chars = (text.match(CJK) || []).slice(0, 12);
  const box = $('#anaResults');
  box.innerHTML = '';
  if (!chars.length) {
    box.innerHTML = '<div class="empty"><b>輸入一個字或者一組詞語</b>例如「理想」、「海鮮」、「樹枝」。可以一次過拆幾個字。</div>';
    return;
  }
  $('#anaCount').textContent = `${chars.length} 個字`;
  chars.forEach((ch) => box.appendChild(charPanel(ch)));
  const recent = db.get().recent.filter((x) => x !== text);
  db.set({ recent: [text, ...recent].slice(0, 8) });
  renderRecent();
  sfx.place();
}

function renderRecent() {
  const box = $('#anaRecent');
  const r = db.get().recent;
  box.innerHTML = r.length
    ? r.map((t) => `<button class="chip" data-r="${esc(t)}"><span class="han">${esc(t)}</span></button>`).join('')
    : '<span class="dim" style="font-size:12px">未拆過字</span>';
  box.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => {
    $('#anaInput').value = b.dataset.r; analyze(b.dataset.r);
  }));
}

function renderRadar(part) {
  const { inDB, out } = reuseOf(part);
  const all = [...inDB, ...out];
  const box = $('#radarBody');
  const p = PART_MAP.get(part);
  box.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:14px">
      <div class="han" style="font-size:56px;line-height:1;color:var(--zhu-2)">${esc(part)}</div>
      <div>
        <div style="font-size:15px;font-weight:600">${esc(p?.name || '')} <span class="mono dim">${esc(p?.py || '')}</span></div>
        <div class="dim" style="font-size:12.5px">喺 ${all.length} 個字入面再見到佢</div>
      </div>
      <div style="flex:1"></div>
      <button class="btn sm" id="radarDrawer">睇全部</button>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      ${all.map((ch) => {
        const isDB = CHAR_MAP.has(ch);
        return `<button class="chip ${isDB ? '' : 'static'}" data-radar-go="${esc(ch)}" style="${isDB ? '' : 'border-style:dashed'}">
          <span class="han" style="font-size:17px">${esc(ch)}</span>
          ${isDB ? `<span class="mono" style="font-size:9.5px">${esc(CHAR_MAP.get(ch).py)}</span>` : '<span class="mono" style="font-size:9px;color:var(--fg-3)">課文</span>'}
        </button>`;
      }).join('')}
    </div>
    <div class="hr"></div>
    <div class="dim" style="font-size:12px">實線＝教具已收錄完整拆分；虛線＝課文常見字，部件認得但整字未全拆。
      老師可以叫小朋友喺新字入面搵返學過嘅部分。</div>`;
  box.querySelectorAll('[data-radar-go]').forEach((b) => b.addEventListener('click', () => {
    $('#anaInput').value = b.dataset.radarGo;
    analyze(b.dataset.radarGo);
    $('#anaResults').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  $('#radarDrawer').addEventListener('click', () => partDrawer(part));
}

export function mountAnalyze(root) {
  root.innerHTML = `
    <div class="view-head">
      <div style="flex:1;min-width:260px">
        <div class="eyebrow">Analyze · 拆字探測</div>
        <h1>輸入一個字，<em>睇穿佢嘅部件</em></h1>
        <p>支援單字或者成組詞語。拆完可以逐個部件睇「佢仲會喺邊啲字出現」，直接對應課堂上「邊一部分你見過？」嘅提問。</p>
      </div>
    </div>
    <div class="panel" style="margin-bottom:16px">
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <input class="field" id="anaInput" style="flex:1;min-width:200px;font-size:19px;font-family:var(--ff-han);padding:12px 14px"
          placeholder="輸入字或詞語，例如：理想" aria-label="輸入要拆嘅字" maxlength="24">
        <button class="btn primary" id="anaGo" style="padding:12px 22px;font-size:15px">拆開</button>
      </div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px;align-items:center">
        <span class="dim mono" style="font-size:10px;letter-spacing:.16em">示範</span>
        ${['理想', '海鮮', '姓名', '算盤', '樹枝', '眼睛', '開門', '提防'].map((w) => `<button class="chip" data-demo="${esc(w)}"><span class="han">${esc(w)}</span></button>`).join('')}
      </div>
      <div class="hr"></div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center">
        <span class="dim mono" style="font-size:10px;letter-spacing:.16em">最近</span>
        <span id="anaRecent" style="display:flex;gap:7px;flex-wrap:wrap"></span>
      </div>
    </div>
    <div class="panel-title" style="margin-bottom:8px"><b>拆分結果</b><span id="anaCount" class="mono dim"></span></div>
    <div id="anaResults" class="grid" style="gap:14px;margin-bottom:20px"></div>
    <div class="panel">
      <div class="panel-title"><b>部件雷達</b><span class="dim mono">一個部件，帶出成串字</span></div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px" id="radarTabs"></div>
      <div id="radarBody"></div>
    </div>`;

  const go = () => analyze($('#anaInput').value.trim());
  $('#anaGo').addEventListener('click', go);
  $('#anaInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  root.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
    $('#anaInput').value = b.dataset.demo; analyze(b.dataset.demo);
  }));

  const tabs = $('#radarTabs');
  const hot = PARTS.map((p) => ({ p, n: (USAGE.get(p.ch) || []).length })).sort((a, b) => b.n - a.n).slice(0, 14);
  hot.forEach(({ p, n }, i) => {
    const b = el('button', `chip${i === 0 ? ' on' : ''}`);
    b.type = 'button';
    b.innerHTML = `<span class="han">${esc(p.ch)}</span><span class="mono" style="font-size:9.5px">${n}</span>`;
    b.addEventListener('click', () => {
      tabs.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b));
      renderRadar(p.ch); sfx.tap();
    });
    tabs.appendChild(b);
  });
  renderRadar(hot[0].p.ch);
  renderRecent();
  analyze('理想');
}

export function analyzeFocus(ch) {
  $('#anaInput').value = ch;
  analyze(ch);
}