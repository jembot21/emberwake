// World compositor: terrain, depth-sorted actors, light, weather, HUD and screens.
import { createRandom } from './random.js';
import { darkness } from './daylight.js';
import { drawTerrain } from './terrain.js';
import { drawPine, drawRock, drawBush, drawStructure, drawPlayer, drawCreature, drawItem, ellipse, line, glow } from './art.js';
import { drawDarkness, lightRadius } from './firelight.js';
import { drawHud, drawScreens, text, panel } from './hud.js';
import { placementPoint, canPlace } from './crafting.js';
export function createRenderer(canvas) {
    const c = canvas.getContext('2d', {
        alpha: false
    }), rng = createRandom(478);
    const motes = Array.from({
        length: 57
    }, () => ({
        x: rng() * 1280, y: rng() * 720, r: rng(), a: rng() * 6.28
    }));
    const rain = Array.from({
        length: 210
    }, () => ({
        x: rng() * 1400, y: rng() * 900, l: 10 + rng() * 16
    }));
    return {
        draw(s) {
            c.clearRect(0, 0, 1280, 720);
            const sh = s.shake || 0, dx = Math.sin(s.clock * 90) * sh, dy = Math.cos(s.clock * 117) * sh * .5;
            c.save();
            c.translate(640 - s.camera.x + dx, 360 - s.camera.y + dy);
            drawTerrain(c, s);
            // Light also warms the daytime ground; the darkness mask is applied later.
            for (const f of s.structures) {
                const r = lightRadius(s, f);
                if (r)
                    glow(c, f.x, f.y, r, '#eab04925');
            }
            for (const p of s.pickups) {
                const bob = Math.sin(s.clock * 4 + p.x) * 2;
                ellipse(c, p.x, p.y + 5, 12, 5, '#253c3055');
                glow(c, p.x, p.y, 23, '#dfbb6740');
                drawItem(c, p.item, p.x, p.y - 8 + bob, .8);
            }
            const objects = [...s.nodes.map(n => ({
                    y: n.y, draw: () => n.kind === 'pine' ? drawPine(c, n, s.clock) : n.kind === 'rock' ? drawRock(c, n, s.clock) : drawBush(c, n, s.clock)
                })), ...s.structures.map(o => ({
                    y: o.y, draw: () => drawStructure(c, o, s.clock)
                })), ...s.creatures.map(e => ({
                    y: e.y, draw: () => drawCreature(c, e, s.clock)
                })), {
                    y: s.player.y, draw: () => drawPlayer(c, s.player, s.clock)
                }];
            objects.sort((a, b) => a.y - b.y);
            for (const o of objects)
                if (Math.abs(o.y - s.camera.y) < 550)
                    o.draw();
            if (s.placing && s.pointer) {
                const p = placementPoint(s, s.pointer), valid = canPlace(s, p);
                ellipse(c, p.x, p.y, 45, 23, valid ? '#b6d99c44' : '#ef806a44');
                c.globalAlpha = .55;
                drawStructure(c, {
                    ...p, kind: s.placing.name, fuel: 100, hp: 100
                }, s.clock);
                c.globalAlpha = 1;
                line(c, [[s.player.x, s.player.y], [p.x, p.y]], valid ? '#d6d8a15a' : '#ed95787a', 1);
            }
            for (const p of s.particles) {
                c.globalAlpha = Math.min(1, p.life * 2);
                ellipse(c, p.x, p.y, p.r, p.r * .75, p.color);
            }
            c.globalAlpha = 1;
            c.restore();
            // A subtle saffron dusk and a grey rain veil preserve local color and UI contrast.
            if (s.phase === 'Dusk') {
                const dusk = c.createRadialGradient(660, 100, 50, 660, 180, 850);
                dusk.addColorStop(0, '#f3a84b55');
                dusk.addColorStop(1, '#ba603e22');
                c.fillStyle = dusk;
                c.fillRect(0, 0, 1280, 720);
            }
            if (s.rain) {
                c.fillStyle = '#68818b27';
                c.fillRect(0, 0, 1280, 720);
            }
            drawDarkness(c, s, darkness(s));
            // Eyes and tiny coals carry through the darkness, without revealing the whole animal.
            if (s.phase === 'Night')
                for (const e of s.creatures.filter(e => e.kind === 'husk')) {
                    c.save();
                    c.translate(e.x - s.camera.x + 640, e.y - s.camera.y + 360);
                    c.rotate(e.angle);
                    glow(c, 35, -2, 13, '#ff8c3855');
                    ellipse(c, 35, -2, 2.5, 1.7, '#ffbf67');
                    ellipse(c, 33, 7, 1.7, 1.2, '#ffd781');
                    c.restore();
                }
            if (s.rain) {
                c.save();
                c.strokeStyle = '#d2e2d64c';
                c.lineWidth = 1;
                for (const p of rain) {
                    let x = (p.x + s.clock * 95) % 1400 - 60, y = (p.y + s.clock * 650) % 900 - 100;
                    line(c, [[x, y], [x - 8, y + p.l]], '#c6d7ce58', 1);
                }
                for (let i = 0; i < 15; i++) {
                    let f = (s.clock * .8 + i * .37) % 1;
                    c.strokeStyle = `rgba(185,211,199,${(1 - f) * .16})`;
                    c.beginPath();
                    c.ellipse((i * 179) % 1280, 160 + (i * 137) % 530, 3 + f * 10, 1 + f * 3, 0, 0, 6.28);
                    c.stroke();
                }
                c.restore();
            }
            // Fine windborne embers, always on the same deterministic render clock.
            for (const p of motes) {
                let x = (p.x + s.clock * (6 + p.r * 10)) % 1300 - 10, y = (p.y - s.clock * (5 + p.r * 5) + Math.sin(s.clock * .4 + p.a) * 10 + 7200) % 720;
                c.globalAlpha = .15 + p.r * .55;
                ellipse(c, x, y, 1 + p.r, 1 + p.r * .4, p.r > .5 ? '#f7bf70' : '#c4d0aa');
            }
            c.globalAlpha = 1;
            const vignette = c.createRadialGradient(640, 350, 260, 640, 350, 770);
            vignette.addColorStop(0, '#071c2200');
            vignette.addColorStop(1, '#061b2859');
            c.fillStyle = vignette;
            c.fillRect(0, 0, 1280, 720);
            for (const f of s.floaters) {
                c.save();
                c.globalAlpha = Math.min(1, f.life * 2);
                c.shadowColor = '#102b26';
                c.shadowBlur = 5;
                c.shadowOffsetY = 2;
                text(c, f.text, f.x - s.camera.x + 640, f.y - s.camera.y + 360, 19, f.color, 'center');
                c.restore();
            }
            drawHud(c, s);
            drawScreens(c, s);
        }
    };
}
