"use client";

/* eslint-disable @next/next/no-img-element -- live SVG previews */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { MOTIFS, parseDesign, resolveDesign, SHAPES, type Design, type DesignFile, type Motif, type Shape } from "@/lib/design/schema";
import { REPO_PART_RE } from "@/lib/config";
import { CLASS_INFO, CLASSES, KIND_INFO, KINDS, LEVELS, type Kind, type Level, type VisaClass } from "@/lib/work";
import { CopyField } from "./CopyField";
import { KindGlyph } from "./KindGlyph";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const MOTIF_LABEL: Record<Motif, string> = { ridges: "Ridges", tides: "Tides", orbits: "Orbits", contours: "Contours", skyline: "Skyline" };
const field = "w-full min-w-0 rounded-lg bg-white px-3 py-2 text-[15px] ring-1 ring-[#ccd0e0] outline-none focus:ring-2 focus:ring-cover";
const validRepo = (s: string) => s.split("/").length === 2 && s.split("/").every((p) => REPO_PART_RE.test(p));

/** Only what differs from the automatic design goes in the file. */
function toFile(d: Design, repo: string): DesignFile {
  const auto = resolveDesign(repo, null);
  const file: DesignFile = { version: 1, inks: d.inks, motif: d.motif };
  if (d.crestPath) file.crestPath = d.crestPath;
  else if (d.crest !== auto.crest) file.crest = d.crest;
  if (d.motto) file.motto = d.motto;
  for (const c of CLASSES) if (d.classes[c] && d.classes[c] !== auto.classes[c]) (file.classes ??= {})[c] = d.classes[c];
  for (const k of KINDS) {
    const { name, shape } = d.stamps[k];
    const s = { ...(name && name !== auto.stamps[k].name && { name }), ...(shape !== auto.stamps[k].shape && { shape }) };
    if (Object.keys(s).length) (file.stamps ??= {})[k] = s;
  }
  return parseDesign(file) ?? { version: 1 };
}

export function StampStudio({ initialRepo }: { initialRepo: string }) {
  const first = validRepo(initialRepo) ? initialRepo : "tidewater/tide";
  const [typed, setTyped] = useState(first);
  const [repo, setRepo] = useState(first);
  const [branch, setBranch] = useState<string | null>(null);
  const [design, setDesign] = useState<Design>(() => resolveDesign(first, null));
  const [status, setStatus] = useState("");
  const [level, setLevel] = useState<Level>(2);
  const [tier, setTier] = useState<VisaClass>("resident");
  const [open, setOpen] = useState<Kind>("fix");

  async function load(name: string) {
    if (!validRepo(name)) return setStatus("Write the project as owner/name.");
    setStatus("Loading…");
    try {
      const res = await fetch(`/api/design?repo=${encodeURIComponent(name)}`);
      const data = (await res.json()) as { repo: string; branch: string | null; design: Design; error?: string };
      if (!res.ok) return setStatus(data.error ?? "Couldn't load that project.");
      setRepo(data.repo);
      setBranch(data.branch);
      setDesign(data.design);
      setStatus(data.design.custom ? "Loaded this project's own design." : "This project hasn't designed its stamps yet. This is the automatic one.");
    } catch {
      setStatus("Couldn't load that project. Check your connection.");
    }
  }
  useEffect(() => {
    let live = true;
    fetch(`/api/design?repo=${encodeURIComponent(first)}`)
      .then((r) => r.json())
      .then((d: { design?: Design; branch?: string | null }) => {
        if (!live || !d.design) return;
        setDesign(d.design);
        setBranch(d.branch ?? null);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [first]);

  const file = useMemo(() => toFile(design, repo), [design, repo]);
  const json = useMemo(() => JSON.stringify(file, null, 2), [file]);

  // previews are drawn by the server, so wait for a pause in typing or dragging
  const [drawn, setDrawn] = useState({ repo, json });
  useEffect(() => {
    const t = setTimeout(() => setDrawn({ repo, json }), 180);
    return () => clearTimeout(t);
  }, [repo, json]);
  const q = `repo=${encodeURIComponent(drawn.repo)}&design=${encodeURIComponent(JSON.stringify(JSON.parse(drawn.json)))}`;

  const set = (patch: Partial<Design>) => setDesign((d) => ({ ...d, ...patch }));
  const setStamp = (k: Kind, patch: Partial<{ name: string; shape: Shape }>) => setDesign((d) => ({ ...d, stamps: { ...d.stamps, [k]: { ...d.stamps[k], ...patch } } }));
  const commit = `https://github.com/${repo}/new/${branch ?? "HEAD"}?filename=.github/open-pass.json&value=${encodeURIComponent(`${json}\n`)}`;

  return (
    <div className="mt-8 grid items-start gap-x-12 gap-y-10 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="space-y-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(typed.trim().replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/$/, ""));
          }}
        >
          <label htmlFor="repo" className="mb-1.5 block font-semibold">Project</label>
          <div className="flex gap-2">
            <input id="repo" value={typed} onChange={(e) => setTyped(e.target.value)} spellCheck={false} autoCapitalize="none" className={field} />
            <button className="rounded-lg bg-cover px-4 text-sm font-semibold text-white hover:bg-[#6930cd]">Load</button>
          </div>
          <p role="status" className="mt-1.5 min-h-5 text-sm text-ink-soft">{status}</p>
        </form>

        <Group title="Inks">
          <div className="grid grid-cols-2 gap-3">
            {([0, 1] as const).map((i) => (
              <label key={i} className="flex items-center gap-2.5 rounded-lg bg-white p-2 ring-1 ring-[#ccd0e0]">
                <input
                  type="color"
                  value={design.inks[i]}
                  onChange={(e) => set({ inks: i ? [design.inks[0], e.target.value] : [e.target.value, design.inks[1]] })}
                  className="size-9 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="text-sm font-semibold">{i ? "Second ink" : "Main ink"}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-soft">Pale colours are deepened so they read on paper.</p>
        </Group>

        <Group title="Crest">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => set({ crest: `${repo.split("/")[0].toLowerCase()}-${Math.floor(Math.random() * 9999)}`.slice(-32), crestPath: null })} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[#ccd0e0] hover:ring-cover">
              Draw another
            </button>
            <span className="text-sm text-ink-soft">or use your own mark</span>
          </div>
          <label htmlFor="path" className="mt-3 mb-1 block text-sm">SVG path data in a 100 × 100 box</label>
          <textarea id="path" rows={2} value={design.crestPath ?? ""} onChange={(e) => set({ crestPath: e.target.value || null })} placeholder="M50 5L95 95H5Z" spellCheck={false} className={`${field} font-mono text-xs`} />
          {design.crestPath && !file.crestPath && <p className="mt-1 text-sm text-[#b42318]">That isn&apos;t path data. Paste only what&apos;s inside d=&quot;…&quot;.</p>}
        </Group>

        <Group title="Stamps">
          <div className="divide-y divide-line rounded-xl bg-white ring-1 ring-[#ccd0e0]">
            {KINDS.map((k) => (
              <div key={k}>
                <button type="button" aria-expanded={open === k} onClick={() => setOpen(k)} className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-2.5 text-left text-[15px]">
                  <KindGlyph kind={k} />
                  <span className="font-semibold">{KIND_INFO[k].label}</span>
                  <span className="ml-auto truncate text-sm text-ink-soft">{design.stamps[k].name}</span>
                </button>
                {open === k && (
                  <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                    <label className="text-sm">Words<input value={design.stamps[k].name} maxLength={16} onChange={(e) => setStamp(k, { name: e.target.value })} className={`${field} mt-1`} /></label>
                    <label className="text-sm">Shape
                      <select value={design.stamps[k].shape} onChange={(e) => setStamp(k, { shape: e.target.value as Shape })} className={`${field} mt-1`}>
                        {SHAPES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
                      </select>
                    </label>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Group>

        <Group title="Visa">
          <label className="block text-sm">Motto<input value={design.motto ?? ""} maxLength={40} placeholder="Optional" onChange={(e) => set({ motto: e.target.value || null })} className={`${field} mt-1`} /></label>
          <label className="mt-3 block text-sm">Landscape
            <select value={design.motif} onChange={(e) => set({ motif: e.target.value as Motif })} className={`${field} mt-1`}>
              {MOTIFS.map((m) => <option key={m} value={m}>{MOTIF_LABEL[m]}</option>)}
            </select>
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {CLASSES.map((c) => (
              <label key={c} className="text-sm">{CLASS_INFO[c].meaning}
                <input value={design.classes[c]} maxLength={18} onFocus={() => setTier(c)} onChange={(e) => set({ classes: { ...design.classes, [c]: e.target.value } })} className={`${field} mt-1`} />
              </label>
            ))}
          </div>
        </Group>
      </div>

      <div className="min-w-0 lg:sticky lg:top-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_250px]">
          <div>
            <Tabs label="Stamp level" options={([1, 2, 3, 4] as Level[]).map((l) => [l, `Level ${LEVELS[l].numeral}`])} value={level} onChange={setLevel} />
            <p className="mt-2 text-sm text-ink-soft">{`${LEVELS[level].finish}, from ${LEVELS[level].min} ${LEVELS[level].min === 1 ? "merge" : "merges"} of one kind`}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-3">
              {KINDS.map((k) => (
                <button key={k} type="button" onClick={() => setOpen(k)} aria-label={`Edit the ${KIND_INFO[k].label} stamp`} className={`cursor-pointer rounded-xl p-1.5 transition ${open === k ? "bg-white ring-2 ring-cover" : "hover:bg-white/60"}`}>
                  <img src={`/press/stamp.svg?${q}&kind=${k}&count=${LEVELS[level].min}`} alt="" className="aspect-square w-full" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <Tabs label="Visa class" options={CLASSES.map((c) => [c, String(CLASS_INFO[c].min)])} value={tier} onChange={setTier} />
            <p className="mt-2 text-sm text-ink-soft">{`Visa after ${CLASS_INFO[tier].min} ${CLASS_INFO[tier].min === 1 ? "merge" : "merges"}`}</p>
            <img src={`/press/visa.svg?${q}&class=${tier}`} alt={`${design.classes[tier]} visa preview`} className="mt-3 aspect-[71/100] w-full max-w-[280px] rounded-xl shadow-[0_24px_40px_-24px_rgba(14,16,48,.6)]" />
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-white p-5 ring-1 ring-[#ccd0e0] sm:p-6">
          <h2 className="text-xl font-bold">Make it official</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
            Commit this as <code className="font-mono text-[13px] text-ink">.github/open-pass.json</code>. To cover every repository you own, put <code className="font-mono text-[13px] text-ink">open-pass.json</code> in your{" "}
            <code className="font-mono text-[13px] text-ink">.github</code> repository instead. Passports pick it up within an hour.
          </p>
          <div className="mt-4"><CopyField value={json} /></div>
          <a href={commit} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-xl bg-cover px-5 py-3 font-semibold text-white transition hover:bg-[#6930cd]">
            Commit it on GitHub
          </a>
        </div>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-lg font-bold">{title}</legend>
      {children}
    </fieldset>
  );
}

function Tabs<T extends string | number>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex gap-1 rounded-xl bg-white/70 p-1 ring-1 ring-line">
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold ${v === value ? "bg-cover text-white" : "hover:bg-white"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}
