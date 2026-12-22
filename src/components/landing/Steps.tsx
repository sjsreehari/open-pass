/* eslint-disable @next/next/no-img-element -- renders, already sized */

const STEPS = [
  { art: "one", title: "Type your username", line: "No sign-up. Your passport is ready in seconds.", alt: "Keyboard keys spelling @you, next to a passport with that name in gold on the cover" },
  { art: "two", title: "Get your stamps", line: "One for each kind of work a project merged.", alt: "A wooden hand stamp lifting off a passport page with two fresh stamps" },
  { art: "three", title: "Show your badges", line: "Bronze, silver, gold. Put them on your README, LinkedIn or a story.", alt: "Bronze, silver and gold badges for 1, 10 and 25 merged pull requests" },
];

/** The whole product in three pictures. They keep still: the passport at the top of the page does the moving. */
export function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((s, i) => (
        <li key={s.art}>
          <div className={`step-art is-${s.art}`}><img src={`/art/step-${s.art}.webp`} alt={s.alt} width={900} height={900} loading="lazy" /></div>
          <h3><span className="step-number" aria-hidden>{i + 1}</span>{s.title}</h3>
          <p>{s.line}</p>
        </li>
      ))}
    </ol>
  );
}
