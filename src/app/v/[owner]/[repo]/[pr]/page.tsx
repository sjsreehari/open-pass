import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Notice, Shell } from "@/components/SiteChrome";
import { REPO_PART_RE } from "@/lib/config";
import { loadVisa } from "@/lib/documents";
import { getPull, GitHubError } from "@/lib/github";
import { rejection } from "@/lib/passport";

export const metadata: Metadata = { title: "Check a pull request", robots: { index: false } };

// One pull request: explains why it doesn't count, or opens the stamp it earned.
export default async function PullPage({ params }: { params: Promise<{ owner: string; repo: string; pr: string }> }) {
  const { owner, repo, pr } = await params;
  const number = Number(pr);
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(repo) || !Number.isInteger(number)) notFound();
  const ref = `${owner}/${repo}#${number}`;
  const say = (title: string, body: string) => (
    <Shell>
      <Notice title={title} body={body}>
        <Link href="/verify" className="inline-block rounded-xl bg-cover px-5 py-3 font-semibold text-white">Check something else</Link>
      </Notice>
    </Shell>
  );

  let pull, proof: string | null = null;
  try {
    pull = await getPull(owner, repo, number);
    if (pull?.merged && !rejection(pull)) {
      const visa = (await loadVisa(pull.authorLogin, ...(pull.repo.split("/") as [string, string])))?.visa;
      if (visa?.pulls.some((p) => p.number === number)) proof = `/@${pull.authorLogin}/${visa.repo}/${pull.kind}`;
    }
  } catch (e) {
    return say("We couldn't reach GitHub", e instanceof GitHubError ? e.message : "Try again in a minute.");
  }
  if (!pull) return say("GitHub doesn't know this pull request", `${ref} is private, deleted, or never existed.`);
  if (!pull.merged) return say("Not merged, so no stamp", `${ref} exists on GitHub, but the project hasn't merged it.`);
  const why = rejection(pull);
  if (why) return say("Merged, but it doesn't earn a stamp", why);
  if (proof) redirect(proof);
  return say("Merged, and it counts", `@${pull.authorLogin} wrote ${ref}. It isn't in their passport yet: new merges can take 15 minutes to appear.`);
}
