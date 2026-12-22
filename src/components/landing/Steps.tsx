/* eslint-disable @next/next/no-img-element -- animated renders, already sized */

const STEPS = [
  { clip: "sway", title: "Type your username", line: "No sign-up. Your passport is ready in seconds.", alt: "A blue open source passport turning in the light" },
  { clip: "open", title: "Get your stamps", line: "One for each kind of work a project merged.", alt: "A passport opens and three stamps land on the page" },
  { clip: "medals", title: "Show your badges", line: "Bronze, silver, gold. Put them on your README, LinkedIn or a story.", alt: "Bronze, silver and gold badges for 1, 10 and 100 merged pull requests, spinning" },
];

/** The whole product in three moving pictures. */
export function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((s, i) => (
        <li key={s.clip}>
          <Clip name={s.clip} alt={s.alt} />
          <h3><span className="step-number">{i + 1}</span>{s.title}</h3>
          <p>{s.line}</p>
        </li>
      ))}
    </ol>
  );
}

function Clip({ name, alt }: { name: string; alt: string }) {
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/art/motion-${name}-still.webp`} />
      <img src={`/art/motion-${name}.webp`} alt={alt} width={560} height={560} loading="lazy" />
    </picture>
  );
}
