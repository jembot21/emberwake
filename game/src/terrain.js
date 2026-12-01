// Procedural ground, coast, wind-bent grasses and the ashwater hollow.
import { ISLAND } from './config.js';
import { ellipse, line, shape } from './art.js';
export function drawTerrain(c, s) {
    const t = s.clock;
    c.fillStyle = '#28494c';
    c.fillRect(s.camera.x - 700, s.camera.y - 430, 1400, 860);
    for (let i = 3; i >= 0; i--) {
        c.strokeStyle = ['#89917a', '#54756a', '#3f6965', '#34595b'][i];
        c.lineWidth = 15;
        c.beginPath();
        c.ellipse(ISLAND.x, ISLAND.y, ISLAND.rx + i * 18, ISLAND.ry + i * 18, 0, 0, 6.28);
        c.stroke();
    }
    ellipse(c, ISLAND.x, ISLAND.y, ISLAND.rx, ISLAND.ry, '#66775a');
    ellipse(c, ISLAND.x + 20, ISLAND.y - 30, ISLAND.rx - 35, ISLAND.ry - 35, '#536a50');
    // Broad translucent patches make the island feel painted, never tiled.
    for (let i = 0; i < 28; i++) {
        let a = i * 2.399, r = 180 + (i % 6) * 180;
        ellipse(c, 1600 + Math.cos(a) * r, 1300 + Math.sin(a) * r * .75, 130 + (i % 4) * 40, 60 + (i % 3) * 40, i % 3 === 0 ? '#85926416' : i % 3 === 1 ? '#253e3220' : '#c1af6a12');
    }
    // The firekeeper's clearing, footpath and sediment rings.
    ellipse(c, 1615, 1325, 222, 154, '#a5935a20');
    ellipse(c, 1625, 1325, 164, 109, '#b8a16c17');
    line(c, [[1210, 1130], [1330, 1170], [1460, 1260], [1590, 1320], [1740, 1430], [1940, 1480]], '#c1b18012', 58);
    line(c, [[1210, 1130], [1330, 1170], [1460, 1260], [1590, 1320], [1740, 1430], [1940, 1480]], '#b7a57215', 35);
    for (const d of s.decor) {
        if (Math.abs(d.x - s.camera.x) > 710 || Math.abs(d.y - s.camera.y) > 440)
            continue;
        if (Math.hypot(d.x - 1170, d.y - 1570) < 155)
            continue;
        let color = d.r < .3 ? '#a5ad713f' : d.r < .7 ? '#203d3240' : '#b6a87450';
        if (d.r < .73) {
            let bend = Math.sin(t * 1.2 + d.x * .02) * 2;
            for (let j = 0; j < 3; j++)
                line(c, [[d.x + j * 3, d.y], [d.x + j * 4 - 2 + bend, d.y - 4 - d.r * 10]], color, 1);
        }
        else if (d.r < .93) {
            ellipse(c, d.x, d.y, 1 + d.r * 2, 1, '#b4ae8160');
        }
        else {
            line(c, [[d.x, d.y], [d.x + 1, d.y - 8]], '#78935b', 1);
            ellipse(c, d.x + 1, d.y - 8, 2, 1.4, '#d8c06d');
        }
    }
    // A shallow inlet: a visual landmark, drawn as passable tidal ashwater.
    c.save();
    c.translate(1170, 1570);
    c.rotate(-.4);
    for (let i = 3; i >= 0; i--)
        ellipse(c, 0, 0, 190 + i * 8, 100 + i * 6, ['#3b6460', '#829076', '#a4a57c', '#616f52'][i]);
    ellipse(c, 0, -1, 181, 93, '#355d5b');
    ellipse(c, 14, -8, 144, 72, '#315455');
    for (let i = 0; i < 12; i++) {
        let x = Math.sin(i * 17) * 137, y = Math.cos(i * 8) * 65;
        line(c, [[x - 10, y], [x + 8 + Math.sin(t + i) * 3, y]], '#77988a50', 1);
    }
    c.restore();
    // Bleached roots, deadwood and small slate fragments.
    for (let i = 0; i < 18; i++) {
        let x = 940 + (i * 179) % 1350, y = 900 + (i * 137) % 960;
        if (Math.abs(x - s.camera.x) > 720 || Math.abs(y - s.camera.y) > 450)
            continue;
        c.save();
        c.translate(x, y);
        c.rotate(i * 2.4);
        line(c, [[-10, 0], [13, 0], [20, -5]], '#ada37465', 3);
        line(c, [[4, 0], [8, 7]], '#bbb48460', 2);
        c.restore();
    }
}
