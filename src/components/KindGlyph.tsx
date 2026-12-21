import { GLYPHS } from "@/lib/stamp/kind-glyphs";
import type { Kind } from "@/lib/work";

export function KindGlyph({ kind, className = "size-4" }: { kind: Kind; className?: string }) {
  const g = GLYPHS[kind];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d={g.d} {...(g.fill ? { fill: "currentColor" } : { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const })} />
    </svg>
  );
}
