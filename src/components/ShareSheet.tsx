"use client";

/* eslint-disable @next/next/no-img-element -- the exact picture that gets shared */
import { useCallback, useEffect, useRef, useState } from "react";
import { FORMATS, type Format } from "@/lib/formats";

export type Shareable = {
  /** image route without the format: /share/ada/passport */
  image: string;
  /** page the post links to */
  url: string;
  text: string;
  /** used for the file name */
  name: string;
};

const TABS: Format[] = ["story", "post", "linkedin", "x"];
const FULL: Record<Format, string> = { story: "Instagram story", post: "Instagram post", linkedin: "LinkedIn", x: "X" };
const btn = "flex w-full cursor-pointer items-center justify-center rounded-xl px-4 py-3 text-center font-semibold transition active:scale-[.99] disabled:opacity-60";
const solid = `${btn} bg-cover text-white hover:bg-[#262d63]`;
const quiet = `${btn} bg-white text-ink ring-1 ring-[#ccd0e0] hover:ring-cover`;

/** A button that opens every way to share one thing. */
export function ShareSheet({ item, label = "Share", className }: { item: Shareable; label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className ?? "cursor-pointer rounded-xl bg-white px-5 py-3 font-semibold text-ink ring-1 ring-[#ccd0e0] transition hover:ring-cover"}>
        {label}
      </button>
      {open && <Sheet item={item} onClose={() => setOpen(false)} />}
    </>
  );
}

export function Sheet({ item, onClose }: { item: Shareable; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<Format>("story");
  const [files, setFiles] = useState<Partial<Record<Format, File>>>({});
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState("");
  const file = files[format];
  const src = `${item.image}/${format}.png`;
  const has = !!file;

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Fetched ahead of the click: browsers only open the share menu straight from a tap
  useEffect(() => {
    if (has) return;
    let live = true;
    fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => live && setFiles((f) => ({ ...f, [format]: new File([b], `${item.name}-${format}.png`, { type: "image/png" }) })))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [src, format, has, item.name]);

  const canSend = !!file && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [file] }) && window.matchMedia("(pointer: coarse)").matches;

  const save = useCallback(() => {
    if (!file) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setNote(format === "story" || format === "post" ? "Saved. Add it in Instagram from your photos." : "Saved. Attach it to your post.");
  }, [file, format]);

  async function send() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: `${item.text} ${item.url}` });
    } catch (e) {
      if ((e as Error).name !== "AbortError") save();
    }
  }
  async function copy(value: string, what: string) {
    await navigator.clipboard.writeText(value);
    setNote(`${what} copied.`);
  }

  const x = `https://x.com/intent/post?text=${encodeURIComponent(item.text)}&url=${encodeURIComponent(item.url)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(item.url)}`;
  const instagram = format === "story" || format === "post";
  const { w, h } = FORMATS[format];

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label="Share"
      className="share-sheet m-auto w-[min(880px,calc(100vw-24px))] rounded-[22px] bg-paper p-0 text-ink"
    >
      <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="h-[min(42dvh,560px)] bg-[#0d1030] p-5 md:h-[min(78dvh,600px)]">
          <div className="grid size-full place-items-center [container-type:size]">
          {failed ? (
            <p className="max-w-60 text-center text-white/80">We couldn&apos;t draw this picture. Close this and try again.</p>
          ) : (
            <div className="relative" style={{ aspectRatio: `${w}/${h}`, width: `min(100cqw, ${(100 * w) / h}cqh)` }}>
              <div className={`absolute inset-0 rounded-lg bg-white/8 ${file ? "" : "animate-pulse"}`} />
              <img key={src} src={src} alt={`${FULL[format]} picture`} className="relative size-full rounded-lg object-contain shadow-[0_20px_50px_-15px_rgba(0,0,0,.7)]" />
            </div>
          )}
          </div>
        </div>
        <div className="flex flex-col p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em]">Share it</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 cursor-pointer place-items-center rounded-full transition hover:bg-white">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div role="group" aria-label="Where" className="mt-4 grid grid-cols-2 gap-1.5">
            {TABS.map((t) => (
              <button key={t} type="button" aria-pressed={t === format} onClick={() => { setFormat(t); setNote(""); setFailed(false); }} className={`cursor-pointer rounded-xl px-3 py-2.5 text-[15px] font-semibold transition ${t === format ? "bg-cover text-white" : "bg-white ring-1 ring-line hover:ring-cover"}`}>
                {FULL[t]}
              </button>
            ))}
          </div>
          <div className="mt-5 space-y-2.5">
            {canSend && <button type="button" onClick={send} className={solid}>{instagram ? "Share to Instagram" : "Share picture"}</button>}
            <button type="button" onClick={save} disabled={!file} className={canSend ? quiet : solid}>{file ? "Download picture" : failed ? "Not available" : "Drawing it…"}</button>
            {format === "x" && <a href={x} target="_blank" rel="noopener noreferrer" className={quiet}>Write the post on X</a>}
            {format === "linkedin" && <a href={li} target="_blank" rel="noopener noreferrer" className={quiet}>Post the link on LinkedIn</a>}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            {instagram
              ? canSend ? "Pick Instagram in the menu that opens." : "Instagram only takes posts from its own app, so save the picture and add it there."
              : "The link shows a preview by itself. Attach the picture if you want it bigger."}
          </p>
          <div className="mt-auto pt-5">
            <p className="rounded-xl bg-white px-4 py-3 text-[15px] leading-snug ring-1 ring-line">{item.text}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] font-semibold">
              <button type="button" onClick={() => copy(`${item.text} ${item.url}`, "Caption")} className="cursor-pointer underline underline-offset-4">Copy caption</button>
              <button type="button" onClick={() => copy(item.url, "Link")} className="cursor-pointer underline underline-offset-4">Copy link</button>
              <span role="status" className="font-medium text-[#1b6542]">{note}</span>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
