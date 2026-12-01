// A compact integer stream keeps simulation and island layouts reproducible.
export function createRandom(seed = 1) {
  let state = Number(seed) >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  random.range = (low, high) => low + random() * (high - low);
  random.int = (low, high) => Math.floor(random.range(low, high + 1));
  random.pick = values => values[Math.floor(random() * values.length)];
  return random;
}
export function hash(x, y, seed = 0) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ seed;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
