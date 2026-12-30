/* eslint-disable @next/next/no-img-element -- renders, already sized */
import Link from "@/components/Link";
import { rich } from "@/components/Rich";
import { msg, type T } from "@/lib/lang";

/** `link`: the word in the title's gap, and the page that explains it. */
const STEPS: { art: string; title: string; link?: [word: string, href: string]; line: string; alt: string }[] = [
  { art: "one", title: msg("Type your username"), line: msg("No sign-up. Your passport is ready in seconds."), alt: msg("Keyboard keys spelling @you, next to a passport with that name in gold on the cover") },
  { art: "two", title: msg("Get your {link}"), link: [msg("stamps"), "/how-it-works"], line: msg("One for each kind of work a project merged."), alt: msg("A wooden hand stamp lifting off a passport page with two fresh stamps") },
  { art: "three", title: msg("Show your {link}"), link: [msg("badges"), "/readme-badges"], line: msg("Copper, silver, gold. Put them on your README, LinkedIn or a story."), alt: msg("Copper, silver and gold badges for 1, 10 and 25 merged pull requests") },
];

/** The whole product in three pictures. They keep still: the passport at the top of the page does the moving. */
export function Steps({ t }: { t: T }) {
  return (
    <ol className="steps">
      {STEPS.map((s, i) => (
        <li key={s.art}>
          <div className={`step-art is-${s.art}`}><img src={`/art/step-${s.art}.webp`} alt={t(s.alt)} width={900} height={900} loading="lazy" /></div>
          <h3><span className="step-number" aria-hidden>{i + 1}</span><span>{rich(t(s.title), { link: s.link && <Link href={s.link[1]} className="link">{t(s.link[0])}</Link> })}</span></h3>
          <p>{t(s.line)}</p>
        </li>
      ))}
    </ol>
  );
}
