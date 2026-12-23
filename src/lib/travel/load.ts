import "server-only";
import { coverStyle } from "../cover";
import { isDemo } from "../demo";
import { getDesign } from "../design/store";
import { countYearMerges, getActivity, getMerges, getProfile, getYearMerges, visitedBefore } from "../github";
import { passportNumber } from "../mrz";
import { archetypeFor, buildPassport, buildVisas, countsTowardPassport, type Visa } from "../passport";
import { hash, rng } from "../rand";
import { KIND_INFO, KINDS, listing } from "../work";
import { dayOf } from "./ring";
import { TRAVEL_YEAR, type Stop, type Trip } from "./trip";
import type { YearOf } from "./year-card";

const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** `trip` is null when nothing was merged that year; `own` is what there is to show even then. */
export async function loadTrip(asked: string, year = TRAVEL_YEAR): Promise<{ login: string; trip: Trip | null; own: YearOf | null }> {
  // the trip can do without the contribution graph, so a failure there never stops it
  const [profile, known, activity] = await Promise.all([getProfile(asked), getMerges(asked), getActivity(asked, year).catch(() => null)]);
  const { login } = profile;
  const yearOf = (iso: string) => new Date(iso).getUTCFullYear();
  // the main list holds the newest merges; when it was cut short, read the year itself
  const cut = !known.complete;
  const [thisYear, lastYear] = cut ? await Promise.all([getYearMerges(asked, year), countYearMerges(asked, year - 1).catch(() => 0)]) : [known, 0];
  const all = cut ? [...new Map([...known.pulls, ...thisYear.pulls].map((p) => [p.url, p])).values()] : known.pulls;
  const counted = all.filter(countsTowardPassport);
  const pulls = counted.filter((p) => yearOf(p.mergedAt) === year).sort((a, b) => a.mergedAt.localeCompare(b.mergedAt));
  const until = new Date(Math.min(Date.now(), Date.UTC(year, 11, 31))).toISOString().slice(0, 10);
  const added = pulls.reduce((s, p) => s + p.additions, 0), removed = pulls.reduce((s, p) => s + p.deletions, 0);
  const landed = pulls.map((p) => ({ day: dayOf(p.mergedAt), name: p.repo.split("/")[1] }));
  const own = activity && { login, year, sample: isDemo(login), until, merges: pulls.length, added, removed, landed, activity };
  if (!pulls.length) return { login, trip: null, own };

  const passport = buildPassport(profile, all);
  const visited = new Map<string, typeof pulls>();
  for (const p of pulls) visited.set(p.repo, [...(visited.get(p.repo) ?? []), p]);
  const visas = new Map(passport.visas.map((v): [string, Visa] => [v.repo, v]));
  const designs = new Map(await Promise.all([...visited.keys()].map(async (r) => [r, await getDesign(r, visas.get(r)!.ownerAvatar)] as const)));

  const before = cut ? await visitedBefore(login, buildVisas(pulls).sort((a, b) => b.pulls.length - a.pulls.length).map((v) => v.repo), year).catch(() => null) : null;
  // when we can't tell, don't claim it's somebody's first time somewhere
  const isNew = (v: Visa) => yearOf(v.firstMergedAt) === year && (!cut || (!!before && !before.has(v.repo)));

  const stops: Stop[] = [...visited].map(([repo, list]) => {
    const v = visas.get(repo)!, d = designs.get(repo)!;
    const kinds = KINDS.map((k) => [k, list.filter((p) => p.kind === k).length] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
    return {
      repo, owner: v.owner, name: repo.split("/")[1], count: list.length, date: list[0].mergedAt, inks: d.inks, avatar: v.ownerAvatar, stars: v.stars,
      isNew: isNew(v), standing: d.classes[v.tier], title: list[0].title,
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

  return {
    login,
    own,
    trip: {
      login, name: profile.name ?? login, year, sample: isDemo(login), number: passportNumber(login),
      until,
      merges: pulls.length,
      before: cut ? lastYear : counted.filter((p) => yearOf(p.mergedAt) === year - 1).length,
      stops,
      added,
      removed,
      landed,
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
      stamps: struck.slice(0, 6).map(({ v, w }) => ({ src: `/stamp/${login}/${v.repo}/${w.kind}.svg?bare=1&n=${w.count}`, repo: v.repo, kind: w.kind, name: KIND_INFO[w.kind].stamp })),
      stampCount: struck.length,
      type: archetypeFor(pulls),
      activity,
      cloth, deep, foil,
    },
  };
}
