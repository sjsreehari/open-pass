/* eslint-disable @next/next/no-img-element -- generated SVGs, nothing for the optimiser to do */
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { BrowserVerify } from "@/components/BrowserVerify";
import { CopyField } from "@/components/CopyField";
import { StrikeOnArrival } from "@/components/motion";
import { proofUrl, stampId, stampSrc, visaId, visaSrc } from "@/components/passport/pages";
import { Shared } from "@/components/Shared";
import { ShareSheet } from "@/components/ShareSheet";
import { Notice, Shell } from "@/components/SiteChrome";
import { forWhat, rankFor, RANKS } from "@/lib/badge/ranks";
import { appUrl, isValidLogin, REPO_PART_RE } from "@/lib/config";
import { signStamp, verifyCredential } from "@/lib/credential";
import { isDemo } from "@/lib/demo";
import { getDesign } from "@/lib/design/store";
import { loadVisa } from "@/lib/documents";
import { GitHubError, pullsCheckedAt } from "@/lib/github";
import { did, isKind, KIND_INFO, LEVELS, nextLevel } from "@/lib/work";
import { rich } from "@/components/Rich";
import { EN, lower, upper } from "@/lib/lang";
import { pageT } from "@/lib/words";

type Props = { params: Promise<{ lang: string; login: string; owner: string; repo: string; kind?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login, owner, repo, kind } = await params, t = await pageT(params);
  const k = kind?.[0];
  const title = t("@{login} in {owner}/{repo}", { login, owner, repo });
  const images = [k && isKind(k) ? `/og/stamp/${login}/${owner}/${repo}/${k}` : `/og/passport/${login}`];
  return { title, robots: { index: false, follow: true }, openGraph: { title, images }, twitter: { card: "summary_large_image", title, images } };
}

/** Where a README stamp lands: is it real, and what exactly was it for? */
export default async function ProofPage({ params }: Props) {
  const { login: asked, owner, repo, kind } = await params, t = await pageT(params);
  const wanted = kind?.[0];
  if (!isValidLogin(asked) || !REPO_PART_RE.test(owner) || !REPO_PART_RE.test(repo) || (kind?.length ?? 0) > 1 || (wanted && !isKind(wanted))) notFound();

  let hit;
  try {
    hit = await loadVisa(asked, owner, repo);
  } catch (e) {
    const known = e instanceof GitHubError;
    if (known && e.code === "not_found") {
      return (
        <Shell>
          <Notice title={t("This stamp isn't real")} body={t("There's no @{login} on GitHub, so nobody could have earned it.", { login: asked })} />
        </Shell>
      );
    }
    return (
      <Shell>
        <Notice title={t("We can't check this right now")} body={`${t(known ? e.message : "Something went wrong on our side.")} ${t("That says nothing about whether the stamp is real.")}`} />
      </Shell>
    );
  }

  const stamp = wanted ? hit?.visa.work.find((w) => w.kind === wanted) : undefined;
  if (!hit || (wanted && !stamp)) {
    return (
      <Shell>
        <Notice
          title={t("This stamp isn't real")}
          body={
            hit
              ? t("@{login} has a visa from {repo}, but no {kind} stamp. If you followed a badge here, it was edited by hand.", { login: asked, repo: `${owner}/${repo}`, kind: lower(t(KIND_INFO[wanted as "fix"].stamp), t.lang) })
              : `GitHub shows no merged pull request from @${asked} in ${owner}/${repo} that counts. If you followed a badge here, it was edited by hand.`
          }
        >
          <Link href={hit ? proofUrl(asked, `${owner}/${repo}`) : `/@${asked}`} className="inline-block rounded-xl bg-cover px-5 py-3 font-semibold text-white">
            {hit ? t("See what they did earn") : t("Open @{login}'s passport", { login: asked })}
          </Link>
        </Notice>
      </Shell>
    );
  }

  const { visa, passport } = hit;
  const { login } = passport.profile;
  const demo = isDemo(login);
  const design = await getDesign(visa.repo, visa.ownerAvatar);
  const [ink] = design.inks;
  const pulls = stamp ? stamp.pulls : visa.pulls;
  const others = [...new Set(pulls.map((p) => p.mergedBy).filter((m): m is string => !!m && m.toLowerCase() !== login.toLowerCase()))];
  const next = stamp && nextLevel(stamp.count);
  const checked = pullsCheckedAt(login);
  const page = `${appUrl()}${proofUrl(login, visa.repo, stamp?.kind)}`;
  const credential = stamp && !demo ? `/credential/${login}/${visa.repo}/${stamp.kind}` : null;
  const signed = stamp && !demo ? verifyCredential(signStamp(login, visa.repo, stamp)) : false;

  const badge = stamp && `/badge/${login}/${visa.repo}/${stamp.kind}.svg`;
  const share = {
    image: `/share/${login}/${stamp ? `badge/${visa.repo}/${stamp.kind}` : `visa/${visa.repo}`}`,
    url: page,
    text: stamp ? t("{what} in {repo}. You can check every pull request behind it:", { what: upper(forWhat(t, stamp.kind, stamp.count)), repo: visa.repo }) : t.n(pulls.length, "{n} pull request merged in {repo}. Here's the visa they gave me:", "{n} pull requests merged in {repo}. Here's the visa they gave me:", { repo: visa.repo }),
    name: `${login}-${visa.repo.replace("/", "-")}${stamp ? `-${stamp.kind}` : ""}`,
  };

  const facts: [string, string][] = [
    [t("Merged by"), others.length > 3 ? t("{people} and {n} more", { people: others.slice(0, 3).map((o) => `@${o}`).join(", "), n: others.length - 3 }) : others.length ? t.list(others.map((o) => `@${o}`)) : t("GitHub no longer says")],
    [pulls.length === 1 ? t("Merged on") : t("Between"), pulls.length === 1 ? t.day(pulls[0].mergedAt) : t("{from} and {until}", { from: t.day(pulls[pulls.length - 1].mergedAt), until: t.day(pulls[0].mergedAt) })],
    [t("Owned by"), t("{owner}, not @{login}", { owner: visa.owner, login })],
  ];

  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-8 lg:pt-8">
        <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <div className={stamp ? "mx-auto w-full max-w-[380px] lg:max-w-none" : "mx-auto w-full max-w-[340px] lg:max-w-[390px]"}>
            {stamp ? (
              <StrikeOnArrival>
                <Shared id={stampId(login, visa.repo, stamp.kind)}>
                  <img src={stampSrc(login, visa.repo, stamp)} alt={t("{name} stamp from {repo}, level {numeral}", { name: t(design.stamps[stamp.kind].name), repo: visa.repo, numeral: LEVELS[stamp.level].numeral })} className={`w-full ${stamp.level === 4 ? "" : "ink loose-ink"}`} />
                </Shared>
              </StrikeOnArrival>
            ) : (
              <Shared id={visaId(login, visa.repo)}>
                <div className="sheen is-live rounded-[14px] shadow-[0_30px_50px_-28px_rgba(14,16,48,.6)] [--d:.5s]">
                  <img src={visaSrc(login, visa)} alt={t("{name} visa from {repo}", { name: t(design.classes[visa.tier]), repo: visa.repo })} className="w-full" />
                </div>
              </Shared>
            )}
          </div>

          <div>
            {demo ? (
              <p className="inline-block rounded-full bg-[#ffe9a3] px-3.5 py-1.5 font-semibold text-[#0d1117]">{t("Sample, not verified")}</p>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full bg-[#156043] px-3.5 py-1.5 font-semibold text-white">
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
                  <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} className="draw [--d:.55s]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t("Verified with GitHub")}
              </p>
            )}
            <h1 className="mt-5 text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.03]">
              {rich(stamp ? t("{who} {did} in {repo}", { did: did(t, stamp.kind, stamp.count) }) : t.n(pulls.length, "{who} got {n} pull request merged in {repo}", "{who} got {n} pull requests merged in {repo}"), {
                who: <Link href={`/@${login}`} className="hover:underline">@{login}</Link>,
                repo: <span className="own-ink break-words" style={{ "--own": ink } as CSSProperties}>{visa.repo}</span>,
              })}
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">
              {demo
                ? t("This is what a real stamp's page looks like. The person and the project are made up, so there's nothing to check on GitHub.")
                : checked ? t("GitHub's own record says so. We last read it at {time} UTC.", { time: new Date(checked).toISOString().slice(11, 16) }) : t("GitHub's own record says so.")}{" "}
              {stamp && t("This is a level {numeral} stamp.", { numeral: LEVELS[stamp.level].numeral })} {next && t("Level {numeral} takes {need} more.", { numeral: LEVELS[next.level].numeral, need: next.need })}
            </p>
            <dl className="mt-7 grid gap-x-8 gap-y-4 border-y border-line py-5 sm:grid-cols-3">
              {facts.map(([t, d]) => (
                <div key={t}>
                  <dt className="text-sm text-ink-soft">{t}</dt>
                  <dd className="mt-0.5 font-semibold [overflow-wrap:anywhere]">{d}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7"><ShareSheet item={share} className="cursor-pointer rounded-xl bg-cover px-5 py-3 font-semibold text-white transition hover:bg-[#6930cd]" /></div>
            {credential && (
              <div className="mt-7">
                {signed && <BrowserVerify credentialUrl={credential} keysUrl="/.well-known/open-pass-keys.json" />}
              </div>
            )}
          </div>
        </div>

        <section className="mt-16" aria-labelledby="evidence">
          <h2 id="evidence" className="text-3xl">{pulls.length === 1 ? t("The pull request") : t("The {n} pull requests", { n: pulls.length })}</h2>
          <ul className="mt-5 divide-y divide-line border-y border-line bg-card/50">
            {pulls.map((p) => {
              const row = (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold [overflow-wrap:anywhere]">{p.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-soft">
                      {[`#${p.number}`, t.day(p.mergedAt), ...(p.mergedBy ? [t("merged by @{login}", { login: p.mergedBy })] : [])].join(", ")}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[13px]">
                    <span className="text-good">+{p.additions}</span> <span className="text-bad">−{p.deletions}</span>
                  </span>
                </>
              );
              const cls = "flex items-center gap-6 px-3 py-3.5 sm:px-5";
              return (
                <li key={p.number}>
                  {demo ? <div className={cls}>{row}</div> : <a href={p.url} target="_blank" rel="noopener noreferrer" className={`${cls} transition-colors hover:bg-card`}>{row}</a>}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-2">
          <div>
            <h2 className="font-semibold">{stamp ? t("Also from this project") : t("Stamps on this visa")}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {stamp && (
                <Link href={proofUrl(login, visa.repo)} className="w-[92px] transition-transform hover:scale-105">
                  <Shared id={visaId(login, visa.repo)}>
                    <img src={visaSrc(login, visa)} alt={t("The visa")} loading="lazy" className="w-full rounded-md shadow-md" />
                  </Shared>
                </Link>
              )}
              {visa.work.filter((w) => w !== stamp).map((w) => (
                <Link key={w.kind} href={proofUrl(login, visa.repo, w.kind)} className="w-[124px] transition-transform hover:scale-105">
                  <Shared id={stampId(login, visa.repo, w.kind)}>
                    <img src={stampSrc(login, visa.repo, w)} alt={t("{name} stamp, {n} merged", { name: t(design.stamps[w.kind].name), n: w.count })} loading="lazy" className={`w-full ${w.level === 4 ? "" : "ink loose-ink"}`} />
                  </Shared>
                </Link>
              ))}
            </div>
          </div>
          {stamp && (
            <div className="min-w-0">
              <h2 className="mb-3 font-semibold">{t("Put it in a README")}</h2>
              <div className="flex items-center gap-5">
                <img src={badge} alt={t("{name} badge from {repo}: {what}", { name: t(RANKS[rankFor(stamp.count)].name), repo: visa.repo, what: forWhat(t, stamp.kind, stamp.count) })} loading="lazy" className="w-[132px] shrink-0" />
                <div className="min-w-0 flex-1"><CopyField value={`[![${upper(forWhat(EN, stamp.kind, stamp.count))} in ${visa.repo}](${appUrl()}${badge})](${page})`} /></div>
              </div>
              <p className="mt-3 text-sm text-ink-soft">
                {t("Prefer the stamp, or the whole passport?")} <Link href={`/@${login}/embed`} className="font-semibold text-ink underline underline-offset-4">{t("See every option")}</Link>
                {credential && <> <a href={credential} className="font-semibold text-ink underline underline-offset-4">{t("Download the signed record")}</a></>}
              </p>
            </div>
          )}
        </section>
      </main>
    </Shell>
  );
}
