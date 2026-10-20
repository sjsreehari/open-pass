"use client";

import React from "react";

/**
 * Illustration 1: Git Proof Engine
 * Shows git branches, merged pull request, commit hash and claimant identity
 */
export const GitProofIllustration: React.FC = () => {
  return (
    <div className="w-full aspect-[4/3] bg-white border-2 border-ink flex items-center justify-center p-3 relative overflow-hidden crosshair-bg">
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-h-[180px]"
      >
        {/* Terminal Header */}
        <g transform="translate(15, 12)">
          <rect x="0" y="0" width="250" height="20" fill="#0C0C10" />
          <circle cx="10" cy="10" r="3" fill="#FFD600" />
          <circle cx="20" cy="10" r="3" fill="#FFF1DA" />
          <circle cx="30" cy="10" r="3" fill="#FF2E88" />
          <text x="45" y="14" fill="#FFF1DA" fontFamily="monospace" fontSize="8" fontWeight="bold">
            git log --oneline --graph
          </text>
        </g>

        {/* Terminal Screen Body */}
        <g transform="translate(15, 32)">
          <rect x="0" y="0" width="250" height="152" fill="#FFF1DA" stroke="#0C0C10" strokeWidth="2" />

          {/* Git Branch Tree Graphic */}
          <g transform="translate(25, 20)">
            {/* Main branch line */}
            <line x1="12" y1="10" x2="12" y2="105" stroke="#0C0C10" strokeWidth="2.5" />
            {/* Feature branch line */}
            <path
              d="M 12 35 C 35 35, 35 55, 35 70 C 35 85, 12 85, 12 85"
              fill="none"
              stroke="#2F3BFF"
              strokeWidth="2.5"
            />

            {/* Commits Nodes */}
            <circle cx="12" cy="15" r="5" fill="#0C0C10" />
            <circle cx="12" cy="35" r="5" fill="#0C0C10" />
            <circle cx="35" cy="55" r="6" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
            <circle cx="35" cy="70" r="6" fill="#FFD600" stroke="#0C0C10" strokeWidth="2" />
            <circle cx="12" cy="85" r="7" fill="#00E58F" stroke="#0C0C10" strokeWidth="2.5" />
            <circle cx="12" cy="105" r="5" fill="#0C0C10" />

            {/* Commit Label Cards */}
            <g transform="translate(55, 10)">
              <rect x="0" y="0" width="135" height="22" fill="#FFFFFF" stroke="#0C0C10" strokeWidth="1.5" />
              <text x="6" y="14" fill="#0C0C10" fontFamily="monospace" fontSize="8" fontWeight="bold">
                f8a92b1 chore: bump deps
              </text>
            </g>

            <g transform="translate(55, 42)">
              <rect x="0" y="0" width="135" height="26" fill="#FFFFFF" stroke="#0C0C10" strokeWidth="1.5" />
              <text x="6" y="12" fill="#2F3BFF" fontFamily="monospace" fontSize="8" fontWeight="bold">
                PR #1488 (feat: fast JCS)
              </text>
              <text x="6" y="21" fill="#0C0C10" opacity="0.7" fontFamily="monospace" fontSize="7">
                author: @octocat
              </text>
            </g>

            <g transform="translate(55, 78)">
              <rect x="0" y="0" width="135" height="26" fill="#00E58F" stroke="#0C0C10" strokeWidth="2" />
              <text x="6" y="13" fill="#0C0C10" fontFamily="monospace" fontSize="8" fontWeight="900">
                ✓ MERGED TO MAIN
              </text>
              <text x="6" y="22" fill="#0C0C10" fontFamily="monospace" fontSize="7" fontWeight="bold">
                18 PRs / 6 reviews verified
              </text>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};

/**
 * Illustration 2: Cryptographic Signing Engine
 * Shows Ed25519 key signing canonical JSON payload
 */
export const CryptographicSigningIllustration: React.FC = () => {
  return (
    <div className="w-full aspect-[4/3] bg-white border-2 border-ink flex items-center justify-center p-3 relative overflow-hidden crosshair-bg">
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-h-[180px]"
      >
        {/* Background Canonical Document */}
        <g transform="translate(20, 20)">
          {/* Shadow */}
          <rect x="4" y="4" width="125" height="155" fill="#0C0C10" />
          <rect x="0" y="0" width="125" height="155" fill="#FFF1DA" stroke="#0C0C10" strokeWidth="2" />

          {/* Doc Header */}
          <rect x="0" y="0" width="125" height="18" fill="#0C0C10" />
          <text x="8" y="12" fill="#FFD600" fontFamily="monospace" fontSize="7.5" fontWeight="bold">
            RFC 8785 CANONICAL
          </text>

          {/* Code Lines */}
          <g transform="translate(8, 26)">
            <text x="0" y="10" fill="#2F3BFF" fontFamily="monospace" fontSize="7" fontWeight="bold">
              &#123; &quot;@context&quot;: &quot;vc/v2&quot;,
            </text>
            <text x="0" y="22" fill="#0C0C10" fontFamily="monospace" fontSize="7">
              &quot;issuer&quot;: &quot;hallmark.dev&quot;,
            </text>
            <text x="0" y="34" fill="#0C0C10" fontFamily="monospace" fontSize="7">
              &quot;subject&quot;: &#123;
            </text>
            <text x="8" y="46" fill="#0C0C10" fontFamily="monospace" fontSize="7">
              &quot;login&quot;: &quot;octocat&quot;,
            </text>
            <text x="8" y="58" fill="#00E58F" fontFamily="monospace" fontSize="7" fontWeight="bold">
              &quot;tier&quot;: &quot;gold&quot;
            </text>
            <text x="0" y="70" fill="#0C0C10" fontFamily="monospace" fontSize="7">
              &#125;,
            </text>
            <text x="0" y="82" fill="#FF2E88" fontFamily="monospace" fontSize="7" fontWeight="bold">
              &quot;proof&quot;: &#123;
            </text>
            <text x="8" y="94" fill="#0C0C10" opacity="0.7" fontFamily="monospace" fontSize="6.5">
              &quot;type&quot;: &quot;Ed25519&quot;
            </text>
            <text x="0" y="106" fill="#0C0C10" fontFamily="monospace" fontSize="7">
              &#125; &#125;
            </text>
          </g>
        </g>

        {/* Cryptographic Key Stamp Mechanism */}
        <g transform="translate(135, 35)">
          {/* Shadow */}
          <circle cx="64" cy="64" r="52" fill="#0C0C10" transform="translate(4,4)" />
          {/* Main Stamp Circle */}
          <circle cx="64" cy="64" r="52" fill="#2F3BFF" stroke="#0C0C10" strokeWidth="2.5" />
          <circle cx="64" cy="64" r="44" fill="#0C0C10" />
          <circle cx="64" cy="64" r="41" fill="#FFD600" stroke="#0C0C10" strokeWidth="1.5" />

          {/* Central Cryptographic Key */}
          <g transform="translate(48, 44)">
            <circle cx="16" cy="14" r="10" fill="#0C0C10" />
            <circle cx="16" cy="14" r="5" fill="#FFD600" />
            <rect x="13.5" y="22" width="5" height="20" fill="#0C0C10" />
            <rect x="18.5" y="32" width="6" height="3" fill="#0C0C10" />
            <rect x="18.5" y="38" width="8" height="3" fill="#0C0C10" />
          </g>

          {/* Stamped Ribbon Badge */}
          <g transform="translate(12, 105)">
            <rect x="0" y="0" width="104" height="22" fill="#00E58F" stroke="#0C0C10" strokeWidth="2" />
            <text x="52" y="15" textAnchor="middle" fill="#0C0C10" fontFamily="monospace" fontSize="8.5" fontWeight="900" letterSpacing="0.5">
              ED25519 SIGNED ✓
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/**
 * Illustration 3: Universal Portable Proof
 * Shows badge portable across GitHub, portfolio, resumes, and wallets
 */
export const UniversalProofIllustration: React.FC = () => {
  return (
    <div className="w-full aspect-[4/3] bg-white border-2 border-ink flex items-center justify-center p-3 relative overflow-hidden crosshair-bg">
      <svg
        viewBox="0 0 280 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-h-[180px]"
      >
        {/* Central Sovereign Badge */}
        <g transform="translate(85, 20)">
          {/* Shadow */}
          <polygon
            points="55,5 98,28 98,82 55,105 12,82 12,28"
            fill="#0C0C10"
            transform="translate(4,4)"
          />
          {/* Hexagon Body */}
          <polygon
            points="55,5 98,28 98,82 55,105 12,82 12,28"
            fill="#FFD600"
            stroke="#0C0C10"
            strokeWidth="3"
          />
          <polygon
            points="55,14 89,33 89,77 55,96 21,77 21,33"
            fill="#0C0C10"
            stroke="#FFF1DA"
            strokeWidth="1.5"
          />

          {/* Code Symbol */}
          <text
            x="55"
            y="62"
            textAnchor="middle"
            fill="#FFD600"
            fontFamily="monospace"
            fontSize="24"
            fontWeight="900"
          >
            &lt;/&gt;
          </text>
        </g>

        {/* Floating Target 1: GitHub Profile README */}
        <g transform="translate(12, 115)">
          <rect x="3" y="3" width="76" height="58" fill="#0C0C10" />
          <rect x="0" y="0" width="76" height="58" fill="#FFF1DA" stroke="#0C0C10" strokeWidth="2" />
          <rect x="0" y="0" width="76" height="14" fill="#0C0C10" />
          <text x="6" y="10" fill="#FFF1DA" fontFamily="monospace" fontSize="6.5" fontWeight="bold">
            GITHUB README
          </text>
          <g transform="translate(6, 20)">
            <rect x="0" y="0" width="64" height="12" fill="#2F3BFF" />
            <text x="32" y="9" textAnchor="middle" fill="#FFF1DA" fontFamily="monospace" fontSize="6" fontWeight="bold">
              ![Badge](url)
            </text>
            <rect x="0" y="16" width="48" height="5" fill="#0C0C10" opacity="0.3" />
            <rect x="0" y="24" width="56" height="5" fill="#0C0C10" opacity="0.3" />
          </g>
        </g>

        {/* Floating Target 2: Web3 / Decentralized Identity Wallet */}
        <g transform="translate(102, 135)">
          <rect x="3" y="3" width="76" height="48" fill="#0C0C10" />
          <rect x="0" y="0" width="76" height="48" fill="#FFFFFF" stroke="#0C0C10" strokeWidth="2" />
          <rect x="0" y="0" width="76" height="14" fill="#0C0C10" />
          <text x="6" y="10" fill="#FFD600" fontFamily="monospace" fontSize="6.5" fontWeight="bold">
            W3C VC WALLET
          </text>
          <g transform="translate(6, 20)">
            <text x="0" y="9" fill="#0C0C10" fontFamily="monospace" fontSize="6.5" fontWeight="bold">
              DID:KEY HOLDER
            </text>
            <rect x="0" y="14" width="64" height="10" fill="#00E58F" stroke="#0C0C10" strokeWidth="1" />
            <text x="32" y="21" textAnchor="middle" fill="#0C0C10" fontFamily="monospace" fontSize="6" fontWeight="bold">
              VERIFIED 100%
            </text>
          </g>
        </g>

        {/* Floating Target 3: Resume / LinkedIn */}
        <g transform="translate(192, 115)">
          <rect x="3" y="3" width="76" height="58" fill="#0C0C10" />
          <rect x="0" y="0" width="76" height="58" fill="#FFF1DA" stroke="#0C0C10" strokeWidth="2" />
          <rect x="0" y="0" width="76" height="14" fill="#0C0C10" />
          <text x="6" y="10" fill="#FFF1DA" fontFamily="monospace" fontSize="6.5" fontWeight="bold">
            RESUME / LINKEDIN
          </text>
          <g transform="translate(6, 20)">
            <text x="0" y="8" fill="#0C0C10" fontFamily="monospace" fontSize="6" fontWeight="bold">
              Open Badges 3.0
            </text>
            <rect x="0" y="12" width="64" height="5" fill="#0C0C10" opacity="0.3" />
            <rect x="0" y="20" width="45" height="5" fill="#0C0C10" opacity="0.3" />
            <text x="0" y="33" fill="#2F3BFF" fontFamily="monospace" fontSize="6" fontWeight="bold">
              [Verify Proof ↗]
            </text>
          </g>
        </g>

        {/* Radiating Connectors */}
        <line x1="90" y1="95" x2="55" y2="115" stroke="#0C0C10" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="140" y1="125" x2="140" y2="135" stroke="#0C0C10" strokeWidth="1.5" strokeDasharray="3 3" />
        <line x1="190" y1="95" x2="225" y2="115" stroke="#0C0C10" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>
    </div>
  );
};
