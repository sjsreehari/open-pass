import { describe, expect, it } from "vitest";
import { GET as badge } from "@/app/badge/[login]/[kind]/route";
import { GET as count, POST as beat } from "@/app/api/presence/route";
import nextConfig from "../next.config";

// What may be kept, and for how long. Every answer that isn't kept is work for the server.

describe("how long things are kept", () => {
  it("a finished picture: an hour by browsers, six by our host", async () => {
    const res = await badge(new Request("http://localhost/badge/demo/merged.svg"), { params: Promise.resolve({ login: "demo", kind: "merged.svg" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400");
  });

  it("a picture that isn't there: not at all", async () => {
    const res = await badge(new Request("http://localhost/badge/demo/nothing.svg"), { params: Promise.resolve({ login: "demo", kind: "nothing.svg" }) });
    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("the live count is shared for half a minute, and a heartbeat never is", async () => {
    expect((await count()).headers.get("Cache-Control")).toContain("s-maxage=30");
    const res = await beat(new Request("http://localhost/api/presence", { method: "POST", body: JSON.stringify({ id: "abcdefghij0123456789" }) }));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("the big pictures of our own pages: a month", async () => {
    const rule = (await nextConfig.headers!()).find((h) => h.source === "/art/:path*");
    expect(rule?.headers).toEqual([{ key: "Cache-Control", value: "public, max-age=2592000" }]);
  });
});
