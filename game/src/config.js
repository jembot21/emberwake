// Every distance is measured in world pixels; every duration is in seconds.
export const VIEW = { width: 1280, height: 720 };
export const ISLAND = { width: 3200, height: 2600, cx: 1600, cy: 1300, rx: 1450, ry: 1130 };
export const PHASES = [
  { name: 'Day', length: 105 },
  { name: 'Dusk', length: 25 },
  { name: 'Night', length: 85 },
  { name: 'Dawn', length: 15 },
];
export const TUNING = {
  speed: 185, bodyRadius: 13, hungerDay: .19, hungerNight: .28,
  starvation: 2.8, healing: 2.5, fireMax: 140, fuelWood: 32,
  fireBurn: .62, rainBurn: 1.85, reach: 190,
  branchDamage: 20, spearDamage: 36, branchReach: 92, spearReach: 130,
  swingCooldown: .46, regrow: 235, pickupRadius: 185,
};
export const SLOTS = ['Wood', 'Stone', 'Branch', 'Glowberries', 'Raw Meat', 'Cooked Meat'];
export const COLORS = {
  ink: '#131c1c', paper: '#ece2c5', dim: '#a7b4a1', orange: '#f2ac59',
  teal: '#83b5a2', danger: '#e67660', panel: '#142321', border: '#49665a',
};
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function angleDifference(a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); }
export function onIsland(x, y, margin = 0) {
  return ((x - ISLAND.cx) / (ISLAND.rx - margin)) ** 2 + ((y - ISLAND.cy) / (ISLAND.ry - margin)) ** 2 < 1;
}
