import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/SiteChrome";
import { InEnglish } from "@/components/Words";
import { DOCS, docHtml, docOnGitHub, docPath, findDoc } from "@/lib/docs";
import { article, crumbs, pageMeta } from "@/lib/seo";
import { DocBody } from "./DocBody";

// The docs are only in English. The header and footer around them keep the reader's language.

const GROUPS = [...new Set(DOCS.map((d) => d.group))];
const name = (title: string) => (title === "Overview" ? "Open Pass documentation" : title);

export function docMeta(slug: string): Metadata {
  const d = findDoc(slug)!, path = docPath(slug), meta = pageMeta({ title: name(d.title), description: d.description, path });
  return { ...meta, alternates: { canonical: path, types: { "text/markdown": `/docs/${slug}.md` } } };
}

const Pages = ({ here }: { here: string }) =>
  GROUPS.map((group) => (
    <div key={group} className="mt-6 first:mt-0">
      <p className="text-sm font-semibold text-ink-soft">{group}</p>
      <ul className="mt-1.5">
        {DOCS.filter((d) => d.group === group).map((d) => (
          <li key={d.slug}><Link href={docPath(d.slug)} aria-current={d.slug === here ? "page" : undefined} className="block py-1 font-semibold hover:text-accent aria-[current]:text-accent">{d.title}</Link></li>
        ))}
      </ul>
    </div>
  ));

export function DocPage({ slug }: { slug: string }) {
  const at = DOCS.findIndex((d) => d.slug === slug), d = DOCS[at], next = DOCS[at + 1], path = docPath(slug);
  return (
    <Shell>
      <JsonLd graph={[article(name(d.title), d.description, path), crumbs(name(d.title), path)]} />
      <InEnglish>
        <main lang="en" className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 px-4 pt-6 pb-24 sm:px-8 lg:grid-cols-[210px_minmax(0,1fr)]">
          <nav aria-label="Documentation" className="max-lg:hidden"><Pages here={slug} /></nav>
          <details className="rounded-xl border border-line bg-card px-4 lg:hidden">
            <summary className="cursor-pointer py-3 font-semibold">All pages</summary>
            <nav aria-label="Documentation" className="pb-4"><Pages here={slug} /></nav>
          </details>
          <div className="min-w-0">
            <DocBody html={docHtml(d)} />
            <div className="mt-14 flex max-w-[68ch] flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-6">
              {next && <Link href={docPath(next.slug)} className="btn">Next: {next.title}</Link>}
              <p className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]"><a href={`/docs/${slug}.md`} className="link">Plain text for AI</a><a href={docOnGitHub(d)} className="link">Edit on GitHub</a></p>
            </div>
          </div>
        </main>
      </InEnglish>
    </Shell>
  );
}
