import { hash, r2, rng } from "../rand";

// An organisation's crest: a small radial seal grown from a seed, so every
// org gets its own mark until it draws one. Everything is a filled path or a
// stroked one that inherits its colour, so a crest can be inked or knocked out.

export function crest(seed: string, cx: number, cy: number, R: number, customPath?: string | null): string {
  if (customPath) {
    // maintainers draw in a 100x100 box
    const s = (R * 2) / 100;
    return `<path d="${customPath}" transform="translate(${r2(cx - R)} ${r2(cy - R)}) scale(${r2(s)})" fill-rule="evenodd" stroke="none"/>`;
  }
  const r = rng(hash(`crest:${seed.toLowerCase()}`));
  const n = 5 + Math.floor(r() * 8);
  const family = Math.floor(r() * 7);
  const rim = Math.floor(r() * 4);
  const turn = r() * Math.PI;
  const at = (a: number, d: number) => `${r2(cx + d * R * Math.cos(a))} ${r2(cy + d * R * Math.sin(a))}`;
  const step = (2 * Math.PI) / n;
  const sw = (v: number) => r2(v * R);
  let out = "";
  const inner = rim === 0 ? 0.98 : 0.8;

  for (let i = 0; i < n; i++) {
    const a = turn + i * step;
    switch (family) {
      case 0: // petals
        out += `M${at(a, 0.2)}Q${at(a - step * 0.42, inner * 0.72)} ${at(a, inner)}Q${at(a + step * 0.42, inner * 0.72)} ${at(a, 0.2)}Z`;
        break;
      case 1: // compass points, half shaded
        out += `M${at(a, inner)}L${at(a + step / 2, inner * 0.42)}L${at(a, 0.08)}Z`;
        break;
      case 2: // turbine
        out += `M${at(a, 0.16)}Q${at(a + step * 0.2, inner * 0.7)} ${at(a + step * 1.1, inner)}Q${at(a + step * 0.75, inner * 0.55)} ${at(a + step * 0.7, 0.16)}Z`;
        break;
      case 3: // chevrons
        out += `M${at(a - step * 0.34, inner * 0.62)}L${at(a, inner)}L${at(a + step * 0.34, inner * 0.62)}L${at(a, inner * 0.76)}ZM${at(a - step * 0.36, inner * 0.24)}L${at(a, inner * 0.58)}L${at(a + step * 0.36, inner * 0.24)}L${at(a, inner * 0.38)}Z`;
        break;
      case 4: // seeds on two orbits
        for (const [d, s] of [[inner * 0.86, 0.12], [inner * 0.5, 0.085]] as const) {
          const b = d > 0.6 ? a : a + step / 2;
          const x = cx + d * R * Math.cos(b), y = cy + d * R * Math.sin(b), q = s * R;
          out += `M${r2(x - q)} ${r2(y)}a${r2(q)} ${r2(q)} 0 1 0 ${r2(2 * q)} 0a${r2(q)} ${r2(q)} 0 1 0 ${r2(-2 * q)} 0Z`;
        }
        break;
      case 5: // keystones
        out += `M${at(a - step * 0.36, inner)}L${at(a + step * 0.36, inner)}L${at(a + step * 0.26, inner * 0.5)}L${at(a - step * 0.26, inner * 0.5)}Z`;
        break;
      default: // interlaced loops, drawn as line work below
    }
  }
  let g = out ? `<path d="${out}" stroke="none"/>` : "";
  if (family === 6) {
    let loops = "";
    for (let i = 0; i < n; i++) {
      const a = turn + i * step, q = inner * 0.5 * R;
      const x = cx + inner * 0.46 * R * Math.cos(a), y = cy + inner * 0.46 * R * Math.sin(a);
      loops += `M${r2(x - q)} ${r2(y)}a${r2(q)} ${r2(q)} 0 1 0 ${r2(2 * q)} 0a${r2(q)} ${r2(q)} 0 1 0 ${r2(-2 * q)} 0`;
    }
    g += `<path d="${loops}" fill="none" stroke-width="${sw(0.05)}"/>`;
  }
  const ring = (d: number, w: number, dash = "") =>
    `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(d * R)}" fill="none" stroke-width="${sw(w)}"${dash}/>`;
  if (rim === 1) g += ring(0.94, 0.07);
  if (rim === 2) g += ring(0.94, 0.09, ` stroke-dasharray="${sw(0.03)} ${sw(0.17)}" stroke-linecap="round"`);
  if (rim === 3) g += ring(0.96, 0.05) + ring(0.87, 0.03);
  if (family === 0 || family === 2 || family === 5) g += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${sw(family === 5 ? 0.26 : 0.11)}" stroke="none"/>`;
  return g;
}

/** Guilloche: interlaced waves around a circle, as printed on banknotes. */
export function rosette(seed: string, cx: number, cy: number, R: number, lines = 9): string {
  const r = rng(hash(`rosette:${seed.toLowerCase()}`));
  const bands = [
    { n: 7 + Math.floor(r() * 6), base: 0.82, amp: 0.15, lines },
    { n: 4 + Math.floor(r() * 5), base: 0.5, amp: 0.17, lines: Math.max(4, Math.round(lines * 0.7)) },
  ];
  let d = "";
  for (const b of bands) {
    const steps = b.n * 14;
    for (let l = 0; l < b.lines; l++) {
      const phase = (l / b.lines) * 2 * Math.PI;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * 2 * Math.PI;
        const rad = R * (b.base + b.amp * Math.sin(b.n * t + phase));
        d += `${i ? "L" : "M"}${(cx + rad * Math.cos(t)).toFixed(1)} ${(cy + rad * Math.sin(t)).toFixed(1)}`;
      }
    }
  }
  return d;
}
