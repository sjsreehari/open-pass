import "server-only";
import { coverStyle } from "../cover";
import { isDemo } from "../demo";
import { getDesign } from "../design/store";
import { getMergedPulls, getProfile } from "../github";
import { passportNumber } from "../mrz";
import { archetypeFor, buildPassport, countsTowardPassport, type Visa } from "../passport";
import { hash, rng } from "../rand";
import { KIND_INFO, KINDS, listing } from "../work";
import { TRAVEL_YEAR, type Stop, type Trip } from "./trip";

const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** null when nothing was merged that year. */
export async function loadTrip(asked: string, year = TRAVEL_YEAR): Promise<{ login: string; trip: Trip | null }> {
  const [profile, all] = await Promise.all([getProfile(asked), getMergedPulls(asked)]);
  const { login } = profile;
  const yearOf = (iso: string) => new Date(iso).getUTCFullYear();
  const counted = all.filter(countsTowardPassport);
  const pulls = counted.filter((p) => yearOf(p.mergedAt) === year).sort((a, b) => a.mergedAt.localeCompare(b.mergedAt));
  if (!pulls.length) return { login, trip: null };

  const passport = buildPassport(profile, all);
  const visited = new Map<string, typeof pulls>();
  for (const p of pulls) visited.set(p.repo, [...(visited.get(p.repo) ?? []), p]);
  const visas = new Map(passport.visas.map((v): [string, Visa] => [v.repo, v]));
  const designs = new Map(await Promise.all([...visited.keys()].map(async (r) => [r, await getDesign(r, visas.get(r)!.ownerAvatar)] as const)));

  const stops: Stop[] = [...visited].map(([repo, list]) => {
    const v = visas.get(repo)!, d = designs.get(repo)!;
    const kinds = KINDS.map((k) => [k, list.filter((p) => p.kind === k).length] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
    return {
      repo, owner: v.owner, name: repo.split("/")[1], count: list.length, date: list[0].mergedAt, inks: d.inks, stars: v.stars,
      isNew: yearOf(v.firstMergedAt) === year, standing: d.classes[v.tier], title: list[0].title,
      did: `${upper(listing(kinds.slice(0, 3).map(([k, n]) => KIND_INFO[k].did(n))))}.`,
    };
  });

  const months = Array<number>(12).fill(0);
  for (const p of pulls) months[new Date(p.mergedAt).getUTCMonth()]++;

  const byCount = [...stops].sort((a, b) => b.count - a.count || b.stars - a.stars);
  const r = rng(hash(`${login}${year}`));
  const guess = byCount.slice(0, 3).map((s) => ({ repo: s.repo, name: s.name, count: s.count, at: r() })).sort((a, b) => a.at - b.at);

  // stamps whose current level was struck this year, spread across projects first
  const struck = passport.visas.flatMap((v) => v.work.filter((w) => yearOf(w.earned.mergedAt) === year).map((w, i) => ({ v, w, i }))).sort((a, b) => a.i - b.i || b.w.level - a.w.level || b.w.count - a.w.count);
  const { cloth, deep, foil } = coverStyle(login);
  const end = Date.UTC(year, 11, 31);

  return {
    login,
    trip: {
      login, name: profile.name ?? login, year, sample: isDemo(login), number: passportNumber(login),
      until: new Date(Math.min(Date.now(), end)).toISOString().slice(0, 10),
      merges: pulls.length,
      before: counted.filter((p) => yearOf(p.mergedAt) === year - 1).length,
      stops,
      added: pulls.reduce((s, p) => s + p.additions, 0),
      removed: pulls.reduce((s, p) => s + p.deletions, 0),
      bags: KINDS.map((kind) => {
        const list = pulls.filter((p) => p.kind === kind);
        return { kind, count: list.length, did: upper(KIND_INFO[kind].did(list.length)), titles: list.slice(-2).reverse().map((p) => p.title) };
      }).filter((b) => b.count).sort((a, b) => b.count - a.count),
      months,
      busiest: months.indexOf(Math.max(...months)),
      first: { date: pulls[0].mergedAt, title: pulls[0].title, repo: pulls[0].repo },
      landmark: [...stops].sort((a, b) => b.stars - a.stars)[0],
      top: byCount[0],
      guess: guess.map(({ repo, name, count }) => ({ repo, name, count })),
      stamps: struck.slice(0, 6).map(({ v, w }) => ({ src: `/stamp/${login}/${v.repo}/${w.kind}.svg?bare=1&n=${w.count}`, repo: v.repo, name: KIND_INFO[w.kind].stamp })),
      stampCount: struck.length,
      type: archetypeFor(pulls),
      cloth, deep, foil,
    },
  };
}
