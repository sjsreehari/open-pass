"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LiveCount } from "@/components/LiveCount";
import { UsernameForm } from "@/components/UsernameForm";
import { TRAVEL_YEAR, type Trip } from "@/lib/travel/trip";
import { Runway } from "./Journey";
import { BoardingPass } from "./scenes";

/** The way in: type a name, or tear the sample pass to see what happens. */
export function Invite({ pass, festive, heading: H = "h2" }: { festive?: boolean; pass: Pick<Trip, "login" | "name" | "year" | "number" | "cloth" | "until">; heading?: "h1" | "h2" }) {
  const router = useRouter();
  return (
    <div className="tb-invite">
      <Runway />
      <div className="relative mx-auto grid max-w-6xl items-center gap-x-14 gap-y-12 px-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="min-w-0">
          <LiveCount dark className="mb-5" />
          <H className="text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[0.98] font-extrabold tracking-[-0.03em] text-balance">{`Travel Back ${TRAVEL_YEAR}`}</H>
          <p className="mt-4 mb-7 max-w-md text-lg leading-relaxed text-[#dcd9f5]">Your year in open source, flown again. Every project is a stop, every month a mountain, and you land with a picture of your whole year to share.</p>
          <div className="tb-invite-form"><UsernameForm to="travel-back" /></div>
        </div>
        <div className="grid min-w-0 place-items-center [container-type:inline-size]">
          <div className="tb-show">
          <Link href={`/@${pass.login}/travel-back#year`} className="tb-peek" aria-label="See the year card this sample trip ends with">
            <Image src={`/art/story-${festive ? "yule" : "year"}.webp`} alt="" width={480} height={853} priority sizes="300px" />
          </Link>
          <BoardingPass trip={pass} onBoard={() => router.push(`/@${pass.login}/travel-back`)} />
          </div>
          <p className="mt-6 text-[15px] text-[#dcd9f5]">Tear this sample pass to try it.</p>
        </div>
      </div>
    </div>
  );
}
