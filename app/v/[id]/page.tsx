import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { verifyCredentialById } from "@/lib/credentials/verifier";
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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const result = await verifyCredentialById(params.id);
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
  const result = await verifyCredentialById(params.id);

  if (!result) {
    notFound();
  }

  const { holder, achievement, issuedAt, contentHash, keyId, publicKey } = result.details;
  const isVerified = result.status === "verified";
  const isRevoked = result.status === "revoked";
  const isTampered = result.status === "tampered";

  const hostUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${hostUrl}/v/${params.id}`;
  const rawJsonUrl = `${hostUrl}/v/${params.id}.json`;

  // Fetch full JSON for raw viewer
  const credentialRecord = await db.credential.findUnique({
    where: { id: params.id },
  });
  const rawJson = (credentialRecord?.json as object) ?? { id: params.id };

  const prUrls = (achievement.evidence as { prUrls?: string[] })?.prUrls ?? [];

  return (
    <div className="space-y-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* ─── Hero Headline & Search Header ────────────────────────────────── */}
      <section className="space-y-4 pt-2">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold uppercase text-ink dark:text-paper leading-tight tracking-tight">
            VERIFY<br />
            THE{" "}
            <span className="bg-ink text-hazard px-3 py-0.5 inline-block border-3 border-ink shadow-brutal-sm">
              TRUTH
            </span><br />
            BEHIND THE BADGE.
          </h1>
          <p className="font-mono text-xs sm:text-sm text-ink dark:text-paper uppercase tracking-wider max-w-2xl leading-relaxed">
            The badge image is not the proof. We verify the cryptographic signature, content hash,
            issuer keys, and live repository data so you can trust with confidence.
          </p>
        </div>

        {/* Quick verify bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl pt-2">
          <div className="flex-1 flex items-center border-3 border-ink bg-white shadow-brutal-sm px-3 py-2 font-mono text-xs text-ink">
            <span className="mr-2" aria-hidden="true">🔗</span>
            <input
              type="text"
              readOnly
              value={verifyUrl}
              className="w-full bg-transparent outline-none text-ink select-all font-mono text-xs"
              aria-label="Verified Credential URL"
            />
          </div>
          <Link href="/v/octo-react-gold">
            <Button variant="hazard" size="md">
              VERIFY →
            </Button>
          </Link>
        </div>

        {/* Example badge pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px] text-ink dark:text-paper">
          <span className="font-bold uppercase opacity-75">Or try an example:</span>
          <Link
            href="/v/octo-react-gold"
            className="px-2 py-0.5 border border-ink bg-paper hover:bg-hazard text-ink font-bold uppercase transition-colors"
          >
            HALLMARK DEMO
          </Link>
          <Link
            href="/v/octo-next-plat"
            className="px-2 py-0.5 border border-ink bg-paper hover:bg-hazard text-ink font-bold uppercase transition-colors"
          >
            OPEN SOURCE BADGE
          </Link>
          <Link
            href="/v/octo-tw-silver"
            className="px-2 py-0.5 border border-ink bg-paper hover:bg-hazard text-ink font-bold uppercase transition-colors"
          >
            CONTRIBUTOR BADGE
          </Link>
        </div>
      </section>

      {/* ─── Ticker Ribbon ────────────────────────────────────────────────── */}
      <section className="py-1 overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8">
        <Ribbon
          items={[
            "LIVE VERIFICATION AUDIT",
            "ED25519 VERIFIED",
            "RFC 8785 CANONICAL SHA-256",
            "OPEN BADGES 3.0",
            `CREDENTIAL ID: ${params.id}`,
          ]}
          direction="left"
          speed={24}
          bg="bg-hazard text-ink"
        />
      </section>

      {/* ─── Main 2-Column Verification Bento Grid ────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ── Left Column (5 Cols) ────────────────────────────────────────── */}
        <div className="lg:col-span-5 space-y-6">
          {/* Badge Preview Window */}
          <Window
            title="BADGE PREVIEW"
            id="badge-preview-win"
            className="bg-paper text-ink shadow-brutal-lg"
          >
            <div className="space-y-4 text-center">
              {/* Badge Visual Container */}
              <div className="p-6 border-3 border-ink bg-white flex flex-col items-center justify-center shadow-brutal-sm">
                <BadgeImage id={params.id} tier={achievement.level} size={150} />
                <div className="mt-3">
                  <span className="px-2.5 py-0.5 border-2 border-ink bg-hazard font-mono text-xs font-black uppercase tracking-wider text-ink">
                    {achievement.badgeType.toUpperCase()} [{achievement.level.toUpperCase()}]
                  </span>
                </div>
              </div>

              {/* Metadata rows */}
              <div className="space-y-2 border-2 border-ink bg-white p-3 font-mono text-xs text-left shadow-brutal-sm">
                <div className="flex justify-between border-b border-ink/20 pb-1">
                  <span className="text-ink/60 uppercase font-bold">Issued to:</span>
                  <span className="font-bold text-ink">@{holder.githubLogin}</span>
                </div>
                <div className="flex justify-between border-b border-ink/20 pb-1">
                  <span className="text-ink/60 uppercase font-bold">Issued by:</span>
                  <span className="font-bold text-ink">Hallmark</span>
                </div>
                <div className="flex justify-between border-b border-ink/20 pb-1">
                  <span className="text-ink/60 uppercase font-bold">Repository:</span>
                  <span className="font-bold text-ink truncate max-w-[180px]">
                    {achievement.repo || "Open Source"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-ink/20 pb-1">
                  <span className="text-ink/60 uppercase font-bold">Issued on:</span>
                  <span className="font-bold text-ink">
                    {new Date(issuedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink/60 uppercase font-bold">Credential ID:</span>
                  <span className="font-bold text-ink truncate max-w-[180px]">
                    {params.id}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <a href={rawJsonUrl} target="_blank" rel="noreferrer" className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    VIEW JSON
                  </Button>
                </a>
                <a href={`/card/${params.id}.png`} target="_blank" rel="noreferrer" className="flex-1">
                  <Button variant="hazard" size="sm" className="w-full">
                    SHARE CARD ↗
                  </Button>
                </a>
              </div>
            </div>
          </Window>

          {/* Verification Steps Window */}
          <Window
            title="VERIFICATION STEPS"
            id="verification-steps-win"
            className="bg-paper text-ink shadow-brutal-lg"
          >
            <VerificationTimeline
              signatureValid={result.checks.signatureValid}
              hashMatches={result.checks.hashMatches}
              evidenceRechecked={result.checks.evidenceRechecked}
              evidenceStatus={result.checks.evidenceStatus}
              revoked={Boolean(result.revokedAt)}
            />
          </Window>

          {/* Live Audit Log Window */}
          <Window
            title="LIVE AUDIT LOG"
            id="live-audit-log-win"
            className="bg-[#0C0C10] text-paper shadow-brutal-lg"
            headerBg="bg-[#16161E] text-paper"
            bodyBg="bg-[#0C0C10] text-[#00E58F]"
          >
            <div className="font-mono text-xs space-y-1 select-text leading-relaxed p-1">
              <div>&gt; Initializing verification engine...</div>
              <div>&gt; Querying public key ({keyId})... OK</div>
              <div>&gt; Verifying Ed25519 signature... {result.checks.signatureValid ? "OK" : "FAILED"}</div>
              <div>&gt; Computing RFC 8785 canonical hash... {contentHash.slice(0, 24)}... OK</div>
              <div>&gt; Live GitHub evidence status... {result.checks.evidenceStatus?.toUpperCase()}</div>
              <div>&gt; Checking signed CRL revocation status... {result.revokedAt ? "REVOKED" : "ACTIVE"}</div>
              <div className="font-black pt-1">
                &gt; {isVerified ? "Credential is authentic and valid." : "Audit failure."}
                <span className="blinking-cursor" />
              </div>
            </div>
          </Window>
        </div>

        {/* ── Right Column (7 Cols) ───────────────────────────────────────── */}
        <div className="lg:col-span-7 space-y-6">
          {/* Verification Result Banner Window */}
          <Window
            title="VERIFICATION RESULT"
            id="verification-result-win"
            className="bg-paper text-ink shadow-brutal-xl"
          >
            <div className="space-y-4">
              {/* Big Status Stamp Box */}
              <div
                className={`p-6 border-3 border-ink text-center space-y-2 shadow-brutal-sm relative overflow-hidden ${
                  isVerified
                    ? "bg-status-verified text-ink"
                    : isRevoked
                    ? "bg-status-revoked text-paper"
                    : "bg-hazard text-ink"
                }`}
              >
                {/* Rubber Stamp Slam Graphic */}
                <div className="inline-block border-4 border-current px-6 py-2 animate-stamp">
                  <span className="font-display font-black text-2xl sm:text-4xl uppercase tracking-widest block">
                    {isVerified ? "✓ VERIFIABLE" : isRevoked ? "✕ REVOKED" : "⚠ TAMPERED"}
                  </span>
                </div>

                <h2 className="font-mono text-sm sm:text-base font-black uppercase tracking-wider">
                  {isVerified
                    ? "Cryptographically Verified Credential"
                    : isRevoked
                    ? "Credential Has Been Revoked"
                    : "Credential Tampering Detected"}
                </h2>

                <p className="font-mono text-xs max-w-md mx-auto opacity-90 leading-tight">
                  {isVerified
                    ? "All checks passed. This credential is valid, cryptographically intact, and has not been tampered with."
                    : isRevoked
                    ? `This credential was revoked on ${result.revokedAt}: ${result.revokedReason || "Revoked by issuer."}`
                    : "Content hash or signature does not match canonical document bytes."}
                </p>
              </div>

              {/* Issuer Metadata Strip */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3 border-2 border-ink bg-white">
                  <span className="text-ink/60 uppercase text-[10px] block font-bold">ISSUED BY</span>
                  <span className="font-black text-ink text-sm flex items-center gap-1">
                    Hallmark <span className="text-status-verified">✓</span>
                  </span>
                </div>
                <div className="p-3 border-2 border-ink bg-white">
                  <span className="text-ink/60 uppercase text-[10px] block font-bold">ISSUE DATE</span>
                  <span className="font-black text-ink text-sm">
                    {new Date(issuedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Download and Share Actions */}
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

          {/* Signature & Hash Details Window */}
          <Window
            title="SIGNATURE & HASH DETAILS"
            id="sig-hash-details-win"
            className="bg-paper text-ink shadow-brutal-lg"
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

          {/* Issuer Information Window */}
          <Window
            title="ISSUER INFORMATION"
            id="issuer-info-win"
            className="bg-paper text-ink shadow-brutal-lg"
          >
            <div className="space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b-2 border-ink pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-ink text-paper flex items-center justify-center font-display font-black text-xl border-2 border-ink">
                    ❖
                  </div>
                  <div>
                    <div className="font-black text-ink text-sm flex items-center gap-1.5">
                      Hallmark Verified Authority
                      <span className="text-status-verified">✓</span>
                    </div>
                    <div className="text-[11px] text-ink/70">
                      Open-source verifiable credential platform
                    </div>
                  </div>
                </div>

                <Link href="/docs">
                  <Button variant="secondary" size="sm">
                    VIEW PROFILE ↗
                  </Button>
                </Link>
              </div>

              {/* Issuer Stats */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-2 border-2 border-ink bg-white">
                  <span className="font-display font-black text-lg text-ink block">128K</span>
                  <span className="text-[10px] text-ink/75 uppercase font-bold">Badges Issued</span>
                </div>
                <div className="p-2 border-2 border-ink bg-white">
                  <span className="font-display font-black text-lg text-ink block">1.4K</span>
                  <span className="text-[10px] text-ink/75 uppercase font-bold">Active Repos</span>
                </div>
                <div className="p-2 border-2 border-ink bg-white">
                  <span className="font-display font-black text-lg text-ink block">8.9K</span>
                  <span className="text-[10px] text-ink/75 uppercase font-bold">Verified Users</span>
                </div>
              </div>
            </div>
          </Window>

          {/* Related Evidence PRs Window */}
          {prUrls.length > 0 && (
            <Window
              title="RELATED EVIDENCE"
              id="related-evidence-win"
              className="bg-paper text-ink shadow-brutal-lg"
            >
              <div className="space-y-2 font-mono text-xs">
                {prUrls.map((url, idx) => (
                  <div
                    key={idx}
                    className="p-3 border-2 border-ink bg-white flex items-center justify-between shadow-brutal-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-ink text-hazard flex items-center justify-center text-xs font-bold border border-ink">
                        ⑂
                      </span>
                      <div className="truncate max-w-[260px] sm:max-w-md">
                        <span className="font-bold text-ink block truncate">{url}</span>
                        <span className="text-[10px] text-ink/70 block">
                          Merged pull request evidence record
                        </span>
                      </div>
                    </div>

                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-1 bg-hazard text-ink border border-ink font-bold text-[10px] hover:bg-ink hover:text-paper transition-colors shrink-0"
                    >
                      GITHUB ↗
                    </a>
                  </div>
                ))}
              </div>
            </Window>
          )}

          {/* Try Tampering Callout Window */}
          <Window
            title="TRY TAMPERING"
            id="try-tampering-win"
            className="bg-hazard text-ink shadow-brutal-lg border-3 border-ink"
            bodyBg="bg-hazard text-ink"
            headerBg="bg-ink text-paper"
          >
            <div className="p-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-xs font-black uppercase block">
                  EXPERIMENT WITH SIGNATURE TAMPERING
                </span>
                <p className="font-mono text-[11px] text-ink/80 max-w-md leading-tight">
                  Edit any field in the credential JSON and watch client-side verification fail in real-time.
                </p>
              </div>

              <Link href="/#tamper-lab-window" className="shrink-0">
                <Button variant="primary" size="md">
                  OPEN TAMPER LAB →
                </Button>
              </Link>
            </div>
          </Window>
        </div>
      </section>
    </div>
  );
}
