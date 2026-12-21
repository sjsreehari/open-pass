import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeStudio, type StudioBadge } from "@/components/badges/BadgeStudio";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { badgesFor } from "@/lib/badge/data";
import { badgeSvg } from "@/lib/badge/pins";
import { appUrl, isValidLogin } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import { GitHubError } from "@/lib/github";

type Props = { params: Promise<{ login: string }>; searchParams: Promise<{ badge?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { login } = await params;
  const { badge } = await searchParams;
  if (!isValidLogin(login)) return {};
  const kind = typeof badge === "string" && /^[a-z]{2,12}$/.test(badge) ? badge : null;
  const image = `/og/badge/${login}/${kind ?? "all"}`;
  const title = `@${login}'s open source badges`;
  return {
    title,
    description: "Badges for merged pull requests, projects, reviews and more, checked against GitHub.",
    openGraph: { title, images: [image] },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}

export default async function BadgesPage({ params, searchParams }: Props) {
  const { login } = await params;
  const { badge } = await searchParams;
  if (!isValidLogin(login)) notFound();

  let entries;
  try {
    entries = await badgesFor(login);
  } catch (e) {
    if (e instanceof GitHubError && e.code === "not_found") notFound();
    return (
      <Shell>
        <p className="text-lg text-ink">{e instanceof GitHubError ? e.message : "Couldn't read GitHub. Try again in a minute."}</p>
      </Shell>
    );
  }

  const badges: StudioBadge[] = entries.map((b) => ({
    kind: b.kind,
    title: b.title,
    value: b.value,
    label: b.label,
    sentence: b.sentence,
    how: b.how,
    earned: b.earned,
    level: b.level,
    next: b.next,
    svg: badgeSvg(b, { embed: false, size: 240 }).replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"'),
  }));
  const count = badges.filter((b) => b.earned).length;

  return (
    <Shell>
      {isDemo(login) && (
        <p className="mb-6 rounded-2xl bg-[#fff3c4] px-4 py-3 text-sm text-ink">
          This is a demo with made-up projects. Its badges can be shared to try things out, but they don&apos;t verify.
        </p>
      )}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            {count ? `${count} of 7 badges earned` : "No badges yet"}
          </h1>
          <p className="mt-2 max-w-xl text-[17px] text-[#4b5070]">
            Stamps live in your passport. Badges show what you&apos;ve achieved, with real numbers anyone can check on GitHub. Put them on your README, LinkedIn and feed.
          </p>
        </div>
        <Link href={`/@${login}`} className="text-[15px] font-semibold text-cover underline-offset-4 hover:underline">
          Back to the passport
        </Link>
      </div>
      <BadgeStudio login={login} base={appUrl()} badges={badges} initial={typeof badge === "string" ? badge : undefined} />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="visa-paper min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-10 sm:py-14">{children}</main>
      <SiteFooter />
    </div>
  );
}
