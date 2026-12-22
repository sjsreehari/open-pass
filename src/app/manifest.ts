import type { MetadataRoute } from "next";
import { BRAND, TAGLINE } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND}: ${TAGLINE.toLowerCase()}`,
    short_name: BRAND,
    description: "GitHub README badges and an open source passport, drawn from the pull requests other projects merged.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f8fa",
    theme_color: "#f6f8fa",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
