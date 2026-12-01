import { distance, TUNING } from './config.js';
import { sound } from './audio.js';

export function label(s, text, x, y, color = '#ffe4ac') {
  s.texts.push({ text, x, y, life: 1.6, maxLife: 1.6, color });
}
export function burst(s, x, y, color, count = 9) {
  for (let i = 0; i < count; i++) {
    const a = s.random() * Math.PI * 2, speed = 25 + s.random() * 110;
    s.particles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 20, life: .4 + s.random() * .5, color, size: 1 + s.random() * 3 });
  }
}
export function drop(s, name, count, x, y) {
  for (let i = 0; i < count; i++) {
    const a = s.random() * Math.PI * 2;
    s.pickups.push({ name, x: x + Math.cos(a) * 22, y: y + Math.sin(a) * 22, life: 90, age: 0, spin: s.random() * 6 });
  }
}
export function updateEffects(s, dt) {
  s.shake = Math.max(0, s.shake - dt * 18);
  s.hitstop = Math.max(0, s.hitstop - dt);
  s.bannerTime = Math.max(0, s.bannerTime - dt);
  s.messageTime = Math.max(0, s.messageTime - dt);
  for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += dt * 25; p.life -= dt; }
  for (const t of s.texts) { t.life -= dt; t.y -= dt * 23; }
  for (const item of s.pickups) {
    item.age += dt; item.life -= dt;
    const d = distance(item, s.player);
    if (d < TUNING.pickupRadius && item.age > .12) {
      const speed = Math.min(d, (180 + item.age * 200) * dt);
      item.x += (s.player.x - item.x) / Math.max(1, d) * speed;
      item.y += (s.player.y - item.y) / Math.max(1, d) * speed;
      if (d < 22) {
        s.inventory[item.name] = (s.inventory[item.name] || 0) + 1;
        label(s, '+1 ' + item.name, s.player.x + 12, s.player.y - 35);
        item.life = 0; sound('pickup');
      }
    }
  }
  s.particles = s.particles.filter(p => p.life > 0);
  s.texts = s.texts.filter(t => t.life > 0);
  s.pickups = s.pickups.filter(p => p.life > 0);
}
export function notify(s, message) { s.message = message; s.messageTime = 3; }
