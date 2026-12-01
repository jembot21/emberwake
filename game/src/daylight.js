// The phase clock owns the weather and night progression.
import { CYCLE } from './config.js';
export function phaseAt(time) {
    const t = time % CYCLE.total;
    return t < CYCLE.day ? 'Day' : t < CYCLE.day + CYCLE.dusk ? 'Dusk' : t < CYCLE.day + CYCLE.dusk + CYCLE.night ? 'Night' : 'Dawn';
}
export function updateDaylight(s, dt) {
    const before = s.phase;
    s.time += dt;
    s.day = Math.floor(s.time / CYCLE.total) + 1;
    s.phase = phaseAt(s.time);
    if (s.phase !== before) {
        s.rain = s.day > 1 && s.day % 3 === 0;
        if (s.phase === 'Dusk') {
            s.banner = 'Night falls — the Husks are coming';
            s.bannerTime = 6;
            s.events.push('dusk');
        }
        if (s.phase === 'Night') {
            s.spawnRemaining = 3 + s.day * 2;
            s.spawnClock = 0;
        }
        if (s.phase === 'Dawn') {
            s.nights++;
            s.banner = `You survived Night ${s.nights}`;
            s.bannerTime = 7;
            s.events.push('dawn');
        }
    }
}
export function darkness(s) {
    let t = s.time % CYCLE.total;
    if (t < 105)
        return .03;
    if (t < 130)
        return .03 + ((t - 105) / 25) ** 2 * .81;
    if (t < 215)
        return .84;
    return .84 - (t - 215) / 15 * .81;
}
