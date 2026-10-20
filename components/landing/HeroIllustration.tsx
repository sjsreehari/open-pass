"use client";

import React, { useState } from "react";

export const HeroIllustration: React.FC = () => {
  const [isTampered, setIsTampered] = useState(false);

  return (
    <div className="relative border-3 border-ink bg-paper p-5 sm:p-7 shadow-brutal-xl overflow-hidden select-none">
      {/* Top Window Bar */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-ink">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border-2 border-ink bg-hazard" />
          <span className="w-3 h-3 border-2 border-ink bg-paper" />
          <span className="w-3 h-3 border-2 border-ink bg-status-revoked" />
          <span className="font-mono text-xs font-black uppercase tracking-wider text-ink ml-2">
            HALLMARK CRYPTOGRAPHIC ENGINE
          </span>
        </div>

        {/* Interactive Mode Toggle */}
        <div className="flex items-center gap-1 bg-white border-2 border-ink p-0.5 shadow-brutal-sm">
          <button
            type="button"
            onClick={() => setIsTampered(false)}
            className={`px-2.5 py-1 font-mono text-[10px] font-black uppercase transition-all ${
              !isTampered
                ? "bg-status-verified text-ink shadow-brutal-sm"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            ✓ AUTHENTIC
          </button>
          <button
            type="button"
            onClick={() => setIsTampered(true)}
            className={`px-2.5 py-1 font-mono text-[10px] font-black uppercase transition-all ${
              isTampered
                ? "bg-status-revoked text-paper shadow-brutal-sm"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            ⚠ FORGED DATA
          </button>
        </div>
      </div>

      {/* Main Illustration Area */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] min-h-[300px] flex items-center justify-center bg-white border-2 border-ink p-4 crosshair-bg overflow-hidden">
        {/* Decorative Grid Lines & Blueprint Accents */}
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <div className="absolute top-3 left-3 font-mono text-[9px] text-ink font-bold">
            CANONICAL: RFC 8785
          </div>
          <div className="absolute top-3 right-3 font-mono text-[9px] text-ink font-bold">
            SUITE: ED25519-JCS-2022
          </div>
          <div className="absolute bottom-3 left-3 font-mono text-[9px] text-ink font-bold">
            TARGET: FACEBOOK/REACT
          </div>
          <div className="absolute bottom-3 right-3 font-mono text-[9px] text-ink font-bold">
            DID: KEY-ED25519:Z6MK...
          </div>
        </div>

        {/* SVG Illustration Container */}
        <svg
          viewBox="0 0 620 340"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full max-w-[560px]"
        >
          {/* DEFINITIONS & GRADIENTS */}
          <defs>
            {/* Holographic linear gradient */}
            <linearGradient id="goldSheen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF1DA" />
              <stop offset="35%" stopColor="#FFD600" />
              <stop offset="70%" stopColor="#FFA000" />
              <stop offset="100%" stopColor="#FFD600" />
            </linearGradient>

            <linearGradient id="forgedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF80AB" />
              <stop offset="50%" stopColor="#FF2E88" />
              <stop offset="100%" stopColor="#C2185B" />
            </linearGradient>

            {/* Pattern for Blueprint grid */}
            <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0C0C10" strokeWidth="0.5" strokeOpacity="0.08" />
            </pattern>
          </defs>

          {/* Background Grid Pattern */}
          <rect width="620" height="340" fill="url(#smallGrid)" />

          {/* ─── LEFT NODE: GITHUB PROOF EVENT ────────────────────────────── */}
          <g transform="translate(30, 70)">
            {/* Box shadow */}
            <rect x="6" y="6" width="160" height="180" fill="#0C0C10" />
            {/* Main Box */}
            <rect x="0" y="0" width="160" height="180" fill="#FFF1DA" stroke="#0C0C10" strokeWidth="3" />
            {/* Header bar */}
            <rect x="0" y="0" width="160" height="28" fill="#0C0C10" />
            <text x="12" y="18" fill="#FFD600" fontFamily="monospace" fontSize="10" fontWeight="900">
              GIT PROOF ARTIFACT
            </text>

            {/* Octocat / Git Branch Icon */}
            <g transform="translate(16, 42)">
              <rect x="0" y="0" width="28" height="28" fill="#2F3BFF" stroke="#0C0C10" strokeWidth="2" />
              <text x="14" y="20" textAnchor="middle" fill="#FFF1DA" fontFamily="monospace" fontSize="16" fontWeight="bold">
                ⑂
              </text>
            </g>

            <text x="52" y="54" fill="#0C0C10" fontFamily="monospace" fontSize="11" fontWeight="bold">
              PR #1488
            </text>
            <text x="52" y="66" fill="#0C0C10" opacity="0.7" fontFamily="monospace" fontSize="9">
              MERGED IN MAIN
            </text>

            {/* Mini Commit Details */}
            <g transform="translate(16, 85)">
              <rect x="0" y="0" width="128" height="36" fill="#FFFFFF" stroke="#0C0C10" strokeWidth="1.5" />
              <text x="8" y="15" fill="#0C0C10" fontFamily="monospace" fontSize="9" fontWeight="bold">
                REPO: facebook/react
              </text>
              <text x="8" y="27" fill={isTampered ? "#FF2E88" : "#0C0C10"} fontFamily="monospace" fontSize="9" fontWeight="bold">
                PRS: {isTampered ? "9,999 (FAKE!)" : "18 (CONFIRMED)"}
              </text>
            </g>

            {/* Author */}
            <g transform="translate(16, 132)">
              <text x="0" y="10" fill="#0C0C10" opacity="0.6" fontFamily="monospace" fontSize="8" fontWeight="bold">
                CLAIMANT:
              </text>
              <text x="0" y="24" fill="#0C0C10" fontFamily="monospace" fontSize="11" fontWeight="bold">
                {isTampered ? "impostor-007" : "octocat.eth"}
              </text>
            </g>

            {/* Pin out */}
            <circle cx="160" cy="90" r="5" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
          </g>

          {/* ─── CONNECTING DATA PIPE 1 ─────────────────────────────────────── */}
          <g>
            <line
              x1="195"
              y1="160"
              x2="255"
              y2="160"
              stroke="#0C0C10"
              strokeWidth="3"
              strokeDasharray={isTampered ? "4 4" : "none"}
            />
            {/* Animated data pulses */}
            {!isTampered ? (
              <circle cx="225" cy="160" r="4" fill="#2F3BFF">
                <animate
                  attributeName="cx"
                  values="195;255"
                  dur="1.2s"
                  repeatCount="indefinite"
                />
              </circle>
            ) : (
              <text x="225" y="152" textAnchor="middle" fill="#FF2E88" fontFamily="monospace" fontSize="12" fontWeight="bold">
                ✕
              </text>
            )}
          </g>

          {/* ─── CENTER NODE: CRYPTOGRAPHIC VAULT / SIGNER ──────────────────── */}
          <g transform="translate(255, 60)">
            {/* Shadow */}
            <polygon points="55,0 115,0 165,50 165,150 115,200 55,200 5,150 5,50" fill="#0C0C10" transform="translate(6,6)" />
            {/* Main Octagon */}
            <polygon
              points="55,0 115,0 165,50 165,150 115,200 55,200 5,150 5,50"
              fill={isTampered ? "#FFF0F5" : "#FFF1DA"}
              stroke="#0C0C10"
              strokeWidth="3"
            />

            {/* Inner Ring */}
            <circle cx="85" cy="100" r="54" fill="#0C0C10" />
            <circle cx="85" cy="100" r="48" fill={isTampered ? "#FF2E88" : "#2F3BFF"} stroke="#0C0C10" strokeWidth="2" />

            {/* Cryptographic Keyhole / Seal Icon */}
            <g transform="translate(67, 78)">
              {/* Key emblem */}
              <circle cx="18" cy="14" r="10" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
              <circle cx="18" cy="14" r="4" fill="#0C0C10" />
              <rect x="15" y="22" width="6" height="20" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
              <rect x="21" y="32" width="6" height="4" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
              <rect x="21" y="38" width="8" height="4" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
            </g>

            {/* Badge Banner */}
            <rect x="25" y="160" width="120" height="24" fill="#0C0C10" stroke="#0C0C10" strokeWidth="2" />
            <text x="85" y="176" textAnchor="middle" fill="#FFD600" fontFamily="monospace" fontSize="9" fontWeight="900" letterSpacing="1">
              ED25519 ENGINE
            </text>

            {/* Pin out */}
            <circle cx="165" cy="100" r="5" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
          </g>

          {/* ─── CONNECTING DATA PIPE 2 ─────────────────────────────────────── */}
          <g>
            <line
              x1="425"
              y1="160"
              x2="475"
              y2="160"
              stroke="#0C0C10"
              strokeWidth="3"
              strokeDasharray={isTampered ? "4 4" : "none"}
            />
            {!isTampered ? (
              <circle cx="450" cy="160" r="4" fill="#00E58F">
                <animate
                  attributeName="cx"
                  values="425;475"
                  dur="1.2s"
                  repeatCount="indefinite"
                />
              </circle>
            ) : (
              <text x="450" y="152" textAnchor="middle" fill="#FF2E88" fontFamily="monospace" fontSize="12" fontWeight="bold">
                ⚡
              </text>
            )}
          </g>

          {/* ─── RIGHT NODE: FINAL VERIFIABLE BADGE ─────────────────────────── */}
          <g transform="translate(470, 65)">
            {/* Box shadow */}
            <rect x="6" y="6" width="130" height="190" fill="#0C0C10" />
            {/* Card Body */}
            <rect
              x="0"
              y="0"
              width="130"
              height="190"
              fill={isTampered ? "#FFF1DA" : "#0C0C10"}
              stroke="#0C0C10"
              strokeWidth="3"
            />

            {/* Hexagonal Badge Preview */}
            <g transform="translate(20, 20)">
              <polygon
                points="45,4 85,26 85,74 45,96 5,74 5,26"
                fill={isTampered ? "url(#forgedGradient)" : "url(#goldSheen)"}
                stroke={isTampered ? "#FF2E88" : "#0C0C10"}
                strokeWidth="3"
              />
              <polygon
                points="45,12 77,30 77,70 45,88 13,70 13,30"
                fill={isTampered ? "#16161E" : "#0C0C10"}
                stroke={isTampered ? "#FF2E88" : "#FFD600"}
                strokeWidth="1.5"
              />
              {/* Emblem icon */}
              <text
                x="45"
                y="56"
                textAnchor="middle"
                fill={isTampered ? "#FF2E88" : "#FFD600"}
                fontFamily="monospace"
                fontSize="22"
                fontWeight="900"
              >
                {isTampered ? "✕" : "</>"}
              </text>
            </g>

            {/* Badge Title */}
            <text
              x="65"
              y="136"
              textAnchor="middle"
              fill={isTampered ? "#0C0C10" : "#FFF1DA"}
              fontFamily="monospace"
              fontSize="10"
              fontWeight="900"
            >
              {isTampered ? "FORGED BADGE" : "GOLD CONTRIBUTOR"}
            </text>
            <text
              x="65"
              y="148"
              textAnchor="middle"
              fill={isTampered ? "#FF2E88" : "#FFD600"}
              fontFamily="monospace"
              fontSize="8"
              fontWeight="bold"
            >
              {isTampered ? "INVALID SIGNATURE" : "W3C VC 2.0 VALID"}
            </text>

            {/* Verification Status Pill */}
            <rect
              x="12"
              y="158"
              width="106"
              height="20"
              fill={isTampered ? "#FF2E88" : "#00E58F"}
              stroke="#0C0C10"
              strokeWidth="1.5"
            />
            <text
              x="65"
              y="172"
              textAnchor="middle"
              fill={isTampered ? "#FFF1DA" : "#0C0C10"}
              fontFamily="monospace"
              fontSize="9"
              fontWeight="900"
              letterSpacing="0.5"
            >
              {isTampered ? "FAILED CRYPTO" : "VERIFIED PROOF"}
            </text>
          </g>

          {/* ─── STAMP OVERLAY ANIMATION ──────────────────────────────────── */}
          <g transform="translate(195, 235)">
            {!isTampered ? (
              <g className="animate-stamp">
                <rect
                  x="0"
                  y="0"
                  width="230"
                  height="44"
                  fill="#00E58F"
                  stroke="#0C0C10"
                  strokeWidth="3.5"
                  transform="rotate(-3)"
                  filter="drop-shadow(3px 3px 0px #0C0C10)"
                />
                <text
                  x="115"
                  y="27"
                  textAnchor="middle"
                  fill="#0C0C10"
                  fontFamily="monospace"
                  fontSize="13"
                  fontWeight="900"
                  letterSpacing="1"
                  transform="rotate(-3)"
                >
                  ✓ PROOF VERIFIED
                </text>
                <text
                  x="115"
                  y="38"
                  textAnchor="middle"
                  fill="#0C0C10"
                  fontFamily="monospace"
                  fontSize="7.5"
                  fontWeight="bold"
                  transform="rotate(-3)"
                >
                  ED25519 SIGNATURE MATCHES RFC 8785 HASH
                </text>
              </g>
            ) : (
              <g className="animate-stamp">
                <rect
                  x="0"
                  y="0"
                  width="240"
                  height="44"
                  fill="#FF2E88"
                  stroke="#0C0C10"
                  strokeWidth="3.5"
                  transform="rotate(2)"
                  filter="drop-shadow(3px 3px 0px #0C0C10)"
                />
                <text
                  x="120"
                  y="27"
                  textAnchor="middle"
                  fill="#FFF1DA"
                  fontFamily="monospace"
                  fontSize="13"
                  fontWeight="900"
                  letterSpacing="1"
                  transform="rotate(2)"
                >
                  ✕ TAMPER DETECTED
                </text>
                <text
                  x="120"
                  y="38"
                  textAnchor="middle"
                  fill="#FFF1DA"
                  fontFamily="monospace"
                  fontSize="7.5"
                  fontWeight="bold"
                  transform="rotate(2)"
                >
                  PIXELS LOOK IDENTICAL — CRYPTO PROOF FAILED
                </text>
              </g>
            )}
          </g>
        </svg>
      </div>

      {/* Bottom Explainer Note */}
      <div className="mt-4 pt-3 border-t-2 border-ink flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-ink">
            {isTampered ? "⚠ LESSON:" : "💡 HOW IT WORKS:"}
          </span>
          <span className="text-ink/80 text-[11px]">
            {isTampered
              ? "Anyone can forge a PNG image, but no one can forge an Ed25519 signature."
              : "Credentials are mathematically bound to your identity. Verified in public without trust."}
          </span>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-wider text-primary border border-ink bg-white px-2 py-0.5 shrink-0">
          ZERO VENDOR LOCK-IN
        </span>
      </div>
    </div>
  );
};

export default HeroIllustration;
