import { VIEW } from './config.js';
import { drawGround, drawNode, drawCreature, drawPlayer, drawStructure, drawItem, drawFireGlow, drawWeather, drawAtmosphere } from './art.js';
import { drawDarkness } from './firelight.js';
import { drawHud, drawScreen } from './hud.js';
import { canPlace } from './crafting.js';

export function render(ctx, s) {
  const w = VIEW.width, h = VIEW.height;
  const jitter = s.shake * Math.sin(s.clock * 181), ox = w / 2 - s.camera.x + jitter, oy = h / 2 - s.camera.y + jitter * .6;
  ctx.save(); ctx.clearRect(0, 0, w, h); ctx.translate(ox, oy);
  drawGround(ctx, s, { x: -ox, y: -oy, w, h });
  const inFrame = a => a.x > -ox - 150 && a.x < -ox + w + 150 && a.y > -oy - 100 && a.y < -oy + h + 180;
  const objects = [];
  for (const n of s.nodes) if (inFrame(n)) objects.push({ y: n.y, draw: () => drawNode(ctx, n, s.clock) });
  for (const b of s.structures) if (inFrame(b)) objects.push({ y: b.y, draw: () => drawStructure(ctx, b, s) });
  for (const c of s.creatures) if (inFrame(c)) objects.push({ y: c.y, draw: () => drawCreature(ctx, c, s.clock) });
  objects.push({ y: s.player.y, draw: () => drawPlayer(ctx, s.player, s.clock) });
  for (const item of s.pickups) if (inFrame(item)) drawItem(ctx, item.name, item.x, item.y - 5 + Math.sin(s.clock * 4 + item.spin) * 2, .7);
  objects.sort((a, b) => a.y - b.y); for (const object of objects) object.draw();
  for (const b of s.structures) if (b.kind === 'Campfire' || b.kind === 'Torch') drawFireGlow(ctx, s, b);
  if (s.placing) {
    const point = s.pointerWorld, okay = canPlace(s, point);
    drawStructure(ctx, { ...point, kind: s.placing.kind, fuel: 100, hp: 100 }, s, true);
    ctx.strokeStyle = okay ? '#c4dc97' : '#ee866c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(point.x, point.y + 8, 40, 23, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([4, 6]); ctx.strokeStyle = '#dbddaa55'; ctx.beginPath(); ctx.arc(s.player.x, s.player.y, 190, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const p of s.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1; ctx.restore();
  drawDarkness(ctx, s, w, h, ox, oy);
  drawWeather(ctx, s, w, h);
  drawAtmosphere(ctx, s, w, h);
  ctx.save(); ctx.translate(ox, oy);
  for (const t of s.texts) {
    ctx.globalAlpha = Math.min(1, t.life * 2); ctx.font = 'bold ' + (/^-?\d+$/.test(t.text) ? 22 : 16) + 'px ui-monospace, monospace'; ctx.textAlign = 'center';
    ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#101b20'; ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y);
  }
  ctx.restore();
  const vignette = ctx.createRadialGradient(640, 330, 240, 640, 360, 760);
  vignette.addColorStop(0, '#07141500'); vignette.addColorStop(.6, '#07141512'); vignette.addColorStop(1, '#07141570');
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h);
  if (s.screen !== 'title') drawHud(ctx, s);
  drawScreen(ctx, s);
}
