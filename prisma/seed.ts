/**
 * Hallmark — Database Seed Script
 * ─────────────────────────────────────────────────────────────────────────────
 * Populates sample users, repositories, badge rules, and real cryptographically
 * signed credentials for local development and demonstration.
 *
 * Usage: pnpm db:seed
 */

import { PrismaClient } from "@prisma/client";
import { generateKeyPair, signCredential, UnsignedCredential } from "../lib/crypto/signing";
import { APP_CONFIG } from "../config/app";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Hallmark database...");

  // Generate a key pair or use environment keys
  let privateKey = process.env.SIGNING_PRIVATE_KEY;
  let publicKey = process.env.SIGNING_PUBLIC_KEY;
  const keyId = process.env.SIGNING_KEY_ID || "key-1";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!privateKey || !publicKey) {
    console.log("Generating fresh keypair for seeding...");
    const kp = await generateKeyPair();
    privateKey = kp.privateKey;
    publicKey = kp.publicKey;
  }

  // 1. Create Badge Rules
  const rules = [
    {
      key: "contributor_bronze",
      badgeType: "contributor" as const,
      level: "bronze" as const,
      thresholds: { mergedPRs: 1 },
      criteriaText: "Merged first pull request in repository",
    },
    {
      key: "contributor_silver",
      badgeType: "contributor" as const,
      level: "silver" as const,
      thresholds: { mergedPRs: 5 },
      criteriaText: "Merged 5+ pull requests with non-trivial contributions",
    },
    {
      key: "contributor_gold",
      badgeType: "contributor" as const,
      level: "gold" as const,
      thresholds: { mergedPRs: 15, reviews: 5, minStars: 10 },
      criteriaText: "Merged 15+ pull requests and submitted 5+ code reviews",
    },
    {
      key: "contributor_platinum",
      badgeType: "contributor" as const,
      level: "platinum" as const,
      thresholds: { mergedPRs: 30, reviews: 20, months: 6, minStars: 50 },
      criteriaText: "Merged 30+ pull requests and 20+ reviews across 6+ months",
    },
  ];

  for (const r of rules) {
    await prisma.badgeRule.upsert({
      where: { key: r.key },
      create: r,
      update: r,
    });
  }
  console.log("✓ Created badge rules");

  // 2. Create Demo User
  const user = await prisma.user.upsert({
    where: { githubLogin: "octocat" },
    create: {
      githubId: 583231,
      githubLogin: "octocat",
      name: "The Octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
    },
    update: {},
  });
  console.log(`✓ Created demo user: @${user.githubLogin}`);

  // 3. Create Sample Repos
  const repos = [
    {
      githubId: 10270250,
      fullName: "facebook/react",
      ownerLogin: "facebook",
      stars: 228000,
    },
    {
      githubId: 70107786,
      fullName: "vercel/next.js",
      ownerLogin: "vercel",
      stars: 125000,
    },
    {
      githubId: 106391451,
      fullName: "tailwindlabs/tailwindcss",
      ownerLogin: "tailwindlabs",
      stars: 82000,
    },
  ];

  const createdRepos: Record<string, string> = {};
  for (const r of repos) {
    const rec = await prisma.repo.upsert({
      where: { fullName: r.fullName },
      create: r,
      update: r,
    });
    createdRepos[r.fullName] = rec.id;
  }
  console.log("✓ Created repositories");

  // 4. Create and Sign Sample Credentials
  const sampleCredentials = [
    {
      id: "octo-react-gold",
      repoFullName: "facebook/react",
      level: "gold" as const,
      badgeType: "contributor" as const,
      criteriaKey: "contributor_gold",
      criteriaText: "Merged 18 PRs and submitted 6 reviews in facebook/react",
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
    {
      id: "octo-next-plat",
      repoFullName: "vercel/next.js",
      level: "platinum" as const,
      badgeType: "contributor" as const,
      criteriaKey: "contributor_platinum",
      criteriaText: "Merged 35 PRs and submitted 22 reviews across 8 months in vercel/next.js",
      evidence: {
        mergedPRs: 35,
        reviews: 22,
        activityMonths: 8.2,
        firstContribution: "2023-10-01T00:00:00Z",
        prUrls: [
          "https://github.com/vercel/next.js/pull/62000",
          "https://github.com/vercel/next.js/pull/64120",
        ],
      },
    },
    {
      id: "octo-tw-silver",
      repoFullName: "tailwindlabs/tailwindcss",
      level: "silver" as const,
      badgeType: "contributor" as const,
      criteriaKey: "contributor_silver",
      criteriaText: "Merged 7 PRs in tailwindlabs/tailwindcss",
      evidence: {
        mergedPRs: 7,
        reviews: 1,
        prUrls: ["https://github.com/tailwindlabs/tailwindcss/pull/14000"],
      },
    },
    {
      id: "octo-tw-bronze",
      repoFullName: "tailwindlabs/tailwindcss",
      level: "bronze" as const,
      badgeType: "contributor" as const,
      criteriaKey: "contributor_bronze",
      criteriaText: "Merged first PR in tailwindlabs/tailwindcss",
      evidence: {
        mergedPRs: 1,
        reviews: 0,
        prUrls: ["https://github.com/tailwindlabs/tailwindcss/pull/13500"],
      },
    },
  ];

  for (const s of sampleCredentials) {
    const unsigned: UnsignedCredential = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
      ],
      id: `${appUrl}/v/${s.id}`,
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { id: appUrl, name: APP_CONFIG.ISSUER_NAME },
      validFrom: new Date().toISOString(),
      credentialSubject: {
        githubLogin: user.githubLogin,
        githubId: user.githubId,
        achievement: {
          badgeType: s.badgeType,
          level: s.level,
          repo: s.repoFullName,
          criteria: s.criteriaText,
          evidence: s.evidence,
        },
      },
    };

    const { signed, contentHash } = await signCredential(unsigned, privateKey, keyId, appUrl);

    await prisma.credential.upsert({
      where: { id: s.id },
      create: {
        id: s.id,
        userId: user.id,
        repoId: createdRepos[s.repoFullName],
        badgeType: s.badgeType,
        level: s.level,
        criteriaKey: s.criteriaKey,
        json: signed as unknown as object,
        contentHash,
        keyId,
        isPublic: true,
      },
      update: {
        json: signed as unknown as object,
        contentHash,
      },
    });

    console.log(`✓ Signed & seeded credential: ${s.id} (${s.level} ${s.badgeType})`);
  }

  // 5. Create one Revoked Credential to test revocation states
  const revokedUnsigned: UnsignedCredential = {
    "@context": [
      "https://www.w3.org/ns/credentials/v2",
      "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
    ],
    id: `${appUrl}/v/revoked-demo`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    issuer: { id: appUrl, name: APP_CONFIG.ISSUER_NAME },
    validFrom: "2025-01-01T00:00:00Z",
    credentialSubject: {
      githubLogin: user.githubLogin,
      githubId: user.githubId,
      achievement: {
        badgeType: "contributor",
        level: "bronze",
        repo: "facebook/react",
        criteria: "Test revocation behavior",
        evidence: { mergedPRs: 1 },
      },
    },
  };

  const revokedSigned = await signCredential(revokedUnsigned, privateKey, keyId, appUrl);
  await prisma.credential.upsert({
    where: { id: "revoked-demo" },
    create: {
      id: "revoked-demo",
      userId: user.id,
      repoId: createdRepos["facebook/react"],
      badgeType: "contributor",
      level: "bronze",
      criteriaKey: "contributor_bronze",
      json: revokedSigned.signed as unknown as object,
      contentHash: revokedSigned.contentHash,
      keyId,
      revokedAt: new Date(),
      revokedReason: "Evidence pull request was deleted or found fraudulent.",
      isPublic: true,
    },
    update: {},
  });
  console.log("✓ Seeded revoked sample credential: revoked-demo");

  console.log("\n🎉 Database seeded successfully with cryptographically signed demo credentials!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
