"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { play } from "@/components/sound";
import { useT } from "@/components/Words";

const Go = createContext<(page: number) => void>(() => {});
const At = createContext(0);
/** The page the book is open at. */
export const useOpenPage = () => useContext(At);

/** A line in the contents that opens the book at a page. */
export function OpenAt({ page, className, children }: { page: number; className?: string; children: ReactNode }) {
  const go = useContext(Go);
  return (
    <button type="button" onClick={() => go(page)} className={className}>
      {children}
    </button>
  );
}

const onePage = () => window.matchMedia("(max-width: 767px)").matches;
/** Page 0 is the cover; odd pages sit on the left, even pages on the right. */
const spreadOf = (p: number) => (p + 1) >> 1;
const facing = (p: number) => [spreadOf(p) * 2 - 1, spreadOf(p) * 2];

/** `lead` is said between the arrows instead of the label, and opens the book at the page it talks about. */
export type BookPage = { label: string; cover?: boolean; node: ReactNode; lead?: { page: number; text: string } };

// Where each book was left open, so coming back from a stamp's page doesn't lose your place
const places = new Map<string, number>();

/** `art`: stamps and visas for the pages that fly past in the opening. `tray`: sits under the book and can turn its pages with `OpenAt`. */
export function Book({ id, pages, start = 0, art, tray }: { id: string; pages: BookPage[]; start?: number; art?: string[]; tray?: ReactNode }) {
  const t = useT();
  const last = pages.length - 1;
  // `from` is the page we are turning away from; it stays mounted while it moves.
  // `seen` pages have already played their ink, so turning back to them is quiet.
  const [{ page, from, seen, opening }, setAt] = useState(() => {
    const at = Math.min(places.get(id) ?? start, last);
    const back = places.has(id);
    return { page: at, from: at, seen: back ? facing(at) : [], opening: !back };
  });
  const box = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const spread = spreadOf(page);
  const total = pages.length / 2;
  const leaves = Array.from({ length: total }, (_, i) => i);

  const go = useCallback(
    (to: number) => {
      const next = Math.max(0, Math.min(last, to));
      const single = onePage();
      places.set(id, next);
      play("page");
      setAt((cur) => {
        const left = single ? [cur.page] : facing(cur.page);
        return { page: next, from: cur.page, seen: [...new Set([...cur.seen, ...left])], opening: false };
      });
    },
    [id, last],
  );
  const step = useCallback(
    (dir: 1 | -1) => {
      if (onePage()) return go(page + dir);
      const s = spreadOf(page) + dir;
      go(s <= 0 ? 0 : s * 2 - 1);
    },
    [go, page],
  );

  // ── turning by hand ──
  // Grab a page and it follows the pointer; let go past the middle and it turns,
  // otherwise it falls back. A tap near a page's outer edge turns it too.
  const book = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; dir: 1 | -1; leaf: HTMLElement; w: number; moved: boolean; p: number } | null>(null);
  const settling = useRef<HTMLElement | null>(null);
  const release = (leaf: HTMLElement) => {
    // hand the page back to the stylesheet, which carries it the rest of the way
    leaf.style.transition = "";
    leaf.style.transform = "";
  };
  useLayoutEffect(() => {
    const leaf = settling.current;
    if (!leaf) return;
    settling.current = null;
    requestAnimationFrame(() => release(leaf));
  }, [page]);

  // stamps land out loud, the first time their page is in front of you
  useEffect(() => {
    const at: ReturnType<typeof setTimeout>[] = [];
    if (page !== from) book.current?.querySelectorAll<HTMLElement>(".face[data-fresh] .strike").forEach((el) => {
      if (onePage() && !el.closest('[data-fresh="page"]')) return;
      at.push(setTimeout(() => play("stamp"), (parseFloat(el.style.getPropertyValue("--d")) || 0) * 1000 + 240));
    });
    return () => at.forEach(clearTimeout);
  }, [page, from]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const el = book.current;
    if (!el || e.button !== 0 || onePage() || spreadOf(page) === 0 || spreadOf(page) === total) return;
    if ((e.target as HTMLElement).closest("a, button, input, select, textarea, [data-nodrag]")) return;
    const r = el.getBoundingClientRect(), dir = e.clientX - r.left > r.width / 2 ? 1 : -1;
    const leaf = el.querySelectorAll<HTMLElement>(":scope > .leaf")[dir === 1 ? spreadOf(page) : spreadOf(page) - 1];
    if (!leaf) return;
    drag.current = { id: e.pointerId, x: e.clientX, dir, leaf, w: r.width / 2, moved: false, p: 0 };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 8) return;
      d.moved = true;
      try { book.current?.setPointerCapture(e.pointerId); } catch {}
      book.current?.setAttribute("data-dragging", "");
    }
    d.p = Math.max(0, Math.min(1, (d.dir === 1 ? -dx : dx) / (d.w * 1.6)));
    const angle = d.dir === 1 ? -180 * d.p : -180 + 180 * d.p;
    d.leaf.style.transition = "none";
    d.leaf.style.transform = `rotateY(${angle.toFixed(1)}deg)`;
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    book.current?.removeAttribute("data-dragging");
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      // a tap on the outer edge of either page
      const r = book.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x > 0.84 || x < 0.16) step(x > 0.5 ? 1 : -1);
      return;
    }
    if (d.p > 0.3) {
      settling.current = d.leaf;
      step(d.dir);
    } else release(d.leaf);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const r = box.current?.getBoundingClientRect();
      if (!r || r.bottom < 80 || r.top > window.innerHeight - 80) return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [step]);

  const closed = spread === 0 ? "right" : spread === total ? "left" : undefined;
  const style = {
    "--shift-spread": closed === "right" ? "-25%" : closed === "left" ? "25%" : "0%",
    "--shift-page": page % 2 ? "0%" : "-50%",
  } as CSSProperties;
  const visible = (p: number) => spreadOf(p) === spread;
  const mounted = (p: number) => [spread, spreadOf(from)].some((s) => Math.abs(spreadOf(p) - s) <= 1);
  const fresh = (p: number) => (!visible(p) || seen.includes(p) ? undefined : p === page ? "page" : "spread");
  const was = spreadOf(from);
  const turning = (i: number) => (i >= Math.min(was, spread) && i < Math.max(was, spread) ? (spread > was ? "on" : "back") : undefined);
  const lead = closed ? undefined : pages[page].lead;
  const labels = closed ? [pages[page].label] : [pages[spread * 2 - 1].label, pages[spread * 2].label];

  return (
    <Go.Provider value={go}>
      <section aria-label={t("Passport")} data-art={art && JSON.stringify(art)}>
        <div
          ref={box}
          className="stage"
          onTouchStart={(e) => {
            touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            const t = touch.current;
            touch.current = null;
            if (!t) return;
            const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
          }}
        >
          <div ref={book} className="book" style={style} data-opening={opening || undefined} data-open={!closed || undefined}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className="book-shadow" data-side={closed} />
            {leaves.map((i) => {
              const turned = i < spread;
              return (
                <div key={i} className="leaf" data-turned={turned} data-turning={turning(i)} data-lift={(closed === "right" && i === 0) || (closed === "left" && i === total - 1) || undefined} style={{ zIndex: turned ? i + 1 : 2 * total - i }}>
                  {[i * 2, i * 2 + 1].map((p) => (
                    <div key={p} className={`face ${p % 2 ? "face-back" : "face-front"} ${pages[p].cover ? "is-cover" : ""}`} inert={!visible(p)} data-fresh={fresh(p)}>
                      {mounted(p) && pages[p].node}
                    </div>
                  ))}
                </div>
              );
            })}
            {!closed && (
              <>
                {spread < total - 1 && <span className="book-corner is-right" aria-hidden />}
                {spread > 1 && <span className="book-corner is-left" aria-hidden />}
              </>
            )}
            {closed && (
              <button
                type="button"
                onClick={() => step(closed === "right" ? 1 : -1)}
                aria-label={t("Open the passport")}
                className={`book-open absolute inset-y-0 z-[999] w-1/2 cursor-pointer rounded-[14px] ${closed === "right" ? "right-0" : "left-0"}`}
              />
            )}
          </div>
        </div>
        <At value={page}>{tray}</At>
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" className="page-btn" onClick={() => step(-1)} disabled={page === 0} aria-label={t("Previous page")}>
            <Arrow d="M14.5 5.5L8 12l6.5 6.5" />
          </button>
          <div className="w-56 text-center text-[15px] font-semibold">
            <p className={lead ? "sr-only" : "truncate"} aria-live="polite">
              <span className="md:hidden">{pages[page].label}</span>
              <span className="hidden md:inline">{t.list([...new Set(labels)])}</span>
            </p>
            {lead && <button type="button" onClick={() => go(lead.page)} className="w-full cursor-pointer py-2 leading-tight underline decoration-[#ffc21a] decoration-2 underline-offset-[6px]">{lead.text}</button>}
          </div>
          <button type="button" className={`page-btn ${lead ? "is-next" : ""}`} data-nudge={(lead && opening) || undefined} onClick={() => step(1)} disabled={spread === total} aria-label={t("Next page")}>
            <Arrow d="M9.5 5.5L16 12l-6.5 6.5" />
          </button>
        </div>
      </section>
    </Go.Provider>
  );
}

function Arrow({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
