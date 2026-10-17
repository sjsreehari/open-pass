import { Metadata } from "next";
import { auth } from "@/auth";
import db from "@/lib/db";
import Link from "next/link";
import { RepoOptInForm } from "@/components/repo/RepoOptInForm";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";

interface RepoSettingsPageProps {
  params: { owner: string; name: string };
}

export async function generateMetadata({ params }: RepoSettingsPageProps): Promise<Metadata> {
  return {
    title: `Manage ${params.owner}/${params.name} — Badge Settings`,
  };
}

export default async function RepoSettingsPage({ params }: RepoSettingsPageProps) {
  const repoFullName = `${params.owner}/${params.name}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const claimUrl = `${appUrl}/r/${params.owner}/${params.name}`;
  const readmeSnippet = `[![Get your Contributor Badge](${appUrl}/badge/contributor-claim.svg)](${claimUrl})`;

  const session = await auth();

  // Find repo and opt-in settings
  let repo = null;
  try {
    repo = await db.repo.findFirst({
      where: { fullName: { equals: repoFullName, mode: "insensitive" } },
      include: {
        optIns: true,
        credentials: {
          include: { user: true },
          orderBy: { issuedAt: "desc" },
        },
      },
    });
  } catch {
    // Database offline
  }

  const optIn = repo?.optIns[0];

  return (
    <div className="space-y-10 py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto overflow-hidden">
      {/* Header Window */}
      <Window
        title="PROJECT OWNER SETTINGS"
        id="repo-owner-win"
        className="bg-paper text-ink shadow-brutal-xl"
        headerBg="bg-ink text-paper"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 p-2 font-mono">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 border border-ink bg-hazard text-ink text-[10px] font-black uppercase">
                COMMUNITY CONFIG
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold uppercase text-ink mt-1">
              {repoFullName}
            </h1>
            <p className="text-xs text-ink/75 uppercase mt-1">
              Configure automated badge issuance, custom thresholds, and claim links.
            </p>
          </div>

          <Link href={`/r/${params.owner}/${params.name}`}>
            <Button variant="secondary" size="md">
              CLAIM PAGE ↗
            </Button>
          </Link>
        </div>
      </Window>

      {/* Main Settings Form */}
      <RepoOptInForm
        repoFullName={repoFullName}
        repoId={repo?.id}
        initialSettings={optIn?.settings as Record<string, unknown>}
        isActive={optIn?.isActive ?? false}
      />

      {/* README Snippet Window */}
      <Window
        title="README EMBED SNIPPET"
        id="readme-embed-win"
        className="bg-paper text-ink shadow-brutal-lg"
      >
        <div className="space-y-3 font-mono text-xs">
          <p className="text-ink/80">
            Paste this markdown badge into your repository&apos;s <code>README.md</code> to encourage contributors:
          </p>
          <div className="p-3 border-2 border-ink bg-[#0C0C10] text-[#00E58F] font-mono text-xs select-all">
            {readmeSnippet}
          </div>
        </div>
      </Window>
    </div>
  );
}
