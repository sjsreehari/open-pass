import type { Metadata } from "next";
import { Shell } from "@/components/SiteChrome";
import { StampStudio } from "@/components/StampStudio";

export const metadata: Metadata = {
  title: "Design your project's stamps",
  description: "Choose the inks, crest and words your project stamps into every contributor's passport.",
};

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ repo?: string }> }) {
  const { repo } = await searchParams;
  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-8">
        <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.03] font-extrabold tracking-[-0.02em]">Design what you stamp</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Every project gets its own stamps and visa automatically. Make them yours here, then commit one file. Only people who can push to your repository can change them.
        </p>
        <StampStudio initialRepo={typeof repo === "string" ? repo : "tidewater/tide"} />
      </main>
    </Shell>
  );
}
