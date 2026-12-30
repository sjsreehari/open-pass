"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LOGIN_RE } from "@/lib/config";
import { openIntro } from "./Intro";
import { remember } from "./mine";
import { inLang } from "@/lib/lang";
import { cleanLogin } from "@/lib/lookup";
import { useT } from "@/components/Words";

export function UsernameForm({ size = "lg", autoFocus = false, to }: { size?: "lg" | "md"; autoFocus?: boolean; to?: "travel-back" }) {
  const t = useT();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const login = cleanLogin(value);
    if (!LOGIN_RE.test(login)) {
      setError(t("Enter a GitHub username, like torvalds."));
      return;
    }
    setError(null);
    remember(login);
    openIntro(login, to ? "trip" : "passport");
    start(() => router.push(inLang(t.at, `/@${login}${to ? `/${to}` : ""}`)));
  }

  return (
    <form onSubmit={submit} className="w-full max-w-xl" noValidate>
      <label htmlFor="login" className="sr-only">{t("GitHub username")}</label>
      <div className={`field ${to ? "" : "is-light"} ${size === "md" ? "" : "mx-auto"}`}>
        <span aria-hidden>@</span>
        <input
          id="login"
          name="login"
          autoFocus={autoFocus}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="username"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
        />
        <button type="submit" disabled={pending} className="btn">{pending ? t("Opening…") : to ? t("Board") : t("Open passport")}</button>
      </div>
      <p id="login-error" role="alert" className="mt-2 min-h-5 pl-2 text-sm text-[#b42318]">{error}</p>
    </form>
  );
}
