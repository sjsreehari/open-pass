/* eslint-disable @next/next/no-img-element -- GitHub avatars */
import type { CSSProperties } from "react";
import { CountUp } from "@/components/landing/CountUp";
import { community } from "@/lib/community";
import type { T } from "@/lib/lang";

type Face = { key: string; name: string; href: string; src: string };

/** Everything merged in the passports visitors opened, over the faces of people and projects. */
export async function SoFar({ t }: { t: T }) {
  const c = await community().catch(() => null);
  if (!c || c.merges < 1) return null;
  const people = c.people.map((login) => ({ key: login, name: `@${login}`, href: `/@${login}`, src: login }));
  const projects = c.projects.map((repo) => ({ key: repo, name: repo, href: `https://github.com/${repo}`, src: repo.split("/")[0] }));
  return (
    <section className="so-far dark">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <CountUp to={c.merges} className="so-far-number display" />
        <h2 className="so-far-line">{t("merged PRs turned into stamps so far")}</h2>
      </div>
      <Faces list={people} label={t("Open their passport")} />
      <Faces list={projects} label={t("Projects that merged them")} square back />
      <p className="mx-auto max-w-6xl px-4 text-[15px] text-ink-soft sm:px-8">{t("Tap a face to open their passport, or a logo to see the project that merged them.")}</p>
    </section>
  );
}

function Faces({ list, label, square = false, back = false }: { list: Face[]; label: string; square?: boolean; back?: boolean }) {
  if (!list.length) return null;
  // enough copies to cover a wide screen, then the whole strip once more for the loop
  const fill = Array.from({ length: Math.ceil(22 / list.length) }, () => list).flat();
  return (
    <div className="faces" aria-label={label} role="group">
      <div className={`faces-run ${back ? "is-back" : ""}`} style={{ "--run": `${fill.length * 3.4}s` } as CSSProperties}>
        {[...fill, ...fill].map((f, i) => {
          const copy = i >= list.length;
          return (
            <a key={i} href={f.href} title={f.name} aria-label={copy ? undefined : f.name} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined} className={square ? "face-pic is-square" : "face-pic"}>
              <img src={`https://github.com/${f.src}.png?size=160`} alt="" width={76} height={76} loading="lazy" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
