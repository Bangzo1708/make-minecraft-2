// Sound, synthesised live with WebAudio — no audio files. A tiny blip synth: each
// effect is a few oscillators and a noise burst, so the game stays silent until the
// player first interacts (browsers demand a gesture before audio starts).

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, low) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 1200;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    dig() {
      noise(0.09, 0.25, 900);
      tone(140, 0.08, 'triangle', 0.15, 70);
    },
    place() {
      tone(220, 0.07, 'square', 0.08, 180);
    },
    plant() {
      tone(520, 0.12, 'sine', 0.16, 780);
      tone(780, 0.14, 'sine', 0.1, 1040);
    },
    grow() {
      tone(660, 0.16, 'sine', 0.12, 990);
      tone(990, 0.2, 'sine', 0.08, 1320);
    },
    pickup() {
      tone(880, 0.1, 'sine', 0.14, 1320);
    },
    shard() {
      tone(1040, 0.12, 'sine', 0.16, 1560);
      tone(1560, 0.22, 'sine', 0.12, 2080);
    },
    wither() {
      tone(300, 0.3, 'sawtooth', 0.07, 120);
    },
    rain() {
      noise(0.5, 0.05, 2400);
    },
    hurt() {
      tone(220, 0.4, 'sawtooth', 0.18, 60);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => tone(f, 0.3, 'sine', 0.16), i * 130);
      });
    },
  };
}
