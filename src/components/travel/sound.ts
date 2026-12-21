// Every sound in Travel Back is made here, so there is nothing to download.

export type Sound = "flap" | "thud" | "ding" | "whoosh" | "tear" | "tick" | "land";

let ctx: AudioContext | null = null;
let on = false;
let hiss: AudioBuffer | null = null;

export function setSound(v: boolean) {
  on = v;
  if (v) {
    ctx ??= new AudioContext();
    void ctx.resume();
    play("ding");
  }
}

function noise(at: number, len: number, freq: number, q: number, gain: number, to = freq, type: BiquadFilterType = "bandpass") {
  if (!ctx) return;
  if (!hiss) {
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hiss;
  s.loop = true;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, at);
  f.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + Math.min(0.12, len * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(at, Math.random() * 0.5);
  s.stop(at + len);
}

function tone(at: number, len: number, freq: number, gain: number, to = freq, type: OscillatorType = "sine") {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(ctx.destination);
  o.start(at);
  o.stop(at + len);
}

export function play(s: Sound) {
  if (!on || !ctx) return;
  const t = ctx.currentTime;
  if (s === "flap") noise(t, 0.035, 2600, 1.2, 0.09, 1400);
  else if (s === "tick") tone(t, 0.04, 1500, 0.03, 900, "triangle");
  else if (s === "thud") { tone(t, 0.2, 150, 0.6, 42); noise(t, 0.09, 700, 0.8, 0.35, 200, "lowpass"); }
  else if (s === "ding") { tone(t, 1.1, 659, 0.13); tone(t + 0.28, 1.5, 523, 0.13); }
  else if (s === "whoosh") noise(t, 0.9, 260, 0.7, 0.2, 1500);
  else if (s === "tear") for (let i = 0; i < 9; i++) noise(t + i * 0.028, 0.04, 3200 + i * 140, 0.9, 0.17);
  else { tone(t, 0.9, 392, 0.08); tone(t + 0.13, 0.9, 494, 0.08); tone(t + 0.26, 1.5, 587, 0.1); }
}
