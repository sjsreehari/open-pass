import "server-only";
import sharp from "sharp";
import { REPO_PART_RE } from "../config";
import { DEMO_DESIGNS } from "../demo";
import { memo } from "../memo";
import { parseDesign, resolveDesign, rgbToHex, toInk, type Design, type DesignFile } from "./schema";

// Where designs come from. Today: a file in the project's own repo. When the
// org login lands, a database lookup goes in front of `fromGitHub` and nothing
// else has to change.

const HOUR = 60 * 60 * 1000;

async function fetchLimited(url: string, max: number, ms = 2500): Promise<Buffer | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(ms), cache: "no-store", headers: { "User-Agent": "open-pass" } });
    if (!res.ok || Number(res.headers.get("content-length") ?? 0) > max) return null;
    // content-length can be missing or describe the compressed size, so count as it arrives
    const parts: Uint8Array[] = [];
    let size = 0;
    for await (const part of (res.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
      size += part.length;
      if (size > max) return null; // leaving the loop cancels the download
      parts.push(part);
    }
    return Buffer.concat(parts);
  } catch {
    return null;
  }
}

async function fromGitHub(owner: string, name: string): Promise<DesignFile | null> {
  const raw = `https://raw.githubusercontent.com/${owner}`;
  // the project's own file wins over the one shared by the whole organisation
  // upstream.json is what the file was called before the project became Open Pass
  const places = [`${name}/HEAD/.github/open-pass.json`, `${name}/HEAD/.github/upstream.json`, ".github/HEAD/open-pass.json", ".github/HEAD/upstream.json"];
  for (const buf of await Promise.all(places.map((p) => fetchLimited(`${raw}/${p}`, 20_000)))) {
    if (!buf) continue;
    try {
      const file = parseDesign(JSON.parse(buf.toString("utf8")));
      if (file) return file;
    } catch {
      // a broken file falls back to the generated design
    }
  }
  return null;
}

export type Brand = { ink: string | null; logo: string | null };

/** The owner's avatar, for the visa, and the ink colour it suggests. */
export async function getBrand(owner: string, avatarUrl: string, size = 160): Promise<Brand> {
  if (!/^https:\/\/avatars\.githubusercontent\.com\//.test(avatarUrl)) return { ink: null, logo: null };
  const none = { ink: null, logo: null };
  // a failed download throws, so it is tried again next time instead of being remembered
  return memo(`brand:${owner.toLowerCase()}:${size}`, 24 * HOUR, async () => {
    const url = new URL(avatarUrl);
    url.searchParams.set("s", String(size));
    const buf = await fetchLimited(url.toString(), 600_000, 5000);
    if (!buf) throw new Error(`no avatar for ${owner}`);
    try {
      const flat = sharp(buf, { limitInputPixels: 2048 * 2048 }).resize(size, size).flatten({ background: "#ffffff" });
      const [jpeg, raw] = await Promise.all([
        flat.clone().jpeg({ quality: 82 }).toBuffer(),
        flat.clone().resize(32, 32).removeAlpha().raw().toBuffer(),
      ]);
      return { ink: dominantInk(raw), logo: `data:image/jpeg;base64,${jpeg.toString("base64")}` };
    } catch {
      return none; // not a picture we can read
    }
  }).catch(() => none);
}

function dominantInk(rgb: Buffer): string | null {
  const bins = Array.from({ length: 24 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
  for (let i = 0; i + 2 < rgb.length; i += 3) {
    const [r, g, b] = [rgb[i], rgb[i + 1], rgb[i + 2]];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (d < 40) continue;
    const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const bin = bins[Math.floor(h * 4) % 24];
    const w = d / 255;
    bin.w += w;
    bin.r += r * w;
    bin.g += g * w;
    bin.b += b * w;
  }
  const best = bins.reduce((a, b) => (b.w > a.w ? b : a));
  return best.w < 12 ? null : toInk(rgbToHex(best.r / best.w, best.g / best.w, best.b / best.w));
}

export async function getDesign(repo: string, ownerAvatar: string): Promise<Design> {
  const [owner, name] = repo.split("/");
  const demo = DEMO_DESIGNS[repo];
  if (demo) return resolveDesign(repo, demo);
  if (!REPO_PART_RE.test(owner) || !REPO_PART_RE.test(name ?? "")) return resolveDesign(repo, null);
  return memo(`design:${repo.toLowerCase()}`, HOUR, async () => {
    const [file, brand] = await Promise.all([fromGitHub(owner, name), getBrand(owner, ownerAvatar)]);
    return resolveDesign(repo, file, brand.ink);
  });
}

