"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { openIntro } from "@/components/Intro";
import { remember } from "@/components/mine";
import { play } from "@/components/sound";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { PLANE } from "@/lib/travel/world";

/**
 * The other way in from the first screen: a boarding pass for the year just gone.
 * With a name in the box above it goes straight to that person's trip.
 */
export function TripTicket({ login }: { login: string }) {
  const router = useRouter();
  const [torn, setTorn] = useState(false);
  const to = login ? `/@${login}/travel-back` : "/travel-back";

  function board(e: React.MouseEvent) {
    // a new tab or window is the browser's business
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (torn) return;
    setTorn(true);
    play("tear");
    setTimeout(() => {
      if (login) {
        remember(login);
        openIntro(login, "trip");
      }
      router.push(to);
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380);
    // whole again for anyone who comes back
    setTimeout(() => setTorn(false), 2600);
  }

  return (
    // no prefetching: every letter typed would ask GitHub about someone else
    <Link href={to} prefetch={false} onClick={board} className={`ticket ${torn ? "is-torn" : ""}`}>
      <span className="ticket-main">
        <strong>{`Your ${TRAVEL_YEAR} GitHub Wrapped`}</strong>
        <span>{login ? `Passenger @${login}` : <>Travel Back<span className="max-sm:hidden">: your year as a trip</span></>}</span>
      </span>
      <span className="ticket-stub">
        <svg viewBox="-13 -12 30 24" aria-hidden><path d={PLANE} fill="currentColor" /></svg>
        Board
      </span>
    </Link>
  );
}
