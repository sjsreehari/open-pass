"use client";

import { useVisitor } from "@/components/mine";
import { useT } from "@/components/Words";

/** Beside the buttons at the top, for whoever opened a friend's link. Goes to the first line of the footer, where a name can be typed. */
export function MakeYoursLink({ login }: { login: string }) {
  const t = useT();
  return useVisitor(login) && (
    <p className="mt-5 text-[15px] text-[#c3cbd6]">
      {t("This one is @{login}'s.", { login })}{" "}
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
        {t("Make yours")}
      </a>
    </p>
  );
}
