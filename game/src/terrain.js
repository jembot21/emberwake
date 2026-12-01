import { ISLAND, onIsland } from './config.js';

export function generateTerrain(random) {
  const nodes = [];
  const make = (kind, x, y) => ({ kind, x, y, hp: 60, maxHp: 60, regrow: 0, variant: random(), wobble: 0 });
  // A small clearing gives the first expedition a legible starting landmark.
  nodes.push(make('Tree', 1740, 1270), make('Rock', 1460, 1395), make('Bush', 1500, 1170));
  for (let i = 0; i < 390; i++) {
    const x = random.range(190, 3010), y = random.range(190, 2410);
    if (!onIsland(x, y, 80) || Math.hypot(x - 1600, y - 1300) < 225) continue;
    if (nodes.some(n => Math.hypot(n.x - x, n.y - y) < 60)) continue;
    nodes.push(make(random.pick(['Tree', 'Tree', 'Tree', 'Rock', 'Bush']), x, y));
  }
  const details = [];
  for (let i = 0; i < 2000; i++) {
    const x = random.range(100, ISLAND.width - 100), y = random.range(100, ISLAND.height - 100);
    if (onIsland(x, y, 15)) details.push({ x, y, size: random.range(1, 6), kind: random() });
  }
  return { nodes, details };
}

export function shorePath(ctx, inset = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 160; i++) {
    const a = i / 160 * Math.PI * 2;
    const ripple = Math.sin(a * 11) * 9 + Math.cos(a * 17) * 6;
    const x = ISLAND.cx + Math.cos(a) * (ISLAND.rx - inset + ripple);
    const y = ISLAND.cy + Math.sin(a) * (ISLAND.ry - inset + ripple);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
