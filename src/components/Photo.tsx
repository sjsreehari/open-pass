/* eslint-disable @next/next/no-img-element -- pre-sized renders */
import type { CSSProperties, ReactNode } from "react";

// A Blender render, plus a flat surface that sits exactly where the cover or
// page is in the picture. The render script saves its own camera next to each
// picture, so whatever the browser draws there lines up with the photo.

export type Spec = { ratio: number; perspective: number; width: number; height: number; move: number[]; turn: number[] };

const u = (n: number) => `calc(1cqw * ${n})`;

export function Photo({ src, spec, size, alt = "", eager = false, className = "", children }: { src: string; spec: Spec; size: [number, number]; alt?: string; eager?: boolean; className?: string; children?: ReactNode }) {
  const plane: CSSProperties = {
    width: u(spec.width),
    height: u(spec.height),
    marginLeft: u(-spec.width / 2),
    marginTop: u(-spec.height / 2),
    transform: `translate3d(${spec.move.map(u).join(",")}) matrix3d(${spec.turn.join(",")})`,
  };
  return (
    <div className={`photo ${className}`} style={{ aspectRatio: spec.ratio }}>
      <img key={src} src={src} alt={alt} width={size[0]} height={size[1]} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />
      <div className="photo-space" style={{ perspective: u(spec.perspective) }}>
        <div className="photo-plane" style={plane}>{children}</div>
      </div>
    </div>
  );
}
