/* eslint-disable @next/next/no-img-element -- renders, already sized */

const STEPS = [
  { art: "sway", title: "Type your username", line: "No sign-up. Your passport is ready in seconds.", alt: "A blue open source passport" },
  { art: "open", title: "Get your stamps", line: "One for each kind of work a project merged.", alt: "An open passport with three stamps on the page" },
  { art: "medals", title: "Show your badges", line: "Bronze, silver, gold. Put them on your README, LinkedIn or a story.", alt: "Bronze, silver and gold badges for 1, 10 and 25 merged pull requests" },
];

/** The whole product in three pictures. They keep still: the passport at the top of the page does the moving. */
export function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((s, i) => (
        <li key={s.art}>
          <img src={`/art/step-${s.art}.webp`} alt={s.alt} width={560} height={560} loading="lazy" />
          <h3><span className="step-number">{i + 1}</span>{s.title}</h3>
          <p>{s.line}</p>
        </li>
      ))}
    </ol>
  );
}
