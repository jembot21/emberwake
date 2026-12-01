import { TUNING, distance } from './config.js';
import { blocked, nearby } from './world.js';
import { notify, label, burst } from './effects.js';
import { eatSelected } from './player.js';
import { sleepUntilDawn } from './daylight.js';
import { sound } from './audio.js';

export const RECIPES = [
  { name: 'Campfire', kind: 'Campfire', cost: { Wood: 5, Stone: 3 }, purpose: 'A circle of warmth. Feed it to keep the dark away.' },
  { name: 'Torch', kind: 'Torch', cost: { Wood: 2 }, purpose: 'A small, lasting light. Husks do not fear it.' },
  { name: 'Spear', kind: 'Spear', cost: { Wood: 4, Stone: 3 }, purpose: 'Longer reach. A decisive 36 damage.' },
  { name: 'Wooden Wall', kind: 'Wall', cost: { Wood: 3 }, purpose: 'A little time between you and their teeth.' },
  { name: 'Tent', kind: 'Tent', cost: { Wood: 8, Stone: 4 }, purpose: 'Shelter the fire. Sleep through night for 28 hunger.' },
];
export function affordable(s, recipe) { return Object.entries(recipe.cost).every(([name, count]) => s.inventory[name] >= count); }
function spend(s, recipe) { for (const [name, count] of Object.entries(recipe.cost)) s.inventory[name] -= count; }
export function craft(s, index) {
  const recipe = RECIPES[index];
  if (!recipe || !affordable(s, recipe)) { notify(s, 'Gather more supplies for this recipe.'); return false; }
  if (recipe.kind === 'Spear') {
    if (s.player.spear) { notify(s, 'Your spear is already equipped.'); return false; }
    spend(s, recipe); s.player.spear = true; s.player.slot = 2; sound('craft');
    notify(s, 'Spear equipped · longer reach, 36 damage'); return true;
  }
  s.placing = recipe; s.craftOpen = false;
  notify(s, 'Choose a clear spot nearby · click to place · Esc to cancel'); return true;
}
export function canPlace(s, point) {
  return !!s.placing && distance(s.player, point) <= TUNING.reach &&
    !blocked(s, point.x, point.y, s.placing.kind === 'Tent' ? 42 : 25) &&
    !s.structures.some(b => distance(b, point) < (s.placing.kind === 'Tent' || b.kind === 'Tent' ? 66 : 42)) && distance(s.player, point) > 30;
}
export function place(s, point) {
  const recipe = s.placing;
  if (!recipe || !canPlace(s, point) || !affordable(s, recipe)) { notify(s, 'Find a clear spot within reach.'); return false; }
  spend(s, recipe);
  s.structures.push({ kind: recipe.kind, x: point.x, y: point.y, hp: recipe.kind === 'Wall' ? 150 : 100, fuel: recipe.kind === 'Campfire' ? 110 : 0 });
  if (recipe.kind === 'Torch') s.player.torch = true;
  burst(s, point.x, point.y, '#d6c18b', 14); sound('craft'); s.placing = null;
  return true;
}
export const eat = eatSelected;
export function interact(s) {
  const fire = nearby(s, 'Campfire', 130);
  if (fire && fire.fuel > 0 && s.inventory['Raw Meat'] > 0) {
    s.inventory['Raw Meat']--; s.inventory['Cooked Meat']++;
    label(s, '+1 Cooked Meat', fire.x, fire.y - 45); sound('cook'); return true;
  }
  const tent = nearby(s, 'Tent', 130);
  if (tent && s.phase === 'Night') {
    if (sleepUntilDawn(s)) { sound('craft'); return true; }
    notify(s, 'You need 28 hunger to sleep safely.'); return false;
  }
  if (fire && s.inventory.Wood > 0 && fire.fuel < TUNING.fireMax) {
    s.inventory.Wood--; fire.fuel = Math.min(TUNING.fireMax, fire.fuel + TUNING.fuelWood);
    label(s, '+32 fuel', fire.x, fire.y - 45); sound('craft'); return true;
  }
  notify(s, tent ? 'Sleep here at night · costs 28 hunger' : fire ? 'Bring wood or raw meat to this fire.' : 'E · interact beside a campfire or tent');
  return false;
}
