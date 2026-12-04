const edges = [[0, -.5], [.5, 0], [0, .5], [-.5, 0]];

export function waterSegments(wet, incoming, columns) {
  return [...wet].flatMap(([cell, mask], order) => {
    const x = cell % columns + .5, y = Math.floor(cell / columns) + .5;
    return edges.flatMap(([dx, dy], direction) => {
      const bit = 1 << direction;
      if (!(mask & bit)) return [];
      const enters = incoming.get(cell) === bit;
      return [{ from: enters ? [x + dx, y + dy] : [x, y], to: enters ? [x, y] : [x + dx, y + dy], phase: -order * .17 + Number(!enters) * .15 }];
    });
  });
}

export function paintWater(canvas, columns, rows, reduced) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { update() {}, destroy() {} };
  let frame = 0, segments = [], last = 0;
  const resize = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio || 1, 1.75);
    const width = Math.round(canvas.clientWidth * scale), height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (reduced.matches) draw(900);
  });
  resize.observe(canvas);
  function draw(now) {
    if (!canvas.width || !canvas.height) return;
    ctx.setTransform(canvas.width / columns, 0, 0, canvas.height / rows, 0, 0);
    ctx.clearRect(0, 0, columns, rows);
    ctx.lineCap = 'round';
    for (const { from: [x, y], to: [a, b], phase } of segments) {
      const ox = b - y, oy = x - a;
      const px = (t) => x + (a - x) * t;
      const py = (t) => y + (b - y) * t;
      for (let lane = 0; lane < 2; lane++) {
        const cursor = ((now / 1150 + phase + lane * .48) % 1 + 1) % 1;
        const end = Math.min(1, cursor + .35);
        const drift = (lane - .5) * .11;
        const fade = Math.sin(Math.PI * cursor) ** .7;
        ctx.strokeStyle = `rgba(${lane ? '168,226,200' : '248,239,171'},${fade * (lane ? .56 : .78)})`;
        ctx.lineWidth = lane ? .014 : .022;
        ctx.beginPath();
        ctx.moveTo(px(cursor) + ox * drift, py(cursor) + oy * drift);
        ctx.quadraticCurveTo(px((cursor + end) / 2) + ox * (drift + .055), py((cursor + end) / 2) + oy * (drift + .055),
          px(end) + ox * drift, py(end) + oy * drift);
        ctx.stroke();
      }
    }
  }
  function tick(now) {
    if (now - last >= 34 && !document.hidden) {
      draw(now);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduced.matches) draw(900);
    else frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', sync);
  sync();
  return {
    update(wet, incoming) {
      segments = waterSegments(wet, incoming, columns);
      if (reduced.matches) draw(900);
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      reduced.removeEventListener('change', sync);
    },
  };
}
