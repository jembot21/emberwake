import { COLORS, SLOTS, clamp, distance } from './config.js';
import { RECIPES, affordable } from './crafting.js';
import { drawItem } from './art.js';

export const CRAFT_BOX = { x: 742, y: 126, width: 488, rowY: 227, rowHeight: 73 };
function text(c, value, x, y, size = 14, color = COLORS.paper, align = 'left', serif = false) {
  c.font = (serif ? '' : '500 ') + size + 'px ' + (serif ? 'Georgia, serif' : 'ui-monospace, monospace');
  c.textAlign = align; c.fillStyle = color; c.fillText(value, x, y);
}
function panel(c, x, y, w, h, opacity = .94) {
  c.fillStyle = 'rgba(16,29,27,' + opacity + ')'; c.fillRect(x, y, w, h);
  c.strokeStyle = '#7b8d6c66'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
}
function rule(c, x, y, w) { c.fillStyle = '#81917444'; c.fillRect(x, y, w, 1); }
function bar(c, x, y, label, value, color) {
  text(c, label, x, y, 10, '#bfc8ac'); text(c, Math.ceil(value) + '/100', x + 215, y, 12, COLORS.paper, 'right');
  c.fillStyle = '#0b1718'; c.fillRect(x, y + 9, 215, 7); c.fillStyle = color; c.fillRect(x, y + 9, 215 * clamp(value / 100, 0, 1), 7);
}

export function drawCraft(c, s) {
  const { x, y, width: w, rowY, rowHeight } = CRAFT_BOX;
  panel(c, x, y, w, 480, .97);
  c.fillStyle = '#b6a172'; c.fillRect(x, y, 3, 480);
  text(c, 'THE FIREKEEPER’S NOTES', x + 26, y + 30, 10, '#a7b79c');
  text(c, 'Fieldcraft', x + 26, y + 66, 34, '#f0dfb9', 'left', true);
  text(c, 'B / TAB  CLOSE', x + w - 22, y + 29, 10, '#a6b59f', 'right');
  text(c, 'SUPPLIES  ' + s.inventory.Wood + ' Wood  /  ' + s.inventory.Stone + ' Stone', x + 26, y + 85, 11, '#edcd8e');
  rule(c, x + 25, y + 92, w - 50);
  RECIPES.forEach((recipe, i) => {
    const top = rowY + i * rowHeight, enabled = affordable(s, recipe) && !(recipe.kind === 'Spear' && s.player.spear);
    c.fillStyle = enabled ? '#34493c88' : '#1d302a88'; c.fillRect(x + 17, top - 7, w - 34, 65);
    c.strokeStyle = enabled ? '#8d9b6c66' : '#51624f44'; c.strokeRect(x + 17.5, top - 6.5, w - 35, 64);
    text(c, String(i + 1).padStart(2, '0'), x + 30, top + 18, 13, enabled ? COLORS.orange : '#73816e');
    text(c, recipe.name, x + 69, top + 15, 18, enabled ? '#ecdfbd' : '#9aa58f', 'left', true);
    const cost = Object.entries(recipe.cost).map(([name, amount]) => amount + ' ' + name).join('  +  ');
    text(c, cost, x + w - 30, top + 15, 11, enabled ? '#d4b77c' : '#9d8972', 'right');
    const subtitle = recipe.kind === 'Spear' && s.player.spear ? 'EQUIPPED · 36 DAMAGE · LONG REACH' : recipe.purpose;
    text(c, subtitle, x + 69, top + 40, 10, '#9aaa94');
  });
  text(c, 'Choose 1–5 or click a recipe. The island keeps moving.', x + 25, y + 459, 10, '#b0b79c');
}

function hotbar(c, s) {
  const start = 367, top = 617, size = 82, gap = 8;
  for (let i = 0; i < 6; i++) {
    const x = start + i * (size + gap), selected = s.player.slot === i;
    panel(c, x, top, size, 76, .92);
    if (selected) { c.strokeStyle = '#e2bc76'; c.lineWidth = 2; c.strokeRect(x + 1, top + 1, size - 2, 74); c.fillStyle = '#e2bc76'; c.fillRect(x + 24, top - 3, 34, 3); }
    const name = i === 2 ? s.player.spear ? 'Spear' : 'Branch' : SLOTS[i];
    text(c, String(i + 1), x + 8, top + 15, 10, selected ? '#edc78c' : '#8e9f8c');
    drawItem(c, name, x + 40, top + 31, 1.05);
    const compact = name === 'Glowberries' ? 'Berries' : name === 'Cooked Meat' ? 'Cooked' : name === 'Raw Meat' ? 'Raw meat' : name;
    text(c, compact, x + 41, top + 61, 10, '#d4d9bb', 'center');
    if (i !== 2) text(c, String(s.inventory[SLOTS[i]]), x + 71, top + 18, 12, '#f2dbac', 'right');
  }
  if (s.player.torch) {
    panel(c, 917, top, 82, 76, .92);
    text(c, 'GEAR', 958, top + 15, 9, '#e1bd7f', 'center');
    drawItem(c, 'Torch', 958, top + 35, .9);
    text(c, 'Torch', 958, top + 61, 10, '#d4d9bb', 'center');
  }
}

export function drawHud(c, s) {
  c.save();
  panel(c, 27, 25, 263, 130, .89);
  text(c, 'EMBERWAKE', 45, 52, 20, '#e8c991', 'left', true);
  text(c, 'THE LAST FIREKEEPER', 45, 69, 9, '#9dac96');
  bar(c, 46, 91, 'HEALTH', s.player.hp, '#b9c88b');
  bar(c, 46, 125, 'HUNGER', s.player.hunger, '#d49c62');
  panel(c, 1057, 25, 195, 101, .89);
  text(c, 'DAY ' + String(s.day).padStart(2, '0'), 1154, 57, 24, '#f0dfb8', 'center', true);
  text(c, s.phase.toUpperCase() + (s.rain > .2 ? ' / RAIN' : ' / ASHFALL'), 1154, 80, 10, '#bcc7ad', 'center');
  text(c, 'NIGHTS SURVIVED  ' + s.nights, 1154, 108, 10, '#d2ab73', 'center');
  const progress = s.time / 230;
  c.fillStyle = '#26382f'; c.fillRect(1080, 89, 148, 2); c.fillStyle = '#eac17b'; c.fillRect(1080, 88, 148 * progress, 3);
  const fire = s.structures.filter(f => f.kind === 'Campfire' && distance(f, s.player) < 260).sort((a, b) => distance(a, s.player) - distance(b, s.player))[0];
  if (fire) {
    panel(c, 28, 174, 238, 76, .87);
    text(c, 'THE HEARTH', 44, 195, 9, '#a8b599');
    text(c, 'FIRE ' + Math.round(fire.fuel) + '/140', 44, 218, 16, '#f1c17f');
    c.fillStyle = '#29392d'; c.fillRect(44, 229, 205, 4); c.fillStyle = '#dda15e'; c.fillRect(44, 229, 205 * fire.fuel / 140, 4);
  }
  const alpha = s.creatures.find(a => a.kind === 'Alpha Husk' && distance(a, s.player) < 300);
  if (alpha) {
    panel(c, 28, 266, 238, 65, .9);
    text(c, 'ALPHA HUSK', 44, 289, 17, '#ffcf91', 'left', true);
    text(c, Math.ceil(alpha.hp) + ' HP · ASH-MANED · 2 MEAT', 44, 313, 10, '#e0d5b6');
  }
  text(c, 'M  ' + (s.muted ? 'SOUND OFF' : 'SOUND ON'), 1248, 696, 10, '#b7c0a7', 'right');
  hotbar(c, s);
  text(c, 'WASD  MOVE     CLICK / SPACE  SWING     E  INTERACT     Q  EAT     B  FIELDCRAFT', 640, 600, 10, '#d2d6b4', 'center');
  if (s.bannerTime > 0 && !s.craftOpen) {
    const fade = Math.min(1, s.bannerTime);
    c.globalAlpha = fade; text(c, '—  ' + s.banner + '  —', 640, 85, 13, '#eddbab', 'center'); c.globalAlpha = 1;
  }
  if (s.messageTime > 0) {
    panel(c, 330, 550, 620, 32, .86); text(c, s.message, 640, 571, 11, '#f0d7a4', 'center');
  } else if (s.placing) {
    text(c, 'PLACE ' + s.placing.name.toUpperCase() + '  ·  CLICK TO BUILD  ·  ESC CANCELS', 640, 567, 12, '#efd29b', 'center');
  } else if (fire && distance(fire, s.player) < 130) {
    text(c, 'E  ' + (s.inventory['Raw Meat'] > 0 ? 'COOK RAW MEAT' : 'FEED FIRE · 1 WOOD = 32 FUEL'), 640, 567, 11, '#f0c98c', 'center');
  }
  if (s.craftOpen) drawCraft(c, s);
  c.restore();
}

export function drawScreen(c, s) {
  if (s.screen === 'play') return;
  c.save(); c.fillStyle = s.screen === 'title' ? '#0a171bcc' : '#0a171bdb'; c.fillRect(0, 0, 1280, 720);
  if (s.screen === 'title') {
    text(c, 'AN ASH-DRIFT ISLAND. ONE LAST SPARK.', 640, 190, 13, '#b5bea3', 'center');
    text(c, 'EMBERWAKE', 640, 298, 92, '#f1d6a0', 'center', true);
    rule(c, 460, 330, 360);
    text(c, 'Gather by day. Build by dusk. Hold the light.', 640, 380, 22, '#d5d5b6', 'center', true);
    text(c, 'YOU ARE THE LAST FIREKEEPER', 640, 417, 11, '#a3b4a0', 'center');
    panel(c, 469, 468, 342, 57, .8); text(c, 'ENTER  /  CLICK TO BEGIN', 640, 503, 15, '#ebc280', 'center');
    text(c, 'WASD / ARROWS  MOVE     MOUSE  AIM     CLICK / SPACE  SWING', 640, 572, 11, '#b5c1a9', 'center');
    text(c, 'B  FIELDCRAFT     E  INTERACT     Q  EAT     1–6  HOTBAR', 640, 598, 11, '#b5c1a9', 'center');
    text(c, 'SCORE · NIGHTS SURVIVED', 640, 659, 10, '#d4ad72', 'center');
  } else if (s.screen === 'paused') {
    text(c, 'A moment in the ashes', 640, 312, 48, '#efdab0', 'center', true);
    text(c, 'PAUSED', 640, 359, 12, '#c1c9ae', 'center');
    text(c, 'ENTER / P / ESC  TO RETURN', 640, 425, 14, '#e3bd80', 'center');
  } else {
    text(c, 'The last ember fades.', 640, 272, 54, '#efcf9e', 'center', true);
    text(c, 'But the island remembers your light.', 640, 319, 20, '#bec6ac', 'center', true);
    text(c, String(s.nights).padStart(2, '0'), 640, 415, 70, '#e5b36e', 'center', true);
    text(c, 'NIGHTS SURVIVED', 640, 445, 12, '#c3c8aa', 'center');
    text(c, 'ENTER / CLICK  TO REKINDLE', 640, 527, 14, '#e7c28a', 'center');
  }
  c.restore();
}
