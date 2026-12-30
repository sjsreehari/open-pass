import { Intro } from "@/components/Intro";
import { InEnglish } from "@/components/Words";

/** The trip is only in English, and leads back to the passport in the reader's language. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <InEnglish><div lang="en" className="contents"><Intro to="trip" />{children}</div></InEnglish>;
}
