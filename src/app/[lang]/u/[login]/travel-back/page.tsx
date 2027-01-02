import { Heartbeat } from "@/components/LiveCount";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { Notice, Shell } from "@/components/SiteChrome";
import { Journey, Runway } from "@/components/travel/Journey";
import { BoardingPass } from "@/components/travel/scenes";
import { YearOnly } from "@/components/travel/YearOnly";
import { YearPicker } from "@/components/travel/YearPicker";
import { UsernameForm } from "@/components/UsernameForm";
import { isValidLogin } from "@/lib/config";
import { coverStyle } from "@/lib/cover";
import { GitHubError } from "@/lib/github";
import { passportNumber } from "@/lib/mrz";
import { loadTrip, tripYears } from "@/lib/travel/load";
import { firstSun } from "@/lib/travel/looks";
import { readYear, TRAVEL_YEAR, tripPath, yearPart } from "@/lib/travel/trip";
import { pageMeta } from "@/lib/seo";
import { isDemo } from "@/lib/demo";

/** `year` is there on /@ada/travel-back/2025, which is this page too. */
type Props = { params: Promise<{ lang: string; login: string; year?: string }> };
const asYear = (v?: string) => (v === undefined ? TRAVEL_YEAR : readYear(v));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login, year: y } = await params, year = asYear(y);
  if (!isValidLogin(login) || !year) return {};
  // the year card needs GitHub's graph and the ticket needs a trip; the passport is always there
  const { flew, own } = await loadTrip(login, year).then((r) => ({ flew: !!r.trip, own: !!r.own }), () => ({ flew: false, own: false }));
  return pageMeta({
    title: `@${login}'s Travel Back ${year}`,
    description: own && !flew ? `@${login}'s ${year} on GitHub, every day of it in one picture.` : `@${login}'s year in open source as a trip: every project that merged their pull requests in ${year}, stop by stop.`,
    path: tripPath(login, year),
    image: own ? `/travel-back/${login}${yearPart(year)}/card/year-${firstSun()}/linkedin.png` : flew ? `/share/${login}/travel-back${yearPart(year)}/ticket/linkedin.png` : `/og/passport/${login}`,
    index: flew && !isDemo(login),
  });
}

export default async function TravelBackPage({ params }: Props) {
  const { login: asked, year: y } = await params, year = asYear(y);
  if (!isValidLogin(asked) || !year) notFound();

  let found, years: number[];
  try {
    // the trip can do without the picker
    [found, years] = await Promise.all([loadTrip(asked, year), tripYears(asked).catch(() => [])]);
  } catch (e) {
    const known = e instanceof GitHubError, missing = known && e.code === "not_found";
    return (
      <Shell>
        <Notice title={missing ? `There's no @${asked} on GitHub` : "We couldn't read GitHub"} body={missing ? "Check the spelling and try again." : known ? e.message : "Try again in a minute."}>
          <UsernameForm size="md" to="travel-back" />
        </Notice>
      </Shell>
    );
  }
  const { login, trip, own } = found;
  if (trip) return <><Heartbeat /><Journey key={`${login}${year}`} trip={trip} years={years} /></>;
  if (own) return <><Heartbeat /><YearOnly key={`${login}${year}`} own={own} years={years} /></>;

  const now = year === TRAVEL_YEAR;
  return (
    <main className="tb is-dark" style={{ background: "radial-gradient(120% 60% at 50% 112%, #ff8f5e 0%, #b34a7c 26%, transparent 62%), linear-gradient(#11134a, #1d1b63 60%, #3b2470)" }}>
      <Runway />
      <div className="tb-layout">
        <div className="tb-words">
          <h1 className="tb-title">{`No flights in ${year}${now ? " yet" : ""}`}</h1>
          <p className="tb-sub">{now ? `Nobody else's project has merged a pull request from @${login} this year. The ticket stays open, and the first merge starts the trip.` : `Nobody else's project merged a pull request from @${login} that year.`}</p>
          <YearPicker login={login} year={year} years={years} />
          <div className="tb-actions">
            <Link href={`/@${login}`} className="tb-btn">Open the passport</Link>
            <Link href="/@demo/travel-back" className="tb-btn is-quiet">See a sample trip</Link>
          </div>
        </div>
        <div className="tb-stage">
          <div className="grid size-full place-items-center">
            <BoardingPass empty trip={{ login, name: login, year, number: passportNumber(login), cloth: coverStyle(login).cloth, until: `${year}-12-31` }} />
          </div>
        </div>
      </div>
    </main>
  );
}
