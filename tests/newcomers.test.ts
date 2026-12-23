import { describe, expect, it } from "vitest";
import { tally, type Passport } from "@/lib/passport";

// People open this before anybody has merged their work. It must never greet them with a row of zeros.
const passport = (over: Partial<Passport>) => ({ visas: [], total: 0, ...over }) as Passport;
const year = { total: 1745, commits: 1396, active: 317 };

describe("the big numbers on the first page of a passport", () => {
  it("come from the year on GitHub until the first merge", () => {
    expect(tally(passport({}), year)).toEqual([[1745, "contributions"], [1396, "commits"], [317, "active days"]]);
  });

  it("leave out anything that is zero", () => {
    expect(tally(passport({}), { total: 1, commits: 0, active: 1 })).toEqual([[1, "contribution"], [1, "active day"]]);
    expect(tally(passport({}), { total: 0, commits: 0, active: 0 })).toEqual([]);
  });

  it("say nothing when GitHub won't give us the year", () => expect(tally(passport({}), null)).toEqual([]));

  it("are merges, visas and stamps as soon as there are any", () => {
    const visas = [{ work: [{}, {}] }, { work: [{}] }] as unknown as Passport["visas"];
    expect(tally(passport({ visas, total: 1 }), year)).toEqual([[1, "merge"], [2, "visas"], [3, "stamps"]]);
  });
});
