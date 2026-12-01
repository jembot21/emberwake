// Hares wander and flee. Husks stalk, telegraph, lunge and attack walls.
import { distance } from './config.js';
import { moveActor, onLand, blocked } from './world.js';
import { inSafeLight } from './firelight.js';
import { damagePlayer } from './combat.js';
import { burst } from './effects.js';
export function createHusk(s, x, y) {
    return {
        kind: 'husk', x, y, hp: 58 + Math.min(28, s.day * 2), angle: 0, timer: .5 + s.rng(), mode: 'stalk', hit: 0, cooldown: 0
    };
}
export function updateCreatures(s, dt) {
    const p = s.player;
    if (s.phase === 'Night' && s.spawnRemaining > 0) {
        s.spawnClock -= dt;
        if (s.spawnClock <= 0) {
            let a = s.rng() * 6.28, x = p.x + Math.cos(a) * 530, y = p.y + Math.sin(a) * 430;
            if (onLand(x, y, 40) && !blocked(s, x, y, 16)) {
                s.creatures.push(createHusk(s, x, y));
                s.spawnRemaining--;
                s.spawnClock = 3.6;
            }
        }
    }
    for (const e of s.creatures) {
        if (e.hp <= 0)
            continue;
        e.timer -= dt;
        e.hit = Math.max(0, e.hit - dt);
        if (e.hit > 0)
            continue;
        let dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        if (e.kind === 'hare') {
            if (s.phase === 'Night') {
                if (d > 650)
                    e.hp = 0;
                continue;
            }
            if (d < 165) {
                e.angle = Math.atan2(-dy, -dx);
                moveActor(s, e, -dx / d * 135 * dt, -dy / d * 135 * dt, 8);
            }
            else {
                if (e.timer < 0) {
                    e.angle += s.rng() * 2.6 - 1.3;
                    e.timer = 1 + s.rng() * 3;
                }
                moveActor(s, e, Math.cos(e.angle) * 22 * dt, Math.sin(e.angle) * 22 * dt, 8);
            }
            continue;
        }
        if (s.phase === 'Dawn' || s.phase === 'Day') {
            e.x -= dx / d * 100 * dt;
            e.y -= dy / d * 100 * dt;
            if (d > 650)
                e.hp = 0;
            continue;
        }
        if (inSafeLight(s, e)) {
            let nearest = s.structures.filter(f => f.kind === 'Campfire' && f.fuel > 24).sort((a, b) => distance(e, a) - distance(e, b))[0];
            let ax = e.x - nearest.x, ay = e.y - nearest.y, ad = Math.hypot(ax, ay) || 1;
            moveActor(s, e, ax / ad * 105 * dt, ay / ad * 105 * dt, 13);
            e.mode = 'stalk';
            e.cooldown = .8;
            continue;
        }
        e.cooldown = Math.max(0, (e.cooldown || 0) - dt);
        e.angle = Math.atan2(dy, dx);
        if (e.mode === 'windup') {
            if (e.timer <= 0) {
                e.mode = 'lunge';
                e.timer = .32;
                e.lx = dx / d;
                e.ly = dy / d;
                s.events.push('snarl');
            }
            continue;
        }
        if (e.mode === 'lunge') {
            if (inSafeLight(s, {
                x: e.x + e.lx * 390 * dt, y: e.y + e.ly * 390 * dt
            })) {
                e.mode = 'stalk';
                e.cooldown = 1.3;
                continue;
            }
            moveActor(s, e, e.lx * 390 * dt, e.ly * 390 * dt, 13);
            if (distance(e, p) < 34) {
                damagePlayer(s, 17, e.x, e.y);
                e.timer = 0;
            }
            if (e.timer <= 0) {
                e.mode = 'stalk';
                e.cooldown = 1.8;
            }
            continue;
        }
        const next = {
            x: e.x + dx / d * 12, y: e.y + dy / d * 12
        };
        if (inSafeLight(s, next)) {
            const side = Math.sin(e.x * .03 + s.clock * .3) > 0 ? 1 : -1;
            moveActor(s, e, -dy / d * 25 * dt * side, dx / d * 25 * dt * side, 13);
            continue;
        }
        if (d < 148 && e.cooldown <= 0) {
            e.mode = 'windup';
            e.timer = .55;
            continue;
        }
        let speed = 47 + s.day * 3;
        const oldX = e.x, oldY = e.y;
        moveActor(s, e, dx / d * speed * dt, dy / d * speed * dt, 13);
        if (Math.abs(oldX - e.x) + Math.abs(oldY - e.y) < .01) {
            const wall = s.structures.find(o => o.kind === 'Wall' && distance(o, e) < 73);
            if (wall && e.cooldown <= 0) {
                wall.hp -= 19;
                e.cooldown = 1.1;
                burst(s, wall.x, wall.y, '#b58e5c', 6);
            }
            else {
                moveActor(s, e, -dy / d * speed * dt, dx / d * speed * dt, 13);
            }
        }
        if (d < 31 && e.cooldown <= 0) {
            damagePlayer(s, 12, e.x, e.y);
            e.cooldown = 1.5;
        }
    }
    s.structures = s.structures.filter(o => o.hp > 0);
    s.creatures = s.creatures.filter(e => e.hp > 0);
    if (s.phase === 'Day' && s.creatures.filter(e => e.kind === 'hare').length < 7 && s.rng() < dt * .05) {
        let a = s.rng() * 6.28;
        let x = 1600 + Math.cos(a) * 650, y = 1300 + Math.sin(a) * 650;
        s.creatures.push({
            kind: 'hare', x, y, hp: 16, angle: a, timer: 2, hit: 0
        });
    }
}
