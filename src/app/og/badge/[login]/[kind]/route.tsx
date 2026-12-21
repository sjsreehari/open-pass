import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { Badge } from "@/lib/badge/achievements";
import { badgesFor } from "@/lib/badge/data";
import { badgeImagePath } from "@/lib/badge/pins";
import { isValidLogin } from "@/lib/config";

type Ctx = { params: Promise<{ login: string; kind: string }> };

const font = (f: string) => readFileSync(path.join(process.cwd(), "assets", "fonts", f));
const png = (b: Badge) => `data:image/png;base64,${readFileSync(path.join(process.cwd(), "public", badgeImagePath(b, "lg"))).toString("base64")}`;

/** The badge render with its number set on the banner (banner box in 240x280 units: x 26-214, y 173-217). */
function BadgeBox({ b, w }: { b: Badge; w: number }) {
  const s = w / 240;
  return (
    <div style={{ display: "flex", position: "relative", width: w, height: 280 * s }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={png(b)} width={w} height={280 * s} alt="" />
      <div style={{ position: "absolute", left: 26 * s, top: 175 * s, width: 188 * s, height: 41 * s, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: 24 * s, fontWeight: 800, color: "#1a1c2e", lineHeight: 1, letterSpacing: -0.5 * s }}>{b.value}</div>
        <div style={{ fontSize: 8.6 * s, fontWeight: 700, color: "#5b5e70", letterSpacing: 1 * s, marginTop: 2 * s }}>{b.label.toUpperCase()}</div>
      </div>
    </div>
  );
}

// 1200x630 share card for LinkedIn and X: /og/badge/<login>/<kind|all>
export async function GET(_req: Request, { params }: Ctx) {
  const { login, kind } = await params;
  if (!isValidLogin(login)) return new Response("Not found", { status: 404 });
  const all = await badgesFor(login).catch(() => null);
  if (!all) return new Response("Couldn't reach GitHub.", { status: 503 });
  const earned = all.filter((b) => b.earned);
  const one = kind === "all" ? null : all.find((b) => b.kind === kind && b.earned);
  const shown = earned.slice(0, 5);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "linear-gradient(160deg,#1f2f6b,#0f1838)", color: "#f3f1e8", fontFamily: "Bricolage", padding: "0 80px" }}>
        {one ? (
          <div style={{ display: "flex", alignItems: "center" }}>
            <BadgeBox b={one} w={430} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 56, width: 560 }}>
              <div style={{ fontSize: 30, color: "#a9aec8" }}>{`@${login}`}</div>
              <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1, letterSpacing: -4, marginTop: 12 }}>{one.value}</div>
              <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }}>{one.label}</div>
              <div style={{ fontSize: 26, color: "#a9aec8", marginTop: 36 }}>{"Open source passport, checked against GitHub"}</div>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", width: "100%", alignItems: "center" }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>{`@${login}'s open source badges`}</div>
            <div style={{ display: "flex", marginTop: 26 }}>
              {shown.map((b) => (
                <BadgeBox key={b.kind} b={b} w={205} />
              ))}
            </div>
            <div style={{ fontSize: 24, color: "#a9aec8", marginTop: 20 }}>{"Open source passport, checked against GitHub"}</div>
          </div>
        )}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Bricolage", data: font("bricolage-grotesque-latin-700-normal.woff"), weight: 700 },
        { name: "Bricolage", data: font("bricolage-grotesque-latin-800-normal.woff"), weight: 800 },
      ],
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    },
  );
}
