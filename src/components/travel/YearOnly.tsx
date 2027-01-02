"use client";

import Link from "@/components/Link";
import { useRef } from "react";
import { useVisitor } from "@/components/mine";
import { ShareSheet } from "@/components/ShareSheet";
import type { YearOf } from "@/lib/travel/year-card";
import { many, tripPath, yearPart } from "@/lib/travel/trip";
import { SUN } from "@/lib/travel/looks";
import { yearText } from "./scenes";
import { YearPicker } from "./YearPicker";
import { HeatField, SunSwatches, sunVars, useSun, YearSun } from "./YearSun";
import "./travel.css";

/** For someone nobody has merged yet this year: no trip, but still a year worth a picture. */
export function YearOnly({ own, years }: { own: YearOf; years: number[] }) {
  const { login, year, until, activity, landed } = own, sun = useSun(), field = useRef<HTMLCanvasElement>(null), visitor = useVisitor(login);
  return (
    <main className="tb is-dark" style={{ ...sunVars(sun), backgroundColor: SUN[sun].bg }}>
      <HeatField field={field} />
      <div className="tb-layout">
        <div className="tb-words">
          <h1 className="tb-title">{`${many(activity.total, "contribution")} in ${year}`}</h1>
          <p className="tb-sub">Every ray is a day. Spin the sun, tap a month, or tap the middle to fly the year again.</p>
          <YearPicker login={login} year={year} years={years} />
          <div className="tb-suns"><SunSwatches /></div>
          <div className="tb-actions">
            {visitor && <Link href="/travel-back" className="tb-btn">Make yours</Link>}
            <ShareSheet label="Share this year" className={`tb-btn ${visitor ? "is-quiet" : ""}`} item={{ image: `/travel-back/${login}${yearPart(year)}/card/year-${sun}`, url: typeof window === "undefined" ? "" : `${window.location.origin}${tripPath(login, year)}`, text: yearText(own), name: `travel-back-${year}-${login}-year` }} />
            {!visitor && <Link href={`/@${login}`} className="tb-btn is-quiet">Open the passport</Link>}
          </div>
        </div>
        <div className="tb-stage"><YearSun year={year} until={until} activity={activity} landed={landed} field={field} /></div>
      </div>
    </main>
  );
}
