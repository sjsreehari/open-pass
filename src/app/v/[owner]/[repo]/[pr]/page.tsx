import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowserVerify } from "@/components/BrowserVerify";
import { CopyField } from "@/components/CopyField";
import { ShareBar } from "@/components/ShareBar";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Stamp } from "@/components/Stamp";
import { appUrl, BRAND, REPO_PART_RE } from "@/lib/config";
import { signCredential, verifyCredential } from "@/lib/credential";
import { getMergedPulls, getPull, GitHubError } from "@/lib/github";
import { buildStamps, countsTowardPassport, TIERS } from "@/lib/passport";

type Params = { params: Promise<{ owner: string; repo: string; pr: string }> };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { owner, repo, pr } = await params;
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(repo)) return {};
  const title = `Verified stamp: ${owner}/${repo}`;
  return {
    title,
    openGraph: { title, images: [`/og/stamp/${owner}/${repo}/${pr}`] },
    twitter: { card: "summary_large_image", title, images: [`/og/stamp/${owner}/${repo}/${pr}`] },
  };
}

export default async function VerifyPage({ params }: Params) {
  const { owner, repo, pr } = await params;
  const number = Number(pr);
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(repo) || !Number.isInteger(number)) notFound();

  let pull;
  try {
    pull = await getPull(owner, repo, number);
  } catch (e) {
    return <Shell><Fail title="We couldn't reach GitHub" body={e instanceof GitHubError ? e.message : "Try again in a minute."} /></Shell>;
  }
  if (!pull) notFound();
  if (!pull.merged) {
    return <Shell><Fail title="No stamp: this pull request isn't merged" body={`${owner}/${repo}#${number} exists on GitHub, but it hasn't been merged, so it doesn't earn a stamp.`} /></Shell>;
  }
  if (!countsTowardPassport(pull)) {
    return <Shell><Fail title="No stamp: change too small" body="Pull requests that change fewer than 3 lines, or only fix a typo or whitespace, don't earn stamps." /></Shell>;
  }

  const author = pull.authorLogin;
  const cred = signCredential(pull, author);
  const sigOk = verifyCredential(cred);
  const pulls = await getMergedPulls(author).catch(() => []);
  const stamp = buildStamps(pulls).find((s) => s.repo.toLowerCase() === pull.repo.toLowerCase());
  const tier = stamp?.tier ?? "entry";
  const count = stamp?.pulls.length ?? 1;
  const first = stamp?.first ?? pull;

  const base = appUrl();
  const pageUrl = `${base}/v/${owner}/${repo}/${number}`;
  const credUrl = `/v/${owner}/${repo}/${number}/credential.json`;
  const merged = new Date(pull.mergedAt);
  const linkedIn =
    "https://www.linkedin.com/profile/add?" +
    new URLSearchParams({
      startTask: "CERTIFICATION_NAME",
      name: `Open source contributor: ${pull.repo}`,
      organizationName: `${BRAND} (verified from GitHub)`,
      issueYear: String(merged.getUTCFullYear()),
      issueMonth: String(merged.getUTCMonth() + 1),
      certUrl: pageUrl,
      certId: `${owner}/${repo}#${number}`,
    }).toString();

  const checks = [
    {
      ok: true,
      title: "Merged on GitHub",
      body: `GitHub says @${author} wrote pull request #${number} and it was merged into ${pull.repo} on ${fmt(pull.mergedAt)}. Checked just now.`,
    },
    {
      ok: sigOk,
      title: `Signed by ${BRAND}`,
      body: "An Open Badges 3.0 credential signed with Ed25519. Changing any detail breaks the signature.",
    },
    pull.githubSigned
      ? { ok: true, title: "Sealed by GitHub", body: `GitHub signed the merge commit ${pull.mergeCommit?.slice(0, 7)} with its own key${pull.signer ? ` (${pull.signer})` : ""}.` }
      : { ok: null, title: "No GitHub seal on the merge commit", body: "This one was merged outside github.com's merge button, so GitHub didn't sign the commit. The checks above still hold." },
  ];

  return (
    <Shell>
      <section className="mx-auto grid max-w-6xl gap-12 px-5 pt-6 pb-20 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:pt-12">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-[#f1f1ea] shadow-[0_30px_50px_-34px_rgba(20,32,74,.8)] ring-1 ring-[#d6d8cc]">
            <svg className="absolute inset-0 h-full w-full opacity-60" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden>
              {Array.from({ length: 22 }, (_, i) => (
                <path key={i} d={`M-10 ${8 + i * 9.4} C 40 ${i * 9.4 - 6}, 80 ${26 + i * 9.4}, 120 ${8 + i * 9.4} S 180 ${i * 9.4 - 8}, 210 ${12 + i * 9.4}`} fill="none" stroke={i % 2 ? "#b9d6c8" : "#c3bdea"} strokeWidth=".45" />
              ))}
            </svg>
            <div className="absolute inset-[6%]">
              <Stamp repo={pull.repo} tier={tier} date={first.mergedAt} pr={first.number} size="100%" slam={0.25} uid="v" />
            </div>
          </div>
          <p className="mt-4 text-center text-sm text-ink-soft">
            {TIERS[tier].label} for {pull.repo}, from {count} merged pull request{count === 1 ? "" : "s"}.
          </p>
        </div>

        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#e3f1e8] px-3 py-1 text-sm font-semibold text-[#1b6542] ring-1 ring-[#bfdfcb]">
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Verified
          </div>
          <h1 className="mt-4 text-[clamp(2rem,4vw,3rem)] leading-[1] font-extrabold tracking-[-0.03em] text-cover [font-variation-settings:'wdth'_85]">
            @{author} shipped code to {pull.repo}
          </h1>
          <a href={pull.url} target="_blank" rel="noopener noreferrer" className="mt-4 block text-lg text-ink-soft hover:text-cover">
            “{pull.title}” <span className="whitespace-nowrap">#{number}, +{pull.additions} −{pull.deletions}</span>
          </a>

          <ul className="mt-8 space-y-3">
            {checks.map((c) => (
              <li key={c.title} className="flex gap-3.5 rounded-2xl bg-white/70 p-4 ring-1 ring-[#d4d7ca]">
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${c.ok ? "bg-[#1b6542] text-white" : c.ok === null ? "bg-[#e7e3d4] text-ink-soft" : "bg-[#b42318] text-white"}`}>
                  <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
                    <path d={c.ok ? "M5 12.5l4.5 4.5L19 7.5" : c.ok === null ? "M7 12h10" : "M7 7l10 10M17 7L7 17"} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <p className="font-semibold text-ink">{c.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{c.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <BrowserVerify credentialUrl={credUrl} keysUrl="/.well-known/upstream-keys.json" />
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <a href={linkedIn} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0a66c2] px-5 py-3.5 font-bold text-white transition hover:bg-[#09579f]">
              Add to LinkedIn profile
            </a>
            <a href={credUrl} download className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3.5 font-bold text-cover ring-1 ring-[#cfd2c4] transition hover:ring-cover">
              Download credential
            </a>
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold text-ink">README badge for this stamp</p>
            <CopyField value={`[![${pull.repo} contributor](${base}/badge/stamp/${owner}/${repo}/${number}.svg)](${pageUrl})`} />
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold text-ink">Share this stamp</p>
            <ShareBar url={pageUrl} text={`I shipped code to ${pull.repo}. Here's the verified stamp:`} />
          </div>

          <p className="mt-8 text-sm text-ink-soft">
            <Link href={`/@${author}`} className="font-semibold text-cover underline decoration-lilac decoration-2 underline-offset-4">
              See @{author}&apos;s whole passport
            </Link>
          </p>
        </div>
      </section>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="visa-paper min-h-dvh overflow-x-clip">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}

function Fail({ title, body }: { title: string; body: string }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-3xl font-bold text-cover">{title}</h1>
      <p className="mt-3 text-ink-soft">{body}</p>
      <Link href="/" className="mt-8 inline-block rounded-xl bg-cover px-5 py-3 font-semibold text-white">
        Back to {BRAND}
      </Link>
    </main>
  );
}
