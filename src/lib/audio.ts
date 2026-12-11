// Original synthesized score and sound effects (Web Audio), started only after a user gesture.
type Mood = "suspense" | "warm";
let ctx: AudioContext | null = null;
let musicGain: GainNode, sfxGain: GainNode, master: GainNode;
let mood: Mood = "suspense";
let timers: number[] = [];
let droneNodes: OscillatorNode[] = [];
let playing = false;
let tension = 0;

function ensure() {
  if (ctx) return ctx;
  ctx = new AudioContext();
  master = ctx.createGain(); master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
  sfxGain = ctx.createGain(); sfxGain.gain.value = 0.7; sfxGain.connect(master);
  return ctx;
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; out?: GainNode; attack?: number; at?: number } = {}) {
  const c = ensure();
  const t = c.currentTime + (opts.at ?? 0);
  const o = c.createOscillator(); const g = c.createGain();
  o.type = opts.type ?? "sine"; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.2, t + (opts.attack ?? 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(opts.out ?? sfxGain); o.start(t); o.stop(t + dur + 0.05);
  return o;
}

function noise(dur: number, { vol = 0.2, freq = 1200, q = 1, type = "bandpass" as BiquadFilterType, at = 0 } = {}) {
  const c = ensure();
  const t = c.currentTime + at;
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t);
}

const SUSPENSE_NOTES = [220, 233.08, 261.63, 196, 207.65, 174.61];
const WARM_NOTES = [261.63, 329.63, 392, 440, 349.23, 293.66, 523.25];

function startDrone() {
  const c = ensure();
  droneNodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
  const base = mood === "suspense" ? [55, 82.41, 58.27] : [65.41, 98, 130.81];
  droneNodes = base.map((f, i) => {
    const o = c.createOscillator(); const g = c.createGain(); const lp = c.createBiquadFilter();
    o.type = mood === "suspense" ? "sawtooth" : "triangle"; o.frequency.value = f; o.detune.value = i * 4 - 4;
    lp.type = "lowpass"; lp.frequency.value = mood === "suspense" ? 260 : 600;
    g.gain.value = mood === "suspense" ? 0.06 : 0.04;
    o.connect(lp); lp.connect(g); g.connect(musicGain); o.start();
    return o;
  });
}

function schedule() {
  timers.forEach(clearInterval); timers = [];
  timers.push(window.setInterval(() => {
    if (!playing) return;
    const notes = mood === "suspense" ? SUSPENSE_NOTES : WARM_NOTES;
    const n = notes[Math.floor(Math.random() * notes.length)] ?? 220;
    tone(n * 2, 3.5, { type: "sine", vol: 0.07, out: musicGain, attack: 0.02 });
    if (mood === "warm" && Math.random() > 0.5) tone(n * 3, 3, { vol: 0.03, out: musicGain, at: 0.4 });
  }, mood === "suspense" ? 2600 : 1500));
  if (mood === "suspense") {
    timers.push(window.setInterval(() => {
      if (!playing || Math.random() > 0.35 + tension * 0.05) return;
      tone(50, 0.25, { vol: 0.25, out: musicGain }); tone(48, 0.3, { vol: 0.18, out: musicGain, at: 0.28 });
    }, 1800));
  }
}

export const audio = {
  get playing() { return playing; },
  start() {
    const c = ensure(); void c.resume();
    if (playing) return;
    playing = true; startDrone(); schedule();
    musicGain.gain.cancelScheduledValues(c.currentTime);
    musicGain.gain.linearRampToValueAtTime(this.musicVolume, c.currentTime + 2);
  },
  stop() {
    if (!ctx) return; playing = false;
    musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
    const nodes = droneNodes; window.setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch { /* noop */ } }), 1100);
    droneNodes = []; timers.forEach(clearInterval); timers = [];
  },
  musicVolume: 0.6,
  setMusicVolume(v: number) { this.musicVolume = v; if (ctx && playing) musicGain.gain.linearRampToValueAtTime(v, ctx.currentTime + 0.2); },
  setSfxVolume(v: number) { ensure(); sfxGain.gain.value = v; },
  setMood(m: Mood) {
    if (m === mood) return; mood = m;
    if (!ctx || !playing) return;
    musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
    window.setTimeout(() => { if (!playing) return; startDrone(); schedule(); musicGain.gain.linearRampToValueAtTime(this.musicVolume, ctx!.currentTime + 2.5); }, 1300);
  },
  setTension(t: number) { tension = t; },
  click() { noise(0.04, { vol: 0.4, freq: 3000, q: 4 }); },
  paper() { noise(0.35, { vol: 0.25, freq: 2500, q: 0.6, type: "highpass" }); noise(0.2, { vol: 0.15, freq: 4000, at: 0.15, type: "highpass" }); },
  key() { tone(1800, 0.15, { type: "triangle", vol: 0.15 }); tone(2400, 0.2, { type: "triangle", vol: 0.1, at: 0.08 }); noise(0.08, { vol: 0.3, freq: 5000, q: 5, at: 0.05 }); },
  door() {
    const c = ensure(); const t = c.currentTime;
    const o = c.createOscillator(); const g = c.createGain(); const f = c.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.8); o.frequency.linearRampToValueAtTime(70, t + 1.6);
    f.type = "bandpass"; f.frequency.value = 600; f.Q.value = 8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.2); g.gain.linearRampToValueAtTime(0.0001, t + 1.7);
    o.connect(f); f.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 1.8);
    noise(0.4, { vol: 0.4, freq: 120, type: "lowpass", at: 1.5 });
  },
  sting() { [110, 116.54, 164.81].forEach((f) => tone(f, 2.5, { type: "sawtooth", vol: 0.08, attack: 0.05 })); noise(1.2, { vol: 0.3, freq: 200, type: "lowpass" }); },
  type() { noise(0.02, { vol: 0.12, freq: 3500 + Math.random() * 1500, q: 3 }); },
  correct() { tone(523.25, 0.4, { vol: 0.15 }); tone(783.99, 0.6, { vol: 0.12, at: 0.12 }); },
  wrong() { tone(73.42, 0.9, { type: "sawtooth", vol: 0.12 }); tone(69.3, 0.9, { type: "sawtooth", vol: 0.1, at: 0.05 }); },
};
