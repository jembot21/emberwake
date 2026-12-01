// Fire simulation and light geometry. Rain only weakens unsheltered fires.
import { distance, clamp } from './config.js';
export function sheltered(s, f) {
    return s.structures.some(o => o.kind === 'Tent' && distance(o, f) < 170);
}
export function lightRadius(s, f) {
    if (f.kind === 'Torch')
        return 105;
    if (f.kind !== 'Campfire' || f.fuel <= 0)
        return 0;
    return (90 + Math.sqrt(clamp(f.fuel / 115, 0, 1)) * 132) * (s.rain && !sheltered(s, f) ? .64 : 1);
}
export function updateFires(s, dt) {
    for (const f of s.structures)
        if (f.kind === 'Campfire') {
            f.fuel = Math.max(0, f.fuel - dt * (s.rain && !sheltered(s, f) ? 1.25 : .65));
            if (f.fuel > 0 && distance(f, s.player) < 105 && s.player.hunger > 20)
                s.player.hp = Math.min(100, s.player.hp + dt * 1.6);
        }
}
export function inSafeLight(s, a) {
    return s.structures.some(f => f.kind === 'Campfire' && f.fuel > 24 && distance(f, a) < lightRadius(s, f));
}
export function drawDarkness(c, s, amount) {
    if (amount < .05)
        return;
    const layer = drawDarkness.layer || (drawDarkness.layer = Object.assign(document.createElement('canvas'), {
        width: 1280, height: 720
    })), l = layer.getContext('2d');
    l.clearRect(0, 0, 1280, 720);
    l.fillStyle = `rgba(4,12,24,${amount})`;
    l.fillRect(0, 0, 1280, 720);
    l.globalCompositeOperation = 'destination-out';
    for (const f of s.structures) {
        let r = lightRadius(s, f);
        if (!r)
            continue;
        r *= 1 + Math.sin(s.clock * 4 + f.x) * .025;
        let x = f.x - s.camera.x + 640, y = f.y - s.camera.y + 360;
        let g = l.createRadialGradient(x, y, 18, x, y, r);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(.4, 'rgba(0,0,0,.94)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        l.fillStyle = g;
        l.fillRect(x - r, y - r, r * 2, r * 2);
    }
    l.globalCompositeOperation = 'source-over';
    c.drawImage(layer, 0, 0);
}
