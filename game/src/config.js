// Shared dimensions and survival tuning. All distances are world pixels.
export const VIEW = {
    w: 1280, h: 720
};
export const ISLAND = {
    x: 1600, y: 1300, rx: 1460, ry: 1150
};
export const CYCLE = {
    day: 105, dusk: 25, night: 85, dawn: 15, total: 230
};
export const TUNE = {
    speed: 188, branchDamage: 16, spearDamage: 36, branchReach: 76, spearReach: 112, hungerDay: .14, hungerNight: .25, fireFuel: 115, feedFuel: 32
};
export const ITEMS = ['Wood', 'Stone', 'Glowberries', 'Raw Meat', 'Cooked Meat'];
export const COLORS = {
    ink: '#14292c', cream: '#f6e4bc', gold: '#efb561', muted: '#adc1ae', teal: '#549a8d', red: '#da6e55'
};
export const FONT = '"Trebuchet MS", sans-serif';
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
