import { ALL, PARTS } from './data.js';
import { $, $$, initOverlays, setSound, soundOn, sfx, openModal, closeModal, db } from './core.js';
import { mountLab, labFocus } from './lab.js';
import { mountAnalyze, analyzeFocus } from './analyze.js';
import { mountPlay, playSuspend } from './play.js';
import { mountAtlas } from './atlas.js';
import { mountPrep } from './prep.js';
import { mountTheory } from './theory.js';

const VIEWS = ['lab', 'analyze', 'play', 'atlas', 'prep', 'theory'];
let current = 'lab';

function soundIcon() {
  const on = soundOn();
  $('#soundBtn').innerHTML = on
    ? `<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l4-3v10l-4-3H4z"/><path d="M14 7.5a3.5 3.5 0 010 5"/><path d="M16.2 5.4a6.5 6.5 0 010 9.2"/></svg>`
    : `<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l4-3v10l-4-3H4z"/><path d="M14.5 8l4 4M18.5 8l-4 4"/></svg>`;
  $('#soundBtn').classList.toggle('on', on);
  $('#soundBtn').title = on ? '音效：開（撳一下靜音）' : '音效：關（撳一下開啟）';
  $('#soundBtn').setAttribute('aria-pressed', String(on));
}

function show(view) {
  if (!VIEWS.includes(view)) return;
  if (current === 'play' && view !== 'play') playSuspend();
  current = view;
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
  $$('.navitem').forEach((n) => {
    const on = n.dataset.view === view;
    n.classList.toggle('active', on);
    n.setAttribute('aria-current', on ? 'page' : 'false');
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function guide() {
  openModal(`
    <div class="eyebrow">Quick guide</div>
    <h2>點樣用呢套教具</h2>
    <p class="dim" style="margin:0 0 14px">對象係老師同家長。小朋友喺你隔離玩，你負責提問同補讀音。</p>
    <div class="rowlist">
      <div class="row" style="cursor:default"><span class="g">砌</span><span class="m"><b>積木工坊</b>
        <small>揀結構、揀部件，砌落米字格。撳「砌字」睇結果。「出題挑戰」會畀詞語提示，叫小朋友估字。</small></span></div>
      <div class="row" style="cursor:default"><span class="g">拆</span><span class="m"><b>拆字探測</b>
        <small>輸入任何字或詞語，睇部件拆分。撳部件睇「佢仲會喺邊啲字出現」。</small></span></div>
      <div class="row" style="cursor:default"><span class="g">闖</span><span class="m"><b>部件闖關</b>
        <small>一關六個字。幼班不計時、五個心心；高班部件多、時間緊。砌好會蓋印，儲入印章簿。</small></span></div>
      <div class="row" style="cursor:default"><span class="g">鑑</span><span class="m"><b>部件圖鑑</b>
        <small>88 個部件嘅重用排行。重用越多，越值得早啲教。</small></span></div>
      <div class="row" style="cursor:default"><span class="g">備</span><span class="m"><b>備課地圖</b>
        <small>揀字編課、計部件覆蓋、建議下一課，可以直接列印工作紙或者匯出 CSV。</small></span></div>
      <div class="row" style="cursor:default"><span class="g">理</span><span class="m"><b>教學原理</b>
        <small>黃沛榮教授嘅原文推理、42 個關鍵字同來源。</small></span></div>
    </div>
    <div class="hr"></div>
    <p class="dim" style="font-size:12.5px;margin:0 0 14px">
      教學提示：小朋友砌好或者揀中之後，先問「邊一部分你見過？」，再用詞語教讀音同意思。
      識字形唔等於識讀音——音、義要補返教。
    </p>
    <button class="btn primary" id="guideOk">開始用</button>`, (root) => {
    root.querySelector('#guideOk').addEventListener('click', closeModal);
  });
}

function boot() {
  initOverlays();
  soundIcon();
  $('#soundBtn').addEventListener('click', () => { setSound(!soundOn()); soundIcon(); });
  $('#guideBtn').addEventListener('click', guide);
  $$('.navitem').forEach((n) => n.addEventListener('click', () => { show(n.dataset.view); sfx.tap(); }));

  mountLab($('#view-lab'));
  mountAnalyze($('#view-analyze'));
  mountPlay($('#view-play'));
  mountAtlas($('#view-atlas'));
  mountPrep($('#view-prep'));
  mountTheory($('#view-theory'));

  $('#railTotal').textContent = `${ALL.length} 字 · ${PARTS.length} 件`;
  $('#railStamps').textContent = db.get().stamps.length;

  document.addEventListener('goto', (e) => {
    const { view, ch, part } = e.detail;
    show(view);
    if (view === 'analyze' && ch) analyzeFocus(ch);
    if (view === 'lab' && ch) labFocus(ch);
    if (view === 'lab' && part) {
      const c = ALL.find((x) => x.flat && x.parts.includes(part));
      if (c) labFocus(c.ch);
    }
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden) playSuspend(); });

  if (!localStorage.getItem('hanzi-blocks-seen')) {
    try { localStorage.setItem('hanzi-blocks-seen', '1'); } catch { /* ignore */ }
    setTimeout(guide, 700);
  }
}

boot();