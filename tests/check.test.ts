import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/check/[login]/route";
import { getMerges } from "@/lib/github";
import { speak } from "@/lib/lang";

// The "Check for new merges" button, with a pretend GitHub that counts what it is asked.

const { thrown } = vi.hoisted(() => ({ thrown: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag: thrown, unstable_cache: (f: unknown) => f }));

let merged = 1, down = false;
const asked: string[] = [];
const node = (number: number, login: string) => ({
  number, title: "Add a tail", url: `https://github.com/bo/kite/pull/${number}`, createdAt: "2026-03-01T00:00:00Z", mergedAt: "2026-03-02T00:00:00Z", additions: 30, deletions: 2,
  author: { login, __typename: "User" }, mergedBy: { login: "bo" }, labels: { nodes: [] }, mergeCommit: null,
  repository: { nameWithOwner: "bo/kite", isPrivate: false, stargazerCount: 2, primaryLanguage: null, owner: { login: "bo", avatarUrl: "", __typename: "User" } },
});
const check = async (login: string) => {
  const res = await POST(new Request("http://localhost/", { method: "POST" }), { params: Promise.resolve({ login }) });
  return { status: res.status, body: await res.json() };
};

beforeAll(() => {
  process.env.GITHUB_TOKEN = "test";
  globalThis.fetch = async (_url, init) => {
    if (down) return new Response("", { status: 429 });
    const { query, variables } = JSON.parse(String(init?.body));
    asked.push(query);
    const login = /author:(\S+)/.exec(variables.q)![1];
    return Response.json({ data: { search: { issueCount: merged, pageInfo: { hasNextPage: false, endCursor: null }, nodes: Array.from({ length: merged }, (_, i) => node(i + 1, login)) } } });
  };
});
beforeEach(() => { merged = 1; down = false; asked.length = 0; thrown.mockReset(); });

describe("looking for new merges", () => {
  it("only counts when there is nothing new, and once in five minutes", async () => {
    await getMerges("ana");
    asked.length = 0;
    expect(await check("ana")).toEqual({ status: 200, body: { more: 0 } });
    await check("Ana");
    expect(asked).toHaveLength(1);
    expect(asked[0]).not.toContain("nodes");
    expect(thrown).not.toHaveBeenCalled();
  });
  it("has the passport read again when there is more, and then it's settled", async () => {
    const before = await getMerges("cy");
    merged = 3;
    expect((await check("cy")).body).toEqual({ more: 2 });
    expect(thrown).toHaveBeenCalledExactlyOnceWith("gh:merges:cy", { expire: 0 });
    const after = await getMerges("cy");
    expect([before.pulls.length, after.pulls.length]).toEqual([1, 3]);
    expect(after.readAt).toBeGreaterThanOrEqual(before.readAt!);
    expect((await check("cy")).body).toEqual({ more: 0 });
    expect(thrown).toHaveBeenCalledTimes(1);
  });
  it("keeps the passport as it is when GitHub doesn't answer", async () => {
    await getMerges("dee");
    down = true;
    expect((await check("dee")).status).toBe(503);
    expect(thrown).not.toHaveBeenCalled();
    expect((await getMerges("dee")).pulls).toHaveLength(1);
  });
  it("never asks about the sample, or about what isn't a name", async () => {
    expect((await check("demo")).body).toEqual({ more: 0 });
    expect((await check("-no-")).status).toBe(400);
    expect(asked).toEqual([]);
  });
});

it("says how long ago in every language", () => {
  expect([1, 59, 119, 120, 2880].map(speak("en").ago)).toEqual(["1 minute ago", "59 minutes ago", "1 hour ago", "2 hours ago", "2 days ago"]);
  expect([speak("es").ago(120), speak("de").ago(120), speak("fr").ago(120)]).toEqual(["hace 2 horas", "vor 2 Stunden", "il y a 2 heures"]);
});
