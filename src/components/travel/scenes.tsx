"use client";

/* eslint-disable @next/next/no-img-element -- generated SVGs */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Lean } from "@/components/motion";
import { useVisitor } from "@/components/mine";
import { InstaButton, ShareSheet } from "@/components/ShareSheet";
import { UsernameForm } from "@/components/UsernameForm";
import { useT } from "@/components/Words";
import { ART } from "@/lib/config";
import { mix } from "@/lib/design/schema";
import { inLang } from "@/lib/lang";
import { compact } from "@/lib/passport";
import { hash, rng } from "@/lib/rand";
import { crest } from "@/lib/stamp/crest";
import { COLOUR_LABEL, COLOURS, OWN_COLOUR, isSun, PALETTE, STYLE_LABEL, STYLES, type CardColour, type CardStyle, type Sun } from "@/lib/travel/looks";
import { dayMonth, many, MONTHS, num, tripPath, yearPart, type Trip } from "@/lib/travel/trip";
import { buildWorld, facing, MAX_STOPS, outline, PLANE } from "@/lib/travel/world";
import { Baggage } from "./Baggage";
import { Globe } from "./Globe";
import { play } from "@/components/sound";
import { still } from "./still";
import { WindowSeat } from "./WindowSeat";
import { YearPicker } from "./YearPicker";
import { HeatField, setSun, SunSwatches, useSun, YearSun } from "./YearSun";

export type SceneProps = { trip: Trip; /** the years they have something in */ years: number[]; next: () => void };
type Piece = "ticket" | "postcard" | "globe" | "id" | "year";
export type SceneDef = { id: string; label: string; dark: boolean; bg: (t: Trip) => string; view: (p: SceneProps) => ReactNode; share?: Piece; /** painted in the year sun's colours */ sunlit?: boolean; when?: (t: Trip) => boolean };

/** Words on one side, the thing you play with on the other. */
function Layout({ title, sub, children, wide, extra }: { title: ReactNode; sub?: ReactNode; children: ReactNode; wide?: boolean; extra?: ReactNode }) {
  return (
    <div className={`tb-layout ${wide ? "is-wide" : ""}`}>
      <div className="tb-words" aria-live="polite">
        <h2 className="tb-title">{title}</h2>
        {sub && <p className="tb-sub">{sub}</p>}
        {extra}
      </div>
      <div className="tb-stage">{children}</div>
    </div>
  );
}

const Swap = ({ on, children }: { on: string | number; children: ReactNode }) => <span key={on} className="tb-rise inline-block">{children}</span>;
const possessive = (s: string) => `${s}'s`;

// ── 1. Boarding ──
export function BoardingPass({ trip, onBoard, empty }: { trip: Pick<Trip, "login" | "name" | "year" | "number" | "cloth" | "until">; onBoard?: () => void; empty?: boolean }) {
  const stub = useRef<HTMLButtonElement>(null);
  const [torn, setTorn] = useState(false);
  const drag = useRef<{ x: number; y: number; d: number; row: boolean } | null>(null);

  function tear() {
    if (torn || !onBoard) return;
    setTorn(true);
    play("tear");
    setTimeout(() => { play("whoosh"); onBoard(); }, still() ? 0 : 620);
  }
  const pull = (d: number, row: boolean) => {
    const el = stub.current!;
    el.style.transition = "none";
    el.style.transform = row ? `translate(${d}px, ${d * 0.12}px) rotate(${d * 0.07}deg)` : `translateY(${d}px) rotate(${d * -0.05}deg)`;
  };
  const bars = useMemo(() => {
    const r = rng(hash(trip.login));
    let d = "", x = 0;
    while (x < 190) { const w = 1.5 + Math.floor(r() * 3) * 1.6; d += `M${x.toFixed(1)} 0h${w}v40h${-w}Z`; x += w + 2 + Math.floor(r() * 3) * 1.5; }
    return d;
  }, [trip.login]);
  const field = (l: string, v: string, cls = "") => <div className={`min-w-0 ${cls}`}><div className="text-[13px] font-semibold text-ink-soft">{l}</div><div className="truncate font-print text-[1.55rem] leading-tight font-extrabold uppercase">{v}</div></div>;

  return (
    <div className={`tb-pass ${torn ? "is-torn" : ""}`}>
      <div className="tb-pass-main">
        <div className="flex items-center justify-between px-6 py-3.5 text-white" style={{ background: trip.cloth }}>
          <span className="text-xl font-extrabold tracking-[-0.02em]">Boarding pass</span>
          <svg viewBox="-16 -16 32 32" className="size-7" aria-hidden><path d={PLANE} fill="currentColor" /></svg>
        </div>
        <div className="px-6 pt-5 pb-6">
          <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-5">{field("Passenger", trip.name)}{field("Passport", trip.number)}</div>
          <div className="my-4 flex items-center gap-4 font-print text-[clamp(3.6rem,9vw,5.6rem)] leading-none font-extrabold">
            <span>{MONTHS[new Date(trip.until).getUTCMonth()].slice(0, 3).toUpperCase()}</span>
            <span className="tb-route relative h-6 min-w-0 flex-1"><svg viewBox="-16 -16 32 32" className="absolute top-1/2 size-8 -translate-y-1/2" style={{ color: trip.cloth }} aria-hidden><path d={PLANE} fill="currentColor" /></svg></span>
            <span>JAN</span>
          </div>
          <div className="grid grid-cols-3 gap-5">{field("Flight", `OP ${trip.year}`)}{field("Seat", "Window")}{field("Gate", empty ? "Open" : "Merged")}</div>
        </div>
      </div>
      <button
        ref={stub} type="button" disabled={empty} data-hold={empty ? undefined : true}
        className="tb-stub"
        onClick={() => { if (!drag.current || drag.current.d < 6) tear(); }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, d: 0, row: getComputedStyle(e.currentTarget.parentElement!).flexDirection === "row" }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const s = drag.current; if (!s || torn || !e.buttons) return; s.d = Math.max(0, s.row ? e.clientX - s.x : e.clientY - s.y); pull(s.d, s.row); }}
        onPointerUp={() => {
          const s = drag.current, el = stub.current!;
          if (s && s.d > 60) { el.style.transition = el.style.transform = ""; tear(); }
          else { el.style.transition = "transform .3s cubic-bezier(.2,.8,.3,1.3)"; el.style.transform = ""; }
        }}
      >
        <span className="text-[1.45rem] leading-[1.05] font-extrabold tracking-[-0.02em]">{empty ? "Open ticket" : "Tear here to board"}</span>
        <svg viewBox="0 0 196 40" className="w-full max-w-[190px]" preserveAspectRatio="none" aria-hidden><path d={bars} fill="#12152e" /></svg>
        <span className="font-mono text-[13px]">{trip.number}</span>
      </button>
    </div>
  );
}

function Boarding({ trip, years, next }: SceneProps) {
  return (
    <Layout title={<>Travel Back <span className="whitespace-nowrap">{trip.year}</span></>} sub={`${trip.name}, your year in open source is ready to fly again.`} extra={<YearPicker login={trip.login} year={trip.year} years={years} />}>
      <div className="grid size-full place-items-center"><BoardingPass trip={trip} onBoard={next} /></div>
    </Layout>
  );
}

// ── 2. The board spins back to the first merge ──
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-.:";
function Flaps({ text, len, label }: { text: string; len: number; label: string }) {
  const cells = text.toUpperCase().slice(0, len).padEnd(len);
  return (
    <span role="img" aria-label={`${label}: ${text}`} className="tb-flaps">
      {[...cells].map((c, i) => <span key={i} className="tb-flap"><span key={c} className="tb-flap-in">{c}</span></span>)}
    </span>
  );
}

function Rewind({ trip }: SceneProps) {
  const [step, setStep] = useState(0);
  const first = Date.parse(trip.first.date), from = Date.parse(trip.until);
  const N = 34, done = step >= N + 16;
  useEffect(() => {
    if (still()) { const t = setTimeout(() => setStep(999), 0); return () => clearTimeout(t); }
    let i = 0, t: ReturnType<typeof setTimeout>;
    const go = () => {
      setStep(++i);
      if (i < N + 16) { play("flap"); t = setTimeout(go, 58 + (i > N - 8 && i < N ? (i - N + 8) * 16 : 0)); } else play("ding");
    };
    t = setTimeout(go, 700);
    return () => clearTimeout(t);
  }, []);
  const k = Math.min(1, step / N), at = new Date(from + (first - from) * (1 - (1 - k) ** 2.2));
  const date = `${String(at.getUTCDate()).padStart(2, "0")} ${MONTHS[at.getUTCMonth()].slice(0, 3)} ${at.getUTCFullYear()}`;
  // the board grows more, smaller flaps for a long name, up to a point
  const parts = trip.first.repo.split("/"), len = Math.min(19, Math.max(13, ...parts.map((s) => s.length)));
  const [owner, name] = parts.map((s) => (s.length > len ? `${s.slice(0, len - 1)}…` : s));
  const title = trip.first.title.length > 84 ? `${trip.first.title.slice(0, 82).trimEnd()}…` : trip.first.title;
  // letters settle left to right once the date has landed
  const roll = (s: string, len: number, row: number) => {
    const sure = Math.max(0, step - N + 3 - row * 2) * 2;
    return [...s.toUpperCase().slice(0, len).padEnd(len)].map((c, i) => (i < sure || done ? c : step ? CHARS[(step * 7 + i * 13 + row * 5) % CHARS.length] : " ")).join("");
  };
  return (
    <Layout
      title={<Swap on={done ? "b" : "a"}>{done ? `Your year took off on ${dayMonth(trip.first.date)}` : "Winding back the clock"}</Swap>}
      sub={done && <Swap on="s">{`It started with “${title}”.`}</Swap>}
    >
      <div className="grid size-full place-items-center">
        <div className="tb-board" style={{ "--n": len } as CSSProperties}>
          <div className="tb-row"><span>Date</span><Flaps label="Date" text={date} len={11} /></div>
          <div className="tb-row"><span>Destination</span><Flaps label="Project" text={done ? name : roll(name, len, 0)} len={len} /></div>
          <div className="tb-row"><span>Operated by</span><Flaps label="Owner" text={done ? owner : roll(owner, len, 1)} len={len} /></div>
          <div className="tb-row"><span>Status</span><Flaps label="Status" text={done ? "Merged" : roll("Merged", len, 2)} len={len} /></div>
        </div>
      </div>
    </Layout>
  );
}

// ── 3. The route ──
function Route({ trip }: SceneProps) {
  const [seen, setSeen] = useState(0);
  const all = seen >= Math.min(MAX_STOPS, trip.stops.length);
  const fresh = trip.stops.filter((s) => s.isNew).length;
  return (
    <Layout wide title={<><Swap on={all ? "all" : seen}>{all ? many(trip.stops.length, "project") : many(Math.max(1, seen), "project")}</Swap><br />{all ? many(trip.merges, "merge") : "and counting"}</>}
      sub={all && <Swap on="s">{[trip.stops.length === 1 ? (fresh ? "Somewhere you'd never been before." : "An old favourite.") : fresh === trip.stops.length ? "Every one of them new to you." : fresh ? `${fresh} of them you'd never been to before.` : "", trip.before && trip.merges > trip.before ? `That's ${num(trip.merges - trip.before)} more than ${trip.year - 1}.` : "", trip.stops.length > MAX_STOPS ? `The globe has your ${MAX_STOPS} busiest.` : "", "Spin it, or tap an island."].filter(Boolean).join(" ")}</Swap>}>
      <Globe trip={trip} onArrive={setSeen} />
    </Layout>
  );
}

// ── 4. Passport control asks a question ──
function Guess({ trip }: SceneProps) {
  const [pick, setPick] = useState<string | null>(null);
  const world = useMemo(() => buildWorld(trip.stops, trip.login), [trip]);
  // each card arrives showing whose project it is, then turns to the place
  useEffect(() => {
    if (still()) return;
    const t = trip.guess.map((_, i) => setTimeout(() => play("flap"), 1500 + i * 260));
    return () => t.forEach(clearTimeout);
  }, [trip]);
  const best = trip.top.count, chosen = trip.guess.find((g) => g.repo === pick), right = chosen?.count === best;
  return (
    <Layout title={<Swap on={pick ?? "q"}>{!chosen ? "Where did you go most?" : right ? "You know yourself well" : `It was ${trip.top.name}`}</Swap>}
      sub={<Swap on={`s${pick}`}>{!chosen ? "Passport control has one question. Pick a place." : `${many(right ? chosen.count : best, "merge")} in ${right ? chosen.repo : trip.top.repo} in ${trip.year}. They call you ${/^[aeiou]/i.test(trip.stops.find((s) => s.repo === (right ? chosen.repo : trip.top.repo))!.standing) ? "an" : "a"} ${trip.stops.find((s) => s.repo === (right ? chosen.repo : trip.top.repo))!.standing.toLowerCase()}.`}</Swap>}>
      <div className="tb-guess" style={{ "--n": trip.guess.length } as CSSProperties}>
        {trip.guess.map((g, i) => {
          const o = world.islands.find((x) => x.stop!.repo === g.repo), stop = trip.stops.find((s) => s.repo === g.repo)!, inks = stop.inks;
          const visited = pick && g.count === best && <span className="tb-visited" aria-hidden>Most visited</span>;
          const turn = o && facing(o.lat, o.lon), k = o ? 40 / (o.size * 0.0175) : 1;
          const d = (pts: Parameters<typeof outline>[0]) => (outline(pts, turn!) ?? []).map(([x, y], j) => `${j ? "L" : "M"}${(x * k).toFixed(1)} ${(y * k).toFixed(1)}`).join("") + "Z";
          return (
            <button key={g.repo} type="button" disabled={!!pick} onClick={() => { setPick(g.repo); play("thud"); }}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") play("flap"); }}
              className={`tb-poster ${pick ? (g.count === best ? "is-best" : "is-rest") : ""}`} style={{ "--i": i } as CSSProperties}>
              <span className="tb-spin">
                <span className="tb-side" style={{ background: `linear-gradient(170deg, ${mix(inks[0], "#ffffff", 0.14)}, ${mix(inks[0], "#05061a", 0.28)})` }}>
                  {o && (
                    <svg viewBox="-70 -62 140 124" className="tb-isle w-full" aria-hidden>
                      <path d={d(o.shelf)} fill="#fff" opacity=".13" /><path d={d(o.coast)} fill={mix(inks[1], "#ffffff", 0.35)} stroke="#fff6e6" strokeWidth="1.6" /><path d={d(o.high)} fill="none" stroke="#fff6e6" opacity=".7" />
                    </svg>
                  )}
                  <span className="block w-full px-[8cqw] pb-[9cqw] text-left font-print leading-[0.95] font-extrabold break-words text-white uppercase" style={{ fontSize: `${Math.min(21, 128 / Math.max(5, g.name.length))}cqw` }}>{g.name}</span>
                  {visited}
                </span>
                <span className="tb-side is-owner" aria-hidden>
                  {stop.avatar
                    ? <img src={`${stop.avatar}${stop.avatar.includes("?") ? "&" : "?"}s=400`} alt="" className="tb-owner" />
                    : <svg viewBox="0 0 100 100" className="tb-owner" style={{ background: inks[0] }}><g fill="#fff" stroke="#fff" dangerouslySetInnerHTML={{ __html: crest(g.repo, 50, 50, 31) }} /></svg>}
                  <span className="tb-owner-name" style={{ fontSize: `${Math.min(13, 118 / Math.max(6, g.repo.split("/")[0].length))}cqw` }}>{g.repo.split("/")[0]}</span>
                  {visited}
                </span>
              </span>
              {pick && <span className="tb-count">{g.count}</span>}
            </button>
          );
        })}
      </div>
    </Layout>
  );
}

// ── 5. A postcard from the biggest place ──
function Postcard({ trip }: SceneProps) {
  const [back, setBack] = useState(false);
  const s = trip.landmark;
  return (
    <Layout title={s.stars > 9 ? `${compact(s.stars)} people have starred this place` : `Wish you were still in ${s.name}`} sub={`Your code is in ${s.repo} now. ${back ? "" : "Turn the postcard over."}`}>
      <div className="grid size-full place-items-center">
        <Lean className="tb-card-wrap">
          <button type="button" aria-pressed={back} aria-label="Turn the postcard over" onClick={() => { setBack(!back); play("whoosh"); }} className={`tb-flip tb-postcard ${back ? "is-back" : ""}`}>
            <img src={`/travel-back/${trip.login}${yearPart(trip.year)}/postcard.svg`} alt={`Postcard: greetings from ${s.name}`} className="tb-face" />
            <span className="tb-face tb-face-b flex bg-[#fffaf0] text-left text-ink">
              <span className="flex min-w-0 flex-[1.25] flex-col justify-between border-r-2 border-[#d9d0bb] p-[5cqw]">
                <span className="text-[3.7cqw] leading-[1.42] font-semibold">
                  {`Dear ${trip.name.split(" ")[0]},`}
                  <br />
                  {`you got ${many(s.count, "pull request")} merged here in ${trip.year}. The first was “`}<span className="[overflow-wrap:anywhere]">{s.title.length > 70 ? `${s.title.slice(0, 68)}…` : s.title}</span>{`”, on ${dayMonth(s.date)}.`}
                </span>
                <span className="text-[3.1cqw] text-ink-soft">{s.did}</span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col p-[5cqw]">
                <span className="relative ml-auto grid aspect-[4/5] w-[14cqw] place-items-center border-[0.5cqw] border-dashed border-[#fffaf0] text-[#fff6e6] outline-2 outline-[#d9d0bb]" style={{ background: s.inks[0] }}>
                  <span className="text-center font-print text-[4.6cqw] leading-none font-extrabold">{trip.year}</span>
                  <svg viewBox="0 0 120 60" className="absolute top-[3cqw] right-[8cqw] w-[24cqw] text-ink/60" aria-hidden><g fill="none" stroke="currentColor" strokeWidth="2"><circle cx="30" cy="30" r="26" /><circle cx="30" cy="30" r="17" />{[14, 24, 34, 44].map((y) => <path key={y} d={`M58 ${y}q8 -7 16 0t16 0t16 0t16 0`} />)}</g></svg>
                </span>
                <span className="mt-auto space-y-[1.6cqw] text-[3.5cqw] font-bold">
                  {[`@${trip.login}`, "Somewhere new", `${trip.year + 1}`].map((l) => <span key={l} className="block truncate border-b border-[#cfc6b0] pb-[0.8cqw]">{l}</span>)}
                </span>
              </span>
            </span>
          </button>
        </Lean>
      </div>
    </Layout>
  );
}

// ── 6. Window seat ──
function Seasons({ trip }: SceneProps) {
  const top = trip.months[trip.busiest];
  return (
    <Layout wide title="Your year from the window seat" sub={`Every peak is a month of merges. ${MONTHS[trip.busiest]} was the highest, with ${num(top)}. Drag to look around.`}>
      <WindowSeat trip={trip} />
    </Layout>
  );
}

// ── 7. Baggage claim ──
const Bags = ({ trip }: SceneProps) => (
  <Layout wide title={trip.bags.length === 1 ? "You packed light" : `You packed ${trip.bags.length} kinds of work`}
    sub={`${num(trip.added)} lines carried in, ${num(trip.removed)} thrown out. Pick up a case to see inside.`}>
    <Baggage trip={trip} />
  </Layout>
);

/** What the merged pull requests did to other people's code. A side with nothing in it is left out. */
const took = ({ added, removed }: Trip) => {
  const did = [added && `took ${many(added, "new line")} from you`, removed && `let ${added ? num(removed) : many(removed, "line")} go`].filter(Boolean);
  return did.length ? `Other people's projects ${did.join(" and ")}. ` : "";
};

// ── 8. Stamp it yourself ──
function Stamps({ trip }: SceneProps) {
  const list = trip.stamps, [struck, setStruck] = useState(0), [down, setDown] = useState(false);
  const page = useRef<HTMLButtonElement>(null);
  const done = struck >= list.length;
  const spots = useMemo(() => {
    const r = rng(hash(`${trip.login}pg`)), n = list.length;
    const base = n === 1 ? [[50, 50]] : n === 2 ? [[36, 30], [62, 70]] : n === 3 ? [[31, 24], [68, 48], [33, 76]] : n === 4 ? [[29, 27], [71, 31], [30, 70], [71, 74]] : [[28, 20], [71, 24], [31, 50], [70, 54], [29, 81], [71, 83]];
    return base.map(([x, y]) => ({ x: x + (r() - 0.5) * 4, y: y + (r() - 0.5) * 3, a: (r() - 0.5) * 30 }));
  }, [trip.login, list.length]);

  function strike() {
    if (down || done) return;
    setDown(true);
    setTimeout(() => {
      play("stamp");
      setStruck((n) => n + 1);
      if (!still()) page.current?.animate([{ transform: "translateY(0)" }, { transform: "translateY(9px) rotate(.5deg)" }, { transform: "translateY(-3px)" }, { transform: "none" }], { duration: 240, easing: "ease-out" });
    }, still() ? 0 : 130);
    setTimeout(() => setDown(false), still() ? 0 : 330);
  }
  const spot = spots[Math.min(struck, spots.length - 1)], size = list.length === 1 ? 74 : list.length < 4 ? 52 : 43;
  return (
    <Layout title={<Swap on={done ? "d" : "a"}>{done ? `${many(trip.stampCount, "stamp")}, all yours` : "Stamp your own passport, just this once"}</Swap>}
      sub={<Swap on={done ? "ds" : struck}>{done ? (trip.stampCount > list.length ? "The rest are inside your passport." : "Every one stands for pull requests someone else merged.") : struck ? `${list[struck - 1].name}, from ${list[struck - 1].repo}` : `Projects struck these for you in ${trip.year}. Tap the page to bring the stamp down.`}</Swap>}>
      <div className="grid size-full place-items-center">
        <button ref={page} type="button" onClick={strike} aria-label={done ? "All stamped" : `Stamp ${struck + 1} of ${list.length}`} className={`tb-page ${done ? "cursor-default" : "cursor-pointer"}`}>
          {list.slice(0, struck).map((s, i) => (
            <img key={s.src} src={s.src} alt={`${s.name} stamp from ${s.repo}`} className="tb-struck" style={{ left: `${spots[i].x}%`, top: `${spots[i].y}%`, width: `${size}%`, rotate: `${spots[i].a}deg` }} />
          ))}
          {!done && (
            <svg viewBox="0 0 200 230" aria-hidden className={`tb-stamper ${down ? "is-down" : ""}`} style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
              <ellipse className="tb-stamper-shade" cx="100" cy="212" rx="74" ry="12" fill="#12152e" opacity=".22" />
              <g className="tb-stamper-body"><path d="M78 118c4-30-22-42-22-72a44 44 0 0188 0c0 30-26 42-22 72z" fill="#a4512b" /><path d="M66 40c2-14 14-24 30-25" stroke="#e9a57e" strokeWidth="7" strokeLinecap="round" fill="none" /><rect x="70" y="112" width="60" height="17" rx="5" fill="#e9c25a" /><path d="M40 134h120a12 12 0 0112 12v30H28v-30a12 12 0 0112-12z" fill="#7c3517" /><rect x="22" y="174" width="156" height="18" rx="4" fill="#191e4a" /></g>
            </svg>
          )}
        </button>
      </div>
    </Layout>
  );
}

// ── 9. Traveller type ──
function Traveller({ trip }: SceneProps) {
  const [open, setOpen] = useState(false);
  const the = trip.type.name.replace(/^The /, "the ");
  return (
    <Layout title={<Swap on={open ? "b" : "a"}>{open ? `You're ${the}` : "What kind of traveller are you?"}</Swap>} sub={<Swap on={open ? "bs" : "as"}>{open ? trip.type.line : "The answer is inside. Open the passport."}</Swap>}>
      <div className="grid size-full place-items-center">
        <Lean className="tb-id-wrap">
          <button type="button" aria-pressed={open} aria-label="Open the passport" onClick={() => { setOpen(!open); play(open ? "whoosh" : "land"); }} className={`tb-flip tb-id ${open ? "is-back" : "is-shut"}`}>
            <img src={`/cover/${trip.login}.svg`} alt={`${possessive(trip.name)} passport`} className="tb-face" />
            <span className="tb-face tb-face-b"><img src={`/travel-back/${trip.login}${yearPart(trip.year)}/id.svg?${ART}`} alt={`${trip.type.name}. ${trip.type.line}`} className="size-full" /><span className="tb-holo" /></span>
          </button>
        </Lean>
      </div>
    </Layout>
  );
}

// ── 10. The whole year at once ──
function Year({ trip }: SceneProps) {
  const [landed, setLanded] = useState(false), field = useRef<HTMLCanvasElement>(null);
  const a = trip.activity!;
  return (
    <>
    <HeatField field={field} />
    <Layout title={<Swap on={landed ? "b" : "a"}>{!landed ? "One trip around the sun" : a.commits ? many(a.commits, "commit") : many(a.active, "active day")}</Swap>}
      sub={landed && <Swap on="s">{`${took(trip)}Spin the sun, tap a month, or tap the middle to fly again.`}</Swap>}
      extra={<div className="tb-suns"><SunSwatches /></div>}>
      <YearSun year={trip.year} until={trip.until} activity={a} landed={trip.landed} field={field} onLand={() => setLanded(true)} />
    </Layout>
    </>
  );
}

// ── 11. Your cards ──
type Shape = "story" | "post";
const SHAPES: [Shape, string][] = [["story", "Story"], ["post", "Post"]];
/** #pick-stamps-yellow-story: a phone that scanned the code lands on the same picture. */
export const PICK = "#pick-";
/** First the ones that take any colour, then the four from the trip itself. */
const EXTRAS = ["id", "ticket", "postcard", "globe"] as const;
type Choice = CardStyle | (typeof EXTRAS)[number];
const CHOICES: Choice[] = [...STYLES, ...EXTRAS];
const CHOICE_LABEL: Record<Choice, string> = { ...STYLE_LABEL, id: "Traveller", ticket: "Ticket", postcard: "Postcard", globe: "Globe" };
/** GitHub may not have said what they did all year; then there is no year card. */
const choicesFor = (t: Trip) => CHOICES.filter((c) => c !== "year" || t.activity);
const isStyle = (c: Choice): c is CardStyle => (STYLES as readonly string[]).includes(c);

function picking(choices: Choice[]): { choice: Choice; colour: CardColour | null; shape: Shape; sun: Sun | null } {
  const [choice, colour, shape] = typeof window !== "undefined" && window.location.hash.startsWith(PICK) ? window.location.hash.slice(PICK.length).split("-") : [];
  return { choice: choices.find((s) => s === choice) ?? choices[0], colour: COLOURS.find((c) => c === colour) ?? null, shape: shape === "post" ? "post" : "story", sun: colour && isSun(colour) ? colour : null };
}

function Cards({ trip }: SceneProps) {
  const choices = choicesFor(trip), [start] = useState(() => picking(choices));
  const [choice, setChoice] = useState<Choice>(start.choice);
  const [picked, setPicked] = useState<CardColour | null>(start.colour), sun = useSun();
  useEffect(() => { if (start.sun) setSun(start.sun); }, [start]);
  const [shape, setShape] = useState<Shape>(start.shape);
  const strip = useRef<HTMLDivElement>(null);
  const plain = !isStyle(choice), year = choice === "year", colour = year ? sun : picked ?? (plain ? null : OWN_COLOUR[choice]);
  const src = (c: Choice) => (isStyle(c) ? `/travel-back/${trip.login}${yearPart(trip.year)}/card/${c}-${c === "year" ? sun : picked ?? OWN_COLOUR[c]}` : `/share/${trip.login}/travel-back${yearPart(trip.year)}/${c}`);
  const base = src(choice);
  const url = typeof window === "undefined" ? "" : `${window.location.origin}${tripPath(trip.login, trip.year)}`;
  const text = plain || choice === "year" ? TEXT[choice](trip) : `My ${trip.year} in open source: ${many(trip.merges, "merge")} across ${many(trip.stops.length, "project")}. Make yours:`;
  const item = { image: base, set: choices.map(src), url, phone: `${url}${PICK}${choice}-${colour ?? "own"}-${shape}`, text, name: `travel-back-${trip.year}-${trip.login}-${choice}` };
  function choose(c: Choice) {
    if (c === choice) return;
    setChoice(c);
    play("shuffle");
    const row = strip.current, el = row?.children[choices.indexOf(c)] as HTMLElement | undefined;
    if (row && el) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: still() ? "auto" : "smooth" });
  }
  return (
    <Layout title="Pick your picture" sub={`Made to Instagram's size. Share one, or all ${["", "", "", "", "", "", "", "seven", "eight", "nine", "ten"][choices.length]}.`}
      extra={
        <div className="tb-pick" data-hold>
          <div className="tb-options">
            <div role="radiogroup" aria-label="Shape" className="tb-shapes">
              {SHAPES.map(([s, label]) => (
                <button key={s} type="button" role="radio" aria-checked={s === shape} className={`tb-shape ${s === shape ? "is-on" : ""}`} onClick={() => { if (s !== shape) { setShape(s); play("pop"); } }}><i className={`is-${s}`} />{label}</button>
              ))}
            </div>
            {year ? <SunSwatches /> : <div role="radiogroup" aria-label="Colour" className={`tb-swatches ${plain ? "is-off" : ""}`} inert={plain}>
              {COLOURS.map((c) => (
                <button key={c} type="button" role="radio" aria-checked={c === colour} aria-label={COLOUR_LABEL[c]} title={COLOUR_LABEL[c]} className={`tb-swatch ${c === colour ? "is-on" : ""}`} style={{ background: PALETTE[c].bg, color: PALETTE[c].accent }} onClick={() => { if (c !== colour) { setPicked(c); play("pop"); } }}><span /></button>
              ))}
            </div>}
          </div>
          <div className="tb-actions">
            <InstaButton item={item} shape={shape} className="tb-btn" />
            <ShareSheet label="More" className="tb-btn is-quiet" first={shape} item={item} />
          </div>
        </div>
      }>
      <div className="tb-picker">
        <div className="tb-show">
          <img key={`${base}${shape}`} src={`${base}/${shape}.webp`} alt={`${CHOICE_LABEL[choice]} picture: ${many(trip.merges, "merge")} across ${many(trip.stops.length, "project")} in ${trip.year}`} className={`tb-card is-${shape}`} />
        </div>
        <div ref={strip} role="radiogroup" aria-label="Picture" className="tb-strip" data-hold>
          {choices.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={c === choice} className={`tb-thumb ${c === choice ? "is-on" : ""}`} onClick={() => choose(c)}>
              <img src={`${src(c)}/${shape}.webp`} alt="" className={`is-${shape}`} />
              <span>{CHOICE_LABEL[c]}</span>
            </button>
          ))}
        </div>
      </div>
    </Layout>
  );
}

// ── 12. Landing ──
/** When the ticket moves, in ms: the three pushes of the print animation in travel.css. */
const FEEDS = [0, 936, 1820];
function Landing({ trip }: SceneProps) {
  const { at } = useT();
  // printing starts once the ticket is here, and the sound follows the paper
  const [ready, setReady] = useState(false), visitor = useVisitor(trip.login);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const print = () => { timers.current = [...FEEDS.map((at) => setTimeout(() => play("print"), at)), setTimeout(() => play("cut"), 2600)]; };
  return (
    <Layout title={visitor ? "Your turn to fly" : "Welcome back"} sub={visitor ? `That was @${trip.login}'s ${trip.year}. Type your GitHub username to see yours.` : `That was ${trip.year}: ${many(trip.merges, "merge")}, ${many(trip.stops.length, "project")}, one passport. See you on the next flight.`}
      extra={<>{visitor && <div className="tb-yours"><UsernameForm to="travel-back" /></div>}<div className="tb-actions"><TripShare trip={trip} piece="ticket" label="Share ticket" className={`tb-btn ${visitor ? "is-quiet" : ""}`} /><a href={inLang(at, `/@${trip.login}`)} className="tb-btn is-quiet">Open passport</a></div></>}>
      <div className="grid size-full place-items-center">
        <div className="tb-printer"><div className="tb-slot" /><div className={`tb-print ${ready ? "is-ready" : ""}`}><img ref={(el) => { if (el?.complete) setReady(true); }} onLoad={() => setReady(true)} onAnimationStart={print} src={`/travel-back/${trip.login}${yearPart(trip.year)}/ticket.svg`} alt={`Travel Back ${trip.year} ticket: ${many(trip.merges, "merge")} across ${many(trip.stops.length, "project")}`} /></div></div>
      </div>
    </Layout>
  );
}

export const yearText = (t: Pick<Trip, "year" | "activity">) => `My ${t.year} on GitHub: ${many(t.activity!.total, "contribution")}${t.activity!.commits ? ` and ${many(t.activity!.commits, "commit")}` : ""}. See yours:`;
const TEXT: Record<Piece, (t: Trip) => string> = {
  year: yearText,
  ticket: (t) => `My ${t.year} in open source: ${many(t.merges, "merge")} across ${many(t.stops.length, "project")}. Take the trip:`,
  globe: (t) => `${many(t.stops.length, "project")} merged my code in ${t.year}. Here's the route:`,
  postcard: (t) => `Greetings from ${t.landmark.repo}, where ${many(t.landmark.count, "of my pull requests", "of my pull requests")} landed in ${t.year}:`,
  id: (t) => `Turns out I'm ${t.type.name.replace(/^The /, "the ")}. My ${t.year} in open source:`,
};
export function TripShare({ trip, piece, label, className }: { trip: Trip; piece: Piece; label: string; className: string }) {
  const sun = useSun();
  const url = typeof window === "undefined" ? "" : `${window.location.origin}${tripPath(trip.login, trip.year)}`;
  return <ShareSheet key={piece} label={label} className={className} item={{ image: piece === "year" ? `/travel-back/${trip.login}${yearPart(trip.year)}/card/year-${sun}` : `/share/${trip.login}/travel-back${yearPart(trip.year)}/${piece}`, url, text: TEXT[piece](trip), name: `travel-back-${trip.year}-${trip.login}-${piece}` }} />;
}

export const SCENES: SceneDef[] = [
  { id: "board", label: "Boarding", dark: true, bg: () => "radial-gradient(120% 60% at 50% 112%, #ff8f5e 0%, #b34a7c 26%, transparent 62%), linear-gradient(#11134a, #1d1b63 60%, #3b2470)", view: Boarding },
  { id: "rewind", label: "First merge", dark: true, bg: () => "radial-gradient(90% 90% at 70% 40%, #12605a, #0a3a3a 60%, #062627)", view: Rewind },
  { id: "route", label: "The route", dark: true, bg: () => "radial-gradient(80% 90% at 65% 50%, #15206b, #0a1038 65%)", view: Route, share: "globe" },
  { id: "guess", label: "Passport control", dark: false, bg: () => "linear-gradient(135deg, #e6e0ff, #d6f1ea)", view: Guess, when: (t) => t.guess.length > 1 && new Set(t.guess.map((g) => g.count)).size > 1 },
  { id: "postcard", label: "Postcard", dark: true, bg: (t) => `radial-gradient(90% 100% at 70% 40%, ${mix(t.landmark.inks[1], "#ffffff", 0.16)}, ${mix(t.landmark.inks[1], "#05061a", 0.35)})`, view: Postcard, share: "postcard" },
  { id: "window", label: "Window seat", dark: false, bg: () => "linear-gradient(#f4f1ea, #dcd7cc)", view: Seasons },
  { id: "bags", label: "Baggage claim", dark: false, bg: () => "#ffc629", view: Bags },
  { id: "stamps", label: "Stamps", dark: true, bg: () => "radial-gradient(90% 100% at 68% 45%, #d9502f, #a92d18)", view: Stamps, when: (t) => t.stamps.length > 0 },
  { id: "type", label: "Traveller", dark: true, bg: (t) => `radial-gradient(80% 90% at 68% 45%, ${mix(t.cloth, "#ffffff", 0.3)}, ${t.cloth} 45%, ${mix(t.deep, "#000000", 0.2)})`, view: Traveller, share: "id" },
  { id: "year", label: "The whole year", dark: true, bg: () => "", sunlit: true, view: Year, share: "year", when: (t) => !!t.activity },
  { id: "cards", label: "Your cards", dark: true, bg: () => "radial-gradient(90% 90% at 66% 45%, #2e3290, #14174d 62%, #0b0d30)", view: Cards },
  { id: "land", label: "Landing", dark: true, bg: () => "linear-gradient(#2a2f7d, #8b4590 45%, #e0635f 74%, #ffa45c)", view: Landing },
];
