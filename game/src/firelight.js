import { TUNING, clamp, distance } from './config.js';

export function sheltered(s, object) {
  return s.structures.some(b => b.kind === 'Tent' && b.hp > 0 && distance(b, object) < 170);
}
export function lightRadius(s, fire) {
  if (fire.kind === 'Torch') return 80;
  if (fire.fuel <= 0) return 0;
  const rainFactor = s.rain > .1 && !sheltered(s, fire) ? 1 - s.rain * .28 : 1;
  return (65 + 180 * Math.sqrt(clamp(fire.fuel / TUNING.fireMax, 0, 1))) * rainFactor;
}
export function updateFires(s, dt) {
  for (const fire of s.structures) {
    if (fire.kind !== 'Campfire') continue;
    const exposure = sheltered(s, fire) ? 1 : 1 + s.rain * (TUNING.rainBurn - 1);
    fire.fuel = Math.max(0, fire.fuel - TUNING.fireBurn * exposure * dt);
    if (fire.fuel > 0 && s.random() < dt * 15) s.particles.push({ x: fire.x + s.random() * 20 - 10, y: fire.y - 10, vx: s.random() * 16 - 8, vy: -35 - s.random() * 35, life: .7 + s.random() * .8, color: '#ffc46b', size: 1 + s.random() * 2 });
  }
  s.structures = s.structures.filter(b => b.hp > 0);
}

export function drawDarkness(ctx, s, width, height, offsetX, offsetY) {
  const progress = s.phaseProgress || 0;
  const darkness = s.phase === 'Night' ? .78 + .16 * Math.min(1, progress * 8) : s.phase === 'Dusk' ? .35 + progress * .43 : s.phase === 'Dawn' ? .94 - progress * .74 : .025;
  ctx.save();
  // Gradient tiles form a light field without erasing the already drawn world.
  const tile = 16;
  const lights = s.structures.filter(f => (f.kind === 'Campfire' && f.fuel > 0) || f.kind === 'Torch');
  if (s.player.torch) lights.push({ kind: 'Torch', x: s.player.x, y: s.player.y });
  for (let y = 0; y < height; y += tile) for (let x = 0; x < width; x += tile) {
    let light = .08;
    const wx = x + tile / 2 - offsetX, wy = y + tile / 2 - offsetY;
    for (const fire of lights) {
      const radius = lightRadius(s, fire), d = Math.hypot(wx - fire.x, wy - fire.y);
      light = Math.max(light, clamp((radius - d) / (radius * .55), 0, 1));
    }
    ctx.fillStyle = 'rgba(5,13,24,' + (darkness * (1 - light * .91)).toFixed(3) + ')';
    ctx.fillRect(x, y, tile + 1, tile + 1);
  }
  ctx.restore();
}
