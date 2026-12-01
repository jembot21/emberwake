import { VIEW } from './config.js';

export function createInput(canvas) {
  const held = new Set(), pressed = new Set();
  const pointer = { x: 640, y: 450, moved: false, down: false, clicked: false };
  let wheel = 0;
  const position = event => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - bounds.left) / bounds.width * VIEW.width;
    pointer.y = (event.clientY - bounds.top) / bounds.height * VIEW.height; pointer.moved = true;
  };
  window.addEventListener('keydown', event => {
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  canvas.addEventListener('pointermove', position);
  canvas.addEventListener('pointerdown', event => { position(event); pointer.down = true; pointer.clicked = true; canvas.focus(); });
  window.addEventListener('pointerup', () => { pointer.down = false; });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('wheel', event => { event.preventDefault(); wheel += Math.sign(event.deltaY); });
  window.addEventListener('blur', () => { held.clear(); pointer.down = false; pressed.add('Blur'); });
  return {
    pointer, held, pressed,
    move: () => ({ x: Number(held.has('KeyD') || held.has('ArrowRight')) - Number(held.has('KeyA') || held.has('ArrowLeft')), y: Number(held.has('KeyS') || held.has('ArrowDown')) - Number(held.has('KeyW') || held.has('ArrowUp')) }),
    take: code => pressed.delete(code),
    wheel: () => { const value = wheel; wheel = 0; return value; },
    clear: () => { pressed.clear(); pointer.clicked = false; },
  };
}
