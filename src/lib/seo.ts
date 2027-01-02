import type { Metadata } from "next";
import { appUrl, BRAND } from "./config";
import { inLang, LANG_LIST, type T } from "./lang";

// What search engines, link previews and AI assistants are told about a page.

export const REPO_URL = "https://github.com/sjsreehari/open-pass";
/** The GitHub Action that thanks people for a merge: action.yml in this repository. Other projects run it, so this name and its v1 tag stay. */
export const ACTION = "sjsreehari/open-pass@v1";
export const ACTION_URL = "https://github.com/sjsreehari/open-pass/tree/main/action";
export const SITE_PICTURE = "/brand/og.png";
/** When the written pages last changed. Raise it when their words change. */
export const WRITTEN = "2027-01-02";

type Page = { t?: T; title: string; description: string; path: string; image?: string; index?: boolean; whole?: boolean };

/** `whole` keeps the title as it is, without the site's name after it. `index: false` keeps a page out of search. `path` is the English one, and without `t` the page is only in English. */
export function pageMeta({ t, title, description, path, image = SITE_PICTURE, index = true, whole = false }: Page): Metadata {
  const here = t ? inLang(t.lang, path) : path;
  return {
    title: whole ? { absolute: title } : title,
    description,
    alternates: { canonical: here, languages: t && { ...Object.fromEntries(LANG_LIST.map((l) => [l, inLang(l, path)])), "x-default": path } },
    openGraph: { title, description, url: here, siteName: BRAND, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

type Node = Record<string, unknown>;
const at = (path: string) => `${appUrl()}${path}`;

export const siteGraph = (): Node[] => [
  { "@type": "Organization", "@id": at("/#org"), name: BRAND, url: at("/"), logo: at("/brand/icon-512.png"), sameAs: [REPO_URL] },
  { "@type": "WebSite", "@id": at("/#site"), name: BRAND, url: at("/"), publisher: { "@id": at("/#org") }, inLanguage: "en" },
  {
    "@type": "WebApplication",
    "@id": at("/#app"),
    name: BRAND,
    url: at("/"),
    image: at(SITE_PICTURE),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    browserRequirements: "Any modern browser",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Turns the pull requests other open source projects merged into GitHub README badges, stamps and a passport.",
    featureList: ["GitHub README badges that update themselves", "Open source passport for any GitHub username", "Year in open source recap", "Signed, checkable proof for every stamp", "Custom stamps for maintainers"],
    publisher: { "@id": at("/#org") },
  },
];

export const crumbs = (name: string, path: string): Node => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: BRAND, item: at("/") },
    { "@type": "ListItem", position: 2, name, item: at(path) },
  ],
});

export const faqGraph = (list: readonly { q: string; a: string }[]): Node => ({
  "@type": "FAQPage",
  mainEntity: list.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

export const article = (headline: string, description: string, path: string): Node => ({
  "@type": "TechArticle",
  headline,
  description,
  url: at(path),
  image: at(SITE_PICTURE),
  dateModified: WRITTEN,
  datePublished: WRITTEN,
  author: { "@id": at("/#org") },
  publisher: { "@id": at("/#org") },
});
