// Impact feedback, floating text, ash bursts and magnetic pickups.
import { distance } from './config.js';
export function floater(s, t, x, y, color = '#f6d397') {
    s.floaters.push({
        text: t, x, y, life: 1.6, max: 1.6, color
    });
}
export function burst(s, x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
        const a = s.rng() * 6.28, v = 25 + s.rng() * 110;
        s.particles.push({
            x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: .4 + s.rng() * .6, color, r: 1 + s.rng() * 3
        });
    }
}
export function drop(s, item, x, y, count = 1) {
    for (let i = 0; i < count; i++)
        s.pickups.push({
            item, x: x + (s.rng() - .5) * 44, y: y + (s.rng() - .5) * 35, age: 0, vy: -35 - s.rng() * 30
        });
}
export function updateEffects(s, dt) {
    for (const f of s.floaters) {
        f.y -= dt * 24;
        f.life -= dt;
    }
    s.floaters = s.floaters.filter(f => f.life > 0);
    for (const p of s.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 100 * dt;
        p.life -= dt;
    }
    s.particles = s.particles.filter(p => p.life > 0);
    for (const p of s.pickups) {
        p.age += dt;
        p.vy += dt * 180;
        if (p.age < .45)
            p.y += p.vy * dt;
        const d = distance(p, s.player);
        if (d < 120 && p.age > .35) {
            let v = dt * 360 / Math.max(1, d);
            p.x += (s.player.x - p.x) * v;
            p.y += (s.player.y - p.y) * v;
        }
        if (d < 23 && p.age > .45) {
            s.inventory[p.item]++;
            p.collected = true;
            floater(s, `+1 ${p.item}`, s.player.x, s.player.y - 48);
            s.events.push('pickup');
        }
    }
    s.pickups = s.pickups.filter(p => !p.collected);
    s.shake = Math.max(0, s.shake - dt * 23);
    s.bannerTime = Math.max(0, s.bannerTime - dt);
}
