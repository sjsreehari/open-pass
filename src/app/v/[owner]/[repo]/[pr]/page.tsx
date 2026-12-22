import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Notice, Shell } from "@/components/SiteChrome";
import { REPO_PART_RE } from "@/lib/config";
import { loadVisa } from "@/lib/documents";
import { getPull, GitHubError } from "@/lib/github";
import { rejection } from "@/lib/passport";
import type { Kind } from "@/lib/work";

export const metadata: Metadata = { title: "Check a pull request", robots: { index: false } };

// One pull request: says whether it counts and why, and leads to the stamp it earned.
export default async function PullPage({ params }: { params: Promise<{ owner: string; repo: string; pr: string }> }) {
  const { owner, repo, pr } = await params;
  const number = Number(pr);
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(repo) || !Number.isInteger(number)) notFound();
  const ref = `${owner}/${repo}#${number}`;
  const say = (title: string, body: string, next?: ReactNode) => (
    <Shell>
      <Notice title={title} body={body}>
        <div className="flex flex-wrap items-center gap-3">
          {next}
          <Link href="/verify" className="btn-quiet">Check something else</Link>
        </div>
      </Notice>
    </Shell>
  );

  let pull;
  try {
    pull = await getPull(owner, repo, number);
  } catch (e) {
    return say("We couldn't reach GitHub", e instanceof GitHubError ? e.message : "Try again in a minute.");
  }
  if (!pull) return say("GitHub doesn't know this pull request", `${ref} is private, deleted, or never existed.`);
  if (!pull.merged) return say("Not merged, so no stamp", `${ref} exists on GitHub, but the project hasn't merged it.`);
  const why = rejection(pull);
  if (why) return say("Merged, but it doesn't earn a stamp", why);
  // the answer comes from this one pull request; finding its stamp means reading all their merges
  const by = pull.authorLogin, passport = <Link href={`/@${by}`} className="btn">{`Open @${by}'s passport`}</Link>;
  return say("Merged, and it counts", `@${by} wrote ${ref}, and ${pull.repo} merged it.`, <Suspense fallback={passport}><Stamp login={by} repo={pull.repo} kind={pull.kind} number={number}>{passport}</Stamp></Suspense>);
}

/** The stamp this pull request is part of, once their passport has been read. */
async function Stamp({ login, repo, kind, number, children }: { login: string; repo: string; kind: Kind; number: number; children: ReactNode }) {
  const [owner, name] = repo.split("/");
  const visa = (await loadVisa(login, owner, name).catch(() => null))?.visa;
  if (!visa?.pulls.some((p) => p.number === number)) return children;
  return <Link href={`/@${login}/${visa.repo}/${kind}`} className="btn">See the stamp it earned</Link>;
}
