import { useSyncExternalStore } from "react";

// Every sound on the site is made here, so there is nothing to download.
// Sound is on unless someone turned it off. Browsers keep a page silent until
// it has been touched once, so the first tap or key wakes everything up.

export type Sound = "flap" | "thud" | "stamp" | "page" | "ding" | "whoosh" | "tear" | "tick" | "land" | "shuffle" | "pop";

const KEY = "upstream-sound";
let ctx: AudioContext | null = null;
let on = true;
let music = false;
let hiss: AudioBuffer | null = null;
const listeners = new Set<() => void>();

function wake() {
  if (!on) return;
  ctx ??= new AudioContext();
  if (ctx.state !== "running" && !document.hidden) void ctx.resume();
  if (music) score.start();
}

if (typeof window !== "undefined") {
  try { on = localStorage.getItem(KEY) !== "off"; } catch {}
  for (const e of ["pointerdown", "pointerup", "keydown"]) window.addEventListener(e, wake, { capture: true, passive: true });
  // stay quiet while the tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !on) return;
    void (document.hidden ? ctx.suspend() : ctx.resume());
  });
}

export function setSound(v: boolean) {
  on = v;
  try { localStorage.setItem(KEY, v ? "on" : "off"); } catch {}
  if (v) {
    wake();
    play("ding");
  } else score.stop();
  listeners.forEach((f) => f());
}

/** Whether sound is on, for the button that turns it off. */
export const useSound = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => on, () => true);

/** The score plays under the trip only. */
export function setMusic(v: boolean) {
  music = v;
  if (!v) score.stop();
  else if (on && ctx) score.start();
}

// A slow, quiet score under the story: four warm chords and a few plucked notes
// from the same scale, made fresh each bar so it never loops audibly.
const CHORDS = [[220, 277.2, 329.6, 415.3], [185, 233.1, 277.2, 349.2], [146.8, 220, 277.2, 329.6], [164.8, 207.7, 246.9, 329.6]];
const NOTES = [554.4, 659.3, 740, 830.6, 987.8, 1108.7];
const BAR = 4.8;
const score = {
  timer: 0 as ReturnType<typeof setInterval> | 0,
  bus: null as GainNode | null,
  bar: 0,
  start() {
    if (!ctx || this.timer) return;
    const bus = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1900;
    bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bus.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 3);
    bus.connect(lp).connect(ctx.destination);
    this.bus = bus;
    let next = ctx.currentTime + 0.2;
    const ahead = () => {
      while (ctx && next < ctx.currentTime + BAR * 1.5) {
        this.play(next);
        next += BAR;
      }
    };
    ahead();
    this.timer = setInterval(ahead, 1000);
  },
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = 0;
    const bus = this.bus;
    if (ctx && bus) {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
      setTimeout(() => bus.disconnect(), 2500);
    }
    this.bus = null;
  },
  play(at: number) {
    if (!ctx || !this.bus) return;
    const chord = CHORDS[this.bar++ % CHORDS.length];
    for (const f of chord) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      o.detune.value = (Math.random() - 0.5) * 8;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.018, at + 1.4);
      g.gain.exponentialRampToValueAtTime(0.0001, at + BAR + 1.2);
      o.connect(g).connect(this.bus);
      o.start(at);
      o.stop(at + BAR + 1.3);
    }
    for (let i = 0; i < 3; i++) {
      if (Math.random() < 0.35) continue;
      const t = at + 0.6 + i * 1.3 + Math.random() * 0.3, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = NOTES[Math.floor(Math.random() * NOTES.length)];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.03, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g).connect(this.bus);
      o.start(t);
      o.stop(t + 1.7);
    }
  },
};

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
  g.gain.exponentialRampToValueAtTime(gain, at + Math.min(0.12, len * (len < 0.15 ? 0.08 : 0.25)));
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
  if (!on || !ctx || ctx.state !== "running") return;
  const t = ctx.currentTime;
  if (s === "flap") noise(t, 0.035, 2600, 1.2, 0.09, 1400);
  else if (s === "tick") tone(t, 0.04, 1500, 0.03, 900, "triangle");
  else if (s === "thud") { tone(t, 0.2, 150, 0.6, 42); noise(t, 0.09, 700, 0.8, 0.35, 200, "lowpass"); }
  else if (s === "stamp") {
    // wood and rubber coming down, the desk under it, then the ink letting go
    tone(t, 0.22, 128, 0.7, 40); tone(t, 0.07, 410, 0.16, 180, "triangle");
    noise(t, 0.05, 2400, 0.6, 0.3, 700); noise(t, 0.13, 520, 0.7, 0.42, 140, "lowpass");
    noise(t + 0.15, 0.07, 1500, 1.4, 0.07, 3400);
  }
  else if (s === "page") { noise(t, 0.2, 900, 0.5, 0.13, 4200, "bandpass"); noise(t + 0.12, 0.08, 3000, 0.7, 0.07, 1500); }
  else if (s === "ding") { tone(t, 1.1, 659, 0.13); tone(t + 0.28, 1.5, 523, 0.13); }
  else if (s === "whoosh") noise(t, 0.9, 260, 0.7, 0.2, 1500);
  else if (s === "shuffle") { noise(t, 0.16, 1800, 0.6, 0.16, 3600, "highpass"); noise(t + 0.07, 0.12, 2400, 0.8, 0.1, 1200); }
  else if (s === "pop") { tone(t, 0.12, 880, 0.12, 1320); tone(t + 0.05, 0.18, 1320, 0.05, 1760, "triangle"); }
  else if (s === "tear") for (let i = 0; i < 9; i++) noise(t + i * 0.028, 0.04, 3200 + i * 140, 0.9, 0.17);
  else { tone(t, 0.9, 392, 0.08); tone(t + 0.13, 0.9, 494, 0.08); tone(t + 0.26, 1.5, 587, 0.1); }
}
