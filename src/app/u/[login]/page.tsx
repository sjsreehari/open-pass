import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PassportBook } from "@/components/passport/PassportBook";
import { ShareBar } from "@/components/ShareBar";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { appUrl, BRAND, isValidLogin } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import { getMergedPulls, getMergeSummary, getProfile, GitHubError } from "@/lib/github";
import { placeOnPages } from "@/lib/layout";
import { mrzLines, passportNumber } from "@/lib/mrz";
import { buildPassport, TIERS, type Tier } from "@/lib/passport";

const TIER_NOUN: Record<Tier, [string, string]> = {
  entry: ["entry stamp", "entry stamps"],
  visa: ["visa", "visas"],
  resident: ["residency", "residencies"],
  citizen: ["citizenship", "citizenships"],
};

type Params = { params: Promise<{ login: string }> };

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { login } = await params;
  if (!isValidLogin(login)) return {};
  const title = `@${login}'s open source passport`;
  return {
    title,
    description: `Every open source project that merged @${login}'s code, as signed, verifiable stamps.`,
    openGraph: { title, images: [`/og/passport/${login}`] },
    twitter: { card: "summary_large_image", title, images: [`/og/passport/${login}`] },
  };
}

export default async function PassportPage({ params }: Params) {
  const { login } = await params;
  if (!isValidLogin(login)) notFound();

  let profile, pulls, summary;
  try {
    [profile, pulls, summary] = await Promise.all([getProfile(login), getMergedPulls(login), getMergeSummary(login)]);
  } catch (e) {
    if (e instanceof GitHubError && e.code === "not_found") notFound();
    return <Problem message={e instanceof GitHubError ? e.message : "Something went wrong reading GitHub. Try again in a minute."} />;
  }

  const p = buildPassport(profile, pulls);
  // the newest-first search can miss the oldest merges, so use the true earliest
  if (summary.earliest && (!p.since || summary.earliest < p.since)) p.since = summary.earliest;
  const year = new Date().getUTCFullYear();
  const url = `${appUrl()}/@${profile.login}`;
  const [l1, l2] = mrzLines({ login: profile.login, name: profile.name, merges: p.merges, stamps: p.stamps.length, since: p.since });
  const visaPages = placeOnPages(p.stamps, { link: true, uid: "b" });
  const tierCounts = p.stamps.reduce<Record<Tier, number>>((acc, s) => ({ ...acc, [s.tier]: acc[s.tier] + 1 }), {
    entry: 0,
    visa: 0,
    resident: 0,
    citizen: 0,
  });
  const display = profile.name || `@${profile.login}`;

  return (
    <div className="visa-paper min-h-dvh overflow-x-clip">
      <SiteHeader />

      <section className="mx-auto max-w-6xl px-5 pt-4 pb-24 sm:px-8 lg:pt-8">
        <PassportBook
          login={profile.login}
          holder={display}
          visaPages={visaPages}
          data={{
            avatar: profile.avatarUrl,
            fields: [
              { label: "Holder", value: display },
              { label: "Passport no.", value: passportNumber(profile.login), mono: true },
              { label: "On GitHub since", value: fmt(profile.createdAt) },
            ],
            footFields: [
              { label: "Projects stamped", value: String(p.stamps.length) },
              { label: "First merge", value: fmt(p.since) || "Not yet" },
            ],
            signed: true,
            mrz: [l1, l2],
          }}
        />

        <div className="mx-auto mt-14 grid max-w-5xl gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
          {isDemo(login) && (
            <p className="mb-4 inline-block rounded-lg bg-[#fff4d6] px-3 py-1.5 text-sm text-[#7a5a0c] ring-1 ring-[#f0d999]">
              Sample passport with fictional projects. Its stamps aren&apos;t signed.
            </p>
          )}
          <h1 className="text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-cover [font-variation-settings:'wdth'_85]">
            {p.stamps.length ? `${display}'s passport` : `${display}'s passport is ready for its first stamp`}
          </h1>
          {p.stamps.length > 0 ? (
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-soft">
              Stamped by {p.stamps.length} project{p.stamps.length === 1 ? "" : "s"} across {p.orgs} organisation
              {p.orgs === 1 ? "" : "s"}, from {p.merges} merged pull request{p.merges === 1 ? "" : "s"} since {fmt(p.since)}.
            </p>
          ) : (
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-soft">
              Stamps come from pull requests merged into public projects you don&apos;t own. Find a good first issue, get it
              merged, and come back for your first entry stamp.
            </p>
          )}

          {p.stamps.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              {(Object.keys(TIERS) as Tier[])
                .filter((t) => tierCounts[t])
                .reverse()
                .map((t) => (
                  <li key={t} className="rounded-full bg-white/80 px-3 py-1 font-semibold text-ink ring-1 ring-[#d4d7ca]">
                    {tierCounts[t]} {tierCounts[t] === 1 ? TIER_NOUN[t][0] : TIER_NOUN[t][1]}
                  </li>
                ))}
            </ul>
          )}
          </div>

          <div>
          {p.stamps.length > 0 && (
            <Link href={`/@${profile.login}/badges`} className="group mb-6 block" aria-label="Open your badges">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/badge/${profile.login}.svg`} alt={`${display}'s achievement badges`} className="h-auto max-h-36 max-w-full transition group-hover:-translate-y-0.5" />
            </Link>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            {p.stamps.length > 0 ? (
              <>
                <Link
                  href={`/@${profile.login}/wrapped`}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cover px-6 py-4 text-lg font-bold text-white shadow-[0_14px_30px_-16px_rgba(20,32,74,.9)] transition hover:bg-[#1d2c63] active:scale-[.98]"
                >
                  <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
                    <path fill="currentColor" d="M8 5.5v13a1 1 0 001.5.9l10.2-6.5a1 1 0 000-1.8L9.5 4.6A1 1 0 008 5.5z" />
                  </svg>
                  Play your {year} Wrapped
                </Link>
                <Link
                  href={`/@${profile.login}/badges`}
                  className="inline-flex items-center justify-center rounded-2xl bg-white px-6 py-4 text-lg font-bold text-cover ring-1 ring-[#cfd2c4] transition hover:ring-cover active:scale-[.98]"
                >
                  Share your badges
                </Link>
              </>
            ) : (
              <a
                href="https://github.com/issues?q=is%3Aopen+is%3Aissue+label%3A%22good+first+issue%22+no%3Aassignee"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-2xl bg-cover px-6 py-4 text-lg font-bold text-white transition hover:bg-[#1d2c63]"
              >
                Find a good first issue
              </a>
            )}
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold text-ink">Share this passport</p>
            <ShareBar
              url={url}
              text={
                p.stamps.length
                  ? `My open source passport: stamped by ${p.stamps.length} projects from ${p.merges} merged pull requests. Every stamp is verifiable.`
                  : `I just opened my open source passport. First stamp coming soon.`
              }
            />
          </div>
        </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Problem({ message }: { message: string }) {
  return (
    <div className="visa-paper min-h-dvh">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-bold text-cover">We couldn&apos;t open this passport</h1>
        <p className="mt-3 text-ink-soft">{message}</p>
        <Link href="/" className="mt-8 inline-block rounded-xl bg-cover px-5 py-3 font-semibold text-white">
          Back to {BRAND}
        </Link>
      </main>
    </div>
  );
}
