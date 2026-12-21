"use client";

import { useEffect, useRef, useState } from "react";

export type StudioBadge = {
  kind: string;
  title: string;
  value: string;
  label: string;
  sentence: string;
  how: string;
  earned: boolean;
  level: string;
  next: { level: string; need: string; progress: number } | null;
  /** inline svg (image referenced by URL) */
  svg: string;
};

type Props = { login: string; base: string; badges: StudioBadge[]; initial?: string };
type Where = "readme" | "linkedin" | "x" | "image";

const WHERE: { id: Where; label: string }[] = [
  { id: "readme", label: "GitHub README" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "x", label: "X" },
  { id: "image", label: "Image" },
];

const LEVEL_NAME: Record<string, string> = { bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum", aurora: "Aurora" };

export function BadgeStudio({ login, base, badges, initial }: Props) {
  const firstEarned = badges.find((b) => b.earned)?.kind ?? badges[0]?.kind;
  const [sel, setSel] = useState(() => (badges.some((b) => b.kind === initial) ? initial! : firstEarned));
  const [where, setWhere] = useState<Where>("readme");
  const badge = badges.find((b) => b.kind === sel) ?? badges[0];

  useEffect(() => {
    if (!badge) return;
    const u = new URL(window.location.href);
    u.searchParams.set("badge", badge.kind);
    window.history.replaceState(null, "", u);
  }, [badge]);

  if (!badge) return null;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="felt relative overflow-hidden rounded-[28px] p-5 sm:p-8">
        <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed border-white/15" aria-hidden />
        <p className="relative font-display text-[13px] font-semibold text-[#c9cde6]">Badge case of @{login}</p>
        <ul className="relative mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 xl:grid-cols-4">
          {badges.map((b) => (
            <li key={b.kind}>
              <BadgeButton b={b} active={b.kind === sel} onClick={() => setSel(b.kind)} />
            </li>
          ))}
        </ul>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="flex items-center gap-5">
          <div key={badge.kind} className="pin-drop w-32 shrink-0" dangerouslySetInnerHTML={{ __html: badge.svg }} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#6b6e80]">{badge.earned ? `${LEVEL_NAME[badge.level]} ${badge.title.toLowerCase()}` : badge.title}</p>
            <h2 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight text-ink">
              {badge.earned ? `${badge.value} ${badge.label}` : "Not earned yet"}
            </h2>
            <p className="mt-1 text-[15px] leading-snug text-[#4a4d5e]">{badge.how}</p>
          </div>
        </div>
        {badge.next && (
          <div className="mt-5">
            <div className="flex justify-between text-[13px] font-semibold text-[#4a4d5e]">
              <span>{badge.earned ? `Next: ${LEVEL_NAME[badge.next.level]}` : "To earn it"}</span>
              <span>{badge.next.need}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#dcdfd2]">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#b07a3c,#e3c677)]" style={{ width: `${Math.max(3, badge.next.progress * 100)}%` }} />
            </div>
          </div>
        )}

        {badge.earned ? (
          <div className="mt-7">
            <div role="tablist" aria-label="Where to show it" className="grid grid-cols-4 gap-1 rounded-2xl bg-[#e2e4da] p-1">
              {WHERE.map((w) => (
                <button
                  key={w.id}
                  role="tab"
                  aria-selected={where === w.id}
                  onClick={() => setWhere(w.id)}
                  className={`rounded-xl px-1.5 py-2 text-[13px] font-semibold transition ${where === w.id ? "bg-white text-ink shadow-sm" : "text-[#5d6072] hover:text-ink"}`}
                >
                  {w.label}
                </button>
              ))}
            </div>
            <div className="mt-4" role="tabpanel">
              <Wear login={login} base={base} b={badge} where={where} />
            </div>
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-[#e2e4da] px-4 py-3 text-sm text-[#4a4d5e]">
            It appears here by itself once GitHub shows you&apos;ve got there. Nothing to claim.
          </p>
        )}
      </aside>
    </div>
  );
}

function BadgeButton({ b, active, onClick }: { b: StudioBadge; active: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  function move(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 16).toFixed(1)}deg`);
    el.style.setProperty("--ry", `${(x * 20).toFixed(1)}deg`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(0)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(0)}%`);
  }
  function leave() {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  }
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onPointerMove={move}
      onPointerLeave={leave}
      aria-pressed={active}
      aria-label={b.earned ? `${b.title}: ${b.value} ${b.label}` : `${b.title}, not earned yet`}
      className={`pin-btn relative block w-full rounded-2xl p-1.5 ${active ? "is-active" : ""}`}
    >
      <span className="block aspect-[6/7]" dangerouslySetInnerHTML={{ __html: b.svg }} />
      {b.earned && <span className="pin-glare" aria-hidden />}
      <span className="mt-1 block text-center text-[12px] font-semibold text-white/70">{b.title}</span>
    </button>
  );
}

function Wear({ login, base, b, where }: { login: string; base: string; b: StudioBadge; where: Where }) {
  const img = `${base}/badge/${login}/${b.kind}.svg`;
  const share = `${base}/@${login}/badges?badge=${b.kind}`;
  const shelf = `${base}/badge/${login}.svg`;
  const name = `${b.value} ${b.label}`;
  const text = `${b.sentence[0].toUpperCase()}${b.sentence.slice(1)}. Checked against GitHub on my open source passport.`;

  if (where === "readme")
    return (
      <div className="space-y-4">
        <Snippet label="This badge" value={`[![${name}](${img})](${share})`} />
        <Snippet label="All your badges in one row" value={`[![@${login}'s open source badges](${shelf})](${base}/@${login}/badges)`} />
        <p className="text-[13px] leading-relaxed text-[#5d6072]">
          Paste into your profile README (the repo named <span className="font-semibold text-ink">{login}/{login}</span>). The numbers and metals update by themselves.
        </p>
      </div>
    );

  if (where === "linkedin") {
    const now = new Date();
    const add = new URL("https://www.linkedin.com/profile/add");
    add.searchParams.set("startTask", "CERTIFICATION_NAME");
    add.searchParams.set("name", `Open source: ${name}`);
    add.searchParams.set("organizationName", "Upstream");
    add.searchParams.set("issueYear", String(now.getFullYear()));
    add.searchParams.set("issueMonth", String(now.getMonth() + 1));
    add.searchParams.set("certUrl", share);
    add.searchParams.set("certId", `${login}/${b.kind}`);
    return (
      <div className="space-y-3">
        <Action href={add.toString()} primary>
          Add to Licenses &amp; certifications
        </Action>
        <Action href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(share)}`}>Share it in a post</Action>
        <p className="text-[13px] leading-relaxed text-[#5d6072]">The entry links back here, where anyone can check the number against GitHub.</p>
      </div>
    );
  }

  if (where === "x")
    return (
      <div className="space-y-3">
        <Action href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(share)}`} primary>
          Post it on X
        </Action>
        <p className="rounded-2xl bg-white px-4 py-3 text-[14px] leading-snug text-ink ring-1 ring-[#cfd2c4]">{text}</p>
      </div>
    );

  return <ImageExport login={login} b={b} src={`/badge/${login}/${b.kind}.svg?size=480`} />;
}

function ImageExport({ login, b, src }: { login: string; b: StudioBadge; src: string }) {
  const [busy, setBusy] = useState<string | null>(null);
  async function save(w: number, h: number, tag: string) {
    setBusy(tag);
    try {
      const svg = await (await fetch(src)).text();
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      const im = new Image();
      await new Promise((ok, no) => ((im.onload = ok), (im.onerror = no), (im.src = url)));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d")!;
      const grd = g.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, "#1b2a5e");
      grd.addColorStop(1, "#0f1838");
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
      const size = Math.min(w, h) * 0.66;
      const ih = (size * 280) / 240;
      g.drawImage(im, (w - size) / 2, (h - ih) / 2 - h * 0.04, size, ih);
      g.fillStyle = "#a9aec8";
      g.textAlign = "center";
      g.font = `600 ${Math.round(w * 0.028)}px ui-sans-serif, system-ui, sans-serif`;
      g.fillText(`@${login} · open source passport`, w / 2, h - h * 0.08);
      URL.revokeObjectURL(url);
      const blob: Blob = await new Promise((ok) => c.toBlob((x) => ok(x!), "image/png"));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${login}-${b.kind}-${tag}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } finally {
      setBusy(null);
    }
  }
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => save(1080, 1350, "post")} className="w-full rounded-2xl bg-cover px-4 py-3 text-[15px] font-semibold text-white transition hover:bg-[#1d2c63] active:scale-[.99]">
        {busy === "post" ? "Saving…" : "Save for a feed post (4:5)"}
      </button>
      <button type="button" onClick={() => save(1080, 1920, "story")} className="w-full rounded-2xl bg-white px-4 py-3 text-[15px] font-semibold text-ink ring-1 ring-[#cfd2c4] transition hover:ring-cover">
        {busy === "story" ? "Saving…" : "Save for a story (9:16)"}
      </button>
      <p className="text-[13px] text-[#5d6072]">PNG, ready for Instagram, LinkedIn or anywhere that takes a picture.</p>
    </div>
  );
}

function Snippet({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-ink">{label}</span>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="text-sm font-semibold text-cover underline-offset-4 hover:underline"
          aria-live="polite"
        >
          {copied ? "Copied" : "Copy Markdown"}
        </button>
      </div>
      <code className="mt-1.5 block max-h-24 overflow-auto rounded-xl bg-[#14204a] px-3 py-2.5 font-mono text-[11.5px] leading-relaxed break-all text-[#d9ddf2]">{value}</code>
    </div>
  );
}

function Action({ href, children, primary }: { href: string; children: React.ReactNode; primary?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`block w-full rounded-2xl px-4 py-3 text-center text-[15px] font-semibold transition active:scale-[.99] ${primary ? "bg-cover text-white hover:bg-[#1d2c63]" : "bg-white text-ink ring-1 ring-[#cfd2c4] hover:ring-cover"}`}
    >
      {children}
    </a>
  );
}
