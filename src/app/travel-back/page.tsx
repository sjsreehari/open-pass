import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Invite } from "@/components/travel/Invite";
import { samplePass } from "@/lib/travel/sample";
import { TRAVEL_YEAR } from "@/lib/travel/trip";

const title = `Travel Back ${TRAVEL_YEAR}`;
const images = ["/share/demo/travel-back/globe/linkedin.png"];
export const metadata: Metadata = {
  title,
  description: "Fly back through your year of merged pull requests, project by project.",
  openGraph: { title, images },
  twitter: { card: "summary_large_image", title, images },
};

export default function TravelBackEntry() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#11134a]">
      <div><SiteHeader light /></div>
      <main className="grid flex-1"><Invite heading="h1" pass={samplePass()} /></main>
      <div className="bg-paper"><SiteFooter /></div>
    </div>
  );
}
