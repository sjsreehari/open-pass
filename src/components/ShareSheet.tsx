"use client";

/* eslint-disable @next/next/no-img-element -- the exact picture that gets shared */
import { useCallback, useEffect, useRef, useState } from "react";
import { ART } from "@/lib/config";
import { FORMATS, type Format } from "@/lib/formats";
import { markStarred, useStarred } from "@/components/starred";
import { useT } from "@/components/Words";
import { msg } from "@/lib/lang";
import { REPO_URL } from "@/lib/seo";

export type Shareable = {
  /** image route without the format: /share/ada/passport */
  image: string;
  /** page the post links to */
  url: string;
  text: string;
  /** used for the file name */
  name: string;
  /** image routes that go together as one swipeable Instagram post */
  set?: string[];
  /** where a phone should land when it scans the code, if not on url */
  phone?: string;
};

const TABS: Format[] = ["story", "post", "linkedin", "x"];
const FULL: Record<Format, string> = { story: msg("Instagram story"), post: msg("Instagram post"), linkedin: "LinkedIn", x: "X" };
const btn = "flex w-full cursor-pointer items-center justify-center rounded-xl px-4 py-3 text-center font-semibold transition active:scale-[.99] disabled:opacity-60";
const solid = `${btn} bg-cover text-white hover:bg-[#6930cd]`;
const quiet = `${btn} bg-card text-ink ring-1 ring-edge hover:ring-cover`;

/** A button that opens every way to share one thing. */
export function ShareSheet({ item, label, className, first }: { item: Shareable; label?: string; className?: string; first?: Format }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className ?? "cursor-pointer rounded-xl bg-card px-5 py-3 font-semibold text-ink ring-1 ring-edge transition hover:ring-cover"}>
        {label ?? t("Share")}
      </button>
      {open && <Sheet item={item} first={first} onClose={() => setOpen(false)} />}
    </>
  );
}

const coarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
const canSend = (files: File[]) => coarse() && !!navigator.canShare?.({ files });
const grab = async (src: string, name: string) => {
  const r = await fetch(src);
  if (!r.ok) throw new Error(String(r.status));
  return new File([await r.blob()], name, { type: "image/png" });
};
/** Hands pictures to Instagram. Only pictures: it drops shares that carry text, so the caption goes on the clipboard. */
async function toInstagram(files: File[], caption: string): Promise<"sent" | "closed" | "failed"> {
  navigator.clipboard?.writeText(caption).catch(() => {}); // not awaited, or the tap is spent before the menu opens
  try {
    await navigator.share({ files });
    return "sent";
  } catch (e) {
    return (e as Error).name === "AbortError" ? "closed" : "failed";
  }
}

/** One tap from picture to Instagram on a phone. Anywhere else it opens the sheet, which has a code to scan. */
export function InstaButton({ item, shape, className }: { item: Shareable; shape: "story" | "post"; className: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [got, setGot] = useState<{ src: string; file: File } | null>(null);
  const src = `${item.image}/${shape}.png?${ART}`, name = `${item.name}-${shape}.png`;
  useEffect(() => {
    if (!coarse()) return;
    let live = true;
    grab(src, name).then((file) => live && setGot({ src, file })).catch(() => {});
    return () => {
      live = false;
    };
  }, [src, name]);
  async function press() {
    const file = got?.src === src ? got.file : null;
    if (!file || !canSend([file]) || (await toInstagram([file], `${item.text} ${item.url}`)) === "failed") setOpen(true);
  }
  return (
    <>
      <button type="button" onClick={press} className={className}>{t("Share to Instagram")}</button>
      {open && <Sheet item={item} first={shape} onClose={() => setOpen(false)} />}
    </>
  );
}

export function Sheet({ item, onClose, first = "story" }: { item: Shareable; onClose: () => void; first?: Format }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<Format>(first);
  const [files, setFiles] = useState<Partial<Record<Format, File>>>({});
  const [failed, setFailed] = useState(false);
  const [note, setNote] = useState("");
  // the moment to ask for a star is after something worked, never before
  const [shared, setShared] = useState(false), starred = useStarred();
  const file = files[format], instagram = format === "story" || format === "post";
  const src = `${item.image}/${format}.png?${ART}`;
  const has = !!file;

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Fetched ahead of the click: browsers only open the share menu straight from a tap
  useEffect(() => {
    if (has) return;
    let live = true;
    grab(src, `${item.name}-${format}.png`)
      .then((made) => live && setFiles((f) => ({ ...f, [format]: made })))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [src, format, has, item.name]);

  const sendable = !!file && canSend([file]);

  const download = useCallback((f: File) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, []);
  const save = useCallback(() => {
    if (!file) return;
    download(file);
    setShared(true);
    setNote(format === "story" || format === "post" ? t("Saved. Add it in Instagram from your photos.") : t("Saved. Attach it to your post."));
  }, [file, format, download, t]);

  // The whole set: drawn on the first press, and on phones handed over on the second,
  // because a browser only opens the share menu straight from a tap.
  const [all, setAll] = useState<File[] | "busy" | null>(null);
  const touch = coarse(), caption = `${item.text} ${item.url}`;
  async function everything() {
    if (!item.set || all === "busy") return;
    let set = all;
    if (!set) {
      setAll("busy");
      try {
        set = await Promise.all(item.set.map((image, i) => grab(`${image}/${format}.png?${ART}`, `${item.name.replace(/-[a-z]+$/, "")}-${format}-${i + 1}.png`)));
      } catch {
        setAll(null);
        return setNote(t("Couldn't draw all of them. Try again."));
      }
      setAll(set);
      if (canSend(set)) return setNote(t("Ready. Tap again to share them."));
    } else if (canSend(set)) {
      const end = await toInstagram(set, caption);
      if (end === "sent") setShared(true);
      if (end !== "failed") return setNote(end === "sent" ? t("Caption copied, paste it in.") : "");
    }
    for (const f of set) {
      download(f);
      await new Promise((r) => setTimeout(r, 350)); // browsers drop downloads that start together
    }
    setShared(true);
    setNote(t(format === "post" ? "Saved. In Instagram, pick them in order as one post." : "Saved. In Instagram, pick them in order."));
  }

  async function send() {
    if (!file) return;
    if (instagram) {
      const end = await toInstagram([file], caption);
      if (end === "failed") save();
      if (end === "sent") setShared(true);
      return setNote(end === "sent" ? t("Caption copied, paste it in.") : "");
    }
    try {
      await navigator.share({ files: [file], text: caption });
      setShared(true);
    } catch (e) {
      if ((e as Error).name !== "AbortError") save();
    }
  }
  async function copy(value: string, what: string) {
    await navigator.clipboard.writeText(value);
    setNote(t("{what} copied.", { what }));
  }

  // A computer can't hand a picture to Instagram, but it can hand it to a phone
  const [code, setCode] = useState("");
  const target = item.phone ?? item.url;
  useEffect(() => {
    if (coarse()) return;
    let live = true;
    import("qrcode").then((q) => q.toDataURL(target, { margin: 0, width: 240, color: { dark: "#0d1117", light: "#ffffff" } })).then((d) => live && setCode(d)).catch(() => {});
    return () => {
      live = false;
    };
  }, [target]);

  const x = `https://x.com/intent/post?text=${encodeURIComponent(item.text)}&url=${encodeURIComponent(item.url)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(item.url)}`;
  const { w, h } = FORMATS[format];

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label={t("Share")}
      className="share-sheet m-auto w-[min(880px,calc(100vw-24px))] rounded-[22px] bg-paper p-0 text-ink"
    >
      <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="h-[min(42dvh,560px)] bg-[#0d1030] p-5 md:h-[min(78dvh,600px)]">
          <div className="grid size-full place-items-center [container-type:size]">
          {failed ? (
            <p className="max-w-60 text-center text-white/80">{t("We couldn't draw this picture. Close this and try again.")}</p>
          ) : (
            <div className="relative" style={{ aspectRatio: `${w}/${h}`, width: `min(100cqw, ${(100 * w) / h}cqh)` }}>
              <div className={`absolute inset-0 rounded-lg bg-white/8 ${file ? "" : "animate-pulse"}`} />
              <img key={src} src={src} alt={t("{where} picture", { where: t(FULL[format]) })} className="relative size-full rounded-lg object-contain shadow-[0_20px_50px_-15px_rgba(0,0,0,.7)]" />
            </div>
          )}
          </div>
        </div>
        <div className="flex flex-col p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl">{t("Share it")}</h2>
            <button type="button" onClick={onClose} aria-label={t("Close")} className="grid size-10 cursor-pointer place-items-center rounded-full transition hover:bg-card">
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div role="group" aria-label={t("Where")} className="mt-4 grid grid-cols-2 gap-1.5">
            {TABS.map((tab) => (
              <button key={tab} type="button" aria-pressed={tab === format} onClick={() => { setFormat(tab); setNote(""); setFailed(false); setAll(null); }} className={`cursor-pointer rounded-xl px-3 py-2.5 text-[15px] font-semibold transition ${tab === format ? "bg-cover text-white" : "bg-card ring-1 ring-line hover:ring-cover"}`}>
                {t(FULL[tab])}
              </button>
            ))}
          </div>
          <div className="mt-5 space-y-2.5">
            {sendable && <button type="button" onClick={send} className={solid}>{instagram ? t("Share to Instagram") : t("Share picture")}</button>}
            <button type="button" onClick={save} disabled={!file} className={sendable ? quiet : solid}>{file ? t("Download picture") : failed ? t("Not available") : t("Drawing it…")}</button>
            {instagram && item.set && (
              <button type="button" onClick={everything} disabled={all === "busy"} className={quiet}>
                {all === "busy" ? t("Drawing them…") : all && touch ? t("Share all {n}", { n: item.set.length }) : format === "post" ? t("Get all {n} as one post", { n: item.set.length }) : t("Get all {n} stories", { n: item.set.length })}
              </button>
            )}
            {format === "x" && <a href={x} onClick={() => setShared(true)} target="_blank" rel="noopener noreferrer" className={quiet}>{t("Write the post on X")}</a>}
            {format === "linkedin" && <a href={li} onClick={() => setShared(true)} target="_blank" rel="noopener noreferrer" className={quiet}>{t("Post the link on LinkedIn")}</a>}
          </div>
          {instagram && code ? (
            <div className="mt-4 flex items-center gap-4 rounded-xl bg-card p-3 ring-1 ring-line">
              <img src={code} alt={t("Code that opens this on your phone")} width={84} height={84} className="size-[84px] shrink-0" />
              <p className="text-[15px] leading-snug"><b className="block font-semibold">{t("Post it from your phone")}</b><span className="text-ink-soft">{t("Scan this with the camera, then tap Share.")}</span></p>
            </div>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {instagram
                ? sendable ? t("Pick Instagram in the menu that opens. The caption is copied for you.") : t("Save the picture, then add it in Instagram from your photos.")
                : t("The link shows a preview by itself. Attach the picture if you want it bigger.")}
            </p>
          )}
          <div className="mt-auto pt-5">
            <p className="rounded-xl bg-card px-4 py-3 text-[15px] leading-snug ring-1 ring-line">{item.text}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] font-semibold">
              <button type="button" onClick={() => copy(caption, t("Caption"))} className="cursor-pointer underline underline-offset-4">{t("Copy caption")}</button>
              <button type="button" onClick={() => copy(item.url, t("Link"))} className="cursor-pointer underline underline-offset-4">{t("Copy link")}</button>
              <span role="status" className="font-medium text-good">{note}</span>
            </div>
            {shared && !starred && (
              <p className="mt-3 text-[15px] text-ink-soft">{t("Like it?")} <a href={REPO_URL} onClick={markStarred} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">{t("Star us on GitHub")}</a></p>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
