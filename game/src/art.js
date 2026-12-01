// Hand-drawn canvas vocabulary: terrain props, structures, animals and the firekeeper.
// No textures, fonts, sprites or other assets are fetched.
import { FONT, COLORS } from './config.js';
export function ellipse(c, x, y, rx, ry, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
}
export function shape(c, points, fill, stroke = null, width = 1) {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    if (fill) {
        c.fillStyle = fill;
        c.fill();
    }
    if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
    }
}
export function line(c, points, color, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.stroke();
}
export function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, '#ff9b2300');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function drawPine(c, n, t = 0) {
    c.save();
    c.translate(n.x + (n.shake > 0 ? Math.sin(t * 65) * 4 : 0), n.y);
    c.scale(n.scale || 1, n.scale || 1);
    ellipse(c, 9, 7, 48, 15, '#203c303c');
    if (n.hp <= 0) {
        shape(c, [[-12, 0], [-10, -15], [8, -18], [14, -1]], '#66503b', '#3e4234', 2);
        ellipse(c, 0, -16, 10, 4, '#c59358');
        c.restore();
        return;
    }
    line(c, [[2, 0], [2, -98]], '#3d3c2f', 15);
    line(c, [[-2, -3], [-2, -86]], '#99714a', 4);
    line(c, [[0, -31], [-22, -56]], '#4b4230', 7);
    // Four irregular branch skirts, dark undersides and sunlit copper tips.
    for (let i = 0; i < 4; i++) {
        let y = -26 - i * 25, w = 45 - i * 9;
        shape(c, [[-w - 9, y + 7], [-w * .55, y - 13], [-w * .69, y - 18], [-w * .22, y - 35], [0, y - 52], [w * .3, y - 32], [w * .78, y - 14], [w * .54, y - 12], [w + 7, y + 5], [w * .35, y + 1], [w * .2, y + 7], [-w * .3, y + 1]], i % 2 ? '#8e5535' : '#a36237', '#563d2b', 1.5);
        shape(c, [[-w - 2, y + 3], [-w * .53, y - 13], [-w * .56, y - 18], [-w * .2, y - 30], [0, y - 47], [-w * .05, y - 13], [-w * .24, y + 2]], i % 2 ? '#d39752' : '#c18043');
        line(c, [[w * .16, y - 22], [w * .5, y - 7], [w * .28, y - 7]], '#e3a65a', 1.5);
    }
    for (let i = 0; i < 9; i++) {
        let x = Math.sin(i * 9 + n.x) * 30, y = -30 - (i * 13) % 105;
        c.fillStyle = '#f7ba62';
        c.fillRect(x, y, 2, 3);
    }
    if (n.hp < n.max) {
        c.fillStyle = '#1d3025';
        c.fillRect(-20, 17, 40, 4);
        c.fillStyle = '#ecb773';
        c.fillRect(-20, 17, 40 * n.hp / n.max, 4);
    }
    c.restore();
}
export function drawRock(c, n, t = 0) {
    c.save();
    c.translate(n.x + (n.shake ? Math.sin(t * 70) * 3 : 0), n.y);
    c.scale(n.scale || 1, n.scale || 1);
    if (n.hp <= 0) {
        ellipse(c, 0, 0, 17, 6, '#556354');
        c.restore();
        return;
    }
    ellipse(c, 6, 8, 37, 12, '#243c3038');
    shape(c, [[-35, 0], [-31, -27], [-10, -46], [17, -39], [34, -17], [31, 4], [8, 13], [-18, 10]], '#72837b', '#465c54', 2);
    shape(c, [[-31, -27], [-10, -46], [17, -39], [9, -19], [-8, -10]], '#a0aba0');
    shape(c, [[9, -19], [17, -39], [34, -17], [31, 4], [15, 3]], '#5a7068');
    line(c, [[-29, -4], [-8, -10], [9, -19], [25, -13]], '#bdc1a7', 2);
    line(c, [[0, -39], [-3, -25], [7, -22], [1, -11]], '#52685e', 2);
    ellipse(c, -21, 8, 9, 4, '#97994f');
    if (n.hp < n.max) {
        line(c, [[5, -30], [0, -15], [12, -7], [5, 5]], '#d6d3b1', 2);
    }
    c.restore();
}
export function drawBush(c, n, t = 0) {
    c.save();
    c.translate(n.x + (n.shake ? Math.sin(t * 65) * 3 : 0), n.y);
    ellipse(c, 0, 5, 31, 10, '#283e2d3c');
    for (let i = 0; i < 7; i++) {
        let a = i * 2.4, x = Math.cos(a) * 18, y = Math.sin(a) * 10 - 9;
        ellipse(c, x, y, 14, 11, i % 2 ? '#425d3f' : '#5c7545');
        line(c, [[x, y + 5], [x + 3, y - 3]], '#8b9856', 1);
    }
    if (n.hp > 0)
        for (let i = 0; i < 8; i++) {
            let a = i * 2.4, x = Math.cos(a) * 23, y = Math.sin(a) * 12 - 12;
            glow(c, x, y, 9, '#f6cc594a');
            ellipse(c, x, y, 3.5, 4, '#eed67b');
            ellipse(c, x - 1, y - 1, 1, 1, '#fff1bd');
        }
    c.restore();
}
export function drawFlame(c, x, y, size, t) {
    c.save();
    c.translate(x, y);
    let a = Math.sin(t * 7 + x) * 2, b = Math.cos(t * 11) * 3;
    glow(c, 0, -13 * size, 55 * size, '#ffac3540');
    c.beginPath();
    c.moveTo(-13 * size, 0);
    c.bezierCurveTo(-24 * size, -18 * size, -3 * size, -20 * size, (-4 + a) * size, -45 * size);
    c.bezierCurveTo(14 * size, -29 * size, (5 + b) * size, -20 * size, 14 * size, -13 * size);
    c.bezierCurveTo(23 * size, 7 * size, -12 * size, 12 * size, -13 * size, 0);
    c.fillStyle = '#ef6e32';
    c.fill();
    shape(c, [[-7 * size, 1], [(-9 + b) * size, -12 * size], [2 * size, -32 * size], [6 * size, -12 * size], [11 * size, -6 * size], [6 * size, 5 * size]], '#ffc768');
    shape(c, [[-4 * size, 2], [0, -17 * size], [7 * size, -4 * size], [4 * size, 5 * size]], '#fff1ad');
    for (let i = 0; i < 6; i++) {
        let f = (t * .45 + i * .18) % 1;
        ellipse(c, Math.sin(t + i * 5) * 15 * size, -(25 + f * 65) * size, (1 - f) * 1.8, (1 - f) * 2.6, `rgba(255,201,101,${1 - f})`);
    }
    c.restore();
}
export function drawStructure(c, o, t = 0) {
    c.save();
    c.translate(o.x, o.y);
    if (o.kind === 'Campfire') {
        ellipse(c, 5, 7, 48, 19, '#283a2c55');
        ellipse(c, 0, 0, 36, 21, '#3e4030');
        ellipse(c, 0, 0, 27, 15, '#583c2a');
        for (let i = 0; i < 10; i++) {
            const a = i * .628;
            ellipse(c, Math.cos(a) * 31, Math.sin(a) * 17, 7, 5, i % 3 ? '#8e9480' : '#bec0a2');
        }
        line(c, [[-19, -3], [18, 5]], '#624229', 10);
        line(c, [[-16, 6], [16, -9]], '#9c693b', 8);
        line(c, [[-15, 4], [14, -10]], '#c59452', 2);
        if (o.fuel > 0)
            drawFlame(c, 0, -8, .65 + Math.sqrt(Math.min(1, o.fuel / 115)) * .4, t);
    }
    if (o.kind === 'Tent') {
        ellipse(c, 8, 11, 78, 23, '#253b2c38');
        line(c, [[-71, 19], [-48, -15]], '#c5b58a', 1.5);
        line(c, [[58, -3], [84, 19]], '#b8a77d', 1.5);
        shape(c, [[-65, 6], [-12, -88], [15, -87], [71, 6], [33, 17], [-24, 18]], '#9f8a5b', '#354535', 2);
        shape(c, [[-12, -88], [15, -87], [71, 6], [18, 0]], '#c4ae76');
        shape(c, [[-65, 6], [-12, -88], [18, 0], [-24, 18]], '#82744d');
        shape(c, [[-48, 8], [-12, -65], [3, 5]], '#263a31');
        shape(c, [[-12, -65], [18, 0], [3, 5]], '#dfc692');
        line(c, [[-12, -88], [18, 0], [71, 6]], '#f0d7a1', 2);
        line(c, [[-65, 6], [-12, -88], [15, -87]], '#d4c28a', 2);
        line(c, [[15, -87], [16, -98]], '#634e32', 3);
        for (let x = -50; x < 70; x += 26)
            line(c, [[x, 12], [x - 3, 24]], '#d2bf88', 3);
    }
    if (o.kind === 'Wall') {
        ellipse(c, 0, 8, 47, 13, '#253b2b42');
        for (let i = 0; i < 7; i++) {
            let x = -39 + i * 13, h = 47 + (i % 2) * 7;
            shape(c, [[x, 6], [x, -h + 9], [x + 5, -h], [x + 11, -h + 8], [x + 11, 6]], i % 2 ? '#84603d' : '#9d7748', '#4e4a32', 1.5);
            line(c, [[x + 3, 0], [x + 3, -h + 13]], '#c39759', 1);
        }
        line(c, [[-41, -10], [47, -10]], '#574b32', 5);
        line(c, [[-41, -30], [47, -30]], '#584b32', 5);
        for (const x of [-30, 30]) {
            line(c, [[x, -36], [x + 5, -6]], '#d1b878', 2);
            line(c, [[x + 5, -36], [x, -6]], '#d1b878', 2);
        }
        if (o.hp < 100) {
            c.fillStyle = '#243a30';
            c.fillRect(-34, 16, 68, 4);
            c.fillStyle = '#d8a76b';
            c.fillRect(-34, 16, 68 * o.hp / 100, 4);
        }
    }
    if (o.kind === 'Torch') {
        ellipse(c, 5, 7, 22, 7, '#263a3038');
        line(c, [[0, 6], [0, -43]], '#55462e', 7);
        line(c, [[-2, 0], [-2, -43]], '#bd9352', 2);
        line(c, [[-7, -45], [7, -45]], '#5d4930', 5);
        drawFlame(c, 0, -46, .48, t);
    }
    c.restore();
}
export function drawPlayer(c, p, t) {
    c.save();
    c.translate(p.x, p.y);
    let moving = Math.sin(p.walk || 0) * 3;
    ellipse(c, 2, 5, 21, 9, '#172f2d55');
    c.save();
    c.rotate(p.angle + Math.PI / 2);
    ellipse(c, -7, 5 + moving, 6, 10, '#293c35');
    ellipse(c, 7, 5 - moving, 6, 10, '#293c35');
    c.restore();
    // A weathered teal cape, amber scarf, dark hood and one bright face.
    shape(c, [[-10, -22], [9, -24], [19, -1], [9, 6], [-16, 2]], p.hurt > .4 ? '#eed3ab' : '#285d58', '#163f3d', 2);
    shape(c, [[-10, -20], [-4, -10], [-7, 2], [-17, 1]], '#40847a');
    line(c, [[-3, -15], [-5, 1]], '#72a08c', 2);
    shape(c, [[-10, -22], [7, -26], [13, -16], [-4, -12]], '#d89b4c');
    shape(c, [[8, -19], [21, -10], [17, -3], [4, -17]], '#f0b968');
    ellipse(c, 0, -30, 13, 15, '#244e48');
    ellipse(c, 4, -29, 9, 10, '#d7af75');
    shape(c, [[-12, -31], [-9, -43], [2, -47], [13, -35], [5, -37], [-3, -31]], '#356960', '#153e3c', 1.5);
    line(c, [[-11, -32], [-4, -35], [7, -36]], '#5d9987', 2);
    ellipse(c, 7, -30, 1.1, 1.2, '#263b30');
    ellipse(c, 0, -29, 1.1, 1.2, '#263b30');
    line(c, [[-10, -6], [9, -6]], '#b19d65', 3);
    ellipse(c, -11, -7, 5, 7, '#9c7946');
    c.save();
    c.rotate(p.angle);
    let swing = p.swing > 0 ? Math.sin(p.swing / .28 * Math.PI) * 1.05 : 0;
    c.rotate(-swing);
    line(c, [[1, -12], [18, -13]], '#3e7569', 8);
    ellipse(c, 17, -13, 4, 4, '#dbb47c');
    if (p.eating) {
        ellipse(c, 17, -20, 8, 5, '#bd7d4c');
        line(c, [[12, -24], [21, -21]], '#f3d09a', 3);
    }
    else if (p.spear) {
        line(c, [[8, -13], [63, -13]], '#6e4c30', 5);
        line(c, [[9, -15], [58, -15]], '#c59b58', 1.5);
        shape(c, [[59, -19], [81, -13], [59, -7], [63, -13]], '#d9d6b3', '#6a8273', 1);
        for (let x = 46; x < 59; x += 4)
            line(c, [[x, -17], [x + 3, -10]], '#e0c591', 2);
    }
    else {
        line(c, [[8, -13], [47, -13], [54, -19]], '#876139', 6);
        line(c, [[18, -15], [47, -15]], '#d0aa6b', 2);
        line(c, [[38, -13], [44, -5]], '#876139', 4);
    }
    c.restore();
    if (p.swing > 0) {
        c.save();
        c.rotate(p.angle);
        c.strokeStyle = `rgba(255,223,160,${p.swing / .28 * .8})`;
        c.lineWidth = 6;
        c.beginPath();
        c.ellipse(10, -8, p.spear ? 86 : 62, p.spear ? 62 : 43, 0, -.9, .65);
        c.stroke();
        c.strokeStyle = '#fff4c6';
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(10, -8, p.spear ? 88 : 64, p.spear ? 64 : 45, 0, -.65, .3);
        c.stroke();
        c.restore();
    }
    c.restore();
}
export function drawCreature(c, e, t) {
    c.save();
    c.translate(e.x, e.y);
    if (e.kind === 'hare') {
        ellipse(c, 1, 4, 19, 7, '#29423433');
        const dir = Math.cos(e.angle) > 0 ? 1 : -1;
        c.scale(dir, 1);
        ellipse(c, 0, -5, 16, 11, '#d5d5b8');
        ellipse(c, -7, -1, 9, 8, '#b3bda6');
        ellipse(c, 12, -12, 9, 10, '#e8e4c9');
        c.save();
        c.rotate(.25);
        ellipse(c, 8, -29, 3.5, 13, '#dcdcc1');
        ellipse(c, 9, -29, 1.5, 9, '#adad91');
        c.restore();
        ellipse(c, 17, -30, 3, 12, '#eee8cd');
        ellipse(c, 17, -30, 1, 8, '#b2b298');
        ellipse(c, 17, -14, 1.6, 1.8, '#4b594a');
        ellipse(c, -15, -7, 5, 5, '#f4e8ce');
        ellipse(c, 7, 3, 7, 3, '#f0e9cf');
        c.restore();
        return;
    }
    c.rotate(e.angle);
    let stride = Math.sin(t * 9 + e.x) * 5;
    ellipse(c, 1, 6, 34, 13, '#122d2a59');
    let hurt = e.hit > 0;
    line(c, [[-18, -5], [-32, -9], [-42, -2]], hurt ? '#805e48' : '#273d3a', 9);
    for (const [x, y] of [[-13, -9], [-10, 10], [17, -8], [18, 9]])
        line(c, [[x, y], [x + (y > 0 ? stride : -stride), y * 2]], '#172c2d', 6);
    shape(c, [[-26, -9], [-10, -17], [13, -14], [29, -10], [38, -4], [37, 6], [19, 13], [-3, 16], [-23, 9]], hurt ? '#7e6956' : '#203638', '#112a2b', 2);
    shape(c, [[-22, -9], [-13, -23], [-4, -15], [5, -23], [12, -14], [20, -16], [18, -9]], hurt ? '#b38966' : '#3c4e45');
    shape(c, [[18, -9], [19, -23], [29, -16], [34, -18], [39, -5], [48, 2], [39, 10], [20, 10]], hurt ? '#a0866a' : '#283f3e', '#142d2d', 1.5);
    shape(c, [[21, -20], [23, -14], [27, -17]], '#bf7850');
    ellipse(c, 35, -2, 2.8, 2.2, '#ffad52');
    ellipse(c, 33, 7, 2, 1.5, '#ffd27a');
    line(c, [[39, 7], [46, 4]], '#a78f64', 1);
    if (e.mode === 'windup') {
        c.strokeStyle = '#efa75e';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(7, 0, 38, 0, 6.28);
        c.stroke();
    }
    if (e.hit > 0) {
        line(c, [[1, -22], [18, -4], [7, 16]], '#ffe6a3', 3);
    }
    c.restore();
}
export function drawItem(c, item, x, y, scale = 1) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    if (item === 'Wood') {
        for (const v of [-4, 3]) {
            line(c, [[-11, v + 4], [10, v - 5]], '#735033', 8);
            line(c, [[-11, v + 2], [9, v - 7]], '#c99456', 2);
            ellipse(c, -11, v + 4, 3.5, 4, '#e2b578');
        }
    }
    else if (item === 'Stone') {
        shape(c, [[-12, 5], [-9, -8], [1, -13], [13, -5], [10, 8], [-1, 11]], '#8b9b91', '#4e6b63', 1.5);
        shape(c, [[-9, -8], [1, -13], [7, -4], [-1, 1]], '#c3c8af');
    }
    else if (item === 'Glowberries') {
        line(c, [[0, 1], [2, -13], [8, -16]], '#88a174', 2);
        for (const [a, b] of [[-5, 0], [4, -4], [5, 6]]) {
            ellipse(c, a, b, 5, 6, '#e4ca68');
            ellipse(c, a - 1, b - 2, 1.5, 1.5, '#fff1a8');
        }
    }
    else if (item === 'Raw Meat' || item === 'Cooked Meat') {
        ellipse(c, 0, 1, 14, 9, item === 'Raw Meat' ? '#b86b58' : '#b97843');
        ellipse(c, -3, 0, 8, 5, item === 'Raw Meat' ? '#e49c7c' : '#d3a069');
        if (item === 'Cooked Meat')
            for (let i = 0; i < 3; i++)
                line(c, [[i * 5 - 8, -3], [i * 5 - 5, 4]], '#75533a', 2);
        else
            ellipse(c, 5, 0, 3.5, 3, '#f2d6af');
    }
    else {
        line(c, [[-18, 12], [17, -13]], '#bf9657', 4);
        if (item === 'Spear')
            shape(c, [[12, -15], [27, -20], [18, -6]], '#d7dac2', '#668274', 1);
        else
            line(c, [[10, -8], [16, 0]], '#bf9657', 3);
    }
    c.restore();
}
