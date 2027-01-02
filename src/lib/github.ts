import "server-only";
import { isValidLogin, REPO_PART_RE } from "./config";
import { crewRoll, type CrewChange, type CrewEntry } from "./crew";
import { demoActivity, demoMaintained, demoProfile, demoPulls, isDemo } from "./demo";
import { askGitHub } from "./github-ask";
import { githubToken } from "./github-auth";
import { GitHubError } from "./github-error";
import { maintained, type Maintained } from "./maintainer";
import { forget, memo, shared } from "./memo";
import { REPO_URL } from "./seo";
import { dayOf, daysIn, summarise, type Activity } from "./travel/ring";
import { admit } from "./visitor";
import { classify, type Kind } from "./work";

export type MergedPull = {
  repo: string; // owner/name
  owner: string;
  ownerAvatar: string;
  ownerType: "User" | "Organization";
  stars: number;
  language: string | null;
  languageColor: string | null;
  number: number;
  title: string;
  url: string;
  createdAt: string;
  mergedAt: string;
  additions: number;
  deletions: number;
  mergeCommit: string | null;
  /** GitHub itself signed the merge commit (e.g. the web-flow key) */
  githubSigned: boolean;
  signer: string | null;
  author: string;
  /** who pressed merge, when GitHub still knows */
  mergedBy: string | null;
  kind: Kind;
};

export type Profile = {
  login: string;
  name: string | null;
  avatarUrl: string;
  createdAt: string;
  bio: string | null;
  location: string | null;
};

export { GitHubError };

const HOUR = 60 * 60;
const REPO = REPO_URL.replace("https://github.com/", "");
// How long each answer is served before a fresh one is fetched in the background.
const cached = <T,>(key: string, fn: () => Promise<T>, seconds = 6 * HOUR) => shared(key, seconds, fn);

/** Their merges are read again the next time someone asks. */
export const forgetMerges = (login: string) => forget(`merges:${login.toLowerCase()}`);

async function gql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const token = await githubToken();
  if (!token) throw new GitHubError("The server has no GitHub credentials set up.", "no_token");
  const res = await askGitHub("graphql", "https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "open-pass",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 403 || res.status === 429) {
    throw new GitHubError("GitHub is rate limiting us. Try again in a few minutes.", "rate_limited");
  }
  if (!res.ok) throw new GitHubError(`GitHub returned ${res.status}.`, "upstream");
  const json = (await res.json().catch(() => {
    throw new GitHubError("GitHub's answer was cut off.", "upstream");
  })) as { data?: T; errors?: { type?: string; message: string }[] };
  if (json.errors?.length) {
    if (json.errors.some((e) => e.type === "NOT_FOUND")) {
      throw new GitHubError("No GitHub user with that name.", "not_found");
    }
    if (json.errors.some((e) => e.type === "RATE_LIMITED")) {
      throw new GitHubError("GitHub is rate limiting us. Try again in a few minutes.", "rate_limited");
    }
    // the details are for our logs, not for visitors
    if (!json.data) {
      console.error("GitHub:", json.errors[0].message);
      throw new GitHubError("GitHub couldn't answer that. Try again in a minute.", "upstream");
    }
  }
  return json.data as T;
}

const PR_FIELDS = `
  number title url createdAt mergedAt additions deletions
  author { login __typename }
  mergedBy { login }
  labels(first: 8) { nodes { name } }
  mergeCommit { oid signature { isValid signer { login } } }
  repository {
    nameWithOwner isPrivate stargazerCount
    primaryLanguage { name color }
    owner { login avatarUrl __typename }
  }
`;

type RawPull = {
  number: number;
  title: string;
  url: string;
  createdAt: string;
  mergedAt: string | null;
  additions: number;
  deletions: number;
  author: { login: string; __typename?: string } | null;
  mergedBy: { login: string } | null;
  labels: { nodes: { name: string }[] } | null;
  mergeCommit: { oid: string; signature: { isValid: boolean; signer: { login: string } | null } | null } | null;
  repository: {
    nameWithOwner: string;
    isPrivate: boolean;
    stargazerCount: number;
    primaryLanguage: { name: string; color: string | null } | null;
    owner: { login: string; avatarUrl: string; __typename: "User" | "Organization" };
  };
};

function toPull(p: RawPull): MergedPull {
  return {
    repo: p.repository.nameWithOwner,
    owner: p.repository.owner.login,
    ownerAvatar: p.repository.owner.avatarUrl,
    ownerType: p.repository.owner.__typename,
    stars: p.repository.stargazerCount,
    language: p.repository.primaryLanguage?.name ?? null,
    languageColor: p.repository.primaryLanguage?.color ?? null,
    number: p.number,
    title: p.title,
    url: p.url,
    createdAt: p.createdAt,
    mergedAt: p.mergedAt!,
    additions: p.additions,
    deletions: p.deletions,
    mergeCommit: p.mergeCommit?.oid ?? null,
    githubSigned: !!p.mergeCommit?.signature?.isValid,
    signer: p.mergeCommit?.signature?.signer?.login ?? null,
    author: p.author?.login ?? "ghost",
    mergedBy: p.mergedBy?.login ?? null,
    kind: classify(p.title, p.labels?.nodes.map((l) => l.name)),
  };
}

export async function getProfile(login: string): Promise<Profile> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  if (isDemo(login)) return demoProfile;
  await admit(login);
  return cached(`profile:${login.toLowerCase()}`, async () => {
    const data = await gql<{ user: Profile | null }>(
      `query($login:String!){ user(login:$login){ login name avatarUrl createdAt bio location } }`,
      { login },
    );
    if (!data.user) throw new GitHubError("No GitHub user with that name.", "not_found");
    return data.user;
  }, 12 * HOUR);
}

/**
 * Every public PR this person authored that was merged into a repo they don't own.
 * Private repositories are filtered out twice (query + result) so nothing the
 * server token can see ever leaks into a public passport.
 */
export async function getMergedPulls(login: string): Promise<MergedPull[]> {
  return (await getMerges(login)).pulls;
}

export type Merges = {
  pulls: MergedPull[];
  /** how many GitHub says there are in all */
  total: number;
  /** false when there are more than we read */
  complete: boolean;
  /** when GitHub gave this answer, in ms, and how many its search had then. Answers kept from before we wrote these down don't say. */
  readAt?: number;
  found?: number;
};

export async function getMerges(login: string): Promise<Merges> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  if (isDemo(login)) return { pulls: demoPulls, total: demoPulls.length, complete: true };
  await admit(login);
  return cached(`merges:${login.toLowerCase()}`, () => searchMerges(login, "", 500));
}

const mergesOf = (login: string) => `is:pr is:merged is:public author:${login} -user:${login}`;
const JUST_ASKED = 5 * 60_000;

/**
 * Looks for merges newer than the ones we remember. It only counts them, which costs
 * GitHub and us next to nothing, and throws the old answer away when the count moved.
 * One person is counted once in five minutes, however often anyone asks.
 * Returns how many more there are.
 */
export async function lookForMerges(login: string): Promise<number> {
  const known = await getMerges(login);
  if (isDemo(login)) return 0;
  const key = login.toLowerCase();
  const now = await memo(`count-now:${key}`, JUST_ASKED, async () => {
    const data = await gql<{ search: { issueCount: number } }>(`query($q:String!){ search(query:$q, type:ISSUE, first:1){ issueCount } }`, { q: mergesOf(login) });
    return data.search.issueCount;
  });
  if (known.found !== undefined && now <= known.found) return 0;
  // GitHub's search can waver, so one count never empties the same passport twice
  await memo(`moved:${key}:${now}`, JUST_ASKED, async () => forgetMerges(login));
  return Math.max(0, now - (known.found ?? now));
}

/**
 * Everything merged in one calendar year. The main list stops at the newest 500,
 * which for some people doesn't reach back to January.
 */
export async function getYearMerges(login: string, year: number): Promise<Merges> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  await admit(login);
  return cached(`year:${year}:${login.toLowerCase()}`, () => searchMerges(login, `merged:${year}-01-01..${year}-12-31`, 1000));
}

/** Bots that open the most pull requests, kept out of the search so they don't crowd out people. The rest are dropped as they are read. */
const BOTS = ["dependabot", "renovate", "github-actions", "pre-commit-ci"].map((b) => `-author:app/${b}`).join(" ");

/** What this person merged from others into their own public repositories. */
export async function getMaintained(login: string): Promise<Maintained> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  if (isDemo(login)) return demoMaintained;
  await admit(login);
  return cached(`maintained:${login.toLowerCase()}`, async () => {
    const { pulls, total, whole } = await readPulls(`is:pr is:merged is:public user:${login} -author:${login} ${BOTS} sort:created-desc`, 500);
    const people = pulls.filter((p) => p.author?.__typename !== "Bot" && !p.author?.login.endsWith("[bot]"));
    return maintained(people.map(toPull), total, whole);
  }, 12 * HOUR);
}

/** Merges in one year, counted by GitHub without reading them. */
export async function countYearMerges(login: string, year: number): Promise<number> {
  if (!isValidLogin(login)) return 0;
  return cached(`count:${year}:${login.toLowerCase()}`, async () => {
    const data = await gql<{ search: { issueCount: number } }>(`query($q:String!){ search(query:$q, type:ISSUE, first:1){ issueCount } }`, {
      q: `is:pr is:merged is:public author:${login} -user:${login} merged:${year}-01-01..${year}-12-31`,
    });
    return data.search.issueCount;
  });
}

/**
 * The contribution graph on someone's GitHub profile for one year, day by day,
 * and their commits. Null when there was nothing. These are GitHub's own
 * numbers: they include work in the person's own repositories.
 */
export async function getActivity(login: string, year: number): Promise<Activity | null> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  if (isDemo(login)) return demoActivity(year);
  await admit(login);
  return cached(`activity:${year}:${login.toLowerCase()}`, async () => {
    type Calendar = { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number }[] }[] };
    const data = await gql<{ user: { contributionsCollection: { totalCommitContributions: number; contributionCalendar: Calendar } } | null }>(
      `query($login:String!,$from:DateTime!,$to:DateTime!){
        user(login:$login){ contributionsCollection(from:$from, to:$to){
          totalCommitContributions
          contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
        } }
      }`,
      { login, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
    );
    const c = data.user?.contributionsCollection;
    if (!c?.contributionCalendar.totalContributions) return null;
    const days = Array<number>(daysIn(year)).fill(0);
    // the first and last week reach into the years next door
    for (const d of c.contributionCalendar.weeks.flatMap((w) => w.contributionDays)) if (d.date.startsWith(`${year}-`)) days[dayOf(d.date)] = d.contributionCount;
    return summarise(days, c.contributionCalendar.totalContributions, c.totalCommitContributions);
  });
}

/** The years with something on someone's contribution graph, newest first. */
export async function getActiveYears(login: string, from: number, to: number): Promise<number[]> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  const years = Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => to - i);
  // the sample's graph is made up for any year, its merges aren't
  if (isDemo(login) || !years.length) return [];
  await admit(login);
  return cached(`years:${from}-${to}:${login.toLowerCase()}`, async () => {
    const data = await gql<{ user: Record<string, { contributionCalendar: { totalContributions: number } } | null> | null }>(
      `query($login:String!){ user(login:$login){ ${years.map((y) => `y${y}: contributionsCollection(from:"${y}-01-01T00:00:00Z", to:"${y}-12-31T23:59:59Z"){ contributionCalendar{ totalContributions } }`).join(" ")} } }`,
      { login },
    );
    // a year GitHub wouldn't answer for isn't an empty one
    return years.filter((y) => data.user?.[`y${y}`]?.contributionCalendar.totalContributions !== 0);
  });
}

/** Which of these projects had already merged this person's work before `year`. */
export async function visitedBefore(login: string, repos: string[], year: number): Promise<Set<string>> {
  const ask = repos.filter((r) => r.split("/").every((x) => REPO_PART_RE.test(x))).slice(0, 25);
  if (!isValidLogin(login) || !ask.length) return new Set();
  const hits = await cached(`before:${year}:${login.toLowerCase()}:${ask.join(",").toLowerCase()}`, async () => {
    const data = await gql<Record<string, { issueCount: number }>>(
      `query{ ${ask.map((r, i) => `r${i}: search(query:"is:pr is:merged author:${login} repo:${r} merged:<${year}-01-01", type:ISSUE, first:1){ issueCount }`).join(" ")} }`,
      {},
    );
    return ask.filter((_, i) => (data[`r${i}`]?.issueCount ?? 0) > 0);
  });
  // projects we didn't ask about are counted as visited, so nobody is told a false "first time"
  return new Set([...hits, ...repos.filter((r) => !ask.includes(r))]);
}

type PullPage = { search: { issueCount: number; pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: (RawPull | Record<string, never>)[] } };

const PAGE = 50;
/** Pages read side by side for one person. One after another, 500 merges take the best part of a minute. */
const TOGETHER = 10;
const cursorAt = (n: number) => Buffer.from(`cursor:${n}`).toString("base64");

async function searchMerges(login: string, extra: string, most: number): Promise<Merges> {
  const read = await readPulls(`${mergesOf(login)} ${extra} sort:created-desc`, most);
  const pulls = read.pulls.filter((p) => p.author?.login.toLowerCase() === login.toLowerCase()).map(toPull);
  return { pulls, total: read.whole ? pulls.length : Math.max(read.total, pulls.length), complete: read.whole, readAt: Date.now(), found: read.total };
}

/** Every public merged pull request a search finds, up to `most`. `whole` is false when there are more. */
async function readPulls(q: string, most: number): Promise<{ pulls: RawPull[]; total: number; whole: boolean }> {
  const ask = (after: string | null, size: number) =>
    gql<PullPage>(
      `query($q:String!,$after:String,$size:Int!){
        search(query:$q, type:ISSUE, first:$size, after:$after){
          issueCount
          pageInfo{ hasNextPage endCursor }
          nodes{ ... on PullRequest { ${PR_FIELDS} } }
        }
      }`,
      { q, after, size },
    ).then((d) => d.search);
  const tooBig = (e: unknown) => e instanceof GitHubError && e.code === "upstream";
  // GitHub times out (502) on big pages for prolific people: read those in halves
  const page = async (at: number): Promise<PullPage["search"][]> => {
    const from = (n: number) => (n ? cursorAt(n) : null);
    try {
      return [await ask(from(at), PAGE)];
    } catch (e) {
      if (!tooBig(e)) throw e;
      return [await ask(from(at), PAGE / 2), await ask(from(at + PAGE / 2), PAGE / 2)];
    }
  };

  // GitHub's cursors are plain positions, and it can count in a moment what takes
  // seconds to read. So while the first page is on its way, the rest are asked for too.
  const read = new Map<number, PullPage["search"][]>();
  const rest = gql<{ search: { issueCount: number } }>(`query($q:String!){ search(query:$q, type:ISSUE, first:1){ issueCount } }`, { q })
    .then(async ({ search }) => {
      const starts = Array.from({ length: Math.max(0, Math.ceil(Math.min(search.issueCount, most) / PAGE) - 1) }, (_, i) => (i + 1) * PAGE);
      const queue = [...starts];
      await Promise.all(
        Array.from({ length: Math.min(TOGETHER, queue.length) }, async () => {
          for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
            try {
              read.set(at, await page(at));
            } catch (e) {
              // keep what we have rather than failing the whole passport
              if (!tooBig(e)) throw e;
            }
          }
        }),
      );
      return starts;
    });
  const [first, starts] = await Promise.all([page(0), rest]);
  const total = first[0].issueCount;
  const pages = [first];
  let whole = true;
  let next = first[first.length - 1].pageInfo;
  if (next.hasNextPage && next.endCursor === cursorAt(PAGE)) {
    // a gap in the middle would make the oldest merge look wrong, so stop at the first one
    for (const at of starts) {
      const got = read.get(at);
      if (!got) { whole = false; break; }
      pages.push(got);
    }
  } else {
    // should the cursors ever change, one after another still works
    for (let fetched = PAGE; next.hasNextPage && fetched < most; fetched += PAGE) {
      const more: PullPage["search"] | null = await ask(next.endCursor, PAGE).catch((e) => { if (tooBig(e)) return null; throw e; });
      if (!more) { whole = false; break; }
      pages.push([more]);
      next = more.pageInfo;
    }
  }

  const out = new Map<string, RawPull>();
  for (const n of pages.flat().flatMap((p) => p.nodes)) {
    const p = n as RawPull;
    if (!p.repository || p.repository.isPrivate || !p.mergedAt) continue;
    // a merge that lands while we read moves everything down one place
    out.set(p.url, p);
  }
  return { pulls: [...out.values()], total, whole: whole && total <= most };
}

/**
 * Search returns at most 1000 results newest-first, so for prolific people the
 * oldest merges fall off. This asks separately for the total and the earliest.
 */
export async function getMergeSummary(login: string): Promise<{ total: number; earliest: string | null }> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  if (isDemo(login)) return { total: demoPulls.length, earliest: demoPulls.reduce((m, p) => (p.mergedAt < m ? p.mergedAt : m), demoPulls[0].mergedAt) };
  return cached(`summary:${login.toLowerCase()}`, async () => {
    const data = await gql<{ search: { issueCount: number; nodes: { mergedAt?: string }[] } }>(
      `query($q:String!){ search(query:$q, type:ISSUE, first:1){ issueCount nodes{ ... on PullRequest { mergedAt } } } }`,
      { q: `is:pr is:merged is:public author:${login} -user:${login} sort:created-asc` },
    );
    return { total: data.search.issueCount, earliest: data.search.nodes[0]?.mergedAt ?? null };
  });
}

/** Live lookup of a single PR, used by the verification page. */
export async function getPull(
  owner: string,
  name: string,
  number: number,
): Promise<(MergedPull & { authorLogin: string; merged: boolean }) | null> {
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(name) || !Number.isInteger(number) || number < 1 || number > 2 ** 31 - 1) return null;
  await admit(`${owner}/${name}#${number}`);
  const key = `pull:${owner}/${name}#${number}`.toLowerCase();
  const ask = async () => {
    const data = await gql<{ repository: { pullRequest: (RawPull & { merged: boolean }) | null } | null }>(
      `query($owner:String!,$name:String!,$number:Int!){
        repository(owner:$owner,name:$name){ pullRequest(number:$number){ merged ${PR_FIELDS} } }
      }`,
      { owner, name, number },
    ).catch((e) => {
      if (e instanceof GitHubError && e.code === "not_found") return { repository: null };
      throw e;
    });
    const p = data.repository?.pullRequest;
    if (!p || p.repository.isPrivate || !p.author) return null;
    return { ...toPull({ ...p, mergedAt: p.mergedAt ?? p.createdAt }), authorLogin: p.author.login, merged: p.merged };
  };
  const pull = await cached(key, ask, HOUR);
  // merged is for good, but an open one may have been merged since we looked
  return pull?.merged ? pull : cached(`${key}:open`, ask, 30);
}

export type AchievementStats = {
  /** issues this person opened in others' repos that were closed as completed */
  issuesResolved: number;
  /** pull requests by others that this person reviewed */
  reviews: number;
  /** best rank on a project's contributor list (repos with 50+ stars) */
  topRank: { rank: number; repo: string; stars: number } | null;
};

/** A project's hundred biggest contributors, bots left out. One answer serves everyone who worked there. */
const topContributors = (repo: string) =>
  cached(`contributors:${repo.toLowerCase()}`, async (): Promise<string[]> => {
    const token = await githubToken();
    const res = await askGitHub("core", `https://api.github.com/repos/${repo}/contributors?per_page=100`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "open-pass",
        ...(token ? { Authorization: `bearer ${token}` } : {}),
      },
    });
    if (res.status >= 500 || res.status === 429) throw new GitHubError(`GitHub returned ${res.status}.`, "upstream");
    if (res.status !== 200) return []; // empty, gone, or too big for GitHub to list
    const list = (await res.json()) as { login?: string; type?: string }[];
    return list.flatMap((c) => (c.login && c.type !== "Bot" && !c.login.endsWith("[bot]") ? [c.login.toLowerCase()] : []));
  }, 24 * HOUR);

/**
 * Extra numbers for the achievement badges. Two searches and a handful of
 * contributor-list lookups; each part fails soft so one slow repo can't break
 * the badges.
 */
export async function getAchievementStats(login: string, repos: { repo: string; stars: number; merges: number }[]): Promise<AchievementStats> {
  if (!isValidLogin(login)) throw new GitHubError("That isn't a valid GitHub username.", "not_found");
  if (isDemo(login)) return { issuesResolved: 14, reviews: 38, topRank: { rank: 7, repo: "tidewater/tide", stars: 18400 } };
  // one slow repo is skipped, but "slow down" isn't: zeros would be remembered for hours
  const soft = (e: unknown) => {
    if (e instanceof GitHubError && e.code === "rate_limited") throw e;
    return null;
  };
  return cached(`stats:${login.toLowerCase()}`, async () => {
    const counts = gql<{ issues: { issueCount: number }; reviews: { issueCount: number } }>(
      `query($a:String!,$b:String!){
        issues: search(query:$a, type:ISSUE, first:1){ issueCount }
        reviews: search(query:$b, type:ISSUE, first:1){ issueCount }
      }`,
      {
        a: `is:issue is:public author:${login} -user:${login} is:closed reason:completed`,
        b: `is:pr is:public reviewed-by:${login} -author:${login} -user:${login}`,
      },
    ).catch(soft);

    const candidates = repos
      .filter((r) => r.stars >= 50)
      .sort((a, b) => b.merges - a.merges || b.stars - a.stars)
      .slice(0, 8);
    const ranks = Promise.all(
      candidates.map(async (r) => {
        const people = await topContributors(r.repo).catch(soft);
        const i = people?.indexOf(login.toLowerCase()) ?? -1;
        return i >= 0 ? { rank: i + 1, repo: r.repo, stars: r.stars } : null;
      }),
    );
    // awaited together, so neither can fail with nobody listening
    const [c, found] = await Promise.all([counts, ranks]);
    const best = found
      .filter((x): x is NonNullable<typeof x> => !!x)
      .sort((a, b) => a.rank - b.rank || b.stars - a.stars)[0] ?? null;
    return { issuesResolved: c?.issues.issueCount ?? 0, reviews: c?.reviews.issueCount ?? 0, topRank: best };
  }, 12 * HOUR);
}

/** Everyone whose change was merged into Open Pass itself, most first. Nobody is named while the project is private. */
export const getCrew = () =>
  cached("crew", async (): Promise<string[]> => {
    const token = await githubToken();
    const ask = async <T,>(path: string) => {
      const res = await askGitHub("core", `https://api.github.com/repos/${REPO}${path}`, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "open-pass", ...(token ? { Authorization: `bearer ${token}` } : {}) },
      });
      if (res.status === 404) return null;
      if (res.status !== 200) throw new GitHubError(`GitHub returned ${res.status}.`, "upstream");
      return (await res.json()) as T;
    };
    // our own token may see a private project, but visitors mustn't
    if ((await ask<{ private?: boolean }>(""))?.private !== false) return [];
    const list = await ask<{ login?: string; type?: string }[]>("/contributors?per_page=100");
    return (list ?? []).flatMap((c) => (c.login && c.type === "User" && !c.login.endsWith("[bot]") ? [c.login] : []));
  }, HOUR);

/** Everyone who earned crew wings, with their number. Empty while the project is private. */
export const getCrewRoll = () =>
  cached("crew-roll", async (): Promise<CrewEntry[]> => {
    type Page = { repository: { isPrivate: boolean; stargazerCount: number; pullRequests: { pageInfo: { hasNextPage: boolean; endCursor: string | null }; nodes: (Omit<CrewChange, "repo" | "owner" | "author" | "mergedBy" | "stars"> & { author: { login: string; __typename: string } | null; mergedBy: { login: string } | null })[] } } | null };
    const [owner, name] = REPO.split("/");
    const changes: CrewChange[] = [];
    for (let after: string | null = null; ; ) {
      const { repository: r }: Page = await gql<Page>(
        `query($owner:String!,$name:String!,$after:String){ repository(owner:$owner,name:$name){ isPrivate stargazerCount
          pullRequests(states:MERGED, first:100, after:$after, orderBy:{field:CREATED_AT,direction:ASC}){ pageInfo{ hasNextPage endCursor } nodes{ number title additions deletions mergedAt author{ login __typename } mergedBy{ login } } } } }`,
        { owner, name, after },
      );
      if (!r || r.isPrivate) return [];
      for (const p of r.pullRequests.nodes) {
        if (p.author?.__typename === "Bot") continue;
        changes.push({ ...p, repo: REPO, owner, stars: r.stargazerCount, author: p.author?.login ?? "ghost", mergedBy: p.mergedBy?.login ?? null });
      }
      if (!r.pullRequests.pageInfo.hasNextPage) return crewRoll(changes);
      after = r.pullRequests.pageInfo.endCursor;
    }
  }, HOUR);

/** Public facts the studio needs. Null when the repo is missing or private. */
export async function getRepoFacts(owner: string, name: string): Promise<{ repo: string; branch: string; ownerAvatar: string } | null> {
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(name)) return null;
  await admit(`${owner}/${name}`);
  return cached(`repo:${owner}/${name}`.toLowerCase(), async () => {
    const data = await gql<{ repository: { nameWithOwner: string; isPrivate: boolean; defaultBranchRef: { name: string } | null; owner: { avatarUrl: string } } | null }>(
      `query($owner:String!,$name:String!){ repository(owner:$owner,name:$name){ nameWithOwner isPrivate defaultBranchRef{ name } owner{ avatarUrl } } }`,
      { owner, name },
    );
    const r = data.repository;
    return r && !r.isPrivate ? { repo: r.nameWithOwner, branch: r.defaultBranchRef?.name ?? "main", ownerAvatar: r.owner.avatarUrl } : null;
  }, 24 * HOUR);
}
