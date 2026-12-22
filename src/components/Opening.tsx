"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Cover } from "@/components/Cover";
import { LOGIN_RE } from "@/lib/config";

/** While GitHub answers: the person's own book, already bound, and what we're waiting for. */
export function Opening({ what = "passport" }: { what?: "passport" | "trip" }) {
  const { login } = useParams<{ login?: string }>();
  const who = decodeURIComponent(login ?? "");
  const known = LOGIN_RE.test(who);
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 6000);
    return () => clearTimeout(t);
  }, []);
  return (
    <main data-waiting className="tabletop grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-[340px] text-center">
        <Cover login={known ? who : "guest"} name={known ? who : undefined} id="op" eager className="opening-book" />
        <p className="display text-2xl" role="status">{what === "trip" ? "Packing the bags" : "Stamping the pages"}</p>
        <p className="mt-2 text-lg leading-relaxed text-[#c3cbd6]">{late ? "Lots of merges to read. This can take half a minute the first time." : `Reading ${known ? `@${who}'s` : "the"} merges from GitHub.`}</p>
        <div className="opening-line" aria-hidden />
      </div>
    </main>
  );
}
