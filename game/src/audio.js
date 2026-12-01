// All sound is generated locally; no buffers are fetched or decoded.
let context = null, output = null, noise = null, muted = false, ambientTime = 0;
export function unlockAudio() {
  if (!context) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      context = new Audio(); output = context.createGain(); output.gain.value = .18; output.connect(context.destination);
      noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    } catch { context = null; }
  }
  if (context?.state === 'suspended') context.resume();
}
export function toggleMute() {
  muted = !muted;
  if (output && context) output.gain.setTargetAtTime(muted ? 0 : .18, context.currentTime, .04);
  return muted;
}
function tone(frequency, duration, type = 'sine', volume = .4, end = frequency) {
  if (!context || muted) return;
  const now = context.currentTime, oscillator = context.createOscillator(), gain = context.createGain();
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(12, end), now + duration);
  gain.gain.setValueAtTime(.001, now); gain.gain.linearRampToValueAtTime(volume, now + .008);
  gain.gain.exponentialRampToValueAtTime(.001, now + duration);
  oscillator.connect(gain); gain.connect(output); oscillator.start(now); oscillator.stop(now + duration + .02);
}
function hiss(duration, volume, cutoff) {
  if (!context || !noise || muted) return;
  const source = context.createBufferSource(), gain = context.createGain(), filter = context.createBiquadFilter();
  source.buffer = noise; filter.type = 'lowpass'; filter.frequency.value = cutoff;
  gain.gain.setValueAtTime(volume, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration);
  source.connect(filter); filter.connect(gain); gain.connect(output); source.start(); source.stop(context.currentTime + duration);
}
export function sound(name) {
  if (name === 'swing') hiss(.14, .3, 1600);
  else if (name === 'hit') { tone(110, .12, 'triangle', .8, 38); hiss(.08, .45, 2400); }
  else if (name === 'pickup') tone(780, .09, 'sine', .2, 1100);
  else if (name === 'craft') { tone(420, .22, 'triangle', .35, 840); tone(630, .3, 'sine', .2); }
  else if (name === 'cook') { hiss(.35, .35, 4800); tone(920, .1, 'sine', .15); }
  else if (name === 'eat') { hiss(.1, .18, 900); tone(260, .15, 'triangle', .2, 420); }
  else if (name === 'night') { tone(90, 2, 'sine', .8, 43); tone(135, 1.7, 'triangle', .18, 65); }
  else if (name === 'hurt') tone(180, .25, 'sawtooth', .3, 55);
  else tone(540, .055, 'sine', .15, 650);
}
export function updateAudio(s, dt) {
  ambientTime += dt;
  if (ambientTime < .22) return;
  ambientTime = 0;
  if (s.rain > .1) hiss(.34, s.rain * .09, 3500);
  if (s.structures.some(f => f.kind === 'Campfire' && f.fuel > 0 && Math.hypot(f.x - s.player.x, f.y - s.player.y) < 300)) {
    hiss(.08, .035, 1300); if (Math.random() < .25) tone(160, .025, 'triangle', .07, 70);
  }
}
