import { Heartbeat } from "@/components/LiveCount";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { Notice, Shell } from "@/components/SiteChrome";
import { Journey, Runway } from "@/components/travel/Journey";
import { BoardingPass } from "@/components/travel/scenes";
import { YearOnly } from "@/components/travel/YearOnly";
import { UsernameForm } from "@/components/UsernameForm";
import { isValidLogin } from "@/lib/config";
import { coverStyle } from "@/lib/cover";
import { GitHubError } from "@/lib/github";
import { passportNumber } from "@/lib/mrz";
import { loadTrip } from "@/lib/travel/load";
import { firstSun } from "@/lib/travel/looks";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { pageMeta } from "@/lib/seo";
import { isDemo } from "@/lib/demo";

type Props = { params: Promise<{ lang: string; login: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login } = await params;
  if (!isValidLogin(login)) return {};
  // the year card needs GitHub's graph and the ticket needs a trip; the passport is always there
  const { flew, own } = await loadTrip(login).then((r) => ({ flew: !!r.trip, own: !!r.own }), () => ({ flew: false, own: false }));
  return pageMeta({
    title: `@${login}'s Travel Back ${TRAVEL_YEAR}`,
    description: own && !flew ? `@${login}'s ${TRAVEL_YEAR} on GitHub, every day of it in one picture.` : `@${login}'s year in open source as a trip: every project that merged their pull requests in ${TRAVEL_YEAR}, stop by stop.`,
    path: `/@${login}/travel-back`,
    image: own ? `/travel-back/${login}/card/year-${firstSun()}/linkedin.png` : flew ? `/share/${login}/travel-back/ticket/linkedin.png` : `/og/passport/${login}`,
    index: flew && !isDemo(login),
  });
}

export default async function TravelBackPage({ params }: Props) {
  const { login: asked } = await params;
  if (!isValidLogin(asked)) notFound();

  let found;
  try {
    found = await loadTrip(asked);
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
  if (trip) return <><Heartbeat /><Journey key={login} trip={trip} /></>;
  if (own) return <><Heartbeat /><YearOnly key={login} own={own} /></>;

  return (
    <main className="tb is-dark" style={{ background: "radial-gradient(120% 60% at 50% 112%, #ff8f5e 0%, #b34a7c 26%, transparent 62%), linear-gradient(#11134a, #1d1b63 60%, #3b2470)" }}>
      <Runway />
      <div className="tb-layout">
        <div className="tb-words">
          <h1 className="tb-title">{`No flights in ${TRAVEL_YEAR} yet`}</h1>
          <p className="tb-sub">{`Nobody else's project has merged a pull request from @${login} this year. The ticket stays open, and the first merge starts the trip.`}</p>
          <div className="tb-actions">
            <Link href={`/@${login}`} className="tb-btn">Open the passport</Link>
            <Link href="/@demo/travel-back" className="tb-btn is-quiet">See a sample trip</Link>
          </div>
        </div>
        <div className="tb-stage">
          <div className="grid size-full place-items-center">
            <BoardingPass empty trip={{ login, name: login, year: TRAVEL_YEAR, number: passportNumber(login), cloth: coverStyle(login).cloth, until: `${TRAVEL_YEAR}-12-31` }} />
          </div>
        </div>
      </div>
    </main>
  );
}
