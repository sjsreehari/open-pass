"use client";

import Link from "@/components/Link";
import { useParams, useRouter } from "next/navigation";
import { lazy, Suspense, useEffect, useRef, useState, useTransition } from "react";
import { BRAND, LOGIN_RE } from "@/lib/config";
import { inLang, msg } from "@/lib/lang";
import { cleanLogin } from "@/lib/lookup";
import { REPO_URL } from "@/lib/seo";
import { useFound } from "./found";
import { openIntro } from "./Intro";
import { remember, useVisitor } from "./mine";
import { usePull } from "./pull";
import { useFestive } from "./season";
import "./footer.css";
import { useT } from "@/components/Words";

// Every page ends the way a passport page does: with the code a border machine
// reads. The words in it are the links. Pull past the end and the page lifts.

const under = () => import("./HiddenPage");
const HiddenPage = lazy(under);
const Snow = lazy(() => import("./Snow"));
const FILL = "<".repeat(90);

const LINES: [href: string, label: string][][] = [
  [["/readme-badges", msg("README badges")], ["/travel-back", "Travel Back"], ["/@demo", msg("Sample passport")]],
  [["/how-it-works", msg("How it works")], ["/verify", msg("Verify")], ["/studio", msg("Maintainers")], [REPO_URL, "GitHub"]],
];
const SMALL: [href: string, label: string][] = [["/docs", msg("Documentation")], ["/github-profile-readme", msg("Profile README guide")], ["/llms.txt", msg("For AI assistants")], ["/.well-known/open-pass-keys.json", msg("Public signing key")]];

const Go = ({ href, children }: { href: string; children: string }) => (/^https|\.\w+$/.test(href) ? <a href={href}>{children}</a> : <Link href={href}>{children}</Link>);
/** Fills the rest of its line. `two` stops after a pair where words share a line. */
const Arrows = ({ two }: { two?: boolean }) => <i className={two ? "is-two" : "is-fill"} aria-hidden>{FILL}</i>;

export function CodeFooter() {
  const t = useT();
  const { login = "" } = useParams<{ login?: string }>();
  const holder = decodeURIComponent(login), friend = !useVisitor(holder) && !!holder;
  const foot = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const found = useFound(), snowing = useFestive();
  const { lift, peek } = usePull(foot, open, found, under, () => setOpen(true));

  // the reader's light crosses the code the first time it comes into view
  useEffect(() => {
    const el = foot.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.scan = "wait";
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.scan = "go";
      seen.disconnect();
    }, { threshold: 0.1 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <footer className="code" ref={foot}>
      <div className="code-under" aria-hidden><span>{t("Keep pulling")}</span></div>
      <div className="code-sheet">
        <NameLine friend={friend} />
        <nav aria-label={t("Site")}>
          {LINES.map((links, row) => (
            <ul key={row} className="code-line">
              {links.map(([href, label], i) => (
                <li key={href} className={i === links.length - 1 ? "is-last" : ""}>
                  <Go href={href}>{t(label)}</Go>
                  <Arrows two={i < links.length - 1} />
                </li>
              ))}
              {/* the way in for anyone who can't pull, and for the curious */}
              {row === LINES.length - 1 && <li className="code-odd"><button type="button" aria-label={t("Lift this page and look under it")} onPointerEnter={under} onClick={lift}>&lt;</button><i aria-hidden>&lt;&lt;&lt;</i></li>}
            </ul>
          ))}
        </nav>
        <div className="code-small">
          <p>{t("GitHub README badges and a passport from the pull requests other projects merged. Reads public GitHub data only.")}</p>
          <ul>{SMALL.map(([href, label]) => <li key={href}><Go href={href}>{t(label)}</Go></li>)}</ul>
        </div>
        {snowing && <Suspense fallback={null}><Snow /></Suspense>}
        <div className="code-light" aria-hidden />
      </div>
      <div className="code-fold" aria-hidden />
      {/* the corner itself, for a mouse. The arrow does the same for everyone else, so this one isn't announced */}
      <button type="button" className={`code-corner ${found ? "is-found" : ""}`} tabIndex={-1} aria-hidden onPointerEnter={(e) => { if (e.pointerType === "mouse") peek(true); }} onPointerLeave={() => peek(false)} onClick={lift} />
      {open && <Suspense fallback={null}><HiddenPage onClose={() => setOpen(false)} /></Suspense>}
    </footer>
  );
}

/** The first line has room for a name: yours, or a friend's once we know which passport is yours. */
function NameLine({ friend }: { friend: boolean }) {
  const t = useT();
  const router = useRouter();
  const [value, setValue] = useState(""), [error, setError] = useState(""), [pending, start] = useTransition();
  const hint = friend ? t("A friend's name") : t("Your GitHub name");
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const login = cleanLogin(value);
        if (!LOGIN_RE.test(login)) return setError(t("Enter a GitHub username, like torvalds."));
        setError("");
        // a friend's passport isn't yours, so what we remember stays as it is
        if (!friend) remember(login);
        openIntro(login, "passport");
        start(() => router.push(inLang(t.at, `/@${login}`)));
      }}
    >
      <div className="code-line code-name">
        <span className="code-brand"><i aria-hidden>P&lt;</i><Link href="/">{BRAND}</Link><Arrows two /></span>
        <span className="code-type">
          <label htmlFor="yours" className="sr-only">{friend ? t("A friend's GitHub username") : t("Your GitHub username")}</label>
          <input
            id="yours" value={value} placeholder={hint} autoComplete="off" autoCapitalize="none" spellCheck={false}
            style={{ width: `${Math.max(hint.length, value.length + 1)}ch` }}
            onChange={(e) => { setValue(e.target.value); setError(""); }}
            aria-invalid={!!error} aria-describedby={error ? "yours-error" : undefined}
          />
          <Arrows />
          <button type="submit" disabled={pending}>{pending ? t("Wait") : t("Open")}</button>
        </span>
      </div>
      <p id="yours-error" role="alert" className="code-error">{error}</p>
    </form>
  );
}
