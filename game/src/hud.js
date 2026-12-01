// The entire interface uses the same weathered wood, brass and ember palette.
import { FONT, COLORS, ITEMS, CYCLE } from './config.js';
import { drawItem, line, ellipse, shape } from './art.js';
import { RECIPES, canAfford, nearbyInteraction } from './crafting.js';
import { sheltered } from './firelight.js';
export function text(c, t, x, y, size = 14, color = COLORS.cream, align = 'left', font = FONT) {
    c.font = `${size}px ${font}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(t, x, y);
}
export function panel(c, x, y, w, h) {
    c.fillStyle = '#102724ed';
    c.strokeStyle = '#827650';
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(x, y, w, h, 5);
    c.fill();
    c.stroke();
    c.strokeStyle = '#55614977';
    c.strokeRect(x + 5, y + 5, w - 10, h - 10);
    for (const a of [x + 10, x + w - 10])
        for (const b of [y + 10, y + h - 10]) {
            ellipse(c, a, b, 1.3, 1.3, '#bba36e');
        }
    line(c, [[x + 16, y + 1], [x + w - 16, y + 1]], '#c3a77077', 1);
}
function heart(c, x, y) {
    shape(c, [[x, y + 5], [x - 8, y - 3], [x - 8, y - 7], [x - 3, y - 9], [x, y - 5], [x + 4, y - 9], [x + 9, y - 7], [x + 9, y - 3]], '#e88d6b');
}
function hungerIcon(c, x, y) {
    ellipse(c, x, y, 8, 8, '#c9aa5f');
    line(c, [[x - 3, y + 3], [x + 3, y - 4]], '#edd79b', 2);
}
export function drawHud(c, s) {
    panel(c, 25, 24, 267, 111);
    text(c, 'THE LAST FIREKEEPER', 65, 44, 10, '#d5c99c');
    for (const [i, label, val, col] of [[0, 'HEALTH', s.player.hp, '#d98162'], [1, 'HUNGER', s.player.hunger, '#dcba63']]) {
        let y = 68 + i * 37;
        if (!i)
            heart(c, 46, y + 3);
        else
            hungerIcon(c, 46, y + 3);
        text(c, label, 64, y - 3, 10, '#c5ccb2');
        text(c, `${Math.ceil(Math.max(0, val))} / 100`, 273, y - 3, 11, COLORS.cream, 'right');
        c.fillStyle = '#071a18';
        c.fillRect(64, y + 7, 209, 9);
        c.fillStyle = col;
        c.fillRect(64, y + 7, 209 * Math.max(0, val) / 100, 9);
        c.fillStyle = '#fff1b426';
        c.fillRect(64, y + 7, 209 * Math.max(0, val) / 100, 2);
    }
    panel(c, 1058, 24, 197, 100);
    let a = (s.time % CYCLE.total) / CYCLE.total * Math.PI * 2 - Math.PI / 2;
    c.strokeStyle = '#556b5b';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(1099, 67, 25, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = '#f1c578';
    c.beginPath();
    c.arc(1099, 67, 25, -Math.PI / 2, a);
    c.stroke();
    for (let i = 0; i < 12; i++) {
        let a = i * Math.PI / 6;
        line(c, [[1099 + Math.cos(a) * 31, 67 + Math.sin(a) * 31], [1099 + Math.cos(a) * 33, 67 + Math.sin(a) * 33]], '#a6a27a', 1);
    }
    if (s.phase === 'Night') {
        ellipse(c, 1099, 67, 10, 12, '#e7d5a0');
        ellipse(c, 1105, 63, 9, 11, '#17302a');
    }
    else {
        ellipse(c, 1099, 67, 7, 7, '#f3cb78');
        for (let i = 0; i < 8; i++) {
            let a = i * Math.PI / 4;
            line(c, [[1099 + Math.cos(a) * 12, 67 + Math.sin(a) * 12], [1099 + Math.cos(a) * 15, 67 + Math.sin(a) * 15]], '#e8be71', 1);
        }
    }
    text(c, `DAY ${String(s.day).padStart(2, '0')}`, 1141, 46, 19);
    text(c, s.phase.toUpperCase(), 1142, 71, 11, '#e8b968');
    text(c, `${s.nights} NIGHT${s.nights === 1 ? '' : 'S'} SURVIVED`, 1240, 106, 10, '#bdc6a8', 'right');
    text(c, 'E M B E R W A K E', 640, 31, 23, '#eddbb3', 'center', 'Georgia');
    line(c, [[516, 51], [571, 51]], '#b8a47177', 1);
    line(c, [[710, 51], [765, 51]], '#b8a47177', 1);
    text(c, 'KEEP THE FLAME', 640, 52, 9, '#ccd0ae', 'center');
    if (s.rain) {
        panel(c, 1080, 136, 175, 31);
        text(c, 'RAIN  /  SEEK SHELTER', 1167, 152, 10, '#c6d3c5', 'center');
    }
    // Fire readouts belong to the object, and remain visible through the night mask.
    for (const f of s.structures.filter(o => o.kind === 'Campfire')) {
        const x = f.x - s.camera.x + 640, y = f.y - s.camera.y + 360;
        if (x < 50 || x > 1230 || y < 180 || y > 555)
            continue;
        panel(c, x - 66, y + 29, 132, 39);
        text(c, `FIRE  ${Math.ceil(f.fuel)} / 140`, x, y + 42, 10, '#efc687', 'center');
        c.fillStyle = '#071c18';
        c.fillRect(x - 48, y + 51, 96, 4);
        c.fillStyle = f.fuel < 24 ? '#d37656' : '#d9a651';
        c.fillRect(x - 48, y + 51, 96 * Math.min(1, f.fuel / 140), 4);
        if (s.rain && sheltered(s, f))
            text(c, 'SHELTERED', x, y + 80, 9, '#cbd7b9', 'center');
    }
    const labels = [s.player.spear ? 'Spear' : 'Branch', ...ITEMS];
    for (let i = 0; i < 6; i++) {
        let x = 354 + i * 96;
        panel(c, x, 620, 88, 76);
        if (s.player.slot === i) {
            c.strokeStyle = '#efbb6b';
            c.lineWidth = 2;
            c.strokeRect(x + 2, 622, 84, 72);
            ellipse(c, x + 44, 620, 2.8, 2.8, '#ffdb90');
        }
        text(c, `${i + 1}`, x + 10, 634, 10, '#bdbe9d');
        drawItem(c, labels[i], x + 43, 645, .8);
        text(c, labels[i], x + 44, 670, 11, COLORS.cream, 'center');
        text(c, i === 0 ? 'EQUIPPED' : String(s.inventory[labels[i]]), x + 44, 686, i === 0 ? 8 : 12, i === 0 ? '#9faf98' : '#f0cb85', 'center');
    }
    panel(c, 25, 630, 185, 55);
    text(c, 'FIELDCRAFT', 43, 647, 10, '#c1c9ac');
    text(c, '[ B ]  Recipes & building', 43, 669, 12, '#e4d3a6');
    text(c, `[M] SOUND ${s.muted ? 'OFF' : 'ON'}`, 1238, 695, 10, '#d2c7a4', 'right');
    text(c, 'WASD move   ·   MOUSE aim   ·   CLICK / SPACE swing   ·   E interact   ·   Q eat   ·   ESC pause', 640, 710, 10, '#bfc8ac', 'center');
    if (s.placing) {
        panel(c, 357, 548, 566, 49);
        text(c, `Place ${s.placing.label || s.placing.name} · click within reach · ESC cancel`, 640, 573, 14, '#f1d79c', 'center');
    }
    else if (!s.craftOpen) {
        let a = nearbyInteraction(s);
        if (a) {
            panel(c, 432, 552, 416, 34);
            text(c, a.text, 640, 570, 12, '#efd7a1', 'center');
        }
        else if (s.day === 1) {
            panel(c, 345, 555, 590, 33);
            text(c, 'Chop pines & crack stone. Build a campfire before the Husks arrive.', 640, 572, 12, '#e8d5a1', 'center');
        }
    }
    if (s.bannerTime > 0) {
        panel(c, 363, 94, 554, 48);
        text(c, s.banner, 640, 119, 18, '#f8d6a0', 'center', 'Georgia');
    }
    if (s.craftOpen)
        drawCrafting(c, s);
    if (s.player.hurt > .25) {
        const v = c.createRadialGradient(640, 360, 250, 640, 360, 740);
        v.addColorStop(0, '#a73f2900');
        v.addColorStop(1, `rgba(177,64,37,${s.player.hurt * .5})`);
        c.fillStyle = v;
        c.fillRect(0, 0, 1280, 720);
    }
}
function drawCrafting(c, s) {
    const x = 850;
    panel(c, x, 157, 390, 435);
    text(c, 'F I E L D C R A F T', 875, 184, 21, '#efd5a1', 'left', 'Georgia');
    text(c, 'Build a little hope. Spend it wisely.', 875, 204, 11, '#b6c0a4');
    RECIPES.forEach((r, i) => {
        const y = 213 + i * 67, afford = canAfford(s, r), owned = r.name === 'Spear' && s.player.spear;
        let color = owned ? '#8fbc9c' : afford ? '#f2d7a5' : '#89957e';
        c.fillStyle = i % 2 ? '#e0bd7507' : '#00000015';
        c.fillRect(863, y + 3, 364, 63);
        text(c, String(i + 1).padStart(2, '0'), 878, y + 23, 13, '#a59c72');
        text(c, r.label || r.name, 909, y + 20, 17, color);
        text(c, owned ? 'EQUIPPED' : Object.entries(r.cost).map(([k, v]) => `${v} ${k}`).join(' + '), 1220, y + 22, 11, owned ? '#a0c49d' : afford ? '#edbf70' : '#8b9580', 'right');
        text(c, r.hint, 909, y + 43, 11, afford ? '#b9c7ab' : '#7e907d');
        line(c, [[875, y + 65], [1218, y + 65]], '#61715555', 1);
    });
    text(c, 'CLICK a recipe or press 1–5   ·   [B] Close', 1045, 573, 11, '#d8c28d', 'center');
}
export function drawScreens(c, s) {
    if (s.screen === 'play')
        return;
    c.fillStyle = '#071c22ad';
    c.fillRect(0, 0, 1280, 720);
    if (s.screen === 'title') {
        text(c, 'A SURVIVAL TALE OF ASH & LIGHT', 640, 128, 12, '#d8c492', 'center');
        text(c, 'EMBERWAKE', 640, 205, 83, '#f6deb0', 'center', 'Georgia');
        text(c, 'You are the last firekeeper on an ash-drift island.', 640, 270, 20, '#ebdec0', 'center', 'Georgia');
        text(c, 'Gather by day. Build by dusk. Keep the dark at bay.', 640, 307, 16, '#b7c7b3', 'center');
        line(c, [[450, 349], [830, 349]], '#ac99615c', 1);
        panel(c, 362, 377, 556, 158);
        const controls = [['WASD / ARROWS', 'Move through the island'], ['MOUSE · CLICK / SPACE', 'Aim · swing your tool'], ['E · Q', 'Interact / feed / cook · eat selected food'], ['1–6 / WHEEL · B / TAB', 'Select hotbar · open crafting']];
        controls.forEach(([a, b], i) => {
            text(c, a, 386, 402 + i * 32, 11, '#e3bb77');
            text(c, b, 892, 402 + i * 32, 12, '#c5cdb5', 'right');
        });
        panel(c, 471, 566, 338, 53);
        text(c, 'ENTER OR CLICK TO KEEP THE FLAME', 640, 593, 13, '#f6d9a2', 'center');
        text(c, 'A keyboard & mouse journey  ·  Sound recommended  ·  [M] mute', 640, 657, 11, '#b6c5ae', 'center');
    }
    else if (s.screen === 'paused') {
        panel(c, 418, 240, 444, 219);
        text(c, 'THE EMBERS WAIT', 640, 292, 29, '#f1d3a2', 'center', 'Georgia');
        text(c, 'Paused', 640, 338, 17, '#c5d0b4', 'center');
        text(c, 'ESC or ENTER to return', 640, 411, 14, '#e8bd78', 'center');
    }
    else {
        panel(c, 397, 190, 486, 351);
        text(c, 'THE LONG VIGIL ENDS', 640, 241, 13, '#d6b177', 'center');
        text(c, 'The flame went out.', 640, 294, 34, '#f1d8ac', 'center', 'Georgia');
        text(c, String(s.nights).padStart(2, '0'), 640, 365, 65, '#f3c176', 'center', 'Georgia');
        text(c, 'NIGHTS SURVIVED', 640, 411, 13, '#c7cfb2', 'center');
        text(c, `BEST VIGIL  ${s.best} NIGHTS`, 640, 451, 11, '#b7c3a6', 'center');
        text(c, 'ENTER or CLICK to kindle again', 640, 501, 15, '#ead2a1', 'center');
    }
}
