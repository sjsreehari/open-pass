"use client";

import { useEffect } from "react";
import { Notice, Shell } from "@/components/SiteChrome";
import { useT } from "@/components/Words";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useT();
  useEffect(() => console.error(error), [error]);
  return (
    <Shell>
      <Notice title={t("This page didn't load")} body={t("Something broke on our side. Nothing you did, and nothing was lost.")}>
        <button type="button" onClick={() => retry()} className="cursor-pointer rounded-xl bg-cover px-6 py-3.5 text-lg font-semibold text-white transition hover:bg-[#6930cd]">{t("Try again")}</button>
      </Notice>
    </Shell>
  );
}
