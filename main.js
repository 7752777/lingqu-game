import './style.css';
import landscape from './artwork/scroll.svg';
import boat from './artwork/boat.svg';
import { compass, describeBreak, isRightMouseClick } from './board-ui.js';
import { icon } from './icons.js';
import { folioArt, folioName } from './landscape.js';
import { levels } from './levels.js';
import { learningPage, showQuizResult } from './learning.js';
import { approach, approachTime, particles, press, reveal } from './motion.js';
import { act, inspect, packBoard, restoreBoard, start, tileKinds } from './puzzle.js';
import { createSound, readSound, soundKey } from './sound.js';
import { paintWater } from './water-light.js';
import disclosure from './docs/AI使用说明.md?raw';

const app = document.querySelector('#app');
const fact = document.querySelector('#fact');
const opening = document.querySelector('#opening');
const numeral = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const number = (index) => String(index + 1).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const arrow = icon('arrow');
const mountain = '<svg viewBox="0 0 32 22" aria-hidden="true"><path d="m1 19 8-11 4 5 7-11L31 19H1Zm11-5 4 5m1-12 3 3 3-3M4 22h25" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.2"/></svg>';
const key = 'lingqu-scrolls-v1';
const activeBoards = new Map();
const sound = createSound();
let best = {};
let soundSettings = { muted: true, volume: 40 };
try {
  soundSettings = readSound(localStorage);
  const data = JSON.parse(localStorage.getItem(key));
  if (data && typeof data === 'object') {
    best = Object.fromEntries(Object.entries(data).filter(([chapter, stars]) =>
      levels[chapter] && Number.isInteger(stars) && stars > 0 && stars <= 3));
  }
} catch {}
let run;
let animation = 0;
let modalReturn;
let currentView;
let opened = false;

function syncSound(active = false) {
  try { sound.sync(soundSettings, active); } catch {}
}

function saveSound() {
  const mute = app.querySelector('[data-action=mute]');
  mute.setAttribute('aria-pressed', soundSettings.muted);
  app.querySelector('.sound-state').textContent = soundSettings.muted ? '已静音' : '已开启';
  app.querySelector('#sound-value').textContent = `${soundSettings.volume}%`;
  try { localStorage.setItem(soundKey, JSON.stringify(soundSettings)); } catch {}
  syncSound(true);
}

const unlocked = (index) => index === 0 || Boolean(best[index - 1] || best[index]);
const completed = () => Boolean(best[levels.length - 1]);
const score = (stars) => '<span class="stars" aria-hidden="true">' +
  Array.from({ length: 3 }, (_, index) => `<i class="${index < stars ? 'earned' : ''}">${index < stars ? '✦' : '✧'}</i>`).join('') +
  '</span>';

function clearRun() {
  cancelAnimationFrame(animation);
  run?.water?.destroy();
  if (fact.open) fact.close();
  run = undefined;
}

function header(place) {
  return `<header class="mast">
    <button class="brand" data-action="home" aria-label="灵渠，返回首页"><span class="seal">靈</span><span>灵渠 <small>山水有脉</small></span></button>
    <span class="mast-region">${place}</span>
    <div class="mast-actions"><details class="sound-menu">
      <summary>${icon('sound')}音声</summary>
      <div class="sound-panel"><p class="eyebrow"><i></i> 山水之音</p>
        <div class="sound-row"><button class="secondary" data-action="mute" aria-pressed="${soundSettings.muted}">静音</button><span class="sound-state">${soundSettings.muted ? '已静音' : '已开启'}</span></div>
        <label for="sound-volume">总音量 <span id="sound-value">${soundSettings.volume}%</span></label>
        <input id="sound-volume" type="range" min="0" max="100" value="${soundSettings.volume}">
      </div>
    </details>
    <button class="text-button catalog" data-action="map">${icon('map')}关卡图卷</button></div>
  </header>`;
}

function home() {
  clearRun();
  const next = levels.findIndex((_, index) => unlocked(index) && !best[index]);
  const played = Object.keys(best).length;
  app.innerHTML = `<div class="site">
    ${header('秦 · 桂北山水')}
    <main class="title-main">
      <section class="hero" aria-labelledby="game-title">
        <div class="hero-paint"><img class="hero-art" src="${landscape}" alt="" fetchpriority="high"></div>
        <div class="hero-copy">
          <div class="hero-era"><span></span> 秦时 · 公元前二一四年 <span></span></div>
          <h1 id="game-title">灵渠<span class="title-seal">通<br>漕</span></h1>
          <p class="subtitle">山水有脉</p>
          <p class="intro">一渠分两水，一舟越千山。<br>转石启门，引湘入漓，铺开一幅可玩的青绿山水。</p>
          <div class="hero-actions">
            <button class="primary" data-action="level" data-index="${next < 0 ? 0 : next}">${played && next >= 0 ? `续开图卷 · ${levels[next].name}` : '启卷引水'} ${arrow}</button>
            <button class="secondary" data-action="map">阅览关卡</button>
          </div>
          <div class="hero-links"><button class="text-button" data-action="learning">${icon('book')}灵渠志</button><button class="text-button" data-action="gallery">${icon('gallery')}史实图鉴</button><button class="text-button" data-action="credits">${icon('info')}制作说明</button>
            ${completed() ? '<button class="text-button" data-action="ending">回看终卷</button>' : ''}</div>
        </div>
        <p class="art-inscription" aria-hidden="true">湘漓山色 <b>秦渠</b></p>
      </section>
      <div class="colophon"><span>${mountain} 青绿设色 · 水工解谜</span><span>十二卷一渠 <i></i> 湘江至漓江</span><button class="text-button" data-action="opening">回看卷首</button></div>
    </main>
  </div>`;
  particles(app.querySelector('.hero-paint'), true);
  reveal(app.querySelectorAll('.hero-actions button, .hero-links button'));
  if (!opened && !reduced.matches) {
    opened = true;
    try {
      if (sessionStorage.getItem('lingqu-opening-seen')) return;
      sessionStorage.setItem('lingqu-opening-seen', '1');
    } catch {}
    showOpening();
  }
}

function showOpening() {
  sound.setScene('opening');
  opening.innerHTML = `<div class="opening-frame">
    <img class="opening-paint" src="${folioArt(11)}" alt="">
    <div class="opening-slip"><span class="eyebrow"><i></i> 桂北 · 湘漓之间</span><h2 id="opening-title">一渠越岭</h2><p>十二卷山水，一条粮船走过的路。</p></div>
    <form method="dialog"><button class="secondary">${reduced.matches ? '返回首页' : '跳过卷首'} ${arrow}</button></form>
  </div>`;
  opening.showModal();
  const paint = opening.querySelector('.opening-paint');
  if (!reduced.matches) Promise.allSettled(paint.getAnimations().map((effect) => effect.finished)).then(() => {
    if (opening.open && paint.isConnected) opening.close();
  });
}

opening.addEventListener('close', () => {
  if (currentView === 'home' && !opening.open) sound.setScene('home');
  app.querySelector('.hero-actions .primary')?.focus({ preventScroll: true });
});
reduced.addEventListener('change', () => { if (reduced.matches && opening.open) opening.close(); });
function map() {
  clearRun();
  const played = Object.keys(best).length;
  app.innerHTML = `<div class="site">
    ${header('十二卷 · 关卡图卷')}
    <main class="map">
      <div class="map-heading"><div><p class="eyebrow"><i></i> 湘漓之间</p><h1>关卡图卷</h1><p>沿水而行，一卷一段灵渠旧事。</p></div><span class="map-progress">已通 ${played} / ${levels.length} 卷</span></div>
      <div class="chapter-grid">${levels.map((level, index) => `
        <button class="chapter-card album-leaf" data-action="level" data-index="${index}" ${unlocked(index) ? '' : 'disabled'} aria-label="第${numeral[index]}卷，${level.name}，${unlocked(index) ? (best[index] ? `${best[index]}星` : '未通关') : '尚未解锁'}">
          <img class="leaf-paint" src="${folioArt(index)}" alt="">
          <span class="chapter-no">${number(index)}</span>
          <span class="chapter-title"><small>${level.region}</small><strong>${level.name}</strong></span>
          <span class="chapter-end">${unlocked(index) ? (best[index] ? score(best[index]) : arrow) : `${icon('lock')}未启`}</span>
        </button>`).join('')}</div>
      <p class="map-note">通关即可揭开下一卷；已经解锁的图卷可随时重玩。 <button class="text-button" data-action="gallery">阅览史实图鉴 →</button></p>
    </main>
  </div>`;
  reveal(app.querySelectorAll('.album-leaf'));
}

function gallery() {
  clearRun();
  const cards = levels.flatMap((level, index) => best[index] ? [`
    <button class="chapter-card album-leaf" data-action="gallery-fact" data-index="${index}">
      <img class="leaf-paint" src="${folioArt(index)}" alt="">
      <span class="chapter-no">${number(index)}</span><span class="chapter-title"><small>第${numeral[index]}卷</small><strong>${level.factTitle}</strong></span>
      <span class="chapter-end">${arrow}</span>
    </button>`] : []).join('');
  app.innerHTML = `<div class="site">${header('湘漓之间 · 史实图鉴')}
    <main class="map"><div class="map-heading"><div><p class="eyebrow"><i></i> 一卷一史</p><h1>史实图鉴</h1><p>已收录 ${Object.keys(best).length} / ${levels.length} 张史实卡</p></div></div>
    ${cards ? `<div class="chapter-grid">${cards}</div>` : '<p class="map-note">每完成一卷，图鉴便收录一张史实卡。</p>'}
    <div class="fact-actions"><button class="primary" data-action="learning">展开灵渠志 ${arrow}</button><button class="secondary" data-action="map">返回图卷</button></div></main></div>`;
}

function learning() {
  clearRun();
  app.innerHTML = `<div class="site">${header('湘漓之间 · 灵渠志')}${learningPage(best, numeral)}</div>`;
}

function credits() {
  clearRun();
  const [details, process] = disclosure.split('## 过程记录');
  app.innerHTML = `<div class="site">${header('青绿设色 · 制作说明')}
    <main class="map disclosure"><p class="eyebrow"><i></i> 制作说明</p><h1>AI 使用声明</h1>
      <h2>工具与版本</h2><p id="ai-tool"></p><p id="ai-version"></p>
      <h2>参与环节</h2><ul id="ai-roles"></ul>
      <h2>过程记录</h2><ol id="ai-process"></ol>
      <h2>乐器录音许可</h2><p><a href="https://freesound.org/people/RafaelCaro/sounds/176266/">Guqin-open-strings.wav</a>（RafaelCaro）及
        <a href="https://freesound.org/people/xserra/sounds/161912/">xiao-1.wav</a>（xserra），均采用
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。录音经过剪辑、滤波、淡入淡出、单声道转码和移调。</p>
      <button class="secondary page-return" data-action="${completed() ? 'ending' : 'home'}">${completed() ? '回看终卷' : '返回首页'}</button>
    </main></div>`;
  const rows = details.split('\n').filter((line) => line.startsWith('| Devin')).map((line) => line.split('|').map((entry) => entry.trim()));
  document.querySelector('#ai-tool').textContent = rows[0][1];
  document.querySelector('#ai-version').textContent = '模型／版本：' + (rows[0][2] || details.split('\n').find((line) => line.startsWith('TODO')));
  for (const [selector, lines] of [
    ['#ai-roles', rows.map((row) => row[3])],
    ['#ai-process', process.trim().split('\n').map((line) => line.replace(/^\d+\. /, ''))],
  ]) {
    const list = document.querySelector(selector);
    for (const text of lines) {
      const item = document.createElement('li');
      item.textContent = text;
      list.append(item);
    }
  }
}

function ending() {
  clearRun();
  const total = Object.values(best).reduce((sum, value) => sum + value, 0);
  app.innerHTML = `<div class="site">${header('十二卷 · 江海同脉')}
    <main class="map finale"><div class="finale-art"><img src="${landscape}" alt=""><img class="finale-boat" src="${boat}" alt="">
      <span class="fact-seal">全<br>通</span></div>
    <p class="eyebrow"><i></i> 终卷已毕</p><h1>江海同脉</h1>
    <p>湘漓相接，粮舟越岭。已通 ${Object.keys(best).length} / ${levels.length} 卷，共得 ${total} 星。</p>
    <div class="fact-actions"><button class="primary" data-action="gallery">阅览史实图鉴 ${arrow}</button>
      <button class="secondary" data-action="map">返回图卷</button><button class="secondary" data-action="credits">制作说明 · AI 使用声明</button></div>
    </main></div>`;
}

const edges = ['50 0', '100 50', '50 100', '0 50'];
const labels = { canal: '石渠', gate: '陡门', tide: '水候门', split: '铧嘴', source: '湘江', destination: '漓江', north: '北渠' };
const legendNames = { water: '水脉', land: '山地', ...labels };
const legendKinds = ['water', 'canal', 'gate', 'tide', 'split', 'source', 'destination', 'north', 'land'];
function legend(level) {
  const kinds = tileKinds(level);
  return legendKinds.filter((kind) => kind === 'water' || kinds.has(kind))
    .map((kind) => `<span><i class="legend-${kind}"></i>${legendNames[kind]}</span>`).join('');
}
const landmarks = {
  source: '<path d="M35 45q7-6 15 0t15 0m-30 8q7-6 15 0t15 0m-23 8q6-4 13 0" />',
  destination: '<path d="M34 47 50 36l16 11M39 48v13m22-13v13m-27 1h32M46 60V49h8v11" />',
  north: '<path d="M42 57l8-16 8 16-8-4zM35 63q15-4 30 0" />',
};
const contour = [
  '<path class="hill" d="M1 88 19 68l16 6 14-16 12 8 15-35 21-13v79H1Z"/><path d="m4 90 31-16 7 14m5-23 14 1 7 19 8-54 4 25 18-20M69 95l16-26 12-7"/>',
  '<path class="hill" d="M2 51 18 35l14-3 18-18 12 4 17 17 19 8v30L80 61 58 67 40 53 22 58Z"/><path d="m14 48 18-16 8 11 10-29 4 18 14-7 8 19 20 9M47 47l7-15 14 9"/>',
  '<path d="M6 28q12-9 24-5m-14 6 16-2M62 76q14-8 32-6m-24 8 18-2M12 79l8-10 6 6 9-15 12 17m-12-17v10l5-3"/>',
  '<path class="hill" d="m0 100 15-29 16-10 12 4 13-21 21 13 22 31v12Z"/><path d="m12 97 19-36 5 18 7-14 4 21 9-42 5 23 16-10 5 19 14 14M44 99l17-32 7 15 11 1"/>',
  '<path d="M9 62q12-6 24-4m-10 6 15-2M67 33l9-11 6 4 9-11 8 11m-9-11v9m-84 2q12-6 23-4m47 54q10-5 19-4M63 82h19"/>',
];

function channels(mask) {
  return edges.map((edge, dir) => mask & (1 << dir) ? `M50 50 ${edge}` : '').join(' ');
}

function gateGraphic(tile, high) {
  const tide = tile.kind === 'tide';
  const open = tide ? high : tile.open;
  return `<g class="gate-drawing ${tide ? 'gold' : ''} ${open ? 'open' : ''}">
    <rect x="34" y="34" width="32" height="32" rx="3"/>
    <path d="M37 62V41h26v21M33 41h34m-26-4h18"/>
    <path class="gate-door" d="${open ? 'M43 43v17m14-17v17' : 'M43 44h14v15H43zm0 7h14'}"/>
  </g>`;
}

function drawTile(tile, i, city, high, gap, entry) {
  const { kind, mask } = tile;
  const mark = kind !== 'canal' && labels[kind];
  const gate = kind === 'gate' || kind === 'tide';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g class="terrain terrain-${(i * 17 + Math.floor(i / 5)) % 5}">${contour[(i * 17 + Math.floor(i / 5)) % 5]}</g>
    ${mask ? `<path class="bank" d="${channels(mask)}"/><path class="stone" d="${channels(mask)}"/><path class="stone-grain" d="${channels(mask)}"/><path class="dry" d="${channels(mask)}"/>` : ''}
    ${city ? `<path class="wet" d="${channels(city)}"/><path class="current" d="${entry ? `M${edges[Math.log2(entry)]} 50 50 ` : ''}${channels(city & ~entry)}"/>` : ''}
    ${landmarks[kind] ? `<g class="landmark ${city ? 'linked' : ''}"><circle cx="50" cy="50" r="20"/>${landmarks[kind]}</g>` : ''}
    ${gate ? gateGraphic(tile, high) : ''}
    ${kind === 'split' ? '<path class="split-drawing" d="M50 40l9 10-9 10-9-10Z"/>' : ''}
    ${gap === undefined ? '' : `<g class="break-mark" transform="rotate(${gap * 90} 50 50)"><path d="M41 14 50 6l9 8" /></g>`}
  </svg>${mark ? `<span class="tile-label" data-corner="${!(mask & 4) ? 'bottom' : !(mask & 1) ? 'top' : 'corner'}">${mark}${gate ? `<b>${(kind === 'tide' ? high : tile.open) ? '开' : '闭'}</b>` : ''}</span>` : ''}`;
}

function savedKey(index) {
  return `lingqu-board-v1-${index}`;
}

function saveRun() {
  const saved = { board: packBoard(run.state), previous: run.previous ? packBoard(run.previous) : null };
  activeBoards.set(run.index, saved);
  try {
    localStorage.setItem(savedKey(run.index), JSON.stringify(saved));
  } catch {}
}

function clearSaved(index) {
  activeBoards.delete(index);
  try { localStorage.removeItem(savedKey(index)); } catch {}
}

function play(index, reset = false) {
  if (!unlocked(index) || !levels[index]) return;
  clearRun();
  const level = levels[index];
  run = { level, index, state: start(level), readyAt: performance.now() + (reduced.matches || reset ? 350 : approachTime) };
  if (reset) clearSaved(index);
  else {
    try {
      const saved = activeBoards.get(index) ?? JSON.parse(localStorage.getItem(savedKey(index)));
      const active = restoreBoard(level, saved?.board);
      if (active) {
        run.state = active;
        const previous = restoreBoard(level, saved?.previous);
        if (previous?.turn === active.turn - 1) run.previous = previous;
      }
    } catch {}
  }
  const { width, height, name, hint, region, tide, north, allocation, limit, par } = level;
  app.innerHTML = `<div class="site">
    ${header(region)}
    <main class="play play-stage${tide ? ' advanced' : ''}">
      <img class="stage-vista" src="${folioArt(index)}" alt="">
      <header class="play-hud">
        <div class="hud-title">
        <p class="eyebrow"><i></i> 第${numeral[index]}卷 <span>／</span> ${region}</p>
        <h1>${name}</h1>
        </div>
        <div class="objectives">${icon('goal')}<div><p>湘江 → 漓江 <i id="south-dot"></i><span id="south-state"></span></p>
          ${north === undefined ? '' : '<p>湘江 → 北渠 <i id="north-dot"></i><span id="north-state"></span></p>'}</div></div>
        <div class="metrics"><div><span>已用步数</span><strong id="moves">0</strong>${limit === undefined ? '' : `<small> / ${limit}</small>`}</div>
          <div><span>三星目标</span><strong>${par}</strong><small> 步</small></div></div>
      </header>
      <div class="board-panel" style="--ratio:${width / height}">
        <div class="board-caption"><span>${mountain} 湘漓水图</span><span id="report" role="status" aria-live="polite"></span></div>
        <div class="fail-notice" id="fail-notice" hidden><strong>步数已用尽</strong><span>水路未通</span><button class="primary" data-action="retry">${icon('reset')}重开此卷</button></div>
        <div class="board-shell"><div class="board" id="board" style="--columns:${width};--rows:${height}"></div></div>
      </div>
      <div class="stage-actions" aria-label="本卷操作">
        <details class="tool-drawer" name="water-tools">
          <summary>${icon('guide')}${index < 2 ? '指南' : '水图指南'}</summary>
          <div class="drawer-content"><h2>循水寻路</h2><p class="chapter-copy">${hint}</p>
            <button class="secondary hint-button" data-action="hint" aria-pressed="false">${icon('goal')}提示断流</button>
            ${index >= 2 ? `<div class="board-footer"><span class="legend">${legend(level)}</span></div>` : ''}
            <button class="text-button" data-action="retry">${icon('reset')}重开此卷</button>
          </div>
        </details>
        ${tide ? `<details class="tool-drawer" name="water-tools">
          <summary>${icon('water')}水工调度</summary>
          <div class="drawer-content"><h2>水工调度</h2>
        ${allocation === undefined ? '' : '<div class="division"><div><strong id="division-value"></strong><div id="division-meter" aria-hidden="true"></div></div><button class="text-button" data-action="divide" aria-describedby="division-value">调分水板</button></div>'}
        <div class="tide"><div><span id="water-text"></span><small id="tide-next"></small></div><div id="tide-meter"></div><button class="text-button" data-action="wait">候水 · 走一刻 ${arrow}</button></div>
          </div></details>` : ''}
        <button class="secondary" data-action="undo" disabled>${icon('undo')}撤销</button>
        <button class="secondary read-fact" data-action="fact" hidden>${icon('book')}重阅史实</button>
      </div>
    </main>
  </div>`;
  const board = document.querySelector('#board');
  run.cells = level.tiles.map(({ kind }, i) => {
    const active = kind === 'canal' || kind === 'split' || kind === 'gate';
    const element = document.createElement(active ? 'button' : 'div');
    element.className = `tile tile-${kind}`;
    if (active) {
      element.type = 'button';
      element.dataset.cell = i;
    }
    board.append(element);
    return element;
  });
  board.insertAdjacentHTML('beforeend', `<svg class="stone-definitions" aria-hidden="true" width="0" height="0"><defs>
    <pattern id="stone-pigment" width="28" height="23" patternUnits="userSpaceOnUse">
      <path d="M1 8q5-5 9-2t10-3M3 19q9-7 18-3M21 22l5-9" stroke="#645d49" opacity=".28" fill="none"/>
      <path d="M4 8l3 2 7-4M15 17l4-1 6 2" stroke="#f1e3b6" stroke-width="1.1" fill="none" opacity=".75"/>
      <path d="m1 14 4 1 3-3 2 2-5 4-4-1zm20 0 5-5 1 4-5 4z" fill="#698450" opacity=".57"/>
    </pattern>
    <linearGradient id="stone-bed" x2="100%" y2="100%"><stop stop-color="#a9a984"/><stop offset=".6" stop-color="#989177"/><stop offset="1" stop-color="#7b8466"/></linearGradient>
  </defs></svg><canvas class="water-light" aria-hidden="true"></canvas>`);
  run.water = paintWater(board.querySelector('.water-light'), width, height, reduced);
  run.burst = particles(board);
  const stage = app.querySelector('.play-stage');
  particles(stage, true);
  if (!reset) approach(stage);
  renderBoard();
}

function renderBoard() {
  const { level, state, cells } = run;
  const status = inspect(level, state);
  const { wet, incoming, high, won, lost, southReady, northReady, gap, allocationReady } = status;
  run.water.update(wet, incoming);
  const update = (id, value) => {
    const field = document.getElementById(id);
    if (field.textContent !== String(value)) field.textContent = value;
  };
  for (const [i, tile] of state.tiles.entries()) {
    const mask = wet.get(i) || (i === level.source ? tile.mask : 0);
    const element = cells[i];
    const broken = (run.showHint || lost) && gap?.cell === i ? gap.dir : undefined;
    const oldWet = Number(element.dataset.wet);
    const entry = incoming.get(i) ?? 0;
    const signature = `${tile.mask}:${mask}:${tile.open}:${tile.kind === 'tide' && high}:${broken}:${entry}`;
    if (element.dataset.signature !== signature) {
      element.dataset.signature = signature;
      element.innerHTML = drawTile(tile, i, mask, high, broken, entry);
      element.dataset.wet = mask;
      if (Number.isFinite(oldWet) && (mask & ~oldWet)) {
        element.querySelector('.wet')?.animate([{ stroke: '#a6d8bb' }, { stroke: '#3f8a80' }], { duration: reduced.matches ? 0 : 450 });
        element.querySelector('.current')?.animate([{ strokeDashoffset: '32' }, { strokeDashoffset: '0' }], { duration: reduced.matches ? 0 : 450 });
      }
    }
    if (element.tagName === 'BUTTON') {
      element.disabled = won || lost;
      const action = tile.kind === 'gate' ? (tile.open ? '已开，可关闭' : '已关，可打开') : '顺时针旋转';
      const directions = compass.filter((_, direction) => tile.mask & (1 << direction)).join('、');
      element.setAttribute('aria-label', `第${Math.floor(i / level.width) + 1}行第${i % level.width + 1}列，${labels[tile.kind] || '石渠'}，渠口${directions}，${action}`);
    }
  }
  update('moves', state.turn);
  document.getElementById('fail-notice').hidden = !lost;
  app.querySelector('[data-action=undo]').disabled = !run.previous || won;
  const hint = app.querySelector('[data-action=hint]');
  hint.disabled = !gap || won || lost;
  hint.setAttribute('aria-pressed', Boolean(run.showHint));
  const objective = (branch, connected) => {
    document.getElementById(`${branch}-dot`).classList.toggle('ready', connected);
    update(`${branch}-state`, connected ? '已通' : '未通');
  };
  objective('south', southReady);
  if (level.north !== undefined) objective('north', northReady);
  if (level.allocation !== undefined) {
    const { southShare } = state;
    update('division-value', `南 ${southShare} · 北 ${10 - southShare}${allocationReady ? ' · 合三七' : ''}`);
    document.getElementById('division-meter').style.setProperty('--south', `${southShare * 10}%`);
    const control = app.querySelector('[data-action=divide]');
    control.disabled = won || lost;
  }
  if (level.tide) {
    const { period, high: phases } = level.tide;
    const phase = state.turn % period;
    const until = Array.from({ length: period }, (_, i) => i).find((i) => phases.includes((phase + i) % period));
    update('water-text', high ? '高水 · 水候门开' : '低水 · 水候门闭');
    update('tide-next', lost ? '本卷已止' : high ? '宜行舟' : `${until} 刻后涨水`);
    document.getElementById('tide-meter').innerHTML = Array.from({ length: period }, (_, i) =>
      `<i class="${phases.includes(i) ? 'high' : ''} ${i === phase ? 'current-phase' : ''}"></i>`).join('');
    app.querySelector('[data-action=wait]').disabled = won || lost;
  }
  update('report', won ? '水路已通 · 粮舟起航' : lost ? '水路未通 · 步数已用尽'
    : run.showHint && gap ? describeBreak(gap, level.width)
      : southReady && northReady && !allocationReady ? '双渠已通 · 尚需三七分水' : '点石转渠，循水寻路');
  return status;
}

function finish(status) {
  const current = run;
  const { level, index } = current;
  clearSaved(index);
  best[index] = Math.max(best[index] || 0, status.stars);
  try { localStorage.setItem(key, JSON.stringify(best)); } catch {}
  const board = document.querySelector('#board');
  const drawer = app.querySelector('.tool-drawer[open]');
  if (drawer) {
    drawer.open = false;
    drawer.querySelector('summary').focus({ preventScroll: true });
  }
  board.classList.add('surge');
  current.burst('ink', 50, 50, 16);
  sound.cue('voyage');
  const route = status.route.map((cell) => [cell % level.width + .5, Math.floor(cell / level.width) + .5]);
  const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  overlay.setAttribute('class', 'voyage');
  overlay.setAttribute('viewBox', `0 0 ${level.width} ${level.height}`);
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `<path class="voyage-route" pathLength="1" d="M${route.map((point) => point.join(' ')).join(' L')}"/>
    <g class="vessel"><path class="wake" d="M-.12 0Q-.38-.09-.72-.15M-.12 0Q-.38.09-.72.15M-.34 0l-.5 0"/><image href="${boat}" width="100" height="56" transform="translate(-.38 -.22) scale(.0076)"/></g>`;
  board.append(overlay);
  const path = overlay.querySelector('path');
  const vessel = overlay.querySelector('.vessel');
  vessel.style.visibility = 'hidden';
  const length = path.getTotalLength();
  const startAt = performance.now();
  const surge = reduced.matches ? 0 : 520;
  const duration = reduced.matches ? 0 : Math.min(2200, 750 + route.length * 95);
  const epilogue = reduced.matches ? 0 : 960;
  let arrived = false;
  if (!reduced.matches) path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }, { strokeDashoffset: 0, opacity: 0 }],
    { duration: surge + duration, easing: 'cubic-bezier(.2,.55,.38,1)' });
  function sail(now) {
    if (run !== current) return;
    const elapsed = now - startAt;
    if (elapsed < surge) {
      animation = requestAnimationFrame(sail);
      return;
    }
    vessel.style.visibility = '';
    const progress = duration ? Math.min(1, (elapsed - surge) / duration) : 1;
    const step = progress * progress * (3 - 2 * progress);
    const point = path.getPointAtLength(length * step);
    const ahead = path.getPointAtLength(Math.min(length * step + .02, length));
    const behind = path.getPointAtLength(Math.max(length * step - .02, 0));
    const bearing = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
    vessel.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${bearing})`);
    if (progress === 1 && !arrived) {
      arrived = true;
      vessel.classList.add('arrived');
      if (epilogue) board.insertAdjacentHTML('beforeend', `<div class="voyage-film" aria-hidden="true">
        <img class="film-vista" src="${folioArt(index)}" alt=""><img class="film-boat" src="${boat}" alt="">
        <p>${folioName(index)} <i></i> 一舟越岭</p></div>`);
      sound.play('arrival');
    }
    if (progress < 1 || elapsed < surge + duration + epilogue) animation = requestAnimationFrame(sail);
    else {
      board.querySelector('.voyage-film')?.remove();
      app.querySelector('[data-action=fact]').hidden = false;
      sound.play('win');
      openFact();
    }
  }
  animation = requestAnimationFrame(sail);
}

function openFact(index = run?.index, galleryCard = false) {
  const level = levels[index];
  if (!level || !best[index] || fact.open) return;
  const turn = galleryCard ? null : run.state.turn;
  const stars = galleryCard ? best[index] : inspect(level, run.state).stars;
  const next = levels[index + 1];
  modalReturn = galleryCard ? document.activeElement : app.querySelector('[data-action=fact]');
  fact.innerHTML = `<article class="fact-card${galleryCard ? '' : ' victory-card'}">
    <button class="fact-close" data-action="close-fact" aria-label="关闭史实卡">${icon('close')}</button>
    <div class="fact-scroll"><div class="fact-art"><img src="${folioArt(index)}" alt="">
      <span class="fact-seal">通<br>漕</span>
      <span class="fact-art-caption">一舟已越岭</span>
    </div>
    <div class="fact-body">
      <div class="fact-kicker"><span class="eyebrow"><i></i> 史实卡 · 第${numeral[index]}卷</span><span aria-label="${stars}星${turn === null ? '' : `，用时${turn}步`}">${score(stars)} ${turn === null ? '' : `<small>${turn} 步</small>`}</span></div>
      <h2 id="fact-title">${level.factTitle}</h2><p>${level.fact}</p>
      <p class="fact-source">史料：<a href="${level.citation.url}" target="_blank" rel="noopener noreferrer">${level.citation.title}</a></p>
    </div></div>
    <div class="fact-actions fact-footer">${galleryCard ? '<button class="primary" data-action="close-fact">返回图鉴</button>' :
      `<button class="secondary" data-action="map">返回图卷</button><button class="primary" data-action="${next ? 'level' : 'ending'}" data-index="${index + 1}">${next ? `续开 · ${next.name}` : '收卷归航'} ${arrow}</button>`}</div>
  </article>`;
  fact.showModal();
  fact.querySelector('.fact-close').focus({ preventScroll: true });
}

function take(cell, direction) {
  if (!run || performance.now() < run.readyAt) return;
  const next = act(run.level, run.state, cell, direction);
  if (next === run.state) return;
  const before = inspect(run.level, run.state);
  if (typeof cell === 'number') press(run.cells[cell]);
  run.previous = run.state;
  run.state = next;
  run.showHint = false;
  sound.play(next.tiles[cell]?.kind === 'gate' || cell === 'divide' ? 'gate' : 'turn');
  const status = renderBoard();
  const outlets = [
    !before.southReady && status.southReady && run.level.destination,
    !before.northReady && status.northReady && run.level.north,
  ].filter(Number.isInteger);
  if (outlets.length) {
    sound.play('connect');
    for (const outlet of outlets) run.burst('splash',
      (outlet % run.level.width + .5) / run.level.width * 100,
      (Math.floor(outlet / run.level.width) + .5) / run.level.height * 100, 9);
  }
  if (status.won) finish(status);
  else saveRun();
  if (status.lost) app.querySelector('.fail-notice button').focus({ preventScroll: true });
}

function route() {
  if (opening.open) opening.close();
  const [view, value] = location.hash.slice(1).split('/');
  currentView = view || 'home';
  sound.setScene(view === 'level' && unlocked(Number(value)) && levels[value] ? Number(value) : currentView);
  if (view === 'level' && unlocked(Number(value)) && levels[value]) play(Number(value));
  else if (view === 'map') map();
  else if (view === 'gallery') gallery();
  else if (view === 'learning') learning();
  else if (view === 'credits') credits();
  else if (view === 'ending' && completed()) ending();
  else {
    currentView = 'home';
    home();
  }
}

function go(view, index) {
  const hash = view === 'level' ? `#level/${index}` : view === 'home' ? '' : `#${view}`;
  if (location.hash === hash) return;
  if (view === 'level' && currentView !== 'map' && currentView !== 'level') history.pushState(null, '', '#map');
  const replace = currentView === 'level' && (view === 'level' || view === 'ending');
  history[replace ? 'replaceState' : 'pushState'](view === 'level' ? { levelEntry: true } : null, '', hash || location.pathname + location.search);
  route();
}

document.addEventListener('click', (event) => {
  if (event.isTrusted) syncSound(true);
  const menu = app.querySelector('.sound-menu[open]');
  if (menu && !menu.contains(event.target)) menu.open = false;
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.action) press(button);
  switch (button.dataset.action) {
    case 'home': case 'map': case 'gallery': case 'credits': case 'ending': case 'learning': go(button.dataset.action); break;
    case 'opening': showOpening(); break;
    case 'scroll-leaf':
      document.getElementById(`leaf-${button.dataset.index}`)?.scrollIntoView({ block: 'nearest', inline: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
      break;
    case 'level': go('level', Number(button.dataset.index)); break;
    case 'retry': play(run.index, true); break;
    case 'wait': case 'divide': take(button.dataset.action); break;
    case 'hint':
      run.showHint = !run.showHint;
      renderBoard();
      if (run.showHint) {
        const drawer = button.closest('details');
        drawer.open = false;
        drawer.querySelector('summary').focus({ preventScroll: true });
      }
      break;
    case 'undo':
      if (run?.previous) {
        run.state = run.previous;
        run.previous = undefined;
        run.showHint = false;
        renderBoard();
        saveRun();
        app.querySelector('.tile:not(:disabled)[data-cell]')?.focus({ preventScroll: true });
      }
      break;
    case 'mute':
      soundSettings.muted = !soundSettings.muted;
      saveSound();
      break;
    case 'fact': openFact(); break;
    case 'gallery-fact': openFact(Number(button.dataset.index), true); break;
    case 'close-fact': fact.close(); break;
    default: if (button.dataset.cell !== undefined) take(Number(button.dataset.cell));
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id !== 'sound-volume') return;
  soundSettings.volume = event.target.valueAsNumber;
  saveSound();
});

app.addEventListener('submit', (event) => {
  if (!event.target.matches('[data-quiz]')) return;
  event.preventDefault();
  showQuizResult(event.target, best);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const drawer = event.target.closest('.tool-drawer[open]');
  if (drawer) {
    drawer.open = false;
    drawer.querySelector('summary').focus();
  }
  const menu = event.target.closest('.sound-menu[open]');
  if (menu) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

document.addEventListener('visibilitychange', () => syncSound());

app.addEventListener('pointermove', (event) => {
  const hero = event.target.closest('.hero');
  if (!hero || reduced.matches || event.pointerType !== 'mouse') return;
  const { left, top, width, height } = hero.getBoundingClientRect();
  hero.style.setProperty('--drift-x', `${((event.clientX - left) / width - .5) * -16}px`);
  hero.style.setProperty('--drift-y', `${((event.clientY - top) / height - .5) * -10}px`);
});

app.addEventListener('pointerout', (event) => {
  const hero = event.target.closest('.hero');
  if (hero && !hero.contains(event.relatedTarget)) {
    hero.style.removeProperty('--drift-x');
    hero.style.removeProperty('--drift-y');
  }
});

document.addEventListener('contextmenu', (event) => {
  const tile = event.target.closest('.tile-canal, .tile-split');
  if (!tile || tile.disabled || !isRightMouseClick(event)) return;
  event.preventDefault();
  if (event.isTrusted) syncSound(true);
  take(Number(tile.dataset.cell), -1);
});

fact.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const options = [...fact.querySelectorAll('button:not(:disabled), a[href]')];
  const boundary = event.shiftKey ? options[0] : options.at(-1);
  if (document.activeElement === boundary || !fact.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? options.at(-1) : options[0])?.focus();
  }
});

fact.addEventListener('close', () => {
  if (!fact.open && modalReturn?.isConnected) modalReturn.focus({ preventScroll: true });
});

addEventListener('popstate', route);
if (/^#level\/\d+$/.test(location.hash) && !history.state?.levelEntry) {
  const levelHash = location.hash;
  history.replaceState(null, '', '#map');
  history.pushState({ levelEntry: true }, '', levelHash);
}
route();
