"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LOGIN_RE } from "@/lib/config";

export function UsernameForm({ size = "lg", autoFocus = false, to }: { size?: "lg" | "md"; autoFocus?: boolean; to?: "travel-back" }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // accept "@name", "github.com/name" or a full URL
    const login = value.trim().replace(/^https?:\/\//, "").replace(/^(www\.)?github\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0];
    if (!LOGIN_RE.test(login)) {
      setError("Enter a GitHub username, like torvalds.");
      return;
    }
    setError(null);
    start(() => router.push(`/@${login}${to ? `/${to}` : ""}`));
  }

  const lg = size === "lg";
  return (
    <form onSubmit={submit} className="w-full max-w-xl" noValidate>
      <label htmlFor="login" className="sr-only">GitHub username</label>
      <div
        className={`flex items-center rounded-2xl bg-white/85 ring-1 ring-[#ccd0e0] shadow-[0_10px_30px_-18px_rgba(20,32,74,.6)] backdrop-blur transition focus-within:ring-2 focus-within:ring-cover ${lg ? "p-1.5" : "p-1"}`}
      >
        <span className={`pl-4 text-ink-soft select-none ${lg ? "text-lg" : "text-base"}`}>github.com/</span>
        <input
          id="login"
          name="login"
          autoFocus={autoFocus}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="username"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
          className={`min-w-0 flex-1 bg-transparent font-semibold text-ink outline-none placeholder:text-ink-soft/40 ${lg ? "py-3 text-lg" : "py-2 text-base"}`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`shrink-0 rounded-xl bg-cover font-semibold text-white transition hover:bg-[#262d63] active:scale-[.98] disabled:opacity-70 ${lg ? "px-5 py-3 text-base" : "px-4 py-2 text-sm"}`}
        >
          {pending ? "Opening…" : to ? "Board" : "Open my passport"}
        </button>
      </div>
      <p id="login-error" role="alert" className="mt-2 min-h-5 pl-2 text-sm text-[#b42318]">
        {error}
      </p>
    </form>
  );
}
