// Entry point: fixed simulation steps, unscaled impact effects, screens and input routing.
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { updatePlayer } from './player.js';
import { updateDaylight } from './daylight.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { updateEffects } from './effects.js';
import { updateFires } from './firelight.js';
import { swing, updateResources } from './combat.js';
import { craft, place, placementPoint, interact, eat } from './crafting.js';
import { updateCreatures } from './creatures.js';
import { createAudio } from './audio.js';
const q = new URLSearchParams(location.search), seed = Number(q.get('seed') || Math.floor(Math.random() * 4294967296));
const canvas = document.querySelector('canvas'), input = createInput(canvas), renderer = createRenderer(canvas), audio = createAudio(), status = document.querySelector('#status');
window.addEventListener('pointerdown', audio.unlock, { once: true });
window.addEventListener('keydown', audio.unlock, { once: true });
let s = createWorld(createRandom(seed)), last = performance.now(), accumulator = 0;
function readBest() {
    try {
        return Number(localStorage.getItem('emberwake.nights') || 0);
    }
    catch {
        return 0;
    }
}
s.best = readBest();
s.pointer = input.pointer;
status.textContent = 'Emberwake. Press Enter to begin. Keyboard and mouse required.';
function start() {
    let best = s.best;
    s = createWorld(createRandom(seed));
    s.screen = 'play';
    s.best = best;
    s.pointer = input.pointer;
    s.banner = 'The flame remembers. Make it to dawn.';
    s.bannerTime = 5;
    accumulator = 0;
    status.textContent = 'Day one. Gather wood and stone. Build a campfire before dusk.';
}
function handleActions() {
    for (const a of input.take()) {
        if (a !== 'Blur')
            audio.unlock();
        if (a === 'KeyM') {
            s.muted = audio.toggle();
            continue;
        }
        if (a === 'Blur') {
            if (s.screen === 'play')
                s.screen = 'paused';
            continue;
        }
        if (['Enter', 'Click', 'Space'].includes(a) && ['title', 'over'].includes(s.screen)) {
            start();
            continue;
        }
        if (a === 'Escape' || a === 'KeyP') {
            if (s.craftOpen || s.placing) {
                s.craftOpen = false;
                s.placing = null;
            }
            else if (s.screen === 'play')
                s.screen = 'paused';
            else if (s.screen === 'paused')
                s.screen = 'play';
            continue;
        }
        if (a === 'Enter' && s.screen === 'paused') {
            s.screen = 'play';
            continue;
        }
        if (s.screen !== 'play')
            continue;
        if (a === 'KeyB' || a === 'Tab') {
            s.craftOpen = !s.craftOpen;
            s.placing = null;
            continue;
        }
        if (a === 'KeyE')
            interact(s);
        if (a === 'KeyQ')
            eat(s);
        if (/^Digit[1-6]$/.test(a)) {
            if (s.craftOpen)
                craft(s, Number(a.slice(-1)) - 1);
            else
                s.player.slot = Number(a.slice(-1)) - 1;
        }
        if (a === 'WheelDown')
            s.player.slot = (s.player.slot + 1) % 6;
        if (a === 'WheelUp')
            s.player.slot = (s.player.slot + 5) % 6;
        if (a === 'Click') {
            if (input.pointer.x > 1167 && input.pointer.y > 678) {
                s.muted = audio.toggle();
                continue;
            }
            if (s.craftOpen) {
                let i = Math.floor((input.pointer.y - 213) / 67);
                if (input.pointer.x > 850 && input.pointer.x < 1240 && i >= 0 && i < 5)
                    craft(s, i);
            }
            else if (s.placing)
                place(s, placementPoint(s, input.pointer));
            else
                swing(s);
        }
        if (a === 'Space' && !s.craftOpen && !s.placing)
            swing(s);
    }
}
function step(dt) {
    updateDaylight(s, dt);
    updatePlayer(s, input, dt);
    updateResources(s, dt);
    updateFires(s, dt);
    updateCreatures(s, dt);
    if (s.player.hp <= 0) {
        s.screen = 'over';
        s.best = Math.max(s.best, s.nights);
        try {
            localStorage.setItem('emberwake.nights', String(s.best));
        }
        catch {
        }
        status.textContent = `The flame went out. ${s.nights} nights survived. Press Enter to try again.`;
    }
}
function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .1);
    last = now;
    // Commit pointer aim before resolving a click, even between simulation steps.
    if (s.screen === 'play' && input.pointer.moved) {
        s.player.angle = Math.atan2(input.pointer.y - (s.player.y - s.camera.y + 360), input.pointer.x - (s.player.x - s.camera.x + 640));
    }
    handleActions();
    if (s.screen === 'play') {
        s.clock += dt;
        updateEffects(s, dt);
        if (s.hitstop > 0) {
            s.hitstop -= dt;
            accumulator = 0;
        }
        else {
            accumulator += dt;
            while (accumulator >= 1 / 60 && s.screen === 'play') {
                step(1 / 60);
                accumulator -= 1 / 60;
            }
        }
        if ((input.pointer.down || input.keys.has('Space')) && !s.craftOpen && !s.placing)
            swing(s);
        let k = 1 - Math.exp(-dt * 12);
        s.camera.x += (s.player.x - s.camera.x) * k;
        s.camera.y += (s.player.y - s.camera.y) * k;
        audio.update(dt, s.structures.some(f => f.kind === 'Campfire' && f.fuel > 0 && Math.hypot(f.x - s.player.x, f.y - s.player.y) < 240));
    }
    else
        accumulator = 0;
    s.muted = audio.muted;
    for (const e of s.events.splice(0))
        audio.play(e);
    renderer.draw(s);
}
// Inspection and fixed-step hooks for local QA; shots use this exact state and renderer.
window.__emberwake = {
    get state() {
        return s;
    }, step(dt = 1 / 60) {
        step(dt);
        updateEffects(s, dt);
    }, render() {
        renderer.draw(s);
    }
};
if (q.has('shot')) {
    stageShot(q.get('shot'), s);
    renderer.draw(s);
    requestAnimationFrame(() => {
        renderer.draw(s);
        window.__shotReady = true;
    });
}
else {
    stageShot('cover', s);
    s.screen = 'title';
    requestAnimationFrame(frame);
}
