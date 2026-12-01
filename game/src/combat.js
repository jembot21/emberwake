// One resolved swing drives harvesting, creature damage and its feedback.
import { distance, TUNE } from './config.js';
import { burst, drop, floater } from './effects.js';
export function swing(s) {
    const p = s.player;
    if (p.cooldown > 0)
        return;
    p.swing = .28;
    p.cooldown = p.spear ? .42 : .48;
    const reach = p.spear ? TUNE.spearReach : TUNE.branchReach;
    let hit = false;
    for (const n of s.nodes) {
        if (n.hp <= 0 || distance(n, p) > reach + 16)
            continue;
        const a = Math.atan2(n.y - p.y, n.x - p.x) - p.angle;
        if (Math.cos(a) < .25)
            continue;
        n.hp--;
        n.shake = .25;
        hit = true;
        burst(s, n.x, n.y - 25, n.kind === 'pine' ? '#d79250' : n.kind === 'rock' ? '#b8c3b6' : '#d3d97e');
        s.events.push(n.kind === 'rock' ? 'stone' : 'chop');
        if (n.hp <= 0) {
            n.respawn = 150 + s.rng() * 80;
            drop(s, n.kind === 'pine' ? 'Wood' : n.kind === 'rock' ? 'Stone' : 'Glowberries', n.x, n.y, n.kind === 'pine' ? 5 : n.kind === 'rock' ? 4 : 3);
            burst(s, n.x, n.y - 20, '#e4b46a', 23);
        }
        break;
    }
    for (const e of s.creatures) {
        if (e.hp <= 0 || distance(e, p) > reach + 15 || Math.cos(Math.atan2(e.y - p.y, e.x - p.x) - p.angle) < .2)
            continue;
        let damage = p.spear ? TUNE.spearDamage : TUNE.branchDamage;
        e.hp -= damage;
        e.hit = .32;
        e.x += Math.cos(p.angle) * 25;
        e.y += Math.sin(p.angle) * 25;
        e.angle = p.angle + Math.PI;
        e.timer = 1;
        floater(s, String(damage), e.x, e.y - 48, '#ffd1a1');
        burst(s, e.x, e.y - 12, e.kind === 'hare' ? '#dedccc' : '#d77d49', 18);
        s.events.push('hit');
        hit = true;
        if (e.hp <= 0) {
            drop(s, e.kind === 'hare' ? 'Glowberries' : 'Raw Meat', e.x, e.y, e.kind === 'hare' ? 2 : 2);
            burst(s, e.x, e.y, '#9da79c', 25);
        }
    }
    if (hit) {
        s.hitstop = .048;
        s.shake = 2.2;
    }
}
export function damagePlayer(s, amount, x, y) {
    const p = s.player;
    if (p.hurt > 0)
        return;
    p.hp = Math.max(0, p.hp - amount);
    p.hurt = .85;
    s.shake = 7;
    s.hitstop = .07;
    floater(s, `−${amount}`, p.x, p.y - 45, '#f69c7a');
    burst(s, p.x, p.y - 10, '#df805a', 14);
    s.events.push('bite');
}
export function updateResources(s, dt) {
    for (const n of s.nodes) {
        n.shake = Math.max(0, n.shake - dt);
        if (n.hp <= 0) {
            n.respawn -= dt;
            if (n.respawn <= 0 && !s.structures.some(o => distance(o, n) < 85) && distance(s.player, n) > 45)
                n.hp = n.max;
        }
    }
}
