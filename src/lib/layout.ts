import "server-only";
import type { Stamp } from "./passport";
import { renderStamp } from "./stamp/render";
import { hash, rng } from "./stamp/traits";
import type { PlacedStamp } from "@/components/passport/Booklet";
import { TIERS } from "./passport";

// Four stamps per visa page, struck roughly where an officer would put them.
const SLOTS = [
  { x: 3, y: 6, w: 54 },
  { x: 44, y: 24, w: 54 },
  { x: 2, y: 52, w: 52 },
  { x: 44, y: 62, w: 52 },
];

export function stampHref(s: Stamp) {
  const [owner, name] = s.repo.split("/");
  return `/v/${owner}/${name}/${s.first.number}`;
}

export function stampLabel(s: Stamp) {
  const n = s.pulls.length;
  return `${s.repo}: ${TIERS[s.tier].label}, ${n} merged pull request${n === 1 ? "" : "s"}`;
}

export function placeOnPages(stamps: Stamp[], opts: { slam?: boolean; link?: boolean; uid: string; perPage?: number }): PlacedStamp[][] {
  const per = opts.perPage ?? 4;
  const pages: PlacedStamp[][] = [];
  stamps.forEach((s, i) => {
    const p = Math.floor(i / per);
    const slot = SLOTS[i % per];
    const r = rng(hash(s.repo));
    (pages[p] ??= []).push({
      html: renderStamp({ repo: s.repo, tier: s.tier, date: s.firstMergedAt, pr: s.first.number, uid: `${opts.uid}${i}` }),
      tier: s.tier,
      x: slot.x + (r() * 6 - 3),
      y: slot.y + (r() * 6 - 3),
      w: s.tier === "citizen" ? slot.w - 8 : slot.w,
      delay: opts.slam ? 0.6 + (i % per) * 0.42 : undefined,
      href: opts.link ? stampHref(s) : undefined,
      label: stampLabel(s),
    });
  });
  return pages;
}
