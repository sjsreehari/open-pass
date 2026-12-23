"use client";

import { useVisitor } from "@/components/mine";
import { UsernameForm } from "@/components/UsernameForm";

/** Beside the buttons at the top, for whoever opened a friend's link. */
export function MakeYoursLink({ login }: { login: string }) {
  return useVisitor(login) && <p className="mt-5 text-[15px] text-[#c3cbd6]">This one is @{login}&apos;s. <a href="#yours" className="font-semibold text-white underline underline-offset-4">Make yours</a></p>;
}

/** The last thing on every passport: a way to the next one. */
export function MakeYours({ login }: { login: string }) {
  const visitor = useVisitor(login);
  return (
    <section id="yours" className="scroll-mt-6 border-t border-line bg-white" aria-labelledby="yours-title">
      <div className="mx-auto grid max-w-6xl items-center gap-x-14 grid-cols-[minmax(0,1fr)] gap-y-7 px-4 py-16 sm:px-8 sm:py-20 lg:grid-cols-2">
        <div>
          <h2 id="yours-title" className="text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.05] text-balance">{visitor ? "Make your own passport" : "Now open a friend's"}</h2>
          <p className="mt-3 max-w-md text-[17px] leading-relaxed text-ink-soft">{visitor ? "Type your GitHub username. It's free, and there's nothing to sign in to." : "Type their GitHub username and see where their code has been."}</p>
        </div>
        <UsernameForm size="md" />
      </div>
    </section>
  );
}
