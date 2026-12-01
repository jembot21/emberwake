import { createHusk, createAlphaHusk } from './creatures.js';
import { swing } from './combat.js';
import { drop } from './effects.js';
import { eat } from './crafting.js';

// These arrangements only change ordinary state. Rendering follows the play path.
export function stageShot(s, name) {
  if (!['cover', 'craft', 'night', 'rain'].includes(name)) return false;
  s.screen = 'play'; s.day = 2; s.nights = 1; s.time = 32; s.clock = 12.5;
  s.phase = 'Day'; s.bannerTime = 0; s.waveDay = 2;
  Object.assign(s.inventory, { Wood: 24, Stone: 12, Glowberries: 9, 'Raw Meat': 3, 'Cooked Meat': 4 });
  Object.assign(s.player, { x: 1680, y: 1270, hp: 100, hunger: 86, angle: 0, slot: 2 });
  Object.assign(s.camera, { x: 1640, y: 1270 });
  s.structures = [
    { kind: 'Campfire', x: 1580, y: 1320, fuel: 110, hp: 100 },
    { kind: 'Tent', x: 1430, y: 1240, hp: 100 },
    { kind: 'Wall', x: 1500, y: 1120, hp: 150 },
    { kind: 'Wall', x: 1580, y: 1120, hp: 150 },
  ];
  // Keep generated wilderness around a small, inhabited clearing.
  s.nodes = s.nodes.filter(n => Math.hypot(n.x - 1610, n.y - 1290) > 400);
  const grove = [[1740, 1270], [1940, 1190], [1980, 1310], [1910, 1430], [1290, 1410], [1330, 1090], [1780, 1020], [1510, 995], [1150, 1250], [2050, 1080], [1280, 1590], [1770, 1590]];
  for (let i = 0; i < grove.length; i++) s.nodes.push({ kind: 'Tree', x: grove[i][0], y: grove[i][1], hp: 60, maxHp: 60, variant: i * .071, wobble: 0, regrow: 0 });
  s.nodes.push({ kind: 'Rock', x: 1780, y: 1435, hp: 60, maxHp: 60, variant: .4, wobble: 0 });
  s.nodes.push({ kind: 'Bush', x: 1370, y: 1390, hp: 60, maxHp: 60, variant: .7, wobble: 0 });
  s.creatures = [{ kind: 'Hare', x: 1510, y: 1435, hp: 20, angle: 0, hop: 1.3, timer: 2 }];
  if (name === 'cover') {
    s.phase = 'Dusk'; s.time = 119; s.phaseProgress = .56; s.clock = 16.4;
    s.camera.y = 1330;
    Object.assign(s.player, { x: 1655, y: 1335, spear: true, torch: true, hunger: 94, angle: -.15 });
    s.structures[0].fuel = 128;
    s.structures.push({ kind: 'Torch', x: 1690, y: 1175, hp: 100 });
    s.creatures = [[1830, 1340], [1720, 1530], [1350, 1430]].map(([x, y]) => {
      const husk = createHusk(s, x, y);
      husk.angle = Math.atan2(s.player.y - y, s.player.x - x);
      husk.mode = 'prowl'; husk.stride = x * .02;
      return husk;
    });
    s.banner = 'GATHER THE LAST LIGHT'; s.bannerTime = 8;
  }
  if (name === 'craft') {
    s.craftOpen = true; s.player.spear = true; s.inventory.Wood = 38; s.inventory.Stone = 18;
    s.player.x = 1530; s.player.y = 1300; s.player.angle = -.4;
    s.structures.push({ kind: 'Torch', x: 1660, y: 1400, hp: 100 });
    s.banner = 'BUILD BEFORE THE DARK';
  }
  if (name === 'night') {
    s.day = 5; s.nights = 4; s.waveDay = 5;
    s.phase = 'Night'; s.phaseProgress = .03; s.time = 132.55; s.clock = 18; s.player.spear = true;
    s.player.torch = true;
    Object.assign(s.inventory, { Wood: 48, Stone: 26, Glowberries: 18, 'Raw Meat': 6, 'Cooked Meat': 12 });
    s.camera.y = 1320;
    s.player.x = 1695; s.player.y = 1340; s.player.hp = 82; s.player.hunger = 71; s.player.angle = .1;
    const recoil = createAlphaHusk(s, 1795, 1340); recoil.angle = Math.PI; s.creatures.push(recoil);
    swing(s); s.player.swing = .15; s.shake = 0; s.hitstop = 0;
    // A three-sided stockade leaves a visible eastern fighting entrance.
    s.structures[1].x = 1480; s.structures[1].y = 1260;
    s.structures[2].y = 1160; s.structures[3].y = 1160;
    for (const [x, y] of [[1660, 1160], [1740, 1160], [1390, 1220], [1390, 1285], [1390, 1350], [1390, 1415], [1430, 1450], [1510, 1450], [1590, 1450], [1670, 1450]]) {
      s.structures.push({ kind: 'Wall', x, y, hp: 150 });
    }
    s.structures.push({ kind: 'Torch', x: 1440, y: 1320, hp: 100 }, { kind: 'Torch', x: 1810, y: 1310, hp: 100 });
    drop(s, 'Raw Meat', 1, 1760, 1395);
    s.creatures.push(createHusk(s, 1450, 1515), createHusk(s, 1780, 1170));
    const attacker = createHusk(s, 1820, 1430);
    attacker.mode = 'lunge'; attacker.timer = .18; attacker.angle = -2.5;
    s.creatures.push(attacker);
    s.structures[0].fuel = 140; s.banner = 'DAY 05 · THE ALPHA AT THE GATE'; s.bannerTime = 8;
  }
  if (name === 'rain') {
    s.day = 3; s.nights = 2; s.phase = 'Day'; s.time = 48; s.rain = 1; s.clock = 22.7;
    s.player.x = 1515; s.player.y = 1300; s.player.hunger = 36; s.player.slot = 5; s.player.spear = true;
    s.structures[1].x = 1470; s.structures[1].y = 1235;
    s.structures.push({ kind: 'Wall', x: 1660, y: 1120, hp: 150 }, { kind: 'Wall', x: 1740, y: 1120, hp: 150 });
    s.structures.push({ kind: 'Torch', x: 1410, y: 1410, hp: 100 }, { kind: 'Torch', x: 1750, y: 1400, hp: 100 });
    eat(s); drop(s, 'Raw Meat', 1, 1690, 1375);
    s.banner = 'DAY 03 · THE RAIN FRONT'; s.bannerTime = 8;
  }
  for (let i = 0; i < 18; i++) s.particles.push({ x: 1580 + Math.sin(i * 8) * 16, y: 1310 - i * 4, vx: 0, vy: -30, color: i % 2 ? '#efb060' : '#ffe2a0', size: i % 3 + 1, life: 1 });
  s.frozen = true;
  return true;
}
