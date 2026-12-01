// Player motion, cursor-facing direction and continuously draining survival vitals.
import { TUNE } from './config.js';
import { moveActor } from './world.js';
export function updatePlayer(s, input, dt) {
    const p = s.player, m = input.move();
    moveActor(s, p, m.x * TUNE.speed * dt, m.y * TUNE.speed * dt);
    if (m.x || m.y)
        p.walk += dt * 12;
    if (input.pointer.moved)
        p.angle = Math.atan2(input.pointer.y - (p.y - s.camera.y + 360), input.pointer.x - (p.x - s.camera.x + 640));
    else if (m.x || m.y)
        p.angle = Math.atan2(m.y, m.x);
    p.eating = Math.max(0, (p.eating || 0) - dt);
    p.hunger = Math.max(0, p.hunger - dt * (s.phase === 'Night' ? TUNE.hungerNight : TUNE.hungerDay));
    if (!p.hunger)
        p.hp -= dt * 3;
    p.cooldown = Math.max(0, p.cooldown - dt);
    p.swing = Math.max(0, p.swing - dt);
    p.hurt = Math.max(0, p.hurt - dt);
}
