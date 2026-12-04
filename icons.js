const shapes = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  map: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16',
  sound: 'M3 9h4l5-4v14l-5-4H3zm12 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  book: 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14',
  gallery: 'M8 3h12v14m-15-10h12v14H5zm3 10 3-4 3 4',
  info: 'M12 11v6m0-10h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  goal: 'M3 21h18M6 21V3l5 2 6-2v9l-6 2-5-2',
  undo: 'M9 5 3 11l6 6m-6-6h11a6 6 0 0 1 6 6',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  guide: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4',
  water: 'M12 2c-2 4-7 8-7 13a7 7 0 0 0 14 0c0-5-5-9-7-13Zm-4 13a4 4 0 0 0 4 4',
  split: 'M12 21V11m0 3c0-6-5-4-6-10m6 10c0-6 5-4 6-10M3 7l3-3 3 3m6 0 3-3 3 3',
  close: 'm6 6 12 12M18 6 6 18',
  lock: 'M7 10V7a5 5 0 1 1 10 0v3M5 10h14v11H5zm7 4v3',
};

export function icon(name) {
  return `<svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[name]}"/></svg>`;
}
