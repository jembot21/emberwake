// Seeded island generation, resource nodes and collision boundaries.
import { ISLAND, distance } from './config.js';
export function onLand(x, y, margin = 0) {
    return ((x - ISLAND.x) / (ISLAND.rx - margin)) ** 2 + ((y - ISLAND.y) / (ISLAND.ry - margin)) ** 2 < 1;
}
export function createWorld(rng) {
    const s = {
        rng, time: 0, day: 1, phase: 'Day', nights: 0, rain: false, clock: 0, screen: 'title', nodes: [], decor: [], structures: [], creatures: [], pickups: [], particles: [], floaters: [], events: [], camera: {
            x: 1600, y: 1300
        }, player: {
            x: 1600, y: 1300, hp: 100, hunger: 88, angle: -.5, swing: 0, cooldown: 0, hurt: 0, walk: 0, spear: false, slot: 0
        }, inventory: {
            Wood: 3, Stone: 2, Glowberries: 3, 'Raw Meat': 0, 'Cooked Meat': 0
        }, craftOpen: false, placing: null, banner: '', bannerTime: 0, shake: 0, hitstop: 0, spawnRemaining: 0, spawnClock: 0, best: 0
    };
    for (let i = 0; i < 260; i++) {
        let x = 240 + rng() * 2720, y = 230 + rng() * 2140;
        if (!onLand(x, y, 60))
            continue;
        let d = Math.hypot(x - 1600, y - 1300);
        if (d < 200)
            continue;
        const roll = rng();
        let kind = roll < .55 ? 'pine' : roll < .79 ? 'rock' : 'bush';
        s.nodes.push({
            x, y, kind, hp: kind === 'pine' ? 3 : kind === 'rock' ? 4 : 2, max: kind === 'pine' ? 3 : kind === 'rock' ? 4 : 2, scale: .75 + rng() * .55, shake: 0, respawn: 0
        });
    }
    // A readable first gathering route, without spending the starting clearing.
    s.nodes.push({
        x: 1740, y: 1270, kind: 'pine', hp: 3, max: 3, scale: 1.08, shake: 0, respawn: 0
    }, {
        x: 1480, y: 1390, kind: 'rock', hp: 4, max: 4, scale: 1, shake: 0, respawn: 0
    }, {
        x: 1460, y: 1190, kind: 'bush', hp: 2, max: 2, scale: 1, shake: 0, respawn: 0
    });
    for (let i = 0; i < 1700; i++) {
        const x = rng() * 3200, y = rng() * 2600;
        if (onLand(x, y))
            s.decor.push({
                x, y, r: rng(), a: rng() * 6.28
            });
    }
    for (let i = 0; i < 9; i++) {
        let a = rng() * 6.28, r = 250 + rng() * 600;
        s.creatures.push({
            kind: 'hare', x: 1600 + Math.cos(a) * r, y: 1300 + Math.sin(a) * r, hp: 16, angle: a, timer: rng() * 4, hit: 0
        });
    }
    return s;
}
export function blocked(s, x, y, r = 14) {
    if (!onLand(x, y, 28))
        return true;
    return s.structures.some(o => o.kind === 'Wall' && Math.abs(x - o.x) < 38 + r && Math.abs(y - o.y) < 12 + r) || s.nodes.some(n => n.hp > 0 && n.kind !== 'bush' && distance(n, {
        x, y
    }) < (n.kind === 'pine' ? 18 : 27) + r);
}
export function moveActor(s, a, dx, dy, r = 14) {
    if (!blocked(s, a.x + dx, a.y, r))
        a.x += dx;
    if (!blocked(s, a.x, a.y + dy, r))
        a.y += dy;
}
