import { Metadata } from "next";
import { auth } from "@/auth";
import db from "@/lib/db";
import { isAdmin } from "@/lib/env";
import { ShieldAlert, AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import { RevokeButton } from "@/components/admin/RevokeButton";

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
      <div className="min-h-screen py-24 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold font-outfit text-white">Access Denied</h1>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Your GitHub account (@{userLogin || "anonymous"}) is not authorized in ADMIN_GITHUB_LOGINS.
        </p>
      </div>
    );
  }

  const credentials = await db.credential.findMany({
    include: {
      user: true,
      repo: true,
    },
    orderBy: { issuedAt: "desc" },
    take: 50,
  });

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="glass-panel rounded-3xl p-8 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-rose-400 font-bold">
              Admin &amp; Security Controls
            </span>
            <h1 className="text-3xl font-bold font-outfit text-white mt-1">
              Credential Management
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Inspect all issued credentials, audit signatures, and execute immediate revocations.
            </p>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-cyan-400">
            Admin: @{userLogin || "demo-admin"}
          </div>
        </div>

        {/* Credentials Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Recipient</th>
                  <th className="p-4">Badge</th>
                  <th className="p-4">Repository</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {credentials.map((c: {
                  id: string;
                  badgeType: string;
                  level: string;
                  issuedAt: Date;
                  revokedAt?: Date | null;
                  revokedReason?: string | null;
                  user: { githubLogin: string };
                  repo?: { fullName: string } | null;
                }) => {
                  const isRevoked = Boolean(c.revokedAt);
                  return (
                    <tr key={c.id} className="hover:bg-slate-900/50">
                      <td className="p-4 font-bold text-cyan-400">
                        <a href={`/v/${c.id}`} target="_blank" className="hover:underline">
                          {c.id}
                        </a>
                      </td>
                      <td className="p-4 text-white">@{c.user.githubLogin}</td>
                      <td className="p-4">
                        <span className="capitalize">{c.level}</span> {c.badgeType}
                      </td>
                      <td className="p-4 text-slate-300">{c.repo?.fullName ?? "—"}</td>
                      <td className="p-4 text-slate-400">
                        {new Date(c.issuedAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        {isRevoked ? (
                          <span className="px-2 py-0.5 rounded bg-rose-950/60 border border-rose-500/40 text-rose-300 text-[10px]">
                            REVOKED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px]">
                            ACTIVE
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <RevokeButton
                          credentialId={c.id}
                          isRevoked={isRevoked}
                          revokedReason={c.revokedReason}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
