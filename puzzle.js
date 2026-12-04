const steps = [
  { letter: 'U', row: -1, col: 0 },
  { letter: 'R', row: 0, col: 1 },
  { letter: 'D', row: 1, col: 0 },
  { letter: 'L', row: 0, col: -1 },
];
const shares = [5, 3, 7];

export function rotate(mask, direction = 1) {
  return direction < 0 ? (mask >> 1) | ((mask & 1) << 3) : ((mask << 1) & 15) | (mask >> 3);
}

export function buildLevel(spec) {
  const { width, height } = spec;
  const tiles = Array.from({ length: width * height }, () => ({ kind: 'land', mask: 0 }));
  const at = ([row, col]) => {
    if (row < 0 || row >= height || col < 0 || col >= width) throw new Error(spec.name);
    return row * width + col;
  };
  function trace([row, col, route], branch = false) {
    const path = [at([row, col])];
    if (branch && tiles[path[0]].kind !== 'canal') throw new Error(spec.name);
    for (const letter of route) {
      const dir = steps.findIndex((step) => step.letter === letter);
      const next = at([row += steps[dir].row, col += steps[dir].col]);
      if (tiles[next].kind !== 'land') throw new Error(spec.name);
      tiles[path.at(-1)].mask |= 1 << dir;
      tiles[next] = { kind: 'canal', mask: 1 << ((dir + 2) % 4) };
      path.push(next);
    }
    return path;
  }
  const route = trace(spec.main);
  const source = route[0];
  const destination = route.at(-1);
  tiles[source].kind = 'source';
  tiles[destination].kind = 'destination';
  const branches = spec.branch ? trace(spec.branch, true) : [];
  const north = branches.at(-1);
  if (branches.length) {
    tiles[branches[0]].kind = 'split';
    tiles[north].kind = 'north';
  }
  const twists = new Map();
  for (const [path, values] of [[route, spec.turns], [branches, spec.branchTurns ?? []]]) {
    for (const [index, turns] of values) {
      const cell = path[index];
      if (tiles[cell]?.kind !== 'canal' && tiles[cell]?.kind !== 'split') throw new Error(spec.name);
      twists.set(cell, turns);
    }
  }
  for (const [path, index, kind] of [
    ...(spec.gates ?? []).map((index) => [route, index, 'gate']),
    ...(spec.branchGates ?? []).map((index) => [branches, index, 'gate']),
    ...(spec.tideGate === undefined ? [] : [[route, spec.tideGate, 'tide']]),
  ]) {
    const tile = tiles[path[index]];
    if (tile?.kind !== 'canal' || twists.has(path[index])) throw new Error(spec.name);
    tile.kind = kind;
  }
  for (const [row, col, mask] of spec.decoys ?? []) {
    const cell = at([row, col]);
    if (tiles[cell].kind !== 'land') throw new Error(spec.name);
    tiles[cell] = { kind: 'canal', mask };
  }
  const allocation = spec.allocation;
  if (allocation !== undefined && (!branches.length || !shares.includes(allocation) || allocation === shares[0])) throw new Error(spec.name);
  let par = (spec.gates?.length ?? 0) + (spec.branchGates?.length ?? 0) + (allocation === undefined ? 0 : shares.indexOf(allocation));
  for (const [cell, turns] of twists) {
    const tile = tiles[cell];
    const solution = tile.mask;
    for (let turn = 0; turn < turns; turn++) tile.mask = rotate(tile.mask);
    let current = tile.mask;
    while (current !== solution) {
      par++;
      current = rotate(current);
    }
  }
  const nextHigh = (turn) => {
    while (!highWater(spec.tide, turn)) turn++;
    return turn;
  };
  par = nextHigh(par);
  const silver = Math.max(par + 2, nextHigh(par + 1));
  let limit;
  if (spec.slack !== undefined) {
    limit = Math.max(par + spec.slack, nextHigh(silver + 1));
    while (!highWater(spec.tide, limit)) limit--;
  }
  return {
    ...spec, tiles, source, destination, north, par, silver, limit,
  };
}

export function highWater(tide, turn) {
  return !tide || tide.high.includes(turn % tide.period);
}

export function start(level) {
  return {
    tiles: level.tiles.map((tile) => ({ ...tile, open: false })),
    turn: 0,
    ...(level.allocation === undefined ? {} : { southShare: shares[0] }),
  };
}

export function packBoard(state) {
  return { turn: state.turn, cells: state.tiles.map(({ mask, open }) => mask | (open ? 16 : 0)),
    ...(state.southShare === undefined ? {} : { southShare: state.southShare }) };
}

export function restoreBoard(level, saved) {
  if (!Array.isArray(saved?.cells) || saved.cells.length !== level.tiles.length
    || !Number.isSafeInteger(saved.turn) || saved.turn < 0 || saved.turn > (level.limit ?? Infinity)) return;
  const state = start(level);
  state.turn = saved.turn;
  if (level.allocation !== undefined) {
    if (!shares.includes(saved.southShare)) return;
    state.southShare = saved.southShare;
  } else if (saved.southShare !== undefined) return;
  for (const [index, tile] of state.tiles.entries()) {
    const code = saved.cells[index];
    if (!Number.isInteger(code) || code < 0 || code > 31 || (code & 16 && tile.kind !== 'gate')) return;
    const mask = code & 15;
    let possible = tile.mask;
    if (tile.kind === 'canal' || tile.kind === 'split') {
      for (let turns = 0; turns < 4 && possible !== mask; turns++) possible = rotate(possible);
    }
    if (possible !== mask) return;
    tile.mask = mask;
    tile.open = Boolean(code & 16);
  }
  if (!inspect(level, state).won) return state;
}

export function tileKinds(level) {
  return new Set(level.tiles.map(({ kind }) => kind));
}

export function inspect(level, state) {
  const { tiles, turn } = state;
  const { width, height, source, destination, north, limit } = level;
  const high = highWater(level.tide, turn);
  const wet = new Map([[source, 0]]);
  const incoming = new Map();
  const previous = new Map();
  const queue = [source];
  let gap;
  const passable = (tile) => tile.kind !== 'gate' && tile.kind !== 'tide'
    || (tile.kind === 'gate' ? tile.open : high);
  for (const cell of queue) {
    const row = Math.floor(cell / width);
    const col = cell % width;
    for (const [dir, step] of steps.entries()) {
      const out = 1 << dir;
      if (!(tiles[cell].mask & out)) continue;
      const r = row + step.row;
      const c = col + step.col;
      if (r < 0 || r >= height || c < 0 || c >= width) {
        gap ??= { cell, dir };
        continue;
      }
      const neighbor = r * width + c;
      const entry = 1 << ((dir + 2) % 4);
      if (!(tiles[neighbor].mask & entry)) {
        gap ??= { cell, dir };
        continue;
      }
      if (!passable(tiles[neighbor])) {
        gap ??= { cell, dir };
        if (!incoming.has(neighbor)) incoming.set(neighbor, entry);
        wet.set(neighbor, (wet.get(neighbor) ?? 0) | entry);
        wet.set(cell, wet.get(cell) | out);
        continue;
      }
      if (!wet.has(neighbor)) {
        queue.push(neighbor);
        previous.set(neighbor, cell);
        incoming.set(neighbor, entry);
      }
      wet.set(neighbor, (wet.get(neighbor) ?? 0) | entry);
      wet.set(cell, wet.get(cell) | out);
    }
  }
  const allocationReady = level.allocation === undefined || state.southShare === level.allocation;
  const won = previous.has(destination) && (north === undefined || previous.has(north)) && allocationReady;
  const route = [];
  if (won) {
    for (let cell = destination; cell !== undefined; cell = previous.get(cell)) route.unshift(cell);
  }
  return {
    wet, incoming, high, won, route, gap: won ? undefined : gap, allocationReady,
    southReady: previous.has(destination),
    northReady: previous.has(north),
    lost: !won && limit !== undefined && turn >= limit,
    stars: turn <= level.par ? 3 : turn <= level.silver ? 2 : 1,
  };
}

export function act(level, state, cell, direction = 1) {
  const status = inspect(level, state);
  if (status.won || status.lost) return state;
  if (cell === 'wait') return level.tide ? { ...state, turn: state.turn + 1 } : state;
  if (cell === 'divide') return level.allocation === undefined ? state
    : { ...state, southShare: shares[(shares.indexOf(state.southShare) + 1) % shares.length], turn: state.turn + 1 };
  const tile = state.tiles[cell];
  let next;
  if (tile?.kind === 'gate') next = { ...tile, open: !tile.open };
  else if (tile?.kind === 'canal' || tile?.kind === 'split') next = { ...tile, mask: rotate(tile.mask, direction) };
  else return state;
  const tiles = state.tiles.slice();
  tiles[cell] = next;
  return { ...state, tiles, turn: state.turn + 1 };
}
