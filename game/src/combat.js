import { TUNING, distance, angleDifference } from './config.js';
import { burst, drop, label } from './effects.js';
import { sound } from './audio.js';

export function swing(s) {
  const p = s.player;
  if (p.cooldown > 0) return false;
  p.cooldown = TUNING.swingCooldown; p.swing = .28;
  const reach = p.spear ? TUNING.spearReach : TUNING.branchReach;
  const damage = p.spear ? TUNING.spearDamage : TUNING.branchDamage;
  sound('swing');
  let hit = false;
  for (const target of [...s.nodes, ...s.creatures]) {
    if (target.hp <= 0 || distance(p, target) > reach) continue;
    const a = Math.atan2(target.y - p.y, target.x - p.x);
    if (Math.abs(angleDifference(a, p.angle)) > 1.15) continue;
    target.hp = Math.max(0, target.hp - damage); target.wobble = .3;
    const husk = target.kind === 'Husk' || target.kind === 'Alpha Husk';
    if (husk || target.kind === 'Hare') {
      target.hitFlash = .14;
      target.vx = Math.cos(a) * 230; target.vy = Math.sin(a) * 230; target.stun = .4;
      label(s, String(damage), target.x, target.y - 25, '#ffcf91');
    }
    burst(s, target.x, target.y - 15, target.kind === 'Rock' ? '#a1b8b3' : husk ? '#d47451' : '#c2a66b');
    hit = true;
    if (target.hp === 0) {
      if (target.kind === 'Tree') drop(s, 'Wood', 5, target.x, target.y);
      if (target.kind === 'Rock') drop(s, 'Stone', 4, target.x, target.y);
      if (target.kind === 'Bush' || target.kind === 'Hare') drop(s, 'Glowberries', 3, target.x, target.y);
      if (husk) drop(s, 'Raw Meat', 2, target.x, target.y);
      target.regrow = TUNING.regrow;
    }
  }
  if (hit) { s.hitstop = .055; s.shake = 4; sound('hit'); }
  s.creatures = s.creatures.filter(c => c.hp > 0);
  return true;
}

export function updateResources(s, dt) {
  for (const node of s.nodes) {
    node.wobble = Math.max(0, node.wobble - dt);
    if (node.hp > 0) continue;
    node.regrow -= dt;
    if (node.regrow <= 0 && !s.structures.some(b => distance(b, node) < 70)) node.hp = node.maxHp;
  }
}
