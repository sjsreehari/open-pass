"use client";

import { useEffect } from "react";
import { Notice, Shell } from "@/components/SiteChrome";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <Shell>
      <Notice title="This page didn't load" body="Something broke on our side. Nothing you did, and nothing was lost.">
        <button type="button" onClick={() => retry()} className="cursor-pointer rounded-xl bg-cover px-6 py-3.5 text-lg font-semibold text-white transition hover:bg-[#6930cd]">Try again</button>
      </Notice>
    </Shell>
  );
}
