import type { Metadata } from "next";
import { Notice, Shell } from "@/components/SiteChrome";
import { UsernameForm } from "@/components/UsernameForm";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <Shell>
      <Notice title="This page went somewhere else" body="The address doesn't lead anywhere. Type a GitHub username to open that person's passport.">
        <UsernameForm size="md" />
      </Notice>
    </Shell>
  );
}
