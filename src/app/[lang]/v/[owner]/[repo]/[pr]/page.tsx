import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Notice, Shell } from "@/components/SiteChrome";
import { REPO_PART_RE } from "@/lib/config";
import { loadVisa } from "@/lib/documents";
import { getPull, GitHubError } from "@/lib/github";
import { rejection } from "@/lib/passport";
import type { Kind } from "@/lib/work";
import type { T } from "@/lib/lang";
import { pageT } from "@/lib/words";

type Props = { params: Promise<{ lang: string; owner: string; repo: string; pr: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: (await pageT(params))("Check a pull request"), robots: { index: false } });

// One pull request: says whether it counts and why, and leads to the stamp it earned.
export default async function PullPage({ params }: Props) {
  const { owner, repo, pr } = await params, t = await pageT(params);
  const number = Number(pr);
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(repo) || !Number.isInteger(number)) notFound();
  const ref = `${owner}/${repo}#${number}`;
  const say = (title: string, body: string, next?: ReactNode) => (
    <Shell>
      <Notice title={title} body={body}>
        <div className="flex flex-wrap items-center gap-3">
          {next}
          <Link href="/verify" className="btn-quiet">{t("Check something else")}</Link>
        </div>
      </Notice>
    </Shell>
  );

  let pull;
  try {
    pull = await getPull(owner, repo, number);
  } catch (e) {
    return say(t("We couldn't reach GitHub"), e instanceof GitHubError ? t(e.message) : t("Try again in a minute."));
  }
  if (!pull) return say(t("GitHub doesn't know this pull request"), t("{ref} is private, deleted, or never existed.", { ref }));
  if (!pull.merged) return say(t("Not merged, so no stamp"), t("{ref} exists on GitHub, but the project hasn't merged it.", { ref }));
  const why = rejection(pull, t);
  if (why) return say(t("Merged, but it doesn't earn a stamp"), why);
  // the answer comes from this one pull request; finding its stamp means reading all their merges
  const by = pull.authorLogin, passport = <Link href={`/@${by}`} className="btn">{t("Open @{login}'s passport", { login: by })}</Link>;
  return say(t("Merged, and it counts"), t("@{login} wrote {ref}, and {repo} merged it.", { login: by, ref, repo: pull.repo }), <Suspense fallback={passport}><Stamp t={t} login={by} repo={pull.repo} kind={pull.kind} number={number}>{passport}</Stamp></Suspense>);
}

/** The stamp this pull request is part of, once their passport has been read. */
async function Stamp({ t, login, repo, kind, number, children }: { t: T; login: string; repo: string; kind: Kind; number: number; children: ReactNode }) {
  const [owner, name] = repo.split("/");
  const visa = (await loadVisa(login, owner, name).catch(() => null))?.visa;
  if (!visa?.pulls.some((p) => p.number === number)) return children;
  return <Link href={`/@${login}/${visa.repo}/${kind}`} className="btn">{t("See the stamp it earned")}</Link>;
}
