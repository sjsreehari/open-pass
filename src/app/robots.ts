import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/config";

// Search engines and AI crawlers are all welcome, so there is one rule for
// everyone. What is left out is not for readers: raw data, our proof sheet, and
// the page for each single pull request, which costs a GitHub lookup every time.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/readme/"], disallow: ["/api/", "/lab", "/v/", "/*/v/", "/credential/"] },
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
