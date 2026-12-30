"use client";

import { useState } from "react";
import { canonicalize } from "@/lib/jcs";
import { useT } from "@/components/Words";

type State = { kind: "idle" } | { kind: "busy" } | { kind: "ok"; kid: string } | { kind: "fail"; why: string };

/** Verifies the credential with WebCrypto, entirely in the visitor's browser. */
export function BrowserVerify({ credentialUrl, keysUrl }: { credentialUrl: string; keysUrl: string }) {
  const t = useT();
  const [state, setState] = useState<State>({ kind: "idle" });

  async function run() {
    setState({ kind: "busy" });
    try {
      const [cred, jwks] = await Promise.all([
        fetch(credentialUrl, { cache: "no-store" }).then((r) => r.json()),
        fetch(keysUrl, { cache: "no-store" }).then((r) => r.json()),
      ]);
      const { proof, ...doc } = cred;
      const kid = String(proof.verificationMethod).split("#")[1];
      const jwk = jwks.keys.find((k: { kid: string }) => k.kid === kid);
      if (!jwk) return setState({ kind: "fail", why: t("No published key named {kid}.", { kid }) });
      const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, crv: jwk.crv, x: jwk.x }, { name: "Ed25519" }, false, ["verify"]);
      const sig = Uint8Array.from(atob(proof.proofValue.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
      const ok = await crypto.subtle.verify({ name: "Ed25519" }, key, sig, new TextEncoder().encode(canonicalize(doc)));
      setState(ok ? { kind: "ok", kid } : { kind: "fail", why: t("The signature doesn't match the credential.") });
    } catch (e) {
      const msg = e instanceof Error && /Ed25519|algorithm/i.test(e.message) ? t("This browser doesn't support Ed25519 yet. Try a current Chrome, Firefox or Safari.") : t("Couldn't download the credential.");
      setState({ kind: "fail", why: msg });
    }
  }

  return (
    <div className="rounded-2xl bg-white/70 p-5 ring-1 ring-[#d5d8e6]">
      <p className="font-semibold text-ink">{t("Don't trust us. Check it yourself.")}</p>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        {t("Your browser downloads the signed credential and our public key, then checks the signature locally. Nothing is sent back to us.")}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={run}
          disabled={state.kind === "busy"}
          className="rounded-xl bg-cover px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6930cd] disabled:opacity-70"
        >
          {state.kind === "busy" ? t("Checking…") : t("Verify in my browser")}
        </button>
        <p role="status" className="text-sm">
          {state.kind === "ok" && <span className="inline-flex items-center gap-1.5 font-semibold text-[#1b6542]">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden>
                <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} className="draw" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t("Signature valid. Signed with {kid}.", { kid: state.kid })}
            </span>}
          {state.kind === "fail" && <span className="font-semibold text-[#b42318]">{state.why}</span>}
        </p>
      </div>
    </div>
  );
}
