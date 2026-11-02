// Norfolk Fighter - synthesized audio (Web Audio API, no files).
// Chiptune music via a lookahead step sequencer, plus short synthesized SFX.

const NOTE_INDEX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Convert a MIDI note number to a frequency in Hz. */
export function noteToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Convert a note name like "C#4", "Bb2" to a MIDI number. Returns null for rests. */
function nameToMidi(name) {
  if (typeof name === 'number') return name;
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) return null;
  let n = NOTE_INDEX[m[1]];
  if (m[2] === '#') n += 1;
  if (m[2] === 'b') n -= 1;
  return n + (parseInt(m[3], 10) + 1) * 12;
}

/** Parse "E5:2 G5:2 -:4" into [[midi|null, steps], ...]. Steps are 16th notes. */
function seq(str) {
  return str.trim().split(/\s+/).map((tok) => {
    const [n, d] = tok.split(':');
    return [n === '-' ? null : nameToMidi(n), parseInt(d, 10)];
  });
}

/** Build a bass line: for each bar a root (MIDI) and a pattern of offsets. */
function bassLine(roots, pat, stepsEach) {
  const out = [];
  for (const r of roots) for (const o of pat) out.push([o === null ? null : r + o, stepsEach]);
  return out;
}

const rep = (str, n) => Array(n).fill(str).join(' ');
const repArr = (arr, n) => Array(n).fill(arr).flat();

// Channel types: 'tone' (notes list) and 'drums' (pattern string, one char per 16th:
// k kick, s snare, h hat, - rest).
const TRACKS = {
  title: {
    bpm: 120,
    channels: [
      { type: 'tone', wave: 'pulse', duty: 0.25, vol: 0.5, notes: seq(
        'E5:2 G5:2 C6:4 B5:2 G5:2 E5:4 ' +
        'A5:2 E5:2 C6:4 B5:2 A5:2 E5:4 ' +
        'F5:2 A5:2 C6:4 A5:2 F5:2 A5:4 ' +
        'G5:2 B5:2 D6:4 B5:2 G5:2 D5:4 ' +
        'C6:4 B5:2 C6:2 E6:4 D6:2 C6:2 ' +
        'A5:4 G5:2 A5:2 C6:4 B5:2 A5:2 ' +
        'F5:2 G5:2 A5:2 C6:2 F6:4 E6:2 D6:2 ' +
        'D6:4 B5:4 G5:4 -:4') },
      { type: 'tone', wave: 'triangle', vol: 0.9,
        notes: bassLine([48, 45, 41, 43, 48, 45, 41, 43], [0, 0, 12, 0, 7, 0, 12, 0], 2) },
      { type: 'drums', pattern: rep('k-h-s-h-k-h-s-h-', 8) },
    ],
  },
  select: {
    bpm: 150,
    channels: [
      { type: 'tone', wave: 'square', vol: 0.4, notes: seq(
        rep('A5:2 C6:2 E6:2 C6:2 A5:2 C6:2 E6:4 ' +
            'G5:2 B5:2 D6:2 B5:2 G5:2 B5:2 D6:4 ' +
            'F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 C6:4 ' +
            'G5:2 B5:2 D6:2 G6:2 F6:2 D6:2 B5:4', 1) + ' ' +
        'A5:2 C6:2 E6:2 C6:2 A5:2 C6:2 E6:4 ' +
        'G5:2 B5:2 D6:2 B5:2 G5:2 B5:2 D6:4 ' +
        'F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 C6:4 ' +
        'G5:4 B5:4 D6:4 -:4') },
      { type: 'tone', wave: 'triangle', vol: 0.9,
        notes: bassLine([45, 43, 41, 43, 45, 43, 41, 43], [0, 12, 0, 12, 7, 12, 0, 12], 2) },
      { type: 'drums', pattern: rep('k-h-k-h-s-h-k-hh', 8) },
    ],
  },
  fight: {
    bpm: 150,
    channels: [
      { type: 'tone', wave: 'pulse', duty: 0.125, vol: 0.45, notes: seq(
        'E5:2 E5:1 G5:1 B5:2 G5:2 E5:2 G5:2 B5:2 E6:2 ' +
        'E6:3 D6:1 B5:2 G5:2 A5:2 B5:2 G5:2 -:2 ' +
        'C6:2 C6:1 E6:1 G6:2 E6:2 C6:2 E6:2 G5:2 C6:2 ' +
        'D6:2 D6:1 F#6:1 A6:2 F#6:2 D6:2 F#6:2 A5:2 D6:2 ' +
        'E5:2 E5:1 G5:1 B5:2 G5:2 E5:2 G5:2 B5:2 E6:2 ' +
        'B5:2 B5:2 E6:4 D6:2 B5:2 G5:4 ' +
        'G5:2 B5:2 D6:2 G6:4 F#6:2 D6:2 B5:2 ' +
        'A5:2 D6:2 F#6:2 A6:4 F#6:2 D6:2 A5:2') },
      { type: 'tone', wave: 'square', duty: 0.5, vol: 0.55,
        notes: bassLine([40, 40, 36, 38, 40, 40, 43, 38],
          [0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 12, 0, 7, 0, 12, 10], 1).map(([n, s]) => [n === null ? n : n - 0, s]) },
      { type: 'drums', pattern: rep('k-hhs-hhk-hhs-hk', 8) },
    ],
  },
  victory: {
    bpm: 130,
    once: true,
    channels: [
      { type: 'tone', wave: 'pulse', duty: 0.25, vol: 0.5, notes: seq(
        'C5:2 C5:2 C5:2 C5:6 Ab4:6 Bb4:6 C5:4 Bb4:2 C5:6 -:2 ' +
        'E5:2 G5:2 C6:4 G5:2 C6:2 E6:16') },
      { type: 'tone', wave: 'triangle', vol: 0.9, notes: seq(
        'C3:8 C3:8 Ab2:8 Bb2:8 C3:8 C3:8 G2:4 C3:16') },
    ],
  },
  gameover: {
    bpm: 70,
    channels: [
      { type: 'tone', wave: 'triangle', vol: 0.8, notes: seq(repeatBars([
        'A4:8 C5:4 B4:4', 'C5:8 A4:4 F4:4', 'D5:8 F5:4 E5:4', 'E5:12 G#4:4',
      ], 2)) },
      { type: 'tone', wave: 'square', duty: 0.5, vol: 0.3, notes: seq(repeatBars([
        'A2:16', 'F2:16', 'D2:16', 'E2:16',
      ], 2)) },
    ],
  },
};

function repeatBars(bars, n) {
  return rep(bars.join(' '), n);
}

const MUSIC_LEVEL = 0.12;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD = 0.1;

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicMaster = null;
  let sfxBus = null;
  let noiseBuf = null;
  const pulseCache = {};
  let mutedFlag = false;
  let pendingTrack = null; // track requested before unlock
  let current = null;      // { name, gain, channels }
  let timer = null;

  // ---- context ----
  function ensureCtx() {
    if (ctx) return ctx;
    try {
      const AC = (typeof globalThis !== 'undefined') &&
        (globalThis.AudioContext || globalThis.webkitAudioContext);
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = mutedFlag ? 0 : 1;
      master.connect(ctx.destination);
      musicMaster = ctx.createGain();
      musicMaster.gain.value = MUSIC_LEVEL;
      musicMaster.connect(master);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.5;
      sfxBus.connect(master);
      const len = ctx.sampleRate; // 1 second of white noise
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function pulseWave(duty) {
    if (pulseCache[duty]) return pulseCache[duty];
    const N = 32;
    const real = new Float32Array(N);
    const imag = new Float32Array(N);
    for (let n = 1; n < N; n++) real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    pulseCache[duty] = ctx.createPeriodicWave(real, imag);
    return pulseCache[duty];
  }

  function setWave(osc, wave, duty) {
    if (wave === 'pulse') osc.setPeriodicWave(pulseWave(duty || 0.25));
    else osc.type = wave;
  }

  // ---- low level voices ----
  // Oscillator with frequency sweep f0 -> f1 and a fast decay envelope.
  function tone(o) {
    const t0 = ctx.currentTime + (o.delay || 0);
    const dur = o.dur;
    const osc = ctx.createOscillator();
    setWave(osc, o.wave || 'square', o.duty);
    osc.frequency.setValueAtTime(o.f0, t0);
    if (o.f1 && o.f1 !== o.f0) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f1), t0 + dur);
    const g = ctx.createGain();
    const vol = o.vol == null ? 0.5 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(o.dest || sfxBus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // Filtered noise burst, optional filter sweep.
  function noise(o) {
    const t0 = ctx.currentTime + (o.delay || 0);
    const dur = o.dur;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.filter || 'lowpass';
    f.frequency.setValueAtTime(o.f0 || 2000, t0);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t0 + dur);
    if (o.q) f.Q.value = o.q;
    const g = ctx.createGain();
    const vol = o.vol == null ? 0.5 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(o.dest || sfxBus);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + dur + 0.02);
  }

  // Run a list of notes (Hz) as a quick arpeggio.
  function arp(freqs, step, o) {
    freqs.forEach((f, i) => tone({ f0: f, dur: o.dur || step * 1.5, wave: o.wave || 'square',
      duty: o.duty, vol: o.vol == null ? 0.35 : o.vol, delay: i * step + (o.delay || 0) }));
  }

  const F = noteToFreq;

  // ---- sound effects ----
  const SFX = {
    hit_light() {
      noise({ dur: 0.08, filter: 'highpass', f0: 3000, f1: 1500, vol: 0.5 });
      tone({ f0: 320, f1: 120, dur: 0.07, wave: 'square', vol: 0.35 });
    },
    hit_heavy() {
      noise({ dur: 0.2, filter: 'lowpass', f0: 4000, f1: 300, vol: 0.8 });
      tone({ f0: 180, f1: 40, dur: 0.22, wave: 'square', vol: 0.55 });
      tone({ f0: 90, f1: 30, dur: 0.25, wave: 'triangle', vol: 0.6 });
    },
    block() {
      tone({ f0: 900, f1: 700, dur: 0.06, wave: 'pulse', duty: 0.125, vol: 0.35 });
      tone({ f0: 1400, f1: 1000, dur: 0.05, wave: 'square', vol: 0.2, delay: 0.015 });
      noise({ dur: 0.05, filter: 'bandpass', f0: 2500, q: 3, vol: 0.3 });
    },
    whiff() {
      noise({ dur: 0.14, filter: 'bandpass', f0: 600, f1: 3000, q: 1.5, vol: 0.3 });
    },
    jump() {
      tone({ f0: 260, f1: 620, dur: 0.14, wave: 'square', duty: 0.5, vol: 0.28 });
    },
    land() {
      tone({ f0: 120, f1: 50, dur: 0.09, wave: 'triangle', vol: 0.5 });
      noise({ dur: 0.07, filter: 'lowpass', f0: 800, f1: 200, vol: 0.35 });
    },
    special() {
      arp([F(72), F(76), F(79), F(84), F(88)], 0.04, { wave: 'pulse', duty: 0.25, vol: 0.3, dur: 0.12 });
      tone({ f0: 200, f1: 1200, dur: 0.3, wave: 'square', vol: 0.18 });
      noise({ dur: 0.25, filter: 'highpass', f0: 1000, f1: 5000, vol: 0.2 });
    },
    ko() {
      noise({ dur: 0.4, filter: 'lowpass', f0: 5000, f1: 200, vol: 0.8 });
      tone({ f0: 500, f1: 40, dur: 0.7, wave: 'square', vol: 0.45 });
      tone({ f0: 250, f1: 30, dur: 0.9, wave: 'triangle', vol: 0.6, delay: 0.05 });
      arp([F(57), F(54), F(50), F(45)], 0.12, { wave: 'pulse', duty: 0.25, vol: 0.3, delay: 0.3, dur: 0.2 });
    },
    select() {
      tone({ f0: 880, dur: 0.05, wave: 'square', vol: 0.25 });
    },
    confirm() {
      arp([F(72), F(79), F(84)], 0.06, { wave: 'square', vol: 0.3, dur: 0.1 });
    },
    back() {
      arp([F(79), F(72)], 0.06, { wave: 'square', vol: 0.28, dur: 0.1 });
    },
    round_start() {
      tone({ f0: 440, dur: 0.18, wave: 'pulse', duty: 0.25, vol: 0.4 });
      tone({ f0: 440, dur: 0.18, wave: 'pulse', duty: 0.25, vol: 0.4, delay: 0.25 });
      tone({ f0: 660, dur: 0.35, wave: 'pulse', duty: 0.25, vol: 0.45, delay: 0.5 });
    },
    fight() {
      noise({ dur: 0.15, filter: 'lowpass', f0: 3000, f1: 400, vol: 0.5 });
      arp([F(60), F(67), F(72), F(76), F(79)], 0.05, { wave: 'pulse', duty: 0.25, vol: 0.4, dur: 0.15 });
      tone({ f0: F(84), dur: 0.4, wave: 'square', vol: 0.4, delay: 0.25 });
      tone({ f0: F(48), dur: 0.5, wave: 'triangle', vol: 0.6, delay: 0.25 });
    },
    timer_low() {
      tone({ f0: 1200, dur: 0.06, wave: 'square', vol: 0.3 });
      tone({ f0: 1200, dur: 0.06, wave: 'square', vol: 0.3, delay: 0.1 });
    },
    projectile() {
      tone({ f0: 1400, f1: 300, dur: 0.18, wave: 'pulse', duty: 0.125, vol: 0.3 });
      noise({ dur: 0.1, filter: 'highpass', f0: 4000, vol: 0.15 });
    },
    quake() {
      noise({ dur: 0.6, filter: 'lowpass', f0: 500, f1: 60, vol: 0.8 });
      tone({ f0: 70, f1: 30, dur: 0.6, wave: 'triangle', vol: 0.7 });
      tone({ f0: 60, f1: 25, dur: 0.5, wave: 'square', vol: 0.3, delay: 0.1 });
    },
    teleport() {
      tone({ f0: 1800, f1: 200, dur: 0.12, wave: 'square', vol: 0.25 });
      tone({ f0: 200, f1: 1800, dur: 0.14, wave: 'square', vol: 0.25, delay: 0.13 });
      noise({ dur: 0.25, filter: 'bandpass', f0: 4000, f1: 800, q: 4, vol: 0.2 });
    },
    unlock() {
      arp([F(72), F(76), F(79), F(84), F(79), F(84), F(88), F(91)], 0.07,
        { wave: 'pulse', duty: 0.25, vol: 0.32, dur: 0.14 });
    },
  };

  // ---- music sequencer ----
  function playDrum(ch, c, t) {
    const dest = current.gain;
    if (c === 'k') {
      tone({ f0: 160, f1: 40, dur: 0.12, wave: 'triangle', vol: 1.0, dest, delay: t - ctx.currentTime });
    } else if (c === 's') {
      noise({ dur: 0.11, filter: 'bandpass', f0: 1800, q: 0.8, vol: 0.7, dest, delay: t - ctx.currentTime });
      tone({ f0: 220, f1: 120, dur: 0.07, wave: 'triangle', vol: 0.5, dest, delay: t - ctx.currentTime });
    } else if (c === 'h') {
      noise({ dur: 0.04, filter: 'highpass', f0: 7000, vol: 0.35, dest, delay: t - ctx.currentTime });
    }
  }

  function scheduleChannel(ch, stepDur, once) {
    const horizon = ctx.currentTime + SCHEDULE_AHEAD;
    while (!ch.done && ch.next < horizon) {
      const t = ch.next;
      if (ch.def.type === 'drums') {
        if (t >= ctx.currentTime - 0.05) playDrum(ch, ch.def.pattern[ch.idx], t);
        ch.next += stepDur;
        ch.idx++;
        if (ch.idx >= ch.def.pattern.length) { ch.idx = 0; if (once) ch.done = true; }
      } else {
        const [midi, steps] = ch.def.notes[ch.idx];
        const len = steps * stepDur;
        if (midi !== null && t >= ctx.currentTime - 0.05) {
          tone({ f0: F(midi), dur: Math.min(len * 0.92, len - 0.01), wave: ch.def.wave,
            duty: ch.def.duty, vol: ch.def.vol, dest: current.gain, delay: t - ctx.currentTime });
        }
        ch.next += len;
        ch.idx++;
        if (ch.idx >= ch.def.notes.length) { ch.idx = 0; if (once) ch.done = true; }
      }
    }
  }

  function tick() {
    timer = null;
    if (!ctx || !current) return;
    const track = TRACKS[current.name];
    const stepDur = 60 / track.bpm / 4;
    for (const ch of current.channels) scheduleChannel(ch, stepDur, !!track.once);
    timer = setTimeout(tick, LOOKAHEAD_MS);
  }

  function fadeOutCurrent() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!current) return;
    const old = current;
    current = null;
    try {
      const t = ctx.currentTime;
      old.gain.gain.cancelScheduledValues(t);
      old.gain.gain.setValueAtTime(old.gain.gain.value, t);
      old.gain.gain.linearRampToValueAtTime(0, t + 0.15);
      setTimeout(() => { try { old.gain.disconnect(); } catch (e) { /* ignore */ } }, 400);
    } catch (e) { /* ignore */ }
  }

  function startTrack(name) {
    const track = TRACKS[name];
    if (!track || !ctx) return;
    const g = ctx.createGain();
    g.gain.value = 1;
    g.connect(musicMaster);
    const start = ctx.currentTime + 0.06;
    current = {
      name,
      gain: g,
      channels: track.channels.map((def) => ({ def, idx: 0, next: start, done: false })),
    };
    tick();
  }

  // ---- public API ----
  const api = {
    get muted() { return mutedFlag; },

    unlock() {
      try {
        if (!ensureCtx()) return;
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        if (pendingTrack && !current) {
          const name = pendingTrack;
          pendingTrack = null;
          startTrack(name);
        }
      } catch (e) { /* no audio available */ }
    },

    playMusic(name) {
      try {
        if (!name || !TRACKS[name]) { api.stopMusic(); return; }
        if (!ctx) { pendingTrack = name; return; }
        if (current && current.name === name) return;
        pendingTrack = null;
        fadeOutCurrent();
        startTrack(name);
      } catch (e) { /* ignore */ }
    },

    stopMusic() {
      try {
        pendingTrack = null;
        if (ctx) fadeOutCurrent();
      } catch (e) { /* ignore */ }
    },

    sfx(name) {
      try {
        const fn = SFX[name];
        if (!fn || !ctx) return;
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        fn();
      } catch (e) { /* ignore */ }
    },

    setMuted(m) {
      mutedFlag = !!m;
      try {
        if (master) {
          const t = ctx.currentTime;
          master.gain.cancelScheduledValues(t);
          master.gain.setValueAtTime(master.gain.value, t);
          master.gain.linearRampToValueAtTime(mutedFlag ? 0 : 1, t + 0.02);
        }
      } catch (e) { /* ignore */ }
    },
  };

  return api;
}
