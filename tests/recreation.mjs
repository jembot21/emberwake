import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from '../vendor/makefun-game.ts';
import { createWorld } from '../game/src/world.js';
import { createRandom } from '../game/src/random.js';
import { stageShot } from '../game/src/shots.js';
import { sheltered, lightRadius } from '../game/src/firelight.js';
import { affordable, RECIPES } from '../game/src/crafting.js';

const root = resolve(import.meta.dirname, '..');
const files = ['game/index.html', ...readdirSync(join(root, 'game/src')).filter(name => name.endsWith('.js')).sort().map(name => 'game/src/' + name), 'main.ts'];
let total = 0;
for (const file of files) {
  const source = readFileSync(join(root, file), 'utf8');
  const lines = source.trimEnd().split('\n').length;
  total += lines;
  console.log(file + ': ' + lines + ' lines');
}
console.log('Game and entrypoint: ' + files.length + ' files, ' + total + ' lines');
assert.equal(files.length, 20);
assert.deepEqual(createWorld(createRandom(77)).nodes, createWorld(createRandom(77)).nodes);
assert.notDeepEqual(createWorld(createRandom(77)).nodes, createWorld(createRandom(78)).nodes);
for (const shot of ['cover', 'craft', 'night', 'rain']) {
  const state = createWorld(createRandom(1));
  assert(stageShot(state, shot));
  assert.equal(state.screen, 'play');
  assert(state.frozen);
  assert(state.structures.some(b => b.kind === 'Tent'));
  assert(state.structures.filter(b => b.kind === 'Wall').length >= 2);
  const hearth = state.structures.find(b => b.kind === 'Campfire');
  if (shot === 'cover') {
    assert.equal(state.day, 2); assert.equal(hearth.fuel, 128);
    assert.equal(state.player.hp, 100); assert.equal(state.player.hunger, 94);
    assert(state.creatures.some(c => c.kind === 'Husk'));
    assert.equal(state.banner, 'GATHER THE LAST LIGHT');
  }
  if (shot === 'craft') {
    assert(state.craftOpen); assert.equal(RECIPES.length, 5);
    assert(RECIPES.every(recipe => affordable(state, recipe)));
  }
  if (shot === 'night') {
    assert.equal(state.phase, 'Night'); assert(state.player.spear);
    assert.equal(state.creatures.filter(c => c.kind === 'Husk').length, 3);
    assert.equal(state.day, 5); assert(state.creatures.some(c => c.kind === 'Alpha Husk' && c.hitFlash > 0));
    assert(state.texts.some(t => t.text === '36'));
    assert(lightRadius(state, hearth) > 230);
  }
  if (shot === 'rain') {
    assert.equal(state.day, 3); assert.equal(state.rain, 1);
    assert(sheltered(state, hearth)); assert(state.player.eating > 0);
    assert(state.texts.some(t => t.text === '+43 hunger'));
  }
}
console.log('Seed reproducibility and detailed shot-state assertions: pass');

function compareTrees(source, target) {
  const entries = readdirSync(source).sort();
  assert.deepEqual(entries, readdirSync(target).sort());
  for (const name of entries) {
    const a = join(source, name), b = join(target, name);
    if (statSync(a).isDirectory()) compareTrees(a, b);
    else assert(readFileSync(a).equals(readFileSync(b)), 'Copy differs: ' + name);
  }
}
compareTrees(join(root, 'game'), join(root, 'out/game'));
compareTrees(join(root, 'screenshots'), join(root, 'out/screenshots'));
const expected = buildDossier(root, { title: 'EMBERWAKE', text_max_bytes: 4 * 1024 * 1024 });
assert(readFileSync(join(root, 'out/dossier.json')).equals(Buffer.from(expected)));
JSON.parse(readFileSync(join(root, 'out/dossier.json'), 'utf8'));
console.log('Recursive copies and byte-identical kit dossier: pass');
