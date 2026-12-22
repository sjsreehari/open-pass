import { Shell } from "@/components/SiteChrome";
import { StampStudio } from "@/components/StampStudio";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contributor stamps for open source maintainers",
  description: "Thank contributors with a stamp your project designed. Choose the inks, crest, shapes and words, then commit one file to your repository.",
  path: "/studio",
});

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ repo?: string }> }) {
  const { repo } = await searchParams;
  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-8">
        <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.03]">Design what you stamp</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Every project gets its own stamps and visa automatically. Make them yours here, then commit one file. Only people who can push to your repository can change them.
        </p>
        <StampStudio initialRepo={typeof repo === "string" ? repo : "tidewater/tide"} />
      </main>
    </Shell>
  );
}
