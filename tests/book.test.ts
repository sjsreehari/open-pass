import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { buildPages } from "@/components/passport/pages";
import { demoMaintained, demoProfile } from "@/lib/demo";
import { resolveDesign } from "@/lib/design/schema";
import { EN } from "@/lib/lang";
import { buildPassport } from "@/lib/passport";
import { pull } from "./people";

/** A passport with this many visas, for someone who runs projects or not. */
const book = (visas: number, runs: boolean) => {
  const p = buildPassport(demoProfile, Array.from({ length: visas }, (_, i) => pull({ repo: `acme/r${i}`, number: i + 1, author: "demo" })));
  return buildPages(EN, p, new Map(p.visas.map((v) => [v.repo, resolveDesign(v.repo, null)])), [], "", null, runs ? demoMaintained : null);
};

describe("the order of the passport", () => {
  // with 13 to 18 visas the compact pages end on the left, with 19 to 24 on the right
  it.each([0, 1, 6, 12, 13, 18, 19, 24, 25])("puts the maintainer visa after all of %i others", (n) => {
    const pages = book(n, true), labels = pages.map((p) => p.label), at = labels.indexOf("Maintainer visa");
    expect(labels[at + 1]).toBe("Maintainer visa");
    expect(at % 2, "opens on the left").toBe(1);
    expect(labels.slice(at + 2)).toEqual(["Next visa", "Last page", "Back cover"]);
    expect(labels.slice(0, at).filter((l) => l.startsWith("acme/"))).toHaveLength(Math.min(n, 12) * 2);
    expect((pages[3].node as ReactElement<{ mission: { page: number } }>).props.mission.page).toBe(at);
    expect(pages.length % 2).toBe(0);
  });

  it("changes nothing for everyone else", () => {
    expect(book(2, false).map((p) => p.label)).toEqual(["Cover", "Holder", "Holder", "Visas", "Record of work", "acme/r0", "acme/r0", "acme/r1", "acme/r1", "Next visa", "Last page", "Back cover"]);
  });
});
