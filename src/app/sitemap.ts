import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/config";
import { FEATURED } from "@/lib/featured";
import { WRITTEN } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const at = (path: string) => `${appUrl()}${path}`;
  const written = ["/", "/readme-badges", "/github-profile-readme", "/how-it-works", "/travel-back", "/studio", "/verify"];
  return [
    ...written.map((path) => ({ url: at(path), lastModified: WRITTEN, images: path === "/" ? [at("/brand/og.png")] : undefined })),
    ...FEATURED.flatMap((login) => ["", "/badges", "/travel-back"].map((page) => ({ url: at(`/@${login}${page}`) }))),
  ];
}
