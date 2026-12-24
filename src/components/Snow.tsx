"use client";

import { useEffect, useRef } from "react";
import { still } from "./travel/still";
import "./snow.css";

// Snow at the foot of the page. It settles on whatever ink is highest in each
// column of a word, so it lies on the letters and not on a line above them.
// Brush past with a mouse or a finger and it comes off.

const COL = 2; // px of a word that hold their own snow
const REFILL = 16000; // ms until a swept word is covered again by itself

type Ledge = { x: number; size: number; top: Float32Array; most: Float32Array; deep: Float32Array };
type Flake = { x: number; y: number; r: number; v: number; sway: number; lands: number };
type Bit = { x: number; y: number; vx: number; vy: number; r: number; age: number };

/** Where the ink starts in each column: straight across for a filled box, letter by letter for a word. */
function skyline(el: HTMLElement, w: number, h: number, size: number) {
  const top = new Float32Array(Math.max(0, Math.floor(w / COL)));
  // a long name can push a word right off the edge
  if (!top.length || h < 1 || el.tagName !== "A") return top;
  const s = getComputedStyle(el), scrap = document.createElement("canvas"), c = scrap.getContext("2d", { willReadFrequently: true });
  scrap.width = Math.ceil(w); scrap.height = Math.ceil(h);
  if (!c) return top.fill(NaN);
  c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  const text = (el.textContent ?? "").toUpperCase(), m = c.measureText(text), up = m.fontBoundingBoxAscent, base = (h - up - m.fontBoundingBoxDescent) / 2 + up;
  c.fillText(text, 0, base);
  const { data, width } = c.getImageData(0, 0, scrap.width, scrap.height);
  for (let i = 0; i < top.length; i++) {
    let y = 0;
    while (y < h && data[(Math.floor(y) * width + i * COL + 1) * 4 + 3] < 130) y++;
    // the valley of a V is too low down to hold any
    top[i] = y > base - m.actualBoundingBoxAscent + size * 0.2 ? NaN : y;
  }
  return top;
}

/** How much fits on each column: round at the ends of a letter, never quite even in between. */
function room(top: Float32Array, size: number, x: number) {
  const most = new Float32Array(top.length), full = size * 0.23;
  let from = 0;
  for (let i = 0; i <= top.length; i++) {
    if (i < top.length && !Number.isNaN(top[i]) && (i === from || Math.abs(top[i] - top[i - 1]) < size * 0.1)) continue;
    for (let k = from; k < i; k++) {
      const edge = (Math.min(k - from, i - 1 - k) + 0.6) * COL, at = (x + k * COL) / size;
      most[k] = Number.isNaN(top[k]) ? 0 : full * Math.sqrt(Math.min(1, edge / (full * 1.5))) * (0.8 + 0.2 * Math.sin(at * 5.1) * Math.sin(at * 2.3 + 1));
    }
    from = i;
  }
  return most;
}

export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, sheet = canvas.parentElement!, c = canvas.getContext("2d")!, calm = still();
    const words = [...sheet.querySelectorAll<HTMLElement>(".code-line a, .code-line input, .code-type button")];
    let w = 0, h = 0, raf = 0, prev = 0, seen = false, gone = false, ledges: Ledge[] = [], flakes: Flake[] = [], bits: Bit[] = [];

    const fall = (y: number): Flake => ({ x: Math.random() * w, y, r: 1.3 + Math.random() * 2.1, v: 24 + Math.random() * 30, sway: Math.random() * 7, lands: Math.floor(Math.random() * 7) });
    const measure = () => {
      if (gone) return;
      const at = sheet.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      w = sheet.clientWidth; h = sheet.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      ledges = words.map((el, i) => {
        const r = el.getBoundingClientRect(), size = parseFloat(getComputedStyle(el).fontSize), x = r.left - at.left, from = r.top - at.top - sheet.clientTop;
        const top = skyline(el, Math.min(r.width, w - x), r.height, size).map((y) => y + from), most = room(top, size, x), was = ledges[i];
        return { x, size, top, most, deep: most.map((m, k) => (was?.deep.length === most.length ? Math.min(m, was.deep[k]) : m * (calm ? 0.9 : 0.55))) };
      });
      const many = calm ? 0 : Math.round(Math.min(58, Math.max(18, w / 24)));
      flakes = Array.from({ length: many }, (_, i) => flakes[i] ?? fall(Math.random() * h));
      paint();
    };

    const paint = () => {
      c.clearRect(0, 0, w, h);
      c.lineJoin = "round";
      for (const { x, top, deep, size } of ledges) {
        const snow = new Path2D(), edge = new Path2D();
        for (let i = 0; i < top.length; i++) {
          if (!(deep[i] > 0.4)) continue;
          const from = i;
          while (i + 1 < top.length && deep[i + 1] > 0.4 && Math.abs(top[i + 1] - top[i]) < size * 0.1) i++;
          for (let k = from; k <= i; k++) { const px = x + k * COL + 1, y = top[k] - deep[k]; if (k === from) { snow.moveTo(px - 1, top[k] + 1); edge.moveTo(px - 1, top[k] + 1); } snow.lineTo(px, y); edge.lineTo(px, y); if (k === i) edge.lineTo(px + 1, top[k] + 1); }
          // and it hangs over the ink a little, or it would look cut out
          for (let k = i; k >= from; k--) snow.lineTo(x + k * COL + 1 + (k === i ? 1 : 0), top[k] + deep[k] * (0.2 + 0.1 * Math.sin((x + k * COL) / size * 6)));
          snow.closePath();
        }
        c.fillStyle = "#fff";
        c.fill(snow);
        c.strokeStyle = "rgb(74 110 130 / 0.6)";
        c.lineWidth = 1.2;
        c.stroke(edge);
      }
      // white would be lost on this paper, so what falls is the blue of snow in shade
      c.fillStyle = "rgb(150 181 198 / 0.72)";
      const dots = new Path2D();
      for (const { x, y, r } of [...flakes, ...bits]) { dots.moveTo(x + r, y); dots.arc(x, y, r, 0, 7); }
      c.fill(dots);
    };

    const settle = (l: Ledge, x: number, much: number) => {
      const mid = Math.floor((x - l.x) / COL);
      for (let k = Math.max(0, mid - 5); k <= Math.min(l.deep.length - 1, mid + 5); k++) l.deep[k] = Math.min(l.most[k], l.deep[k] + much * (1 - Math.abs(k - mid) / 6));
    };
    const frame = (now: number) => {
      const dt = Math.min(50, now - (prev || now));
      prev = now;
      for (const f of flakes) {
        const was = f.y;
        f.y += (f.v * dt) / 1000;
        f.x += (Math.sin(now / 1300 + f.sway) * 9 * dt) / 1000;
        const on = ledges.findIndex((l) => { const k = Math.floor((f.x - l.x) / COL), top = l.top[k] - l.deep[k]; return k >= 0 && k < l.top.length && l.most[k] > 0 && was < top && f.y >= top; });
        if (on >= 0 && on % 7 >= f.lands) settle(ledges[on], f.x, f.r * 0.8);
        else if (f.y < h + 5) continue;
        Object.assign(f, fall(-5));
      }
      for (const l of ledges) for (let k = 0; k < l.deep.length; k++) l.deep[k] = Math.min(l.most[k], l.deep[k] + (l.most[k] * dt) / REFILL);
      bits = bits.filter((b) => (b.age += dt) < 900 && b.y < h);
      for (const b of bits) { b.vy += dt * 0.62; b.x += (b.vx * dt) / 1000; b.y += (b.vy * dt) / 1000; b.r *= 1 - dt / 1800; }
      paint();
      raf = seen ? requestAnimationFrame(frame) : 0;
    };

    let last = { x: 0, y: 0 };
    const sweep = (px: number, py: number) => {
      const at = sheet.getBoundingClientRect(), x = px - at.left, y = py - at.top, dx = Math.max(-30, Math.min(30, x - last.x));
      last = { x, y };
      let off = false;
      for (const l of ledges) {
        const wide = l.size * 0.42;
        if (x < l.x - wide || x > l.x + l.top.length * COL + wide) continue;
        for (let k = Math.max(0, Math.floor((x - wide - l.x) / COL)); k < Math.min(l.top.length, (x + wide - l.x) / COL); k++) {
          if (!(l.deep[k] > 0.5) || y < l.top[k] - l.size * 0.45 || y > l.top[k] + l.size * 0.85) continue;
          if (!calm && k % 3 === 0 && l.deep[k] > 1.5 && bits.length < 260) bits.push({ x: l.x + k * COL, y: l.top[k], vx: dx * 5 + (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 130, r: 1 + Math.random() * l.deep[k] * 0.32, age: 0 });
          l.deep[k] = 0;
          off = true;
        }
      }
      if (off && !raf) paint();
    };
    const mouse = (e: PointerEvent) => { if (e.pointerType === "mouse") sweep(e.clientX, e.clientY); };
    // a finger that scrolls stops being a pointer, but it still touches
    const finger = (e: TouchEvent) => sweep(e.touches[0].clientX, e.touches[0].clientY);

    const sized = new ResizeObserver(measure);
    [sheet, ...words].forEach((el) => sized.observe(el));
    void document.fonts.ready.then(measure);
    const near = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting && !calm;
      if (seen && !raf) { prev = 0; raf = requestAnimationFrame(frame); }
    });
    near.observe(sheet);
    sheet.addEventListener("pointermove", mouse);
    sheet.addEventListener("touchmove", finger, { passive: true });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      sized.disconnect();
      near.disconnect();
      sheet.removeEventListener("pointermove", mouse);
      sheet.removeEventListener("touchmove", finger);
    };
  }, []);
  return <canvas ref={ref} className="snow" aria-hidden />;
}
