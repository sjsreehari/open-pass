"use client";

import { Notice, Shell } from "./SiteChrome";
import { UsernameForm } from "./UsernameForm";
import { useT } from "./Words";

export default function NotFound() {
  const t = useT();
  return (
    <Shell>
      <Notice title={t("This page went somewhere else")} body={t("The address doesn't lead anywhere. Type a GitHub username to open that person's passport.")}>
        <UsernameForm size="md" />
      </Notice>
    </Shell>
  );
}
