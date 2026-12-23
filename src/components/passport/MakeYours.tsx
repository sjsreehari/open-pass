"use client";

import { useVisitor } from "@/components/mine";

/** Beside the buttons at the top, for whoever opened a friend's link. Goes to the first line of the footer, where a name can be typed. */
export function MakeYoursLink({ login }: { login: string }) {
  return useVisitor(login) && (
    <p className="mt-5 text-[15px] text-[#c3cbd6]">
      This one is @{login}&apos;s.{" "}
      <a
        href="#yours"
        className="font-semibold text-white underline underline-offset-4"
        onClick={(e) => {
          e.preventDefault();
          const field = document.getElementById("yours");
          field?.scrollIntoView({ block: "center", behavior: "smooth" });
          field?.focus({ preventScroll: true });
        }}
      >
        Make yours
      </a>
    </p>
  );
}
