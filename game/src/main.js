import { VIEW } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { updatePlayer } from './player.js';
import { updateDaylight } from './daylight.js';
import { updateCreatures } from './creatures.js';
import { swing, updateResources } from './combat.js';
import { craft, place, interact, eat } from './crafting.js';
import { updateFires } from './firelight.js';
import { updateEffects } from './effects.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { CRAFT_BOX } from './hud.js';
import { unlockAudio, toggleMute, sound, updateAudio } from './audio.js';

const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
canvas.width = VIEW.width; canvas.height = VIEW.height;
const query = new URLSearchParams(location.search), seed = Number(query.get('seed')) || 1;
const input = createInput(canvas);
let state = createWorld(createRandom(seed)), previous = performance.now(), accumulator = 0, rendered = 0;
state.seed = seed;
const staged = stageShot(state, query.get('shot'));
window.__shotReady = false;
const api = { state, input, restart };
window.__emberwake = api;

function restart() {
  state = createWorld(createRandom(seed)); state.seed = seed; state.screen = 'play';
  api.state = state; accumulator = 0; input.clear();
  sound('craft');
}
function actions() {
  const s = state;
  if (input.pressed.size || input.pointer.clicked) unlockAudio();
  if (input.take('KeyM') || (input.pointer.clicked && input.pointer.x > 1120 && input.pointer.y > 670)) {
    s.muted = toggleMute(); input.pointer.clicked = false;
  }
  if (s.screen === 'title' || s.screen === 'over') {
    if (input.take('Enter') || input.pointer.clicked) restart();
    return;
  }
  if (s.screen === 'paused') {
    if (input.take('Enter') || input.take('KeyP') || input.take('Escape')) s.screen = 'play';
    return;
  }
  if (input.take('Blur')) { s.screen = 'paused'; return; }
  if (input.take('Escape')) {
    if (s.placing) s.placing = null;
    else if (s.craftOpen) s.craftOpen = false;
    else s.screen = 'paused';
    return;
  }
  if (input.take('KeyP')) { s.screen = 'paused'; return; }
  if (input.take('KeyB') || input.take('Tab')) { s.craftOpen = !s.craftOpen; s.placing = null; sound('ui'); }
  for (let i = 0; i < 6; i++) if (input.take('Digit' + (i + 1))) {
    if (s.craftOpen) craft(s, i); else s.player.slot = i;
  }
  const scroll = input.wheel(); if (scroll) s.player.slot = ((s.player.slot + scroll) % 6 + 6) % 6;
  if (input.take('KeyQ')) eat(s);
  if (input.take('KeyE')) interact(s);
  const pointer = input.pointer;
  s.pointerWorld = { x: s.camera.x + pointer.x - VIEW.width / 2, y: s.camera.y + pointer.y - VIEW.height / 2 };
  if (s.craftOpen && pointer.clicked) {
    const box = CRAFT_BOX;
    if (pointer.x >= box.x && pointer.x <= box.x + box.width) {
      const index = Math.floor((pointer.y - box.rowY + 7) / box.rowHeight);
      if (index >= 0 && index < 5) craft(s, index);
    }
  } else if (s.placing && pointer.clicked) place(s, s.pointerWorld);
  else if (!s.craftOpen && !s.placing && (pointer.down || input.held.has('Space'))) swing(s);
}
function simulate(dt) {
  if (state.screen !== 'play') return;
  const s = state;
  if (s.hitstop > 0) { s.hitstop = Math.max(0, s.hitstop - dt); return; }
  updateDaylight(s, dt); updatePlayer(s, input, dt); updateResources(s, dt);
  updateFires(s, dt); updateCreatures(s, dt); updateEffects(s, dt);
  updateAudio(s, dt); s.clock += dt;
}
function frame(now) {
  const elapsed = Math.min(.12, Math.max(0, (now - previous) / 1000)); previous = now;
  if (!staged) {
    actions(); accumulator += elapsed;
    while (accumulator >= 1 / 60 - 1e-9) { simulate(1 / 60); accumulator -= 1 / 60; }
    input.clear();
  }
  render(ctx, state); rendered++;
  if (staged && rendered >= 2) window.__shotReady = true;
  requestAnimationFrame(frame);
}
window.addEventListener('blur', () => { if (!staged && state.screen === 'play') state.screen = 'paused'; });
document.querySelector('#status').textContent = 'Desktop keyboard and mouse · Enter to begin · M toggles sound';
requestAnimationFrame(frame);
