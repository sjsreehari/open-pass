"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Cover } from "@/components/Cover";
import { LOGIN_RE } from "@/lib/config";
import { useT } from "@/components/Words";

/** While GitHub answers: the person's own book, already bound, and what we're waiting for. */
export function Opening({ what = "passport" }: { what?: "passport" | "trip" }) {
  const t = useT();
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
        <p className="display text-2xl" role="status">{what === "trip" ? t("Packing the bags") : t("Stamping the pages")}</p>
        <p className="mt-2 text-lg leading-relaxed text-[#c3cbd6]">{late ? t("Lots of merges to read. This can take half a minute the first time.") : known ? t("Reading @{login}'s merges from GitHub.", { login: who }) : t("Reading the merges from GitHub.")}</p>
        <div className="opening-line" aria-hidden />
      </div>
    </main>
  );
}
