import type { MergedPull } from "@/lib/github";

/** A pull request that counts. Say what's different about yours. */
export const pull = (over: Partial<MergedPull> = {}): MergedPull => ({
  repo: "acme/rocket", owner: "acme", ownerAvatar: "", ownerType: "Organization", stars: 900, language: null, languageColor: null,
  number: 1, title: "fix: land softly", url: "https://github.com/acme/rocket/pull/1", createdAt: "2026-03-01T00:00:00Z", mergedAt: "2026-03-02T00:00:00Z",
  additions: 30, deletions: 12, mergeCommit: null, githubSigned: false, signer: null, author: "sam", mergedBy: "alex", kind: "fix", ...over,
});
