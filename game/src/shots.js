// Reproducible, frozen real game states. No screenshot-only drawing or HUD exists.
import { CYCLE } from './config.js';
import { createHusk } from './creatures.js';
import { swing } from './combat.js';
import { eat } from './crafting.js';
import { drop, burst, updateEffects } from './effects.js';
export function stageShot(name, s) {
    s.screen = 'play';
    s.camera = {
        x: 1600, y: 1300
    };
    s.time = CYCLE.total + 32;
    s.clock = 18.6;
    s.day = 2;
    s.phase = 'Day';
    s.nights = 1;
    s.player.x = 1685;
    s.player.y = 1355;
    s.player.spear = true;
    s.player.angle = -.1;
    s.player.hunger = 86;
    s.inventory = {
        Wood: 18, Stone: 11, Glowberries: 7, 'Raw Meat': 3, 'Cooked Meat': 2
    };
    s.bannerTime = 0;
    // Clear just the occupied camp, preserving the procedural forest around it.
    s.nodes = s.nodes.filter(n => !(n.x > 1380 && n.x < 1820 && n.y > 1100 && n.y < 1460));
    s.structures = [{
            kind: 'Campfire', x: 1530, y: 1310, fuel: 110, hp: 100
        }, {
            kind: 'Tent', x: 1460, y: 1175, hp: 100
        }, {
            kind: 'Wall', x: 1640, y: 1155, hp: 100
        }, {
            kind: 'Wall', x: 1730, y: 1155, hp: 100
        }];
    s.creatures = [{
            kind: 'hare', x: 1370, y: 1350, hp: 16, angle: .2, timer: 2, hit: 0
        }];
    s.nodes.push({
        kind: 'pine', x: 1835, y: 1210, hp: 3, max: 3, scale: 1.22, shake: 0, respawn: 0
    }, {
        kind: 'bush', x: 1375, y: 1200, hp: 2, max: 2, scale: 1, shake: 0, respawn: 0
    }, {
        kind: 'rock', x: 1870, y: 1440, hp: 4, max: 4, scale: .95, shake: 0, respawn: 0
    });
    const fire = s.structures[0];
    if (name === 'craft') {
        s.time = CYCLE.total + 119;
        s.phase = 'Dusk';
        s.clock = 22.3;
        s.craftOpen = true;
        s.player.x = 1615;
        s.player.y = 1345;
        s.player.angle = -.3;
        s.inventory.Wood = 6;
        s.inventory.Stone = 3;
        s.structures.push({
            kind: 'Torch', x: 1370, y: 1280, hp: 100
        });
        s.banner = 'Night falls — the Husks are coming';
        s.bannerTime = 4;
    }
    else if (name === 'night') {
        s.time = CYCLE.total + 170;
        s.phase = 'Night';
        s.clock = 35.4;
        fire.fuel = 61;
        s.player.x = 1645;
        s.player.y = 1350;
        s.player.hp = 58;
        s.player.hunger = 23;
        s.player.angle = .02;
        s.creatures = [createHusk(s, 1730, 1352), createHusk(s, 1610, 1480), createHusk(s, 1440, 1467)];
        s.creatures[0].mode = 'lunge';
        s.creatures[0].timer = .2;
        s.creatures[0].lx = -1;
        s.creatures[0].ly = 0;
        swing(s);
        s.player.swing = .16;
        s.inventory.Wood = 4;
        s.inventory['Raw Meat'] = 1;
        s.banner = 'Hold the light. The dark is hungry.';
        s.bannerTime = 3;
    }
    else if (name === 'rain') {
        s.time = 2 * CYCLE.total + 44;
        s.day = 3;
        s.phase = 'Day';
        s.nights = 2;
        s.clock = 15.4;
        s.rain = true;
        s.player.x = 1650;
        s.player.y = 1350;
        s.player.hp = 76;
        s.player.hunger = 18;
        s.player.slot = 5;
        s.player.angle = -1;
        s.structures.push({
            kind: 'Wall', x: 1820, y: 1155, hp: 100
        }, {
            kind: 'Wall', x: 1420, y: 1430, hp: 66
        }, {
            kind: 'Wall', x: 1510, y: 1430, hp: 100
        }, {
            kind: 'Torch', x: 1740, y: 1430, hp: 100
        }, {
            kind: 'Torch', x: 1370, y: 1280, hp: 100
        });
        fire.fuel = 83;
        eat(s);
        s.player.eating = .8;
        s.floaters[0].y -= 16;
        drop(s, 'Raw Meat', 1760, 1455, 2);
        s.pickups.forEach(p => {
            p.age = 3;
            p.vy = 0;
        });
        s.inventory.Wood = 11;
        s.inventory.Stone = 6;
        s.banner = 'Day 3  /  The rains have come';
        s.bannerTime = 4;
    }
    else { // Cover: actual harvesting swing plus a pickup collected from the prior tree.
        // A lone Husk stalks at the treeline edge (right of frame) — the threat the
        // fire-fuel loop answers must be visible on the cover itself, not only in
        // the small night thumbnail. Fuel is high (110/140), so it lurks at the
        // firelight's edge in stalk mode rather than lunging in.
        const husk = createHusk(s, 2130, 1420);
        husk.angle = Math.atan2(s.player.y - 1420, s.player.x - 2130);
        husk.timer = 2.5;
        s.creatures.push(husk);
        s.player.x = 1705;
        s.player.y = 1355;
        s.player.angle = -.12;
        s.nodes.push({
            kind: 'pine', x: 1768, y: 1345, hp: 3, max: 3, scale: 1.15, shake: 0, respawn: 0
        });
        swing(s);
        s.player.swing = .17;
        drop(s, 'Wood', 1705, 1355);
        s.pickups[s.pickups.length - 1].age = .6;
        s.pickups[s.pickups.length - 1].x = s.player.x;
        s.pickups[s.pickups.length - 1].y = s.player.y;
        updateEffects(s, 0);
        const f = s.floaters.at(-1);
        if (f) {
            f.x = 1753;
            f.y = 1233;
        }
        burst(s, 1768, 1310, '#ebb366', 18);
        s.inventory.Wood = 18;
    }
    s.events = [];
    s.hitstop = 0;
    s.shake = 0;
    return s;
}
