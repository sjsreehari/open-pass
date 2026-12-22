/** Questions people ask, each answer one tap away and all of them readable by search engines. */
export function Faq({ list }: { list: readonly { q: string; a: string }[] }) {
  return (
    <div className="border-t border-line">
      {list.map(({ q, a }) => (
        <details key={q} className="faq border-b border-line">
          <summary><h3>{q}</h3></summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
