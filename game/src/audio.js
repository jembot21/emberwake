// Local WebAudio synthesis only. Sound starts after the first deliberate gesture.
export function createAudio() {
    let ac = null, master = null, muted = false, crackle = 0;
    function unlock() {
        try {
            if (!ac) {
                ac = new (window.AudioContext || window.webkitAudioContext)();
                master = ac.createGain();
                master.gain.value = .32;
                master.connect(ac.destination);
            }
            if (ac.state === 'suspended')
                ac.resume();
        }
        catch {
        }
    }
    function tone(freq, duration = .12, type = 'sine', gain = .2, end = 0) {
        if (!ac || muted)
            return;
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        if (end)
            o.frequency.exponentialRampToValueAtTime(Math.max(10, end), t + duration);
        g.gain.setValueAtTime(.001, t);
        g.gain.exponentialRampToValueAtTime(gain, t + .004);
        g.gain.exponentialRampToValueAtTime(.001, t + duration);
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + duration + .01);
    }
    function noise(duration, cutoff, gain) {
        if (!ac || muted)
            return;
        let b = ac.createBuffer(1, Math.ceil(ac.sampleRate * duration), ac.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++)
            d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
        let n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        n.buffer = b;
        f.type = 'lowpass';
        f.frequency.value = cutoff;
        g.gain.value = gain;
        n.connect(f);
        f.connect(g);
        g.connect(master);
        n.start();
    }
    function play(name) {
        if (!ac || muted)
            return;
        switch (name) {
            case 'chop':
                tone(165, .12, 'triangle', .55, 53);
                noise(.07, 800, .3);
                break;
            case 'stone':
                noise(.1, 4200, .3);
                tone(760, .07, 'triangle', .13, 150);
                break;
            case 'pickup':
                tone(650, .11, 'sine', .19, 1050);
                break;
            case 'hit':
                noise(.14, 900, .6);
                tone(93, .12, 'triangle', .35, 38);
                break;
            case 'bite':
                noise(.29, 1300, .6);
                tone(100, .24, 'sawtooth', .1, 38);
                break;
            case 'snarl':
                noise(.2, 600, .2);
                break;
            case 'craft':
                tone(370, .18, 'triangle', .2, 740);
                break;
            case 'eat':
                noise(.1, 1800, .2);
                tone(330, .1, 'sine', .15, 480);
                break;
            case 'dusk':
                tone(130, .95, 'sine', .26, 65);
                tone(195, .95, 'triangle', .08, 98);
                break;
            case 'dawn':
                tone(523, .7, 'sine', .18);
                tone(659, .8, 'sine', .13);
                tone(784, 1.1, 'sine', .1);
                break;
            case 'fire':
                noise(.08, 2200, .12);
                break;
            case 'deny': tone(100, .07, 'triangle', .1);
        }
    }
    return {
        unlock, play, get muted() {
            return muted;
        }, toggle() {
            unlock();
            muted = !muted;
            if (master)
                master.gain.value = muted ? 0 : .32;
            return muted;
        }, update(dt, nearFire) {
            crackle -= dt;
            if (nearFire && crackle <= 0) {
                play('fire');
                crackle = .15 + Math.random() * .45;
            }
        }
    };
}
