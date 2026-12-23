"use client";

import Link from "next/link";
import { ShareSheet } from "@/components/ShareSheet";
import type { YearOf } from "@/lib/travel/year-card";
import { many } from "@/lib/travel/trip";
import { DUSK, yearText } from "./scenes";
import { YearSun } from "./YearSun";
import "./travel.css";

/** For someone nobody has merged yet this year: no trip, but still a year worth a picture. */
export function YearOnly({ own }: { own: YearOf }) {
  const { login, year, until, activity } = own;
  return (
    <main className="tb is-dark" style={{ background: DUSK }}>
      <div className="tb-layout">
        <div className="tb-words">
          <h1 className="tb-title">{`${many(activity.total, "contribution")} in ${year}`}</h1>
          <p className="tb-sub">{`Nobody else's project has merged a pull request from @${login} this year, so there's no trip yet. The year still makes a picture.`}</p>
          <div className="tb-actions">
            <ShareSheet label="Share this year" className="tb-btn" item={{ image: `/travel-back/${login}/card/year-night`, url: typeof window === "undefined" ? "" : `${window.location.origin}/@${login}/travel-back`, text: yearText(own), name: `travel-back-${year}-${login}-year` }} />
            <Link href={`/@${login}`} className="tb-btn is-quiet">Open the passport</Link>
          </div>
        </div>
        <div className="tb-stage"><YearSun year={year} until={until} activity={activity} /></div>
      </div>
    </main>
  );
}
