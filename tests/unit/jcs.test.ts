/**
 * Hallmark — JCS (JSON Canonicalization Scheme) Unit Tests
 */

import { describe, it, expect } from "vitest";
import { canonicalize, parseAndCanonicalize } from "../../lib/crypto/jcs";

describe("canonicalize (RFC 8785 JCS)", () => {
  // ─── Primitives ─────────────────────────────────────────────────────────────

  it("serializes null", () => {
    expect(canonicalize(null)).toBe("null");
  });

  it("serializes undefined as null", () => {
    expect(canonicalize(undefined)).toBe("null");
  });

  it("serializes booleans", () => {
    expect(canonicalize(true)).toBe("true");
    expect(canonicalize(false)).toBe("false");
  });

  it("serializes integers", () => {
    expect(canonicalize(42)).toBe("42");
    expect(canonicalize(-7)).toBe("-7");
    expect(canonicalize(0)).toBe("0");
  });

  it("serializes negative zero as 0", () => {
    expect(canonicalize(-0)).toBe("0");
  });

  it("serializes floating point numbers", () => {
    expect(canonicalize(3.14)).toBe("3.14");
    expect(canonicalize(1.5e10)).toBe("15000000000");
  });

  it("throws on non-finite numbers", () => {
    expect(() => canonicalize(Infinity)).toThrow();
    expect(() => canonicalize(-Infinity)).toThrow();
    expect(() => canonicalize(NaN)).toThrow();
  });

  // ─── Strings ────────────────────────────────────────────────────────────────

  it("serializes empty string", () => {
    expect(canonicalize("")).toBe('""');
  });

  it("serializes simple strings", () => {
    expect(canonicalize("hello")).toBe('"hello"');
  });

  it("escapes double quotes", () => {
    expect(canonicalize('say "hello"')).toBe('"say \\"hello\\""');
  });

  it("escapes backslashes", () => {
    expect(canonicalize("a\\b")).toBe('"a\\\\b"');
  });

  it("escapes control characters", () => {
    expect(canonicalize("\n")).toBe('"\\n"');
    expect(canonicalize("\r")).toBe('"\\r"');
    expect(canonicalize("\t")).toBe('"\\t"');
    expect(canonicalize("\b")).toBe('"\\b"');
    expect(canonicalize("\f")).toBe('"\\f"');
  });

  it("escapes low control chars as \\uXXXX", () => {
    expect(canonicalize("\x01")).toBe('"\\u0001"');
    expect(canonicalize("\x1f")).toBe('"\\u001f"');
  });

  // ─── Arrays ─────────────────────────────────────────────────────────────────

  it("serializes empty array", () => {
    expect(canonicalize([])).toBe("[]");
  });

  it("serializes array of primitives", () => {
    expect(canonicalize([1, "two", true, null])).toBe('[1,"two",true,null]');
  });

  it("serializes nested arrays", () => {
    expect(canonicalize([[1, 2], [3, 4]])).toBe("[[1,2],[3,4]]");
  });

  // ─── Objects ────────────────────────────────────────────────────────────────

  it("serializes empty object", () => {
    expect(canonicalize({})).toBe("{}");
  });

  it("sorts object keys lexicographically", () => {
    const obj = { z: 1, a: 2, m: 3 };
    expect(canonicalize(obj)).toBe('{"a":2,"m":3,"z":1}');
  });

  it("sorts keys regardless of insertion order", () => {
    const obj1 = { b: 1, a: 2 };
    const obj2 = { a: 2, b: 1 };
    expect(canonicalize(obj1)).toBe(canonicalize(obj2));
    expect(canonicalize(obj1)).toBe('{"a":2,"b":1}');
  });

  it("recursively sorts nested object keys", () => {
    const obj = {
      z: { b: 1, a: 2 },
      a: { d: 3, c: 4 },
    };
    expect(canonicalize(obj)).toBe('{"a":{"c":4,"d":3},"z":{"a":2,"b":1}}');
  });

  // ─── Determinism ─────────────────────────────────────────────────────────────

  it("produces identical output for the same input regardless of key order", () => {
    const obj1 = { name: "Alice", age: 30, city: "NYC" };
    const obj2 = { city: "NYC", age: 30, name: "Alice" };
    expect(canonicalize(obj1)).toBe(canonicalize(obj2));
  });

  // ─── Complex credential-like object ──────────────────────────────────────────

  it("canonicalizes a credential-like object deterministically", () => {
    const cred = {
      validFrom: "2026-01-15T10:30:00.000Z",
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { name: "Hallmark", id: "https://hallmark.dev" },
      id: "https://hallmark.dev/v/abc123",
      "@context": ["https://www.w3.org/ns/credentials/v2"],
      credentialSubject: {
        githubId: 12345,
        githubLogin: "testuser",
        achievement: {
          repo: "owner/repo",
          level: "gold",
          badgeType: "contributor",
          criteria: "Merged 15+ PRs",
          evidence: { mergedPRs: 17 },
        },
      },
    };

    const canonical1 = canonicalize(cred);
    const canonical2 = canonicalize(cred);
    expect(canonical1).toBe(canonical2);

    // Keys should be sorted — "@context" (@ = 0x40) comes before "credentialSubject"
    expect(canonical1).toMatch(/^{"@context":/);
  });

  // ─── parseAndCanonicalize ────────────────────────────────────────────────────

  it("parses and re-canonicalizes JSON strings", () => {
    const json = '{"z":1,"a":2}';
    const result = parseAndCanonicalize(json);
    expect(result).toBe('{"a":2,"z":1}');
  });
});
