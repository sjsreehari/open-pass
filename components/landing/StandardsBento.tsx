"use client";

import React from "react";
import { Window } from "@/components/ui/Window";

export const StandardsBento: React.FC = () => {
  const standards = [
    {
      code: "W3C",
      name: "W3C",
      desc: "Verifiable Credentials 2.0",
      badgeColor: "bg-primary text-paper",
    },
    {
      code: "OB3",
      name: "OPEN BADGES 3.0",
      desc: "Interoperable Digital Credentials",
      badgeColor: "bg-hazard text-ink",
    },
    {
      code: "ED25519",
      name: "ED25519",
      desc: "Strong Cryptographic Signatures",
      badgeColor: "bg-ink text-paper",
    },
    {
      code: "JCS",
      name: "JCS (RFC 8785)",
      desc: "Deterministic JSON Canonicalization",
      badgeColor: "bg-status-verified text-ink",
    },
  ];

  return (
    <Window
      title="STANDARDS & PROTOCOLS"
      id="standards-bento-window"
      className="w-full bg-paper text-ink shadow-brutal-lg"
      bodyBg="bg-paper"
      headerBg="bg-paper text-ink"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {standards.map((s) => (
          <div
            key={s.code}
            className="p-3 border-2 border-ink bg-white shadow-brutal-sm flex items-start gap-3"
          >
            <div
              className={`w-10 h-10 border-2 border-ink font-mono font-black text-xs flex items-center justify-center shrink-0 ${s.badgeColor}`}
            >
              {s.code.slice(0, 3)}
            </div>
            <div className="space-y-0.5">
              <div className="font-mono text-xs font-black uppercase text-ink">
                {s.name}
              </div>
              <div className="font-mono text-[10px] text-ink/75 leading-tight">
                {s.desc}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Window>
  );
};

export const WhyHallmarkBento: React.FC = () => {
  const points = [
    {
      tag: "01",
      title: "OPEN SOURCE",
      desc: "Community driven development with zero vendor lock-in.",
      icon: "⬡",
    },
    {
      tag: "02",
      title: "VERIFIABLE",
      desc: "Cryptographic proof, not unsubstantiated claims.",
      icon: "✓",
    },
    {
      tag: "03",
      title: "INTEROPERABLE",
      desc: "Works across wallets, LinkedIn, GitHub and resumes.",
      icon: "❖",
    },
    {
      tag: "04",
      title: "YOU OWN IT",
      desc: "Your credentials, your cryptographic sovereignty.",
      icon: "★",
    },
  ];

  return (
    <Window
      title="WHY HALLMARK?"
      id="why-hallmark-window"
      className="w-full bg-paper text-ink shadow-brutal-lg"
      bodyBg="bg-paper"
      headerBg="bg-paper text-ink"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {points.map((p) => (
          <div
            key={p.tag}
            className="p-3 border-2 border-ink bg-white shadow-brutal-sm space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="w-6 h-6 border border-ink bg-hazard text-ink font-mono font-black text-xs flex items-center justify-center">
                {p.icon}
              </span>
              <span className="font-mono text-[10px] text-ink/60 font-bold">
                {p.tag}
              </span>
            </div>
            <div className="font-mono text-xs font-black uppercase text-ink">
              {p.title}
            </div>
            <p className="font-mono text-[10px] text-ink/75 leading-tight">
              {p.desc}
            </p>
          </div>
        ))}
      </div>
    </Window>
  );
};

export default StandardsBento;
