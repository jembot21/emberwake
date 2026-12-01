import { shorePath } from './terrain.js';
import { lightRadius, sheltered } from './firelight.js';
import { hash } from './random.js';

function ellipse(c, x, y, rx, ry, color) {
  c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function line(c, points, color, width = 2) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
}
function polygon(c, points, color) {
  c.fillStyle = color; c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill();
}
function shadow(c, x, y, size) { ellipse(c, x + 5, y + 6, size, size * .35, '#0c1b1a55'); }

export function drawGround(c, s, bounds) {
  c.fillStyle = '#193b40'; c.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
  shorePath(c, -24); c.fillStyle = '#38605d'; c.fill();
  shorePath(c, -9); c.fillStyle = '#688377'; c.fill();
  shorePath(c, 4); c.fillStyle = '#a09570'; c.fill();
  shorePath(c, 30); c.fillStyle = s.rain > .2 ? '#354e44' : '#465b46'; c.fill();
  // Large irregular patches keep the clearing readable beneath the detail.
  for (let i = 0; i < 12; i++) {
    ellipse(c, 700 + (i % 4) * 620, 650 + Math.floor(i / 4) * 620, 240, 160, i % 2 ? '#50634a40' : '#233f3540');
  }
  ellipse(c, 1600, 1300, 225, 140, s.rain > .2 ? '#555c4877' : '#89755144');
  for (const d of s.ground) {
    if (d.x < bounds.x - 10 || d.x > bounds.x + bounds.w + 10 || d.y < bounds.y - 10 || d.y > bounds.y + bounds.h + 10) continue;
    if (d.kind < .52) {
      for (let blade = -1; blade <= 1; blade++) {
        line(c, [[d.x, d.y], [d.x + blade * 4, d.y - d.size * (blade ? 1.1 : 1.8)]], blade ? '#84976a77' : '#b0b17b88', 1);
      }
    } else if (d.kind < .82) {
      ellipse(c, d.x + 2, d.y + 2, d.size + 1, d.size * .5, '#162c2b55');
      polygon(c, [[d.x - d.size, d.y], [d.x - 1, d.y - d.size * .7], [d.x + d.size, d.y - 1], [d.x + 2, d.y + 2]], '#87908488');
      line(c, [[d.x - d.size, d.y], [d.x - 1, d.y - d.size * .7], [d.x + 2, d.y - 2]], '#c1c2a566', 1);
    } else {
      ellipse(c, d.x, d.y, d.size * 3, d.size, '#283d3544');
      for (let fleck = 0; fleck < 3; fleck++) ellipse(c, d.x + fleck * 3 - 3, d.y + fleck % 2, 1.3, .6, '#c5c0a266');
    }
  }
}

export function drawNode(c, n, clock) {
  c.save(); c.translate(n.x, n.y);
  if (n.wobble > 0) c.rotate(Math.sin(clock * 60) * n.wobble * .16);
  if (n.hp <= 0) {
    if (n.kind === 'Tree') { ellipse(c, 0, 0, 16, 8, '#594837'); ellipse(c, 0, -4, 12, 7, '#ad9770'); }
    c.restore(); return;
  }
  const v = n.variant || 0;
  if (n.kind === 'Tree') {
    shadow(c, 0, 0, 43);
    polygon(c, [[-9, 3], [-6, -77], [4, -85], [12, 3]], '#483d31');
    line(c, [[2, -4], [0, -72]], '#8d7151', 3);
    const tiers = [[-43, 55, 46], [-66, 46, 42], [-88, 35, 38], [-112, 25, 40]];
    for (let i = 0; i < tiers.length; i++) {
      const [y, w, h] = tiers[i];
      polygon(c, [[-w, y + h * .45], [-w * .55, y - 6], [0, y - h], [w * .55, y - 4], [w, y + h * .45], [w * .3, y + h * .3], [0, y + h * .5]], ['#263e35', '#2f4e3e', '#3e6047', '#50704c'][i]);
      line(c, [[-w * .6, y + 4], [0, y - h + 10], [w * .4, y - 3]], '#a0a27044', 2);
      ellipse(c, -w * .2 + v * 5, y - 7, 2.1, 2.1, '#cf995a');
    }
  } else if (n.kind === 'Rock') {
    shadow(c, 0, 0, 33);
    polygon(c, [[-34, -4], [-29, -31], [-8, -49], [20, -39], [36, -13], [27, 6], [-6, 11]], '#65716b');
    polygon(c, [[-29, -31], [-8, -49], [20, -39], [7, -19], [-9, -16]], '#9ba49a');
    polygon(c, [[7, -19], [20, -39], [36, -13], [27, 6]], '#485952');
    line(c, [[-24, -3], [-7, -16], [-2, -34]], '#c0c2a355', 2);
  } else {
    shadow(c, 0, 0, 28);
    for (let i = 0; i < 5; i++) ellipse(c, Math.cos(i * 2.4) * 15, -10 + Math.sin(i * 2.4) * 8, 18, 15, i % 2 ? '#63764d' : '#405b3d');
    for (let i = 0; i < 9; i++) {
      const x = Math.cos(i * 2.4) * (9 + i), y = -15 + Math.sin(i * 2.4) * 12;
      ellipse(c, x, y, 3.2, 3.2, '#e9bb70'); ellipse(c, x - 1, y - 1, 1, 1, '#fff2ac');
    }
  }
  c.restore();
}

export function drawStructure(c, b, s, ghost = false) {
  c.save(); c.translate(b.x, b.y);
  if (ghost) c.globalAlpha = .55;
  shadow(c, 0, 0, b.kind === 'Tent' ? 64 : 37);
  if (b.kind === 'Campfire') {
    ellipse(c, 0, 0, 36, 23, '#363b32');
    for (let i = 0; i < 10; i++) ellipse(c, Math.cos(i * .628) * 31, Math.sin(i * .628) * 19, 8, 6, i % 2 ? '#98a18f' : '#6f7c71');
    line(c, [[-19, 7], [19, -6]], '#59422d', 9); line(c, [[-18, -6], [18, 9]], '#97714b', 7);
    if (b.fuel > 0 || ghost) {
      ellipse(c, 0, -2, 21, 10, '#e37432');
      const flicker = Math.sin(s.clock * 9) * 4;
      polygon(c, [[-16, -5], [-12, -25], [-5, -17], [1, -50 - flicker], [10, -29], [10, -16], [18, -26], [15, -4], [0, 4]], '#ef8d3f');
      polygon(c, [[-8, -5], [-4, -24], [2, -15], [5, -34 + flicker], [10, -10], [4, 2]], '#ffdc82');
      // Analytic embers animate during play and remain populated in frozen takes.
      for (let i = 0; i < 16; i++) {
        const age = (s.clock * .48 + i * .173) % 1;
        const x = Math.sin(i * 7.3 + age * 5) * (8 + age * 18) + age * 12;
        c.globalAlpha = (1 - age) * .85;
        ellipse(c, x, -18 - age * 105, i % 3 ? 1.2 : 2, 1.8, i % 2 ? '#ffd78c' : '#ff9b48');
      }
      c.globalAlpha = ghost ? .55 : 1;
    }
  } else if (b.kind === 'Tent') {
    line(c, [[-66, 16], [-31, -54], [21, -54], [65, 17]], '#433b2b', 3);
    polygon(c, [[-53, 13], [-5, -69], [55, -5], [31, 27]], '#b09a62');
    polygon(c, [[-5, -69], [48, -57], [91, 16], [31, 27]], '#7d744d');
    polygon(c, [[-42, 9], [-5, -57], [22, 22]], '#26392e');
    polygon(c, [[-5, -69], [-1, -54], [-20, 11], [-53, 13]], '#c7b47b');
    line(c, [[-5, -69], [31, 27], [91, 16]], '#ddc99a', 2);
    line(c, [[-44, 12], [-69, 33]], '#c2b185', 1); line(c, [[88, 14], [106, 32]], '#c2b185', 1);
    line(c, [[-70, 29], [-70, 37]], '#69523c', 3); line(c, [[106, 28], [106, 37]], '#69523c', 3);
    line(c, [[12, -49], [44, -43], [58, -20]], '#d2bc7f66', 2);
  } else if (b.kind === 'Wall') {
    for (let i = -3; i <= 3; i++) {
      const x = i * 10;
      polygon(c, [[x - 4, 7], [x - 4, -36], [x, -46 - (i % 2) * 3], [x + 4, -36], [x + 4, 7]], i % 2 ? '#8d7550' : '#a38b5f');
      line(c, [[x + 2, 2], [x + 2, -30]], '#534b35', 1);
    }
    line(c, [[-36, -6], [36, -6]], '#4e4b32', 5); line(c, [[-36, -26], [36, -26]], '#635b3c', 4);
  } else if (b.kind === 'Torch') {
    line(c, [[0, 8], [0, -39]], '#a28150', 6); line(c, [[-4, -33], [4, -33]], '#d6c294', 3);
    polygon(c, [[-7, -38], [-4, -52], [1, -68], [5, -49], [8, -39]], '#f4b65e');
    ellipse(c, 0, -42, 4, 8, '#ffdf86');
  }
  if (!ghost && b.kind === 'Campfire' && sheltered(s, b) && s.rain > .1) {
    c.fillStyle = '#b6ceae'; c.font = '10px monospace'; c.textAlign = 'center'; c.fillText('SHELTERED', 0, 35);
  }
  c.restore();
}

export function drawCreature(c, a, clock) {
  c.save(); c.translate(a.x, a.y);
  const alpha = a.kind === 'Alpha Husk';
  if (alpha) c.scale(2.2, 2.2);
  shadow(c, 0, 0, a.kind === 'Hare' ? 15 : 29);
  const facing = Math.cos(a.angle) < 0 ? -1 : 1; c.scale(facing, 1);
  if (a.kind === 'Hare') {
    const hop = Math.max(0, Math.sin(a.hop || clock * 8)) * 4;
    ellipse(c, 0, -10 - hop, 14, 10, '#c1bda3'); ellipse(c, 12, -17 - hop, 8, 8, '#d3cab0');
    ellipse(c, 11, -28 - hop, 3, 11, '#c2bda3'); ellipse(c, 18, -27 - hop, 3, 10, '#aca98e');
    ellipse(c, -13, -11 - hop, 5, 5, '#e4dac2'); ellipse(c, 16, -18 - hop, 1.5, 1.5, '#282f29');
    line(c, [[-7, -3], [0, -2], [8, -4]], '#a39f85', 3);
  } else {
    const flash = a.hitFlash > 0;
    const body = flash ? '#fff1d2' : alpha ? '#654c46' : '#142324', limb = flash ? '#fff9e9' : alpha ? '#493d3a' : '#172526';
    const walk = Math.sin(a.stride || 0) * 4;
    line(c, [[-17, -12], [-20 + walk, 5]], limb, 6); line(c, [[12, -12], [18 - walk, 5]], limb, 6);
    polygon(c, [[-25, -12], [-20, -29], [0, -35], [24, -30], [34, -20], [21, -13], [8, -10], [-7, -12]], body);
    if (alpha) {
      polygon(c, [[-23, -27], [-26, -44], [-17, -40], [-15, -51], [-6, -44], [0, -55], [7, -43], [16, -46], [21, -30], [9, -22], [0, -29], [-10, -25]], '#ded6b9');
      line(c, [[-22, -24], [-9, -32], [1, -35]], '#fff0cf', 3);
    }
    polygon(c, [[8, -27], [12, -46], [23, -34], [31, -42], [34, -21], [44, -15], [33, -10], [18, -16]], flash ? '#ffffff' : '#202e2b');
    line(c, [[-23, -22], [-37, -32], [-41, -27]], limb, 6);
    line(c, [[-12, -29], [2, -30], [10, -26]], '#516054', 2);
    ellipse(c, 29, -27, alpha ? 4 : 3, alpha ? 3 : 2, alpha ? '#ffce65' : '#ff9b50'); ellipse(c, 30, -27, 1, 1, '#fff0b3');
    if (a.mode === 'windup') { line(c, [[15, -53], [20, -59], [25, -53]], '#f6aa64', 2); }
    if (a.mode === 'lunge') {
      line(c, [[17, -15], [40, -8], [49, -19]], '#89927b', 3);
      for (let i = 0; i < 3; i++) line(c, [[-42 - i * 6, -18 + i * 8], [-64 - i * 6, -14 + i * 8]], '#c7c7a355', 2);
      line(c, [[43, -23], [52, -19], [49, -10]], '#f5ba79', 2);
    }
  }
  c.restore();
}

export function drawPlayer(c, p, clock) {
  c.save(); c.translate(p.x, p.y); shadow(c, 0, 0, 19);
  if (p.hurt > 0 && Math.sin(clock * 40) > 0) c.globalAlpha = .55;
  const stride = Math.sin(p.stride) * 3;
  line(c, [[-7, -4], [-8 - stride, 6]], '#273833', 7); line(c, [[6, -4], [7 + stride, 6]], '#273833', 7);
  polygon(c, [[-13, -23], [0, -32], [13, -23], [15, -2], [0, 4], [-15, -2]], '#7d9584');
  polygon(c, [[-13, -23], [-6, -28], [0, 1], [-15, -2]], '#4b6a5b');
  line(c, [[-10, -9], [11, -9]], '#ba9d63', 3);
  ellipse(c, 0, -33, 10, 11, '#d6b48b');
  polygon(c, [[-11, -34], [-9, -44], [2, -48], [12, -41], [11, -33], [4, -39], [-5, -37]], '#3e3c2f');
  line(c, [[-9, -25], [7, -26], [18, -19]], '#d8955b', 5);
  c.save(); c.translate(0, -19); c.rotate(p.angle);
  const swing = p.swing > 0 ? Math.sin(p.swing / .28 * Math.PI) : 0;
  c.rotate(swing * 1.5 - .3);
  line(c, [[7, 1], [19, 0]], '#d7b38a', 6);
  if (p.spear) {
    line(c, [[-20, 0], [67, 0]], '#b89c69', 4);
    polygon(c, [[67, -6], [85, 0], [67, 6], [60, 0]], '#c4d0bd'); line(c, [[58, -3], [63, 3]], '#68735b', 3);
  } else { line(c, [[15, 1], [51, 0], [59, -6]], '#b39a69', 7); line(c, [[36, 0], [44, -9]], '#8a714b', 4); }
  if (p.swing > 0) {
    c.strokeStyle = '#f7dd9a99'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, p.spear ? 106 : 71, -.8, .65); c.stroke();
    c.strokeStyle = '#fff0bd44'; c.lineWidth = 13; c.beginPath(); c.arc(0, 0, p.spear ? 104 : 69, -.8, .65); c.stroke();
  }
  c.restore();
  if (p.eating > 0) ellipse(c, 8, -32, 6, 4, '#d3a15e');
  c.restore();
}

export function drawItem(c, name, x, y, size = 1) {
  c.save(); c.translate(x, y); c.scale(size, size);
  if (name === 'Wood' || name === 'Branch') {
    line(c, [[-11, 5], [10, -5]], '#aa8753', 7); ellipse(c, 10, -5, 3, 4, '#d2b57c');
    if (name === 'Wood') line(c, [[-8, 10], [13, 0]], '#7e6846', 5);
  } else if (name === 'Stone') { polygon(c, [[-13, 6], [-9, -7], [4, -11], [14, 0], [10, 10], [-4, 12]], '#a3b1a5'); polygon(c, [[-9, -7], [4, -11], [2, 1], [-13, 6]], '#d0d4bf'); }
  else if (name === 'Glowberries') {
    for (let i = 0; i < 3; i++) ellipse(c, (i - 1) * 7, i % 2 * 6 - 3, 6, 6, '#eab867');
    line(c, [[-7, -7], [0, -10], [7, -7]], '#8ca576', 2);
  } else if (name === 'Spear') {
    line(c, [[-14, 12], [12, -12]], '#b9a071', 3); polygon(c, [[8, -13], [18, -18], [14, -7]], '#d0d7c1');
  } else if (name === 'Torch') {
    line(c, [[-6, 12], [3, -6]], '#b99b69', 4);
    polygon(c, [[-2, -5], [1, -17], [5, -23], [9, -10], [6, -3]], '#f6ac54');
    ellipse(c, 4, -8, 3, 5, '#ffe4a2');
  } else {
    ellipse(c, 0, 0, 13, 9, name === 'Raw Meat' ? '#c6796d' : '#a97444');
    line(c, [[-5, -2], [4, 3]], name === 'Raw Meat' ? '#efc1a0' : '#e1ad69', 3);
    ellipse(c, 10, -5, 4, 3, '#e6d6af');
  }
  c.restore();
}

export function drawFireGlow(c, s, b) {
  const radius = lightRadius(s, b);
  if (!radius) return;
  const glow = c.createRadialGradient(b.x, b.y, 6, b.x, b.y, radius);
  glow.addColorStop(0, '#ffd48c66'); glow.addColorStop(.25, '#ffb85538'); glow.addColorStop(.65, '#e7a65216'); glow.addColorStop(1, '#e7a65200');
  c.fillStyle = glow; c.fillRect(b.x - radius, b.y - radius, radius * 2, radius * 2);
}

export function drawAtmosphere(c, s, width, height) {
  const night = s.phase === 'Night' ? .65 + .35 * Math.min(1, s.phaseProgress * 8) : s.phase === 'Dusk' ? s.phaseProgress * .65 : s.phase === 'Dawn' ? 1 - s.phaseProgress : 0;
  c.save();
  // A sparse celestial veil, strongest at the distant upper edge of the field.
  for (let i = 0; i < 95 && night > 0; i++) {
    const x = hash(i, 17, s.seed) * width, y = hash(i, 31, s.seed) * height * .65;
    c.globalAlpha = night * (1 - s.rain * .9) * (1 - y / height) * (.22 + .18 * Math.sin(s.clock * .7 + i));
    ellipse(c, x, y, i % 11 ? .75 : 1.4, i % 11 ? .75 : 1.4, '#d2e5e2');
  }
  for (let i = 0; i < 62; i++) {
    const x = (hash(i, 53, s.seed) * width + s.clock * (5 + i % 4)) % width;
    const y = ((hash(i, 79, s.seed) * height - s.clock * (3 + i % 3)) % height + height) % height;
    c.globalAlpha = (.12 + hash(i, 97, s.seed) * .22) * (1 - s.rain * .7);
    ellipse(c, x + Math.sin(s.clock * .3 + i) * 9, y, i % 7 ? 1 : 1.7, .8, '#d9c99f');
  }
  c.restore();
}

export function drawWeather(c, s, width, height) {
  if (s.rain < .05) return;
  c.save(); c.fillStyle = 'rgba(22,44,50,' + s.rain * .18 + ')'; c.fillRect(0, 0, width, height);
  c.strokeStyle = '#bbd5ce66'; c.lineWidth = 1;
  for (let i = 0; i < 220 * s.rain; i++) {
    const x = ((i * 193.7 - s.clock * 155) % (width + 100) + width + 100) % (width + 100);
    const y = (i * 79.2 + s.clock * 610) % (height + 80) - 40;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 18); c.stroke();
  }
  for (let i = 0; i < 25; i++) {
    const x = (i * 147.2 + 41) % width, y = (i * 98.1 + 65) % height;
    c.strokeStyle = '#b7cbbb33'; c.beginPath(); c.ellipse(x, y, 3 + ((s.clock * 10 + i) % 7), 2, 0, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}
