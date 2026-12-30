import { Faq } from "@/components/guide/Faq";
import { JsonLd } from "@/components/JsonLd";
import { CodeFooter } from "@/components/CodeFooter";
import { SiteHeader } from "@/components/SiteChrome";
import { Invite } from "@/components/travel/Invite";
import { crumbs, faqGraph, pageMeta } from "@/lib/seo";
import { InEnglish } from "@/components/Words";
import { samplePass } from "@/lib/travel/sample";
import { TRAVEL_YEAR } from "@/lib/travel/trip";

// Travel Back is only in English. The header and footer around it keep the reader's language.
export const dynamicParams = false;
export { everyLang as generateStaticParams } from "@/lib/words";

const path = "/travel-back";
export const metadata = pageMeta({
  title: `Travel Back ${TRAVEL_YEAR}: a GitHub Wrapped for open source`,
  description: `See your ${TRAVEL_YEAR} on GitHub as a trip through every open source project that merged your pull requests. Free, no sign-in, with pictures to share.`,
  path,
  image: "/share/demo/travel-back/globe/linkedin.png",
});

const FAQ = [
  { q: `What is Travel Back ${TRAVEL_YEAR}?`, a: `A recap of your year in open source, told as a trip. Every project that merged your pull requests in ${TRAVEL_YEAR} is a stop, and you finish with a picture of your whole year, a ticket, a postcard, a globe and other pictures to share.` },
  { q: "How is it different from other GitHub Wrapped sites?", a: "Most of them count everything on your profile, such as commits, streaks and languages. This one is a trip through the pull requests that were merged into projects you don't own. Your contributions and commits are on the year picture, straight from the graph on your GitHub profile." },
  { q: "Do I have to sign in?", a: "No. Type a GitHub username. Only public data is read, so private and work repositories are never named. If you let GitHub show private contributions on your profile, they are in the total." },
  { q: "Can I post it on Instagram, LinkedIn or X?", a: "Yes. Every picture can be saved in the right shape for each of them." },
];

export default function TravelBackEntry() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#11134a]">
      <JsonLd graph={[crumbs(`Travel Back ${TRAVEL_YEAR}`, path), faqGraph(FAQ)]} />
      <div><SiteHeader light /></div>
      <InEnglish><main lang="en" className="flex flex-1 flex-col">
        <div className="grid min-h-[calc(100dvh-84px)]"><Invite heading="h1" pass={samplePass()} /></div>
        <section className="dark border-t border-line py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <h2 className="mb-8 text-[clamp(1.8rem,3.2vw,2.7rem)] leading-[1.05]">Before you board</h2>
            <Faq list={FAQ} />
          </div>
        </section>
      </main></InEnglish>
      <CodeFooter />
    </div>
  );
}
