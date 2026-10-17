"use client";

import React from "react";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export const LeaderboardWindow: React.FC = () => {
  const topIssuers = [
    { rank: "01", name: "facebook/react", count: "14.2K", percentage: 95 },
    { rank: "02", name: "vercel/next.js", count: "11.8K", percentage: 80 },
    { rank: "03", name: "tailwindlabs/tailwindcss", count: "8.4K", percentage: 65 },
    { rank: "04", name: "prisma/prisma", count: "5.6K", percentage: 48 },
    { rank: "05", name: "shadcn/ui", count: "4.9K", percentage: 38 },
  ];

  return (
    <Window
      title="TOP ISSUERS"
      id="top-issuers-window"
      className="w-full bg-paper text-ink shadow-brutal-lg"
      bodyBg="bg-paper"
      headerBg="bg-paper text-ink"
      headerActions={
        <span className="font-mono text-[10px] font-bold text-ink uppercase">
          ALL TIME ▾
        </span>
      }
    >
      <div className="space-y-2.5">
        {topIssuers.map((item) => (
          <div
            key={item.rank}
            className="flex items-center gap-3 p-2 border border-ink bg-white shadow-brutal-sm font-mono text-xs"
          >
            <span className="font-black text-ink w-6 shrink-0">{item.rank}</span>
            <div className="w-5 h-5 bg-ink text-hazard font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
              ❖
            </div>
            <span className="font-bold text-ink truncate flex-1">{item.name}</span>
            <div className="w-24 sm:w-32 bg-paper border border-ink h-2.5 overflow-hidden shrink-0">
              <div
                className="bg-primary h-full"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            <span className="font-black text-ink w-12 text-right shrink-0">
              {item.count}
            </span>
          </div>
        ))}
      </div>
    </Window>
  );
};

export const CtaWindow: React.FC = () => {
  return (
    <Window
      title="HALLMARK NETWORK"
      id="cta-window"
      className="w-full bg-primary text-paper shadow-brutal-xl border-3 border-ink"
      bodyBg="bg-primary text-paper"
      headerBg="bg-ink text-paper"
    >
      <div className="p-4 sm:p-6 text-center space-y-4 flex flex-col items-center justify-center min-h-[220px]">
        <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold uppercase text-paper tracking-wide leading-tight">
          SKILLS TRAVEL FURTHER WITH PROOF.
        </h3>
        <p className="font-mono text-xs sm:text-sm text-paper/90 max-w-md uppercase tracking-wider">
          Earn. Verify. Share. Open verifiable credentials for a more credible developer future.
        </p>
        <Link href="/dashboard" className="pt-2">
          <Button variant="hazard" size="lg">
            GET STARTED →
          </Button>
        </Link>
      </div>
    </Window>
  );
};

export default LeaderboardWindow;
