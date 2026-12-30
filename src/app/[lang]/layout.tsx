import type { ReactNode } from "react";
import { IntroHost } from "@/components/Intro";
import { Words } from "@/components/Words";
import { WORDS, pageT } from "@/lib/words";

// Every page lives under its language. next.config.ts keeps /en out of the
// address, so English pages are where they always were.
export default async function Layout({ params, children }: { params: Promise<{ lang: string }>; children: ReactNode }) {
  const { lang } = await pageT(params);
  return (
    <div lang={lang} className="contents">
      <Words lang={lang} words={lang === "en" ? {} : WORDS[lang].ui}><IntroHost />{children}</Words>
    </div>
  );
}
