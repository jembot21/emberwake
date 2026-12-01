import { TUNING, SLOTS, clamp, distance } from './config.js';
import { moveActor } from './world.js';
import { label } from './effects.js';
import { sound } from './audio.js';

export function updatePlayer(s, input, dt) {
  const p = s.player, direction = input.move();
  const length = Math.hypot(direction.x, direction.y);
  if (length) {
    moveActor(s, p, direction.x / length * TUNING.speed * dt, direction.y / length * TUNING.speed * dt);
    p.stride += dt * 12;
  }
  if (input.pointer.moved) {
    const target = { x: s.camera.x + input.pointer.x - 640, y: s.camera.y + input.pointer.y - 360 };
    p.angle = Math.atan2(target.y - p.y, target.x - p.x);
    s.pointerWorld = target;
  }
  p.cooldown = Math.max(0, p.cooldown - dt);
  p.swing = Math.max(0, p.swing - dt);
  p.hurt = Math.max(0, p.hurt - dt);
  p.eating = Math.max(0, p.eating - dt);
  p.hunger = Math.max(0, p.hunger - dt * (s.phase === 'Night' ? TUNING.hungerNight : TUNING.hungerDay));
  if (p.hunger <= 0) p.hp = Math.max(0, p.hp - dt * TUNING.starvation);
  if (p.hunger > 0 && s.structures.some(f => f.kind === 'Campfire' && f.fuel > 0 && distance(p, f) < 115)) p.hp = Math.min(100, p.hp + TUNING.healing * dt);
  if (p.hp <= 0) { s.screen = 'over'; s.craftOpen = false; s.placing = null; }
  s.camera.x += (p.x - s.camera.x) * Math.min(1, dt * 7);
  s.camera.y += (p.y - s.camera.y) * Math.min(1, dt * 7);
}

export function eatSelected(s) {
  const name = SLOTS[s.player.slot], amount = name === 'Glowberries' ? 16 : name === 'Cooked Meat' ? 43 : 0;
  if (!amount || !s.inventory[name]) return false;
  s.inventory[name]--;
  s.player.hunger = clamp(s.player.hunger + amount, 0, 100); s.player.eating = .8;
  label(s, '+' + amount + ' hunger', s.player.x, s.player.y - 40, '#b3d592'); sound('eat');
  return true;
}
