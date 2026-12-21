import "server-only";
import { renderStamp } from "@/lib/stamp/render";
import type { Tier } from "@/lib/passport";

type Props = {
  repo: string;
  tier: Tier;
  date: string;
  pr: number;
  size?: number | string;
  uid?: string;
  tilt?: boolean;
  className?: string;
  /** slam onto the page after `delay` seconds */
  slam?: number;
};

export function Stamp({ repo, tier, date, pr, size = 200, uid, tilt = true, className = "", slam }: Props) {
  const html = renderStamp({ repo, tier, date, pr, uid, tilt });
  return (
    <div
      className={`stamp stamp-${tier} ${slam !== undefined ? "slam" : ""} ${className}`}
      style={{
        width: size,
        aspectRatio: "1",
        ...(slam !== undefined ? ({ "--d": `${slam}s` } as React.CSSProperties) : {}),
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
