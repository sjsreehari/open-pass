"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import Link from "@/components/Link";
import { useT } from "@/components/Words";

/** What the passport showed when the button was pressed, and how many more merges GitHub has. */
type Asked = { merges: number; readAt?: number; more: number };

/** When GitHub was last read, and a button that looks for anything newer. */
export function CheckMerges({ login, merges, readAt }: { login: string; merges: number; readAt?: number }) {
  const t = useT(), router = useRouter();
  const [minutes, setMinutes] = useState<number | null>(null);
  const [asked, setAsked] = useState<Asked | "failed" | null>(null);
  const [busy, start] = useTransition();
  useEffect(() => {
    if (!readAt) return;
    const tell = () => setMinutes(Math.max(0, Math.floor((Date.now() - readAt) / 60_000)));
    const soon = setTimeout(tell, 0), often = setInterval(tell, 60_000);
    return () => { clearTimeout(soon); clearInterval(often); };
  }, [readAt]);

  const check = () => start(async () => {
    try {
      const res = await fetch(`/api/check/${login}`, { method: "POST" });
      if (!res.ok) throw new Error();
      const { more } = (await res.json()) as { more: number };
      start(() => {
        setAsked({ merges, readAt, more });
        router.refresh();
      });
    } catch {
      start(() => setAsked("failed"));
    }
  });

  const answer = () => {
    if (!asked) return minutes === null ? null : minutes < 1 ? t("Read from GitHub just now.") : t("Read from GitHub {ago}.", { ago: t.ago(minutes) });
    if (asked === "failed") return t("GitHub didn't answer. Try again in a minute.");
    if (merges > asked.merges) return t("Found {what}.", { what: t.n(merges - asked.merges, "{n} new merge", "{n} new merges") });
    if (!asked.more) return t("Checked. GitHub has nothing new yet.");
    // another of our servers can still hold the old answer for a while
    if (readAt === asked.readAt) return t("GitHub has something new. Open this page again in a few minutes to see it.");
    return <>{t("GitHub has something new, but it doesn't earn a stamp.")}{" "}<Link href="/docs/what-counts" className="text-white underline underline-offset-4">{t("See what counts")}</Link></>;
  };

  return (
    <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[15px] text-[#c3cbd6]">
      <span role="status">{busy ? t("Asking GitHub…") : answer()}</span>
      <button type="button" onClick={check} disabled={busy} className="cursor-pointer py-1 font-semibold text-white underline underline-offset-4 disabled:cursor-default disabled:opacity-50">
        {t("Check for new merges")}
      </button>
    </p>
  );
}
