import "server-only";
import { getAchievementStats, getMergedPulls } from "../github";
import { buildStamps } from "../passport";
import { achievements, type Badge } from "./achievements";

/** All seven badges for a person, earned ones first. */
export async function badgesFor(login: string): Promise<Badge[]> {
  const pulls = await getMergedPulls(login);
  const repos = buildStamps(pulls).map((s) => ({ repo: s.repo, stars: s.stars, merges: s.pulls.length }));
  const stats = await getAchievementStats(login, repos);
  const all = achievements(pulls, stats);
  return [...all.filter((b) => b.earned), ...all.filter((b) => !b.earned)];
}
