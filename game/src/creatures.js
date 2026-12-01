import { distance, onIsland } from './config.js';
import { moveActor } from './world.js';
import { lightRadius } from './firelight.js';
import { burst, label } from './effects.js';
import { sound } from './audio.js';

export function createHusk(s, x, y) {
  return { kind: 'Husk', x, y, hp: 66 + s.day * 6, angle: 0, timer: 0, mode: 'stalk', vx: 0, vy: 0, stun: 0, stride: 0 };
}
export function createAlphaHusk(s, x, y) {
  const husk = createHusk(s, x, y);
  return { ...husk, kind: 'Alpha Husk', hp: husk.hp * 3 };
}
function spawnWave(s) {
  s.waveDay = s.day;
  const normalCount = 2 + s.day * 2, alphaCount = s.day < 2 ? 0 : s.day < 4 ? 1 : 2;
  for (let i = 0; i < normalCount + alphaCount; i++) {
    const a = s.random() * Math.PI * 2;
    let x = s.player.x + Math.cos(a) * 510, y = s.player.y + Math.sin(a) * 510;
    if (!onIsland(x, y, 90)) { x = 1600 + Math.cos(a) * 600; y = 1300 + Math.sin(a) * 600; }
    s.creatures.push(i < normalCount ? createHusk(s, x, y) : createAlphaHusk(s, x, y));
  }
}
export function updateCreatures(s, dt) {
  if (s.phase === 'Night' && s.waveDay !== s.day) spawnWave(s);
  for (const c of s.creatures) {
    const alpha = c.kind === 'Alpha Husk';
    c.hitFlash = Math.max(0, (c.hitFlash || 0) - dt);
    c.timer -= dt; c.stun = Math.max(0, (c.stun || 0) - dt);
    c.stride = (c.stride || 0) + dt * (alpha ? 6 : 10);
    if (c.vx || c.vy) {
      moveActor(s, c, (c.vx || 0) * dt, (c.vy || 0) * dt, 10);
      c.vx *= Math.exp(-dt * 8); c.vy *= Math.exp(-dt * 8);
    }
    if (c.stun > 0) continue;
    const d = distance(c, s.player);
    if (c.kind === 'Hare') {
      c.hop += dt * 12;
      if (d < 180) c.angle = Math.atan2(c.y - s.player.y, c.x - s.player.x);
      else if (c.timer <= 0) { c.angle += s.random() * 2 - 1; c.timer = 1 + s.random() * 3; }
      const speed = d < 180 ? 135 : 24;
      moveActor(s, c, Math.cos(c.angle) * speed * dt, Math.sin(c.angle) * speed * dt, 8);
      continue;
    }
    if (s.phase === 'Dawn' || s.phase === 'Day') { c.hp -= dt * 8; if (c.hp <= 0) continue; }
    c.angle = Math.atan2(s.player.y - c.y, s.player.x - c.x);
    const ward = s.structures.find(f => f.kind === 'Campfire' && f.fuel >= 25 && distance(c, f) < lightRadius(s, f) + 18);
    if (ward) {
      const a = Math.atan2(c.y - ward.y, c.x - ward.x), boundary = lightRadius(s, ward) + 7;
      if (distance(c, ward) < boundary) { c.x = ward.x + Math.cos(a) * boundary; c.y = ward.y + Math.sin(a) * boundary; }
      c.mode = 'prowl'; c.timer = .4;
      continue;
    }
    if (c.mode === 'windup' && c.timer <= 0) { c.mode = 'lunge'; c.timer = .32; }
    if (c.mode === 'lunge' && c.timer <= 0) { c.mode = 'recover'; c.timer = .85; }
    if ((c.mode === 'recover' || c.mode === 'prowl') && c.timer <= 0) c.mode = 'stalk';
    if (d < 110 && c.mode === 'stalk') { c.mode = 'windup'; c.timer = .48; }
    const speed = (c.mode === 'lunge' ? 265 : c.mode === 'stalk' ? 61 + s.day * 4 : 0) * (alpha ? .7 : 1);
    const dx = Math.cos(c.angle) * speed * dt, dy = Math.sin(c.angle) * speed * dt;
    const wall = s.structures.find(b => b.kind === 'Wall' && distance(c, b) < 58);
    if (wall && c.mode !== 'recover') {
      wall.hp -= dt * 16; c.mode = 'stalk';
    } else moveActor(s, c, dx, dy, alpha ? 22 : 13);
    if (d < (alpha ? 44 : 35) && c.mode === 'lunge' && s.player.hurt <= 0) {
      s.player.hp = Math.max(0, s.player.hp - 12 - s.day * 2); s.player.hurt = .8;
      c.mode = 'recover'; c.timer = .9; s.shake = 7;
      label(s, '-' + (12 + s.day * 2), s.player.x, s.player.y - 40, '#ef8976'); burst(s, s.player.x, s.player.y, '#d47d66'); sound('hurt');
    }
  }
  s.creatures = s.creatures.filter(c => c.hp > 0);
}
