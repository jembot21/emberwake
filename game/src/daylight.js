import { PHASES } from './config.js';
import { sound } from './audio.js';

export function updateDaylight(s, dt) {
  const previous = s.phase;
  s.time += dt;
  while (s.time >= 230 - 1e-8) { s.time -= 230; s.day++; }
  let elapsed = 0;
  for (const phase of PHASES) {
    if (s.time < elapsed + phase.length - 1e-8) {
      s.phase = phase.name; s.phaseProgress = (s.time - elapsed) / phase.length; break;
    }
    elapsed += phase.length;
  }
  if (previous !== s.phase) {
    s.banner = s.phase === 'Night' ? 'HOLD THE LIGHT' : s.phase === 'Dawn' ? 'THE EMBERS ENDURE' : s.phase === 'Day' ? 'A NEW DAY' : 'GATHER THE LAST LIGHT';
    s.bannerTime = 3.5;
    if (s.phase === 'Night') sound('night');
    if (s.phase === 'Dawn') s.nights++;
  }
  const wet = s.day % 3 === 0 ? Math.sin(Math.min(1, s.time / 30) * Math.PI / 2) : 0;
  s.rain += (wet - s.rain) * Math.min(1, dt * .3);
}

export function sleepUntilDawn(s) {
  if (s.phase !== 'Night' || s.player.hunger < 28) return false;
  s.time = 215; s.phase = 'Dawn'; s.phaseProgress = 0; s.nights++;
  s.player.hunger -= 28; s.creatures = s.creatures.filter(c => c.kind !== 'Husk');
  s.banner = 'YOU KEPT A SPARK ALIVE'; s.bannerTime = 4;
  return true;
}
