import { SOURCE, KEY_WORDS, PARTS, KEYS, COMBOS, ALL, CASES, CHAR_MAP, USAGE } from './data.js';
import { $, el, esc, makeFrame, paintFrame, showReal } from './core.js';
import { partDrawer } from './analyze.js';

export function mountTheory(root) {
  const standalone = PARTS.filter((p) => p.standalone).length;
  root.innerHTML = `
    <div class="view-head">
      <div style="flex:1;min-width:260px">
        <div class="eyebrow">Method · 教學原理</div>
        <h1>42 個關鍵字，<em>點樣變出 614 個字形</em></h1>
        <p>呢套教具嘅全部部件同拆分，都係跟黃沛榮教授嘅示範做。下面係原文嘅推理，同埋教具實際收錄咗幾多。</p>
      </div>
    </div>

    <div class="panel" style="margin-bottom:16px">
      <div class="panel-title"><b>書中示範</b><span class="tag zhu">${SOURCE.author}（${SOURCE.year}）</span></div>
      <div class="formula">
        <div class="f"><div class="v" style="color:var(--zhu-2)">${SOURCE.bookKeys}</div><div class="k">關鍵繁體字</div></div>
        <div class="op">→</div>
        <div class="f"><div class="v" style="color:var(--huang)">${SOURCE.bookParts}</div><div class="k">不重複部件</div></div>
        <div class="op">→</div>
        <div class="f"><div class="v" style="color:var(--dian)">${SOURCE.bookStandalone}</div><div class="k">部件本身成字</div></div>
        <div class="op">＋</div>
        <div class="f"><div class="v" style="color:var(--zi)">${SOURCE.bookCombined}</div><div class="k">部件再組合嘅字</div></div>
        <div class="op">＋</div>
        <div class="f"><div class="v" style="color:var(--zhu-2)">${SOURCE.bookKeys}</div><div class="k">原本關鍵字</div></div>
        <div class="op">＝</div>
        <div class="f" style="border-color:var(--qing);background:rgba(35,217,164,.09)"><div class="v" style="color:var(--qing)">${SOURCE.bookTotal}</div><div class="k">個字形</div></div>
      </div>
      <p class="dim" style="font-size:13px;margin:0">
        呢啲係書中嘅示範數字。要注意：<strong style="color:var(--fg-2)">識字形唔等於識讀音同意思</strong>，每個字嘅音、義仍然要補返教。
        慳力嘅地方係——小朋友見到新字嗰陣，其實已經認得其中一部分部件，有線索就更容易記住個字形。
      </p>
    </div>

    <div class="grid split-grid" style="margin-bottom:16px">
      <div class="panel">
        <div class="panel-title"><b>21 組示範詞語 · 42 個關鍵字</b></div>
        <div class="wordwall">
          ${KEY_WORDS.map((w) => `<span class="chip static" style="font-family:var(--ff-display);font-size:15px;letter-spacing:.06em">${esc(w)}</span>`).join('')}
        </div>
        <div class="hr"></div>
        <div class="panel-title"><b>逐個拆開</b><span class="dim mono">撳字去拆字探測</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:7px" id="keyWall"></div>
      </div>
      <div class="panel">
        <div class="panel-title"><b>教具實際收錄</b><span class="tag qing">即時計算</span></div>
        <div class="stat-row" style="margin-bottom:12px">
          <div class="stat z"><div class="v">${KEYS.length}</div><div class="k">關鍵字</div></div>
          <div class="stat"><div class="v">${COMBOS.length}</div><div class="k">組合字</div></div>
          <div class="stat q"><div class="v">${ALL.length}</div><div class="k">字形總數</div></div>
        </div>
        <div class="timebar" style="margin-bottom:8px"><i style="width:${(ALL.length / SOURCE.bookTotal) * 100}%"></i></div>
        <p class="dim" style="font-size:12.5px;margin:0 0 12px">
          書中列出 507 個組合字；本教具先收錄 ${COMBOS.length} 個常用、而且可以完全拆成部件表入面部件嘅字，
          每個都附讀音、粵拼（關鍵字）、釋義同詞語。部件表 88 個照錄原文，另補訂 1 個「衤」。
        </p>
        <div class="panel-title"><b>部件本身成字</b><span class="mono dim">${standalone} / ${PARTS.length}</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${PARTS.filter((p) => p.standalone).map((p) => `<button class="chip" data-part="${esc(p.ch)}"><span class="han">${esc(p.ch)}</span></button>`).join('')}
        </div>
        <div class="hr"></div>
        <div class="panel-title"><b>純偏旁（唔單獨成字）</b></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${PARTS.filter((p) => !p.standalone).map((p) => `<button class="chip" data-part="${esc(p.ch)}"><span class="han">${esc(p.ch)}</span><span class="mono" style="font-size:9px">${esc(p.name)}</span></button>`).join('')}
        </div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:16px">
      <div class="panel-title"><b>點解有啲字值得早啲教</b><span class="dim mono">書中三個例子</span></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))" id="caseGrid"></div>
      <div class="hr"></div>
      <p class="dim" style="font-size:13px;margin:0">
        揀生字時考慮兩件事：<strong style="color:var(--fg-2)">一、呢個字可以組成幾多個小朋友用得着嘅詞語？
        二、佢入面嘅部件，之後會唔會喺其他常用字再出現？</strong>
        兩樣兼備嘅字優先編入課文。
      </p>
    </div>

    <div class="grid split-grid" style="margin-bottom:16px">
      <div class="panel prose">
        <div class="panel-title"><b>課堂實作：由熟悉嘅部分入手</b></div>
        <h3>「邊一部分你見過？」</h3>
        <p>下次小朋友見到「枝」，老師可以問：「邊一部分你見過？」如果佢自己搵到左邊嘅「木」，
          就算仲未識讀「枝」，都已經用到之前學過嘅方法。老師再用「樹枝」教讀音同意思，
          佢就可以由熟悉嘅部分入手，學埋成個新字。</p>
        <h3>課文之間要接得住</h3>
        <p>例如先喺課文教「問好」同「問題」，再帶小朋友睇「問」入面嘅「門」同「口」。
          之後讀到「開門」或者「唱歌」，就請佢哋搵返「開」入面嘅「門」、同「唱」入面嘅「口」。</p>
        <p>編寫課文內容時要考慮課程學習文字嘅連貫性：揀寫呢一課內容嗰陣，
          要同時考慮下一課可以點樣有效幫小朋友認下一個新字。
          <strong>「備課地圖」</strong>就係做呢件事——佢會計部件覆蓋，再建議下一課教乜。</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
          <button class="btn primary" id="theoryToPrep">去備課地圖</button>
          <button class="btn" id="theoryToPlay">同小朋友玩闖關</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-title"><b>由「想」開始嘅連鎖</b><span class="dim mono">一個字帶出一串</span></div>
        <div id="chainHost"></div>
        <div class="hr"></div>
        <div class="panel-title"><b>「木」同「目」之後會喺邊度再見</b></div>
        <div style="display:flex;gap:14px;flex-wrap:wrap">
          ${['木', '目', '心'].map((p) => {
            const list = (USAGE.get(p) || []).slice(0, 8);
            return `<div style="flex:1;min-width:130px">
              <div class="han" style="font-size:30px;color:var(--zhu-2)">${p}</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">
                ${list.map((ch) => `<button class="chip" data-go="${esc(ch)}"><span class="han">${esc(ch)}</span></button>`).join('')}
              </div></div>`;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title"><b>來源</b></div>
      <p style="margin:0;font-size:13.5px;color:var(--fg-2)">
        ${esc(SOURCE.author)}（${SOURCE.year}）。《${esc(SOURCE.title)}》。${esc(SOURCE.publisher)}。書內第 ${esc(SOURCE.pages)} 頁。
      </p>
      <p class="dim" style="font-size:12px;margin:8px 0 0">
        教具補訂說明：原文部件表列「礻」（示字旁），但 42 個關鍵字之中「裡」嘅左旁實為「衤」（衣字旁）。
        為咗可以完整拆分「裡」，本教具補入「衤」，喺部件盤同圖鑑以藍框標示。
      </p>
    </div>`;

  const kw = $('#keyWall');
  KEYS.forEach((c) => {
    const b = el('button', 'chip');
    b.type = 'button';
    b.innerHTML = `<span class="han" style="font-size:16px">${esc(c.ch)}</span><span class="mono" style="font-size:9.5px">${c.parts.map((p) => esc(p)).join('')}</span>`;
    b.addEventListener('click', () => document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: c.ch } })));
    kw.appendChild(b);
  });

  const cg = $('#caseGrid');
  CASES.forEach((cs) => {
    const card = el('div', `panel case-card ${cs.tone === 'warn' ? 'warn' : ''}`);
    card.innerHTML = `<div style="display:flex;align-items:center;gap:12px">
        <span class="han" style="font-size:44px;line-height:1;color:${cs.tone === 'warn' ? 'var(--huang)' : 'var(--qing)'}">${esc(cs.ch)}</span>
        <div><span class="tag ${cs.tone === 'warn' ? 'huang' : 'qing'}">${esc(cs.verdict)}</span>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px">${cs.words.map((w) => `<span class="chip static"><span class="han">${esc(w)}</span></span>`).join('')}</div></div>
      </div>
      <p style="font-size:13px;color:var(--fg-2);margin:10px 0 8px">${esc(cs.note)}</p>
      <div class="mono" style="font-size:12px;color:var(--fg-3)">帶出：${cs.chain.map((x) => esc(x)).join(' → ')}</div>`;
    cg.appendChild(card);
  });

  const host = $('#chainHost');
  const chain = ['想', '相', '枝', '村', '林'];
  chain.forEach((ch, i) => {
    const c = CHAR_MAP.get(ch);
    if (!c) return;
    const row = el('div', 'row');
    row.style.cursor = 'pointer';
    row.innerHTML = `<span class="mono dim" style="width:16px;font-size:11px">${i + 1}</span>
      <span class="g">${esc(ch)}</span>
      <span class="m"><b>${esc(c.words[0])}</b><small>${c.parts.map((p) => esc(p)).join('＋')} · ${esc(c.py)}</small></span>`;
    row.addEventListener('click', () => document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch } })));
    host.appendChild(row);
  });
  const f = makeFrame({ paper: true });
  f.style.maxWidth = '190px';
  f.style.marginTop = '12px';
  host.appendChild(f);
  const want = CHAR_MAP.get('想');
  paintFrame(f, want.flat.op, want.flat.parts, { color: 'var(--paper-ink)' });
  setTimeout(() => showReal(f, '想', { color: 'var(--paper-ink)' }), 700);

  root.querySelectorAll('[data-part]').forEach((b) => b.addEventListener('click', () => partDrawer(b.dataset.part)));
  root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () =>
    document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'analyze', ch: b.dataset.go } }))));
  $('#theoryToPrep').addEventListener('click', () => document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'prep' } })));
  $('#theoryToPlay').addEventListener('click', () => document.dispatchEvent(new CustomEvent('goto', { detail: { view: 'play' } })));
}