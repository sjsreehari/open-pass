import { describe, expect, it } from "vitest";
import { buildVisas, countsTowardPassport, rejection } from "@/lib/passport";
import { classify, levelFor } from "@/lib/work";
import { pull } from "./people";

describe("what counts as a contribution", () => {
  it("counts work somebody else merged", () => expect(rejection(pull())).toBeNull());

  it("never counts your own repository, however the name is written", () => {
    expect(rejection(pull({ owner: "Sam" }))).toMatch(/owns/);
  });

  it("counts your own merge only in a project with 50 stars or more", () => {
    expect(rejection(pull({ mergedBy: "sam", stars: 49 }))).toMatch(/fewer than 50 stars/);
    expect(rejection(pull({ mergedBy: "sam", stars: 50 }))).toBeNull();
  });

  it("needs at least 3 changed lines", () => {
    expect(rejection(pull({ additions: 1, deletions: 1 }))).toMatch(/fewer than 3/);
    expect(rejection(pull({ additions: 2, deletions: 1 }))).toBeNull();
  });

  it("leaves out small typo and whitespace fixes, but not big ones", () => {
    for (const title of ["Fix typo", "typos in the guide", "Remove whitespace"]) expect(rejection(pull({ title, additions: 10, deletions: 9 })), title).toMatch(/typo or whitespace/);
    expect(rejection(pull({ title: "Fix typo", additions: 10, deletions: 10 }))).toBeNull();
  });

  it("still counts when GitHub has forgotten who merged it", () => expect(countsTowardPassport(pull({ mergedBy: null, stars: 0 }))).toBe(true));
});

describe("visas and stamps", () => {
  it("only holds what counts", () => {
    const visas = buildVisas([pull(), pull({ number: 2 }), pull({ number: 3, additions: 1, deletions: 0 }), pull({ repo: "sam/own", owner: "sam" })]);
    expect(visas.map((v) => [v.repo, v.pulls.length])).toEqual([["acme/rocket", 2]]);
  });

  it("raises a stamp at 1, 3, 8 and 20", () => {
    expect([1, 2, 3, 7, 8, 19, 20, 500].map(levelFor)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it("reads the kind of work from the prefix, then the labels, then the words", () => {
    expect(classify("docs: fix the guide", ["bug"])).toBe("docs");
    expect(classify("Handle empty input", ["bug"])).toBe("fix");
    expect(classify("Make parsing faster")).toBe("performance");
    expect(classify("Add dark mode")).toBe("feature");
  });
});
