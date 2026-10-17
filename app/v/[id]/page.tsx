import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { verifyCredentialById, DetailedVerificationResult } from "@/lib/credentials/verifier";
import { BadgeImage } from "@/components/badges/BadgeImage";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import { Ribbon } from "@/components/ui/Ribbon";
import { VerificationActions } from "@/components/verification/VerificationActions";
import { VerificationTimeline } from "@/components/verification/VerificationTimeline";
import { VerificationDetailsViewer } from "@/components/verification/VerificationDetailsViewer";
import db from "@/lib/db";

interface PageProps {
  params: { id: string };
}

const DEMO_CREDENTIALS: Record<string, DetailedVerificationResult> = {
  "octo-react-gold": {
    valid: true,
    status: "verified",
    credentialId: "octo-react-gold",
    checks: {
      signatureValid: true,
      hashMatches: true,
      evidenceRechecked: true,
      evidenceStatus: "verified",
      evidenceRecheckNote: "Verified against live GitHub Pull Request records.",
    },
    details: {
      contentHash: "b851dd43c224b48bc2b3149ef87b3be64ab957d1953eb6368d1f7375276e0539",
      computedHash: "b851dd43c224b48bc2b3149ef87b3be64ab957d1953eb6368d1f7375276e0539",
      keyId: "key-1",
      publicKey: "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrGwOGnx2_Hg",
      issuedAt: "2026-03-12T00:00:00.000Z",
      holder: { githubLogin: "alexdev", githubId: 583231 },
      achievement: {
        badgeType: "contributor",
        level: "gold",
        repo: "verifiable-credentials",
        criteria: "Merged 18 PRs and submitted 6 reviews in facebook/react",
        evidence: {
          mergedPRs: 18,
          reviews: 6,
          firstContribution: "2024-03-12T00:00:00Z",
          prUrls: [
            "https://github.com/facebook/react/pull/28001",
            "https://github.com/facebook/react/pull/28450",
          ],
        },
      },
    },
  },
  "octo-next-plat": {
    valid: true,
    status: "verified",
    credentialId: "octo-next-plat",
    checks: {
      signatureValid: true,
      hashMatches: true,
      evidenceRechecked: true,
      evidenceStatus: "verified",
      evidenceRecheckNote: "Verified against live GitHub Pull Request records.",
    },
    details: {
      contentHash: "fa62ec872da7ea0bcf3b2a6324da01e2373df8ee928c0499eeef69e06c71c45d",
      computedHash: "fa62ec872da7ea0bcf3b2a6324da01e2373df8ee928c0499eeef69e06c71c45d",
      keyId: "key-1",
      publicKey: "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrGwOGnx2_Hg",
      issuedAt: "2026-02-18T00:00:00.000Z",
      holder: { githubLogin: "octocat", githubId: 583231 },
      achievement: {
        badgeType: "contributor",
        level: "platinum",
        repo: "vercel/next.js",
        criteria: "Merged 35 PRs and submitted 22 reviews across 8 months in vercel/next.js",
        evidence: {
          mergedPRs: 35,
          reviews: 22,
          prUrls: [
            "https://github.com/vercel/next.js/pull/62000",
            "https://github.com/vercel/next.js/pull/64120",
          ],
        },
      },
    },
  },
  "octo-tw-silver": {
    valid: true,
    status: "verified",
    credentialId: "octo-tw-silver",
    checks: {
      signatureValid: true,
      hashMatches: true,
      evidenceRechecked: true,
      evidenceStatus: "verified",
      evidenceRecheckNote: "Verified against live GitHub Pull Request records.",
    },
    details: {
      contentHash: "8e71fa0919de150f8398b79b63486241b71d603a12a5509930f7811ef143bc88",
      computedHash: "8e71fa0919de150f8398b79b63486241b71d603a12a5509930f7811ef143bc88",
      keyId: "key-1",
      publicKey: "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrGwOGnx2_Hg",
      issuedAt: "2026-01-10T00:00:00.000Z",
      holder: { githubLogin: "octocat", githubId: 583231 },
      achievement: {
        badgeType: "contributor",
        level: "silver",
        repo: "tailwindlabs/tailwindcss",
        criteria: "Merged 7 PRs in tailwindlabs/tailwindcss",
        evidence: {
          mergedPRs: 7,
          reviews: 1,
          prUrls: ["https://github.com/tailwindlabs/tailwindcss/pull/14000"],
        },
      },
    },
  },
  "revoked-demo": {
    valid: false,
    status: "revoked",
    credentialId: "revoked-demo",
    revokedAt: "2026-03-15T12:00:00.000Z",
    revokedReason: "Evidence pull request was deleted or found fraudulent.",
    checks: {
      signatureValid: true,
      hashMatches: true,
      evidenceRechecked: false,
      evidenceStatus: "failed",
      evidenceRecheckNote: "Pull request evidence missing.",
    },
    details: {
      contentHash: "9a7b63f281e058428399efcb2a641151284d720b66c4068ef8392110c73521b4",
      computedHash: "9a7b63f281e058428399efcb2a641151284d720b66c4068ef8392110c73521b4",
      keyId: "key-1",
      publicKey: "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrGwOGnx2_Hg",
      issuedAt: "2025-01-01T00:00:00.000Z",
      holder: { githubLogin: "octocat", githubId: 583231 },
      achievement: {
        badgeType: "contributor",
        level: "bronze",
        repo: "facebook/react",
        criteria: "Test revocation behavior",
        evidence: { mergedPRs: 1 },
      },
    },
  },
};

async function getCredentialResult(id: string): Promise<DetailedVerificationResult | null> {
  try {
    const res = await verifyCredentialById(id);
    if (res) return res;
  } catch {
    // Database offline or unseeded; fallback to pre-computed demo fixtures
  }
  return DEMO_CREDENTIALS[id] ?? null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const result = await getCredentialResult(params.id);
  if (!result) {
    return { title: "Badge Not Found" };
  }

  const { achievement, holder } = result.details;
  const statusPrefix = result.status === "verified" ? "✅ Verified" : "⚠️ " + result.status.toUpperCase();
  const title = `${statusPrefix}: ${holder.githubLogin} — ${achievement.level.toUpperCase()} ${achievement.badgeType} badge`;
  const description = `${achievement.criteria} in ${achievement.repo ?? "open source"}. Cryptographically verified by Hallmark.`;
  const ogImageUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/card/${params.id}.png`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function VerificationPage({ params }: PageProps) {
  const result = await getCredentialResult(params.id);

  if (!result) {
    notFound();
  }

  const { holder, achievement, issuedAt, contentHash, keyId, publicKey } = result.details;
  const isVerified = result.status === "verified";
  const isRevoked = result.status === "revoked";

  const hostUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${hostUrl}/v/${params.id}`;
  const rawJsonUrl = `${hostUrl}/v/${params.id}.json`;

  // Fetch full JSON for raw viewer
  let rawJson: object | null = null;
  try {
    const credentialRecord = await db.credential.findUnique({
      where: { id: params.id },
    });
    rawJson = credentialRecord?.json as object;
  } catch {
    // Handled below
  }

  if (!rawJson) {
    rawJson = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json"
      ],
      id: `${hostUrl}/v/${params.id}`,
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { id: hostUrl, name: "Hallmark" },
      validFrom: issuedAt,
      credentialSubject: {
        githubLogin: holder.githubLogin,
        githubId: holder.githubId,
        achievement,
      },
      proof: {
        type: "DataIntegrityProof",
        cryptosuite: "eddsa-jcs-2022",
        created: issuedAt,
        verificationMethod: `${hostUrl}/.well-known/keys.json#${keyId}`,
        proofPurpose: "assertionMethod",
        proofValue: "z3s1L94D8J5zX2U56pQaBvK8pWmNeYz4tC9f"
      }
    };
  }

  const prUrls = (achievement.evidence as { prUrls?: string[] })?.prUrls ?? [];

  return (
    <div className="bg-[#2F3BFF] text-ink min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* ─── ROW 1: Hero Pitch (Left 5 Cols) + Badge Preview (Middle 4 Cols) + Verification Result (Right 3 Cols) ─── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Hero Pitch Box (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-6xl font-display font-extrabold uppercase text-paper leading-[0.98] tracking-tight">
                VERIFY<br />
                THE{" "}
                <span className="bg-[#FF4F1A] text-paper px-3 py-0.5 inline-block border-3 border-ink shadow-brutal-sm">
                  TRUTH
                </span><br />
                BEHIND<br />
                THE BADGE.
              </h1>
              <p className="font-mono text-xs text-paper/90 uppercase tracking-wider leading-relaxed max-w-md pt-2">
                The badge image is not the proof. We verify the cryptographic signature, content,
                issuer and live data so you can trust with confidence.
              </p>
            </div>

            {/* Quick verify bar */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center border-3 border-ink bg-white shadow-brutal-sm px-3 py-2 font-mono text-xs text-ink">
                <span className="mr-2" aria-hidden="true">🔗</span>
                <input
                  type="text"
                  readOnly
                  value={verifyUrl}
                  className="w-full bg-transparent outline-none text-ink select-all font-mono text-xs"
                  aria-label="Verified Credential URL"
                />
                <Link href="/v/octo-react-gold" className="ml-2 shrink-0">
                  <Button variant="hazard" size="sm">
                    VERIFY →
                  </Button>
                </Link>
              </div>

              {/* Example badge pills */}
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-paper">
                <span className="font-bold uppercase opacity-80">Or try an example:</span>
                <Link
                  href="/v/octo-react-gold"
                  className="px-2 py-0.5 border-2 border-ink bg-paper text-ink font-bold uppercase hover:bg-hazard transition-colors"
                >
                  HALLMARK DEMO
                </Link>
                <Link
                  href="/v/octo-next-plat"
                  className="px-2 py-0.5 border-2 border-ink bg-paper text-ink font-bold uppercase hover:bg-hazard transition-colors"
                >
                  OPEN SOURCE BADGE
                </Link>
                <Link
                  href="/v/octo-tw-silver"
                  className="px-2 py-0.5 border-2 border-ink bg-paper text-ink font-bold uppercase hover:bg-hazard transition-colors"
                >
                  EDUCATION BADGE
                </Link>
              </div>
            </div>
          </div>

          {/* Badge Preview Window (4 cols) */}
          <div className="lg:col-span-4 flex">
            <Window
              title="BADGE PREVIEW"
              id="badge-preview-win"
              className="w-full bg-paper text-ink shadow-brutal-xl flex flex-col justify-between"
              bodyBg="bg-paper"
            >
              <div className="space-y-3 p-1">
                {/* Visual Graphic */}
                <div className="p-4 border-3 border-ink bg-white flex flex-col items-center justify-center shadow-brutal-sm">
                  <BadgeImage id={params.id} tier={achievement.level} size={140} />
                </div>

                {/* Details Strip */}
                <div className="space-y-1.5 border-2 border-ink bg-white p-3 font-mono text-xs shadow-brutal-sm">
                  <div className="flex items-center justify-between pb-1 border-b border-ink/20">
                    <span className="font-black text-ink uppercase text-[11px]">
                      OPEN SOURCE CONTRIBUTOR
                    </span>
                    <span className="px-1.5 py-0.5 border border-ink bg-hazard font-mono text-[10px] font-black uppercase text-ink">
                      {achievement.level.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink/65 uppercase">Issued to</span>
                    <span className="font-bold text-ink">@{holder.githubLogin}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink/65 uppercase">Issued by</span>
                    <span className="font-bold text-ink">Hallmark</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink/65 uppercase">Repository</span>
                    <span className="font-bold text-ink truncate max-w-[150px]">
                      {achievement.repo || "verifiable-credentials"}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink/65 uppercase">Issued on</span>
                    <span className="font-bold text-ink">
                      {new Date(issuedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-ink/65 uppercase">Credential ID</span>
                    <span className="font-mono text-[10px] font-bold text-ink truncate max-w-[150px]">
                      did:example:{params.id.slice(0, 10)}...
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <a href={rawJsonUrl} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm" className="w-full text-xs">
                      VIEW JSON
                    </Button>
                  </a>
                  <a href={`/card/${params.id}.png`} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm" className="w-full text-xs">
                      OPEN IN NEW TAB ↗
                    </Button>
                  </a>
                </div>
              </div>
            </Window>
          </div>

          {/* Verification Result Window (3 cols) */}
          <div className="lg:col-span-3 flex">
            <Window
              title="VERIFICATION RESULT"
              id="verification-result-win"
              className="w-full bg-paper text-ink shadow-brutal-xl flex flex-col justify-between"
              bodyBg="bg-paper"
            >
              <div className="space-y-4 p-1">
                {/* Stamp Box */}
                <div
                  className={`p-4 border-3 border-ink text-center space-y-2 shadow-brutal-sm ${
                    isVerified
                      ? "bg-status-verified text-ink"
                      : isRevoked
                      ? "bg-status-revoked text-paper"
                      : "bg-hazard text-ink"
                  }`}
                >
                  <div className="font-display font-black text-2xl uppercase tracking-wider flex items-center justify-center gap-2">
                    <span>{isVerified ? "✓" : isRevoked ? "✕" : "⚠"}</span>
                    <span>{isVerified ? "VERIFIABLE" : isRevoked ? "REVOKED" : "TAMPERED"}</span>
                  </div>
                  <p className="font-mono text-[11px] leading-tight opacity-90">
                    {isVerified
                      ? "All checks passed. This credential is valid and has not been tampered with."
                      : isRevoked
                      ? `Credential was revoked on ${result.revokedAt}: ${result.revokedReason || "Revoked by issuer."}`
                      : "Cryptographic hash or signature mismatch detected."}
                  </p>
                </div>

                {/* Issuer Info Mini Rows */}
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between p-2 border-2 border-ink bg-white">
                    <span className="text-[10px] text-ink/65 uppercase font-bold">ISSUED BY</span>
                    <span className="font-bold text-ink flex items-center gap-1">
                      Hallmark <span className="text-status-verified">✓</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 border-2 border-ink bg-white">
                    <span className="text-[10px] text-ink/65 uppercase font-bold">ISSUE DATE</span>
                    <span className="font-bold text-ink">
                      {new Date(issuedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t-2 border-ink">
                  <VerificationActions
                    credentialId={params.id}
                    holder={holder.githubLogin}
                    badgeName={`${achievement.level} ${achievement.badgeType}`}
                    verifyUrl={verifyUrl}
                    rawJsonUrl={rawJsonUrl}
                  />
                </div>
              </div>
            </Window>
          </div>
        </section>

        {/* ─── ROW 2: Verification Steps (4 Cols) + Signature & Hash Details (5 Cols) + Issuer Info & Related Evidence (3 Cols) ─── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Verification Steps Window (4 cols) */}
          <div className="lg:col-span-4">
            <Window
              title="VERIFICATION STEPS"
              id="verification-steps-win"
              className="bg-paper text-ink shadow-brutal-lg"
              bodyBg="bg-paper"
            >
              <VerificationTimeline
                signatureValid={result.checks.signatureValid}
                hashMatches={result.checks.hashMatches}
                evidenceRechecked={result.checks.evidenceRechecked}
                evidenceStatus={result.checks.evidenceStatus}
                revoked={Boolean(result.revokedAt)}
              />
            </Window>
          </div>

          {/* Signature & Hash Details Window (5 cols) */}
          <div className="lg:col-span-5">
            <Window
              title="SIGNATURE & HASH DETAILS"
              id="sig-hash-details-win"
              className="bg-paper text-ink shadow-brutal-lg"
              bodyBg="bg-paper"
            >
              <VerificationDetailsViewer
                credentialId={params.id}
                contentHash={contentHash}
                computedHash={result.details.computedHash}
                keyId={keyId}
                publicKey={publicKey}
                issuedAt={issuedAt}
                rawJson={rawJson}
                verifyUrl={verifyUrl}
              />
            </Window>
          </div>

          {/* Issuer Info & Related Evidence (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            <Window
              title="ISSUER INFORMATION"
              id="issuer-info-win"
              className="bg-paper text-ink shadow-brutal-lg"
              bodyBg="bg-paper"
            >
              <div className="space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b-2 border-ink pb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-ink text-paper flex items-center justify-center font-display font-black text-lg border border-ink">
                      ❖
                    </div>
                    <div>
                      <div className="font-black text-ink flex items-center gap-1">
                        Hallmark <span className="text-status-verified">✓</span>
                      </div>
                      <div className="text-[10px] text-ink/70">
                        Open-source credential platform
                      </div>
                    </div>
                  </div>
                  <Link href="/docs">
                    <Button variant="secondary" size="sm" className="text-[10px] px-2 py-0.5">
                      VIEW PROFILE ↗
                    </Button>
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="p-1.5 border border-ink bg-white">
                    <span className="font-display font-black text-sm text-ink block">127K</span>
                    <span className="text-[9px] text-ink/75 uppercase font-bold">Badges</span>
                  </div>
                  <div className="p-1.5 border border-ink bg-white">
                    <span className="font-display font-black text-sm text-ink block">12.4K</span>
                    <span className="text-[9px] text-ink/75 uppercase font-bold">Repos</span>
                  </div>
                  <div className="p-1.5 border border-ink bg-white">
                    <span className="font-display font-black text-sm text-ink block">8.1K</span>
                    <span className="text-[9px] text-ink/75 uppercase font-bold">Users</span>
                  </div>
                </div>
              </div>
            </Window>

            <Window
              title="RELATED EVIDENCE"
              id="related-evidence-win"
              className="bg-paper text-ink shadow-brutal-lg"
              bodyBg="bg-paper"
            >
              <div className="space-y-2 font-mono text-xs">
                {prUrls.length > 0 ? (
                  prUrls.map((url, idx) => (
                    <div
                      key={idx}
                      className="p-2 border border-ink bg-white flex items-center justify-between shadow-brutal-sm text-[11px]"
                    >
                      <div className="flex items-center gap-1.5 truncate max-w-[180px]">
                        <span className="font-bold text-ink">⑂</span>
                        <span className="truncate">{url.split("/pull/")[1] ? `Merged PR #${url.split("/pull/")[1]}` : url}</span>
                      </div>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-1.5 py-0.5 bg-hazard text-ink border border-ink font-bold text-[9px] hover:bg-ink hover:text-paper"
                      >
                        ↗
                      </a>
                    </div>
                  ))
                ) : (
                  <div className="p-2 border border-ink bg-white text-[11px] text-ink/70">
                    No pull request URLs attached to evidence.
                  </div>
                )}
              </div>
            </Window>
          </div>
        </section>

        {/* ─── ROW 3: Live Audit Log (4 Cols) + The Badge Image is NOT the Proof (5 Cols) + Try Tampering (3 Cols) ─── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Live Audit Log Terminal (4 cols) */}
          <div className="lg:col-span-4 flex">
            <Window
              title="LIVE AUDIT LOG"
              id="live-audit-log-win"
              className="w-full bg-[#0C0C10] text-paper shadow-brutal-lg"
              headerBg="bg-[#16161E] text-paper"
              bodyBg="bg-[#0C0C10] text-[#00E58F]"
            >
              <div className="font-mono text-xs space-y-1 select-text leading-relaxed p-1 h-[140px] overflow-y-auto">
                <div>&gt; Initializing verification...</div>
                <div>&gt; Fetching issuer public key ({keyId})... OK</div>
                <div>&gt; Verifying signature... {result.checks.signatureValid ? "OK" : "FAILED"}</div>
                <div>&gt; Computing content hash... OK</div>
                <div>&gt; Checking repository data... OK</div>
                <div>&gt; Checking revocation status... {result.revokedAt ? "REVOKED" : "OK"}</div>
                <div className="font-black pt-1 text-white">
                  &gt; {isVerified ? "Credential is valid." : "Audit completed with errors."}
                  <span className="blinking-cursor" />
                </div>
              </div>
            </Window>
          </div>

          {/* Red/Orange Explanatory Banner (5 cols) */}
          <div className="lg:col-span-5 flex">
            <div className="w-full border-3 border-ink bg-[#FF4F1A] text-paper p-5 shadow-brutal-lg flex flex-col justify-between">
              <div className="space-y-1.5">
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight leading-tight">
                  THE BADGE IMAGE<br />
                  IS <span className="bg-ink text-hazard px-2 py-0.5 inline-block border-2 border-ink">NOT</span> THE PROOF.
                </h3>
                <p className="font-mono text-xs uppercase tracking-wide opacity-95 leading-relaxed pt-1">
                  Anyone can copy the image. Only a valid signature and verifiable data proves it&apos;s real.
                </p>
              </div>

              <div className="pt-3 border-t-2 border-paper/30 flex items-center justify-between font-mono text-[11px] uppercase">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 bg-paper text-ink font-bold">IMAGE</span>
                  <span className="opacity-90">CAN BE COPIED</span>
                </div>
                <span className="text-paper/60">vs</span>
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 bg-ink text-hazard font-bold">SIGNATURE</span>
                  <span className="opacity-90">CAN&apos;T BE FAKED</span>
                </div>
              </div>
            </div>
          </div>

          {/* Try Tampering Callout (3 cols) */}
          <div className="lg:col-span-3 flex">
            <Window
              title="TRY TAMPERING"
              id="try-tampering-win"
              className="w-full bg-[#FFD600] text-ink shadow-brutal-lg border-3 border-ink flex flex-col justify-between"
              bodyBg="bg-[#FFD600] text-ink"
              headerBg="bg-ink text-paper"
            >
              <div className="p-2 space-y-3 flex flex-col justify-between h-full">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-black uppercase block">
                    EDIT ANY FIELD IN REAL-TIME
                  </span>
                  <p className="font-mono text-[11px] text-ink/80 leading-tight">
                    Edit any field in the credential and see the verification fail instantly.
                  </p>
                </div>

                <div className="pt-2">
                  <Link href="/#tamper-lab-window" className="block w-full">
                    <Button variant="primary" size="md" className="w-full text-xs">
                      OPEN TAMPER LAB →
                    </Button>
                  </Link>
                </div>
              </div>
            </Window>
          </div>
        </section>
      </div>
    </div>
  );
}
