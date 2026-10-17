import { describe, it, expect } from "vitest";
import { Resvg } from "@resvg/resvg-js";

describe("@resvg/resvg-js Production Runtime & Card Generation", () => {
  it("resolves the native binary and instantiates Resvg cleanly", () => {
    const sampleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <rect width="1200" height="630" fill="#0f172a"/>
      <text x="600" y="315" fill="#ffffff" font-size="32" text-anchor="middle" font-family="sans-serif">
        Hallmark Verifiable Credential
      </text>
    </svg>`;

    const resvg = new Resvg(sampleSvg, {
      fitTo: { mode: "width", value: 1200 },
      font: { loadSystemFonts: true },
    });

    expect(resvg).toBeDefined();
    expect(resvg.width).toBe(1200);
    expect(resvg.height).toBe(630);
  });

  it("renders a valid PNG buffer with PNG signature (magic bytes 0x89 0x50 0x4E 0x47)", () => {
    const sampleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#020617"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <circle cx="200" cy="315" r="80" fill="#3b82f6" />
      <text x="350" y="300" fill="#f8fafc" font-size="40" font-family="ui-sans-serif, system-ui, sans-serif" font-weight="bold">
        Contributor Badge
      </text>
      <text x="350" y="360" fill="#94a3b8" font-size="24" font-family="ui-monospace, monospace">
        SHA-256: 8f4e2... (KEY ID: key-1)
      </text>
    </svg>`;

    const resvg = new Resvg(sampleSvg, {
      fitTo: { mode: "width", value: 1200 },
      font: { loadSystemFonts: true },
    });

    const rendered = resvg.render();
    const pngBuffer = rendered.asPng();

    expect(pngBuffer).toBeInstanceOf(Uint8Array);
    expect(pngBuffer.length).toBeGreaterThan(100);

    // Verify PNG magic bytes: 0x89, 'P', 'N', 'G' (0x89, 0x50, 0x4E, 0x47)
    expect(pngBuffer[0]).toBe(0x89);
    expect(pngBuffer[1]).toBe(0x50);
    expect(pngBuffer[2]).toBe(0x4e);
    expect(pngBuffer[3]).toBe(0x47);
  });

  it("handles fallback fonts gracefully when specific system fonts are not installed", () => {
    const svgWithRareFont = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300">
      <rect width="600" height="300" fill="#111827"/>
      <text x="50" y="150" fill="#ffffff" font-size="28" font-family="NonExistentCustomFont, sans-serif">
        Test Fallback Font Handling
      </text>
    </svg>`;

    const resvg = new Resvg(svgWithRareFont, {
      fitTo: { mode: "width", value: 600 },
      font: {
        loadSystemFonts: false, // test isolated environment without system font assumptions
        defaultFontFamily: "sans-serif",
      },
    });

    const rendered = resvg.render();
    const png = rendered.asPng();
    expect(png.length).toBeGreaterThan(0);
    expect(png[0]).toBe(0x89);
  });
});
