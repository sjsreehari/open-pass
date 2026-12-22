import cover from "@/lib/photo-cover.json";
import { clothKey, coverStyle, HOLDER } from "@/lib/cover";
import { Photo } from "./Photo";

/** The holder's name in the same gold as the rest of the foil. `id` must be unique on the page. */
export function Holder({ name, id }: { name: string; id: string }) {
  const who = `@${name}`;
  return (
    <svg viewBox="0 0 710 1000" className="holder" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9ac5c" />
          <stop offset=".5" stopColor="#c08f3d" />
          <stop offset="1" stopColor="#cfa050" />
        </linearGradient>
      </defs>
      <text x={HOLDER.x} y={HOLDER.y} textAnchor="middle" fontSize={Math.min(HOLDER.size, 900 / Math.max(8, who.length))} letterSpacing="1.5" fill={`url(#${id})`}>{who}</text>
    </svg>
  );
}

/** One person's closed passport, photographed from above. Leave out `name` for an unissued one. */
export function Cover({ login, name, id, eager, className = "" }: { login: string; name?: string; id: string; eager?: boolean; className?: string }) {
  return (
    <div className={className} aria-hidden>
      <Photo src={`/art/cover-${clothKey(coverStyle(login).cloth)}.webp`} spec={cover} size={[800, 1040]} eager={eager}>
        {name && <Holder name={name} id={id} />}
      </Photo>
    </div>
  );
}
