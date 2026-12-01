// Held movement and buffered presses; coordinates always use the logical canvas.
export function createInput(canvas) {
    const keys = new Set(), presses = [];
    const pointer = {
        x: 820, y: 360, down: false, moved: false
    };
    const point = e => {
        const r = canvas.getBoundingClientRect();
        const s = Math.min(r.width / 1280, r.height / 720);
        pointer.x = (e.clientX - r.left - (r.width - 1280 * s) / 2) / s;
        pointer.y = (e.clientY - r.top - (r.height - 720 * s) / 2) / s;
        pointer.moved = true;
    };
    window.addEventListener('keydown', e => {
        if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
            e.preventDefault();
        keys.add(e.code);
        if (!e.repeat)
            presses.push(e.code);
    });
    window.addEventListener('keyup', e => keys.delete(e.code));
    canvas.addEventListener('pointermove', point);
    canvas.addEventListener('pointerdown', e => {
        point(e);
        pointer.down = true;
        presses.push('Click');
        canvas.focus();
    });
    window.addEventListener('pointerup', () => pointer.down = false);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => {
        e.preventDefault();
        presses.push(e.deltaY > 0 ? 'WheelDown' : 'WheelUp');
    }, {
        passive: false
    });
    window.addEventListener('blur', () => {
        keys.clear();
        pointer.down = false;
        presses.push('Blur');
    });
    return {
        keys, pointer, take() {
            return presses.splice(0);
        }, move() {
            let x = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'));
            let y = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'));
            let l = Math.hypot(x, y) || 1;
            return {
                x: x / l, y: y / l
            };
        }
    };
}
