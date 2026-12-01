import { onIsland, distance, TUNING } from './config.js';
import { createRandom } from './random.js';
import { generateTerrain } from './terrain.js';

export function createWorld(random = createRandom(1)) {
  const terrain = generateTerrain(random);
  const creatures = [];
  for (let i = 0; i < 16; i++) creatures.push({ kind: 'Hare', x: random.range(650, 2550), y: random.range(650, 2050), hp: 20, angle: random() * 6.28, timer: random() * 3, hop: random() * 6.28, vx: 0, vy: 0 });
  return {
    random, nodes: terrain.nodes, ground: terrain.details, creatures, structures: [],
    player: { x: 1600, y: 1300, hp: 100, hunger: 100, angle: -.5, slot: 0, spear: false, torch: false, cooldown: 0, swing: 0, hurt: 0, eating: 0, stride: 0 },
    inventory: { Wood: 3, Stone: 3, Glowberries: 4, 'Raw Meat': 0, 'Cooked Meat': 0 },
    time: 0, clock: 0, day: 1, nights: 0, phase: 'Day', phaseProgress: 0,
    screen: 'title', craftOpen: false, placing: null, rain: 0,
    camera: { x: 1600, y: 1300 }, pointerWorld: { x: 1650, y: 1340 },
    pickups: [], particles: [], texts: [], shake: 0, hitstop: 0,
    banner: 'THE LAST FIREKEEPER', bannerTime: 4, message: '', messageTime: 0,
    waveDay: 0, muted: false, seed: 1,
  };
}

export function blocked(s, x, y, radius = TUNING.bodyRadius, ignore = null) {
  if (!onIsland(x, y, 30)) return true;
  for (const node of s.nodes) {
    if (node === ignore || node.hp <= 0 || node.kind === 'Bush') continue;
    const r = node.kind === 'Tree' ? 17 : 24;
    if (Math.hypot(x - node.x, y - node.y) < radius + r) return true;
  }
  return s.structures.some(b => b !== ignore && b.hp > 0 &&
    ((b.kind === 'Wall' && Math.abs(x - b.x) < 34 + radius && Math.abs(y - b.y) < 13 + radius) ||
     (b.kind === 'Tent' && Math.abs(x - b.x) < 35 + radius && Math.abs(y - b.y) < 24 + radius)));
}

export function moveActor(s, actor, dx, dy, radius = TUNING.bodyRadius) {
  if (!blocked(s, actor.x + dx, actor.y, radius, actor)) actor.x += dx;
  if (!blocked(s, actor.x, actor.y + dy, radius, actor)) actor.y += dy;
}

export function nearby(s, kind, reach = 120) {
  return s.structures.filter(b => b.kind === kind && b.hp > 0 && distance(b, s.player) < reach).sort((a, b) => distance(a, s.player) - distance(b, s.player))[0];
}
