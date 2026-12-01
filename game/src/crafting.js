// Recipes, placement validation and camp interactions.
import { distance, TUNE } from './config.js';
import { blocked } from './world.js';
import { floater, burst } from './effects.js';
import { CYCLE } from './config.js';
export const RECIPES = [{
        name: 'Campfire', cost: {
            Wood: 5, Stone: 3
        }, hint: 'Light, warmth & cooking', key: 'F'
    }, {
        name: 'Torch', cost: {
            Wood: 2
        }, hint: 'A small, lasting beacon', key: 'T'
    }, {
        name: 'Spear', cost: {
            Wood: 4, Stone: 3
        }, hint: 'Long reach · 36 damage', key: 'R'
    }, {
        name: 'Wall', label: 'Wooden Wall', cost: {
            Wood: 3
        }, hint: 'Blocks Husks · 100 strength', key: 'W'
    }, {
        name: 'Tent', cost: {
            Wood: 8, Stone: 4
        }, hint: 'Sleep & shelter nearby fires', key: 'G'
    }];
export function canAfford(s, r) {
    return Object.entries(r.cost).every(([k, v]) => s.inventory[k] >= v);
}
export function craft(s, index) {
    const r = RECIPES[index];
    if (!r || !canAfford(s, r) || (r.name === 'Spear' && s.player.spear)) {
        s.events.push('deny');
        return;
    }
    if (r.name === 'Spear') {
        for (const [k, v] of Object.entries(r.cost))
            s.inventory[k] -= v;
        s.player.spear = true;
        s.player.slot = 0;
        floater(s, 'Spear forged', s.player.x, s.player.y - 55);
        s.events.push('craft');
        return;
    }
    s.placing = r;
    s.craftOpen = false;
}
export function placementPoint(s, pointer) {
    return {
        x: Math.round((pointer.x + s.camera.x - 640) / 20) * 20, y: Math.round((pointer.y + s.camera.y - 360) / 20) * 20
    };
}
export function canPlace(s, p) {
    return distance(s.player, p) < 195 && distance(s.player, p) > 35 && !blocked(s, p.x, p.y, 22) && !s.structures.some(o => distance(o, p) < (o.kind === 'Tent' ? 76 : 48));
}
export function place(s, p) {
    if (!s.placing || !canAfford(s, s.placing) || !canPlace(s, p))
        return false;
    for (const [k, v] of Object.entries(s.placing.cost))
        s.inventory[k] -= v;
    s.structures.push({
        kind: s.placing.name, x: p.x, y: p.y, fuel: TUNE.fireFuel, hp: 100
    });
    burst(s, p.x, p.y, '#cba16b', 18);
    floater(s, `${s.placing.label || s.placing.name} built`, p.x, p.y - 60);
    s.placing = null;
    s.events.push('craft');
    return true;
}
export function nearbyInteraction(s) {
    const p = s.player;
    const fire = s.structures.filter(o => o.kind === 'Campfire' && distance(o, p) < 110).sort((a, b) => distance(a, p) - distance(b, p))[0];
    const tent = s.structures.find(o => o.kind === 'Tent' && distance(o, p) < 100);
    if (fire && fire.fuel > 0 && s.inventory['Raw Meat'] > 0)
        return {
            kind: 'cook', object: fire, text: 'E  Cook meat  ·  1 raw → 1 cooked'
        };
    if (fire && fire.fuel < 108 && s.inventory.Wood > 0)
        return {
            kind: 'feed', object: fire, text: 'E  Feed fire  ·  1 wood → +32 fuel'
        };
    if (tent && ['Night', 'Dusk'].includes(s.phase))
        return {
            kind: 'sleep', object: tent, text: 'E  Sleep until dawn  ·  −28 hunger'
        };
    if (fire)
        return {
            kind: 'info', object: fire, text: fire.fuel > 0 ? 'Rest by the fire to heal  ·  E feeds wood' : 'E  Relight fire  ·  1 wood'
        };
    return null;
}
export function interact(s) {
    const a = nearbyInteraction(s);
    if (!a)
        return;
    if (a.kind === 'cook') {
        s.inventory['Raw Meat']--;
        s.inventory['Cooked Meat']++;
        floater(s, '+1 Cooked Meat', s.player.x, s.player.y - 52);
        s.events.push('craft');
    }
    else if (a.kind === 'feed' || a.kind === 'info' && s.inventory.Wood > 0) {
        s.inventory.Wood--;
        a.object.fuel = Math.min(140, a.object.fuel + TUNE.feedFuel);
        floater(s, '+32 Fire fuel', a.object.x, a.object.y - 42);
        s.events.push('fire');
    }
    else if (a.kind === 'sleep') {
        if (s.player.hunger < 29) {
            floater(s, 'Too hungry to sleep', s.player.x, s.player.y - 50);
            return;
        }
        s.player.hunger -= 28;
        s.time = (s.day - 1) * CYCLE.total + 215;
        s.phase = 'Dawn';
        s.nights++;
        s.creatures = s.creatures.filter(e => e.kind === 'hare');
        s.spawnRemaining = 0;
        s.banner = `You survived Night ${s.nights}`;
        s.bannerTime = 7;
        s.events.push('dawn');
    }
}
export function eat(s) {
    let item = ['Glowberries', 'Cooked Meat'].includes(['', 'Wood', 'Stone', 'Glowberries', 'Raw Meat', 'Cooked Meat'][s.player.slot]) ? ['', 'Wood', 'Stone', 'Glowberries', 'Raw Meat', 'Cooked Meat'][s.player.slot] : null;
    if (!item) {
        floater(s, 'Select berries [4] or cooked meat [6]', s.player.x, s.player.y - 52);
        return;
    }
    if (s.inventory[item] <= 0)
        return;
    s.inventory[item]--;
    let v = item === 'Glowberries' ? 16 : 43;
    s.player.hunger = Math.min(100, s.player.hunger + v);
    s.player.eating = .9;
    floater(s, `+${v} Hunger`, s.player.x, s.player.y - 58, '#e4d27e');
    burst(s, s.player.x, s.player.y - 20, '#f6c579', 9);
    s.events.push('eat');
}
