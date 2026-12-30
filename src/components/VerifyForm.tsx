"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { inLang } from "@/lib/lang";
import { lookup } from "@/lib/lookup";
import { useT } from "@/components/Words";

export function VerifyForm() {
  const t = useT();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const to = lookup(value);
        setError(to ? "" : t("We couldn't read that. Try a pull request link, or a username like @torvalds."));
        if (to) start(() => router.push(inLang(t.at, to)));
      }}
    >
      <label htmlFor="proof" className="sr-only">{t("Stamp link, pull request or username")}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="proof"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="github.com/owner/repo/pull/123"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby="proof-error"
          className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3.5 text-lg ring-1 ring-[#ccd0e0] outline-none placeholder:text-[#70758f] focus:ring-2 focus:ring-cover"
        />
        <button disabled={pending} className="rounded-xl bg-cover px-6 py-3.5 font-semibold text-white transition hover:bg-[#6930cd] disabled:opacity-70">
          {pending ? t("Checking…") : t("Check it")}
        </button>
      </div>
      <p id="proof-error" role="alert" className="mt-2 min-h-6 text-sm text-[#b42318]">{error}</p>
    </form>
  );
}
