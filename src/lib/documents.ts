import "server-only";
import { createHash } from "node:crypto";
import { isDemo } from "./demo";
import { getBrand, getDesign } from "./design/store";
import { Busy, gate } from "./gate";
import { getMerges, getMergeSummary, getProfile, GitHubError } from "./github";
import { memo } from "./memo";
import { once } from "./once";
import { buildPassport, type Passport, type Visa, type WorkStamp } from "./passport";
import type { StampInput } from "./stamp/render";
import { visaSvg, type VisaInput } from "./visa/render";
import { within } from "./visitor";
import { KIND_INFO, type Kind } from "./work";

// Joins a person's record with the designs of the projects that stamped it.
// Pages and image routes all go through here, so they can never disagree.

export async function loadPassport(login: string): Promise<Passport> {
  const [profile, { pulls, total, complete }] = await Promise.all([getProfile(login), getMerges(login)]);
  if (complete) return buildPassport(profile, pulls);
  // the list was cut short, so ask separately when it all started
  const earliest = await getMergeSummary(login).then((s) => s.earliest, () => null);
  return buildPassport(profile, pulls, { total, earliest });
}

export async function loadVisa(login: string, owner: string, repo: string): Promise<{ passport: Passport; visa: Visa } | null> {
  const passport = await loadPassport(login);
  const want = `${owner}/${repo}`.toLowerCase();
  const visa = passport.visas.find((v) => v.repo.toLowerCase() === want);
  return visa ? { passport, visa } : null;
}

export async function stampInput(login: string, visa: Visa, work: WorkStamp): Promise<StampInput & { login: string }> {
  return {
    login,
    repo: visa.repo,
    kind: work.kind,
    level: work.level,
    count: work.count,
    date: work.earned.mergedAt,
    design: await getDesign(visa.repo, visa.ownerAvatar),
    sample: isDemo(login),
  };
}

export async function visaInput(login: string, visa: Visa): Promise<VisaInput> {
  const [design, brand] = await Promise.all([getDesign(visa.repo, visa.ownerAvatar), getBrand(visa.owner, visa.ownerAvatar)]);
  return {
    repo: visa.repo,
    login,
    tier: visa.tier,
    design,
    activity: [...visa.pulls].reverse().map((p) => ({ at: p.mergedAt, size: p.additions + p.deletions })),
    purposes: visa.work.map((w) => KIND_INFO[w.kind].label),
    logo: brand.logo,
    sample: isDemo(login),
  };
}

/**
 * Finished drawings are cached under everything they were drawn from, so a new
 * merge or a new design shows at once and an image never disagrees with its page.
 */
export const drawn = <T,>(what: string, from: unknown, draw: () => Promise<T>) =>
  memo(`${what}:${createHash("sha256").update(JSON.stringify(from)).digest("base64url")}`, 60 * 60 * 1000, async () => {
    // finished pictures are free; only new ones count
    if (!(await within("draw", 120))) throw new GitHubError("Too many new pictures at once. Try again in a minute.", "rate_limited");
    return atEasel(draw).catch((e) => {
      throw e instanceof Busy ? new GitHubError("We're drawing a lot of pictures right now. Try again in a minute.", "rate_limited") : e;
    });
  });
// drawing is the heaviest thing the server does, so only a few at a time
const atEasel = once("easel", () => gate(4, 150));

export async function renderVisa(login: string, owner: string, repo: string): Promise<string | null> {
  const hit = await loadVisa(login, owner, repo);
  if (!hit) return null;
  const input = await visaInput(hit.passport.profile.login, hit.visa);
  return drawn(`visa:${login}/${input.repo}`, input, async () => visaSvg(input));
}

export async function findStamp(login: string, owner: string, repo: string, kind: Kind) {
  const hit = await loadVisa(login, owner, repo);
  const work = hit?.visa.work.find((w) => w.kind === kind);
  return hit && work ? stampInput(hit.passport.profile.login, hit.visa, work) : null;
}
