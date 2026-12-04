import './style.css';
import landscape from './artwork/scroll.svg';
import boat from './artwork/boat.svg';
import { levels } from './levels.js';
import { act, inspect, start } from './puzzle.js';

const app = document.querySelector('#app');
const fact = document.querySelector('#fact');
const numeral = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const number = (index) => String(index + 1).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>';
const mountain = '<svg viewBox="0 0 32 22" aria-hidden="true"><path d="m1 19 8-11 4 5 7-11L31 19H1Zm11-5 4 5m1-12 3 3 3-3M4 22h25" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.2"/></svg>';
const key = 'lingqu-scrolls-v1';
let best = {};
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (data && typeof data === 'object') {
    best = Object.fromEntries(Object.entries(data).filter(([chapter, stars]) =>
      levels[chapter] && Number.isInteger(stars) && stars > 0 && stars <= 3));
  }
} catch {}
let run;
let animation = 0;

const unlocked = (index) => index === 0 || Boolean(best[index - 1] || best[index]);
const score = (stars) => '<span class="stars" aria-hidden="true">' +
  Array.from({ length: 3 }, (_, index) => `<i class="${index < stars ? 'earned' : ''}">${index < stars ? '✦' : '✧'}</i>`).join('') +
  '</span>';

function clearRun() {
  cancelAnimationFrame(animation);
  if (fact.open) fact.close();
  run = undefined;
}

function header(place) {
  return `<header class="mast">
    <button class="brand" data-action="home" aria-label="灵渠，返回首页"><span class="seal">靈</span><span>灵渠 <small>山水有脉</small></span></button>
    <span class="mast-region">${place}</span>
    <button class="text-button catalog" data-action="map"><span class="catalog-mark" aria-hidden="true">▤</span> 关卡图卷</button>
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
        <img class="hero-art" src="${landscape}" alt="" fetchpriority="high">
        <div class="hero-copy">
          <div class="hero-era"><span></span> 秦时 · 公元前二一四年 <span></span></div>
          <h1 id="game-title">灵渠<span class="title-seal">通<br>漕</span></h1>
          <p class="subtitle">山水有脉</p>
          <p class="intro">一渠分两水，一舟越千山。<br>转石启门，引湘入漓，铺开一幅可玩的青绿山水。</p>
          <div class="hero-actions">
            <button class="primary" data-action="level" data-index="${next < 0 ? 0 : next}">${played && next >= 0 ? '续开图卷' : '启卷引水'} ${arrow}</button>
            <button class="secondary" data-action="map">阅览关卡</button>
          </div>
        </div>
        <p class="art-inscription" aria-hidden="true">湘漓山色 <b>秦渠</b></p>
      </section>
      <div class="colophon"><span>${mountain} 青绿设色 · 水工解谜</span><span>十二卷一渠 <i></i> 湘江至漓江</span><span>壹卷山河　千载水声</span></div>
    </main>
  </div>`;
}

function map() {
  clearRun();
  const played = Object.keys(best).length;
  app.innerHTML = `<div class="site">
    ${header('十二卷 · 关卡图卷')}
    <main class="map">
      <div class="map-heading"><div><p class="eyebrow"><i></i> 湘漓之间</p><h1>关卡图卷</h1><p>沿水而行，一卷一段灵渠旧事。</p></div><span class="map-progress">已通 ${played} / ${levels.length} 卷</span></div>
      <div class="chapter-grid">${levels.map((level, index) => `
        <button class="chapter-card" data-action="level" data-index="${index}" ${unlocked(index) ? '' : 'disabled'} aria-label="第${numeral[index]}卷，${level.name}，${unlocked(index) ? (best[index] ? `${best[index]}星` : '未通关') : '尚未解锁'}">
          <span class="chapter-no">${number(index)}</span>
          <span class="chapter-title"><small>${level.region}</small><strong>${level.name}</strong></span>
          <span class="chapter-end">${unlocked(index) ? (best[index] ? score(best[index]) : arrow) : '未启'}</span>
        </button>`).join('')}</div>
      <p class="map-note">通关即可揭开下一卷；已经解锁的图卷可随时重玩。</p>
    </main>
  </div>`;
}

const edges = ['50 0', '100 50', '50 100', '0 50'];
const compass = ['北', '东', '南', '西'];
const labels = { gate: '斗门', tide: '水候门', split: '铧嘴', source: '湘江', destination: '漓江', north: '北渠' };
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

function drawTile(tile, i, city, high) {
  const { kind, mask } = tile;
  const mark = labels[kind];
  const gate = kind === 'gate' || kind === 'tide';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g class="terrain terrain-${(i * 17 + Math.floor(i / 5)) % 5}">${contour[(i * 17 + Math.floor(i / 5)) % 5]}</g>
    ${mask ? `<path class="bank" d="${channels(mask)}"/><path class="stone" d="${channels(mask)}"/><path class="dry" d="${channels(mask)}"/>` : ''}
    ${city ? `<path class="wet" d="${channels(city)}"/><path class="current" d="${channels(city)}"/>` : ''}
    ${landmarks[kind] ? `<g class="landmark ${city ? 'linked' : ''}"><circle cx="50" cy="50" r="20"/>${landmarks[kind]}</g>` : ''}
    ${gate ? gateGraphic(tile, high) : ''}
    ${kind === 'split' ? '<path class="split-drawing" d="M50 40l9 10-9 10-9-10Z"/>' : ''}
  </svg>${mark ? `<span class="tile-label">${mark}</span>` : ''}`;
}

function play(index) {
  if (!unlocked(index) || !levels[index]) return;
  clearRun();
  const level = levels[index];
  run = { level, index, state: start(level) };
  const { width, height, name, hint, region, tide, north, limit, par } = level;
  app.innerHTML = `<div class="site">
    ${header(region)}
    <main class="play">
      <aside class="play-info">
        <p class="eyebrow"><i></i> 第${numeral[index]}卷 <span>／</span> ${region}</p>
        <h1>${name}</h1>
        <p class="chapter-copy">${hint}</p>
        <div class="metrics"><div><span>已用步数</span><strong id="moves">0</strong>${limit === undefined ? '' : `<small> / ${limit}</small>`}</div>
          <div><span>三星目标</span><strong>${par}</strong><small> 步</small></div></div>
        <div class="objectives"><p><i id="south-dot"></i> 湘江 → 漓江 <span id="south-state"></span></p>
          ${north === undefined ? '' : '<p><i id="north-dot"></i> 湘江 → 北渠 <span id="north-state"></span></p>'}</div>
        ${tide ? '<div class="tide"><div><span id="water-text"></span><small id="tide-next"></small></div><div id="tide-meter"></div><button class="text-button" data-action="wait">候水 · 走一刻 →</button></div>' : ''}
        <div class="play-controls"><button class="secondary" data-action="retry">重开此卷</button>
          <button class="secondary read-fact" data-action="fact" hidden>重阅史实</button></div>
      </aside>
      <div class="board-panel">
        <div class="board-caption"><span>${mountain} 湘漓水图</span><span>卷 ${number(index)} <i></i> ${width} × ${height}</span></div>
        <div class="board-shell"><div class="board" id="board" style="--columns:${width};--rows:${height}"></div></div>
        <div class="board-footer"><span class="legend"><i></i> 水脉 <i></i> 石渠 ${index >= 2 ? '<i></i> 斗门' : ''}</span><span id="report" role="status"></span></div>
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
  renderBoard();
}

function renderBoard() {
  const { level, state, cells } = run;
  const status = inspect(level, state);
  const { wet, high, won, lost, southReady, northReady } = status;
  const update = (id, value) => {
    const field = document.getElementById(id);
    if (field.textContent !== String(value)) field.textContent = value;
  };
  for (const [i, tile] of state.tiles.entries()) {
    const mask = wet.get(i) || (i === level.source ? tile.mask : 0);
    const element = cells[i];
    const signature = `${tile.mask}:${mask}:${tile.open}:${tile.kind === 'tide' && high}`;
    if (element.dataset.signature !== signature) {
      element.dataset.signature = signature;
      element.innerHTML = drawTile(tile, i, mask, high);
    }
    if (element.tagName === 'BUTTON') {
      element.disabled = won || lost;
      const action = tile.kind === 'gate' ? (tile.open ? '已开，可关闭' : '已关，可打开') : '顺时针旋转';
      const directions = compass.filter((_, direction) => tile.mask & (1 << direction)).join('、');
      element.setAttribute('aria-label', `第${Math.floor(i / level.width) + 1}行第${i % level.width + 1}列，${labels[tile.kind] || '石渠'}，渠口${directions}，${action}`);
    }
  }
  update('moves', state.turn);
  const objective = (branch, connected) => {
    document.getElementById(`${branch}-dot`).classList.toggle('ready', connected);
    update(`${branch}-state`, connected ? '已通' : '未通');
  };
  objective('south', southReady);
  if (level.north !== undefined) objective('north', northReady);
  if (level.tide) {
    const { period, high: phases } = level.tide;
    const phase = state.turn % period;
    const until = Array.from({ length: period }, (_, i) => i).find((i) => phases.includes((phase + i) % period));
    update('water-text', high ? '高水 · 水候门开' : '低水 · 水候门闭');
    update('tide-next', high ? '宜行舟' : `${until} 刻后涨水`);
    document.getElementById('tide-meter').innerHTML = Array.from({ length: period }, (_, i) =>
      `<i class="${phases.includes(i) ? 'high' : ''} ${i === phase ? 'current-phase' : ''}"></i>`).join('');
    app.querySelector('[data-action=wait]').disabled = won || lost;
  }
  update('report', won ? '水路已通 · 粮舟起航' : lost ? '步数已用尽 · 可重开此卷' : '点石转渠，循水寻路');
  return status;
}

function finish(status) {
  const current = run;
  const { level, index } = current;
  best[index] = Math.max(best[index] || 0, status.stars);
  try { localStorage.setItem(key, JSON.stringify(best)); } catch {}
  const board = document.querySelector('#board');
  const route = status.route.map((cell) => [cell % level.width + .5, Math.floor(cell / level.width) + .5]);
  const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  overlay.setAttribute('class', 'voyage');
  overlay.setAttribute('viewBox', `0 0 ${level.width} ${level.height}`);
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `<path d="M${route.map((point) => point.join(' ')).join(' L')}"/><image href="${boat}" x="-.38" y="-.24" width=".76" height=".46"/>`;
  board.append(overlay);
  const path = overlay.querySelector('path');
  const vessel = overlay.querySelector('image');
  const length = path.getTotalLength();
  const startAt = performance.now();
  const duration = reduced.matches ? 0 : Math.min(2200, 750 + route.length * 95);
  function sail(now) {
    if (run !== current) return;
    const step = duration ? Math.min(1, (now - startAt) / duration) : 1;
    const point = path.getPointAtLength(length * step);
    const ahead = path.getPointAtLength(Math.min(length * step + .02, length));
    const behind = path.getPointAtLength(Math.max(length * step - .02, 0));
    const bearing = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
    vessel.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${bearing})`);
    if (step < 1) animation = requestAnimationFrame(sail);
    else {
      app.querySelector('[data-action=fact]').hidden = false;
      openFact();
    }
  }
  animation = requestAnimationFrame(sail);
}

function openFact() {
  const { level, state, index } = run;
  const { won, stars } = inspect(level, state);
  if (!won || fact.open) return;
  fact.innerHTML = `<article class="fact-card">
    <div class="fact-art" style="--landscape:url('${landscape}')">
      <span class="fact-seal">通<br>漕</span><button class="fact-close" data-action="close-fact" aria-label="关闭史实卡">×</button>
      <span class="fact-art-caption">一舟已越岭</span>
    </div>
    <div class="fact-body">
      <div class="fact-kicker"><span class="eyebrow"><i></i> 史实卡 · 第${numeral[index]}卷</span><span aria-label="${stars}星，用时${state.turn}步">${score(stars)} <small>${state.turn} 步</small></span></div>
      <h2 id="fact-title">${level.factTitle}</h2><p>${level.fact}</p>
      <div class="fact-actions"><button class="secondary" data-action="map">返回图卷</button>
      <button class="primary" data-action="${index + 1 === levels.length ? 'home' : 'level'}" data-index="${index + 1}">${index + 1 === levels.length ? '收卷归航' : '启下一卷'} ${arrow}</button></div>
    </div>
  </article>`;
  fact.showModal();
}

function take(cell) {
  if (!run) return;
  const next = act(run.level, run.state, cell);
  if (next === run.state) return;
  run.state = next;
  const status = renderBoard();
  if (status.won) finish(status);
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  switch (button.dataset.action) {
    case 'home': home(); break;
    case 'map': map(); break;
    case 'level': play(Number(button.dataset.index)); break;
    case 'retry': play(run.index); break;
    case 'wait': take('wait'); break;
    case 'fact': openFact(); break;
    case 'close-fact': fact.close(); break;
    default: if (button.dataset.cell !== undefined) take(Number(button.dataset.cell));
  }
});

fact.addEventListener('close', () => {
  const button = app.querySelector('[data-action=fact]:not([hidden])');
  if (button && !fact.open) button.focus();
});

home();
