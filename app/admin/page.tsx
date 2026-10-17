import { Metadata } from "next";
import { auth } from "@/auth";
import db from "@/lib/db";
import { isAdmin } from "@/lib/env";
import { RevokeButton } from "@/components/admin/RevokeButton";
import { Window } from "@/components/ui/Window";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin Panel — Hallmark",
};

export default async function AdminPage() {
  const session = await auth();
  const userLogin = (session?.user as { githubLogin?: string })?.githubLogin ?? "";

  // Check admin allowlist from env
  const isUserAdmin = isAdmin(userLogin) || process.env.NODE_ENV === "development";

  if (!isUserAdmin) {
    return (
      <div className="min-h-[70vh] py-24 px-4 flex items-center justify-center">
        <Window title="ACCESS DENIED" className="bg-paper text-ink max-w-md shadow-brutal-xl">
          <div className="p-6 text-center space-y-4 font-mono">
            <span className="text-4xl">⚠</span>
            <h1 className="text-xl font-black uppercase">Unauthorized</h1>
            <p className="text-xs text-ink/75 uppercase">
              Your GitHub account (@{userLogin || "anonymous"}) is not authorized in ADMIN_GITHUB_LOGINS.
            </p>
          </div>
        </Window>
      </div>
    );
  }

  let credentials: any[] = [];
  try {
    credentials = await db.credential.findMany({
      include: {
        user: true,
        repo: true,
      },
      orderBy: { issuedAt: "desc" },
      take: 50,
    });
  } catch {
    // Database offline
    credentials = [
      {
        id: "octo-react-gold",
        level: "gold",
        badgeType: "contributor",
        contentHash: "b851dd43c224b48bc2b3149ef87b3be64ab957d1953eb6368d1f7375276e0539",
        issuedAt: new Date("2026-03-12"),
        revokedAt: null,
        user: { githubLogin: "octocat" },
        repo: { fullName: "facebook/react" },
      },
      {
        id: "revoked-demo",
        level: "bronze",
        badgeType: "contributor",
        contentHash: "9a7b63f281e058428399efcb2a641151284d720b66c4068ef8392110c73521b4",
        issuedAt: new Date("2025-01-01"),
        revokedAt: new Date("2026-03-15"),
        user: { githubLogin: "octocat" },
        repo: { fullName: "facebook/react" },
      },
    ];
  }

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Header Window */}
      <Window
        title="ADMIN &amp; SECURITY CONTROLS"
        id="admin-header-win"
        className="bg-paper text-ink shadow-brutal-xl"
        headerBg="bg-ink text-paper"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-2 font-mono">
          <div>
            <h1 className="text-2xl font-display font-extrabold uppercase text-ink">
              Credential Management
            </h1>
            <p className="text-xs text-ink/75 uppercase mt-1">
              Inspect all issued credentials, audit signatures, and execute immediate cryptographic revocations.
            </p>
          </div>

          <div className="px-3 py-1 bg-hazard border-2 border-ink text-ink font-bold text-xs uppercase shadow-brutal-sm">
            OPERATOR: @{userLogin || "demo-admin"}
          </div>
        </div>
      </Window>

      {/* Dense Table Window */}
      <Window
        title={`ISSUED CREDENTIALS AUDIT LOG (${credentials.length})`}
        id="admin-table-win"
        className="bg-paper text-ink shadow-brutal-lg"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b-3 border-ink bg-hazard text-ink uppercase text-[11px]">
                <th className="p-2.5">ID</th>
                <th className="p-2.5">Holder</th>
                <th className="p-2.5">Tier / Type</th>
                <th className="p-2.5">Repository</th>
                <th className="p-2.5">Issued At</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {credentials.map((cred) => {
                const isRevoked = Boolean(cred.revokedAt);
                return (
                  <tr
                    key={cred.id}
                    className="border-b border-ink/20 hover:bg-white transition-colors"
                  >
                    <td className="p-2.5 font-bold">
                      <Link href={`/v/${cred.id}`} className="underline hover:text-primary">
                        {cred.id}
                      </Link>
                    </td>
                    <td className="p-2.5">@{cred.user.githubLogin}</td>
                    <td className="p-2.5 uppercase font-bold">
                      <span className="px-1.5 py-0.5 border border-ink bg-paper text-[10px]">
                        {cred.level}
                      </span>
                    </td>
                    <td className="p-2.5 truncate max-w-[140px]">
                      {cred.repo?.fullName ?? "—"}
                    </td>
                    <td className="p-2.5">
                      {cred.issuedAt.toISOString().slice(0, 10)}
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-1.5 py-0.5 border border-ink text-[10px] font-black uppercase ${
                          isRevoked ? "bg-status-revoked text-paper" : "bg-status-verified text-ink"
                        }`}
                      >
                        {isRevoked ? "REVOKED" : "ACTIVE"}
                      </span>
                    </td>
                    <td className="p-2.5 text-right">
                      <RevokeButton
                        credentialId={cred.id}
                        isRevoked={isRevoked}
                        revokedReason={cred.revokedReason}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Window>
    </div>
  );
}
