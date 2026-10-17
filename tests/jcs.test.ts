/**
 * Hallmark — RFC 8785 (JSON Canonicalization Scheme - JCS) Comprehensive Test Suite
 * ─────────────────────────────────────────────────────────────────────────────
 * Validates JCS canonicalization against the official IETF RFC 8785 test vectors
 * (cyberphone/json-canonicalization), number serialization edge cases,
 * string escaping rules, and Unicode UTF-16 code-unit key sorting.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { canonicalize, parseAndCanonicalize } from "../lib/crypto/jcs";

describe("RFC 8785 Official Test Vectors", () => {
  const fixturesDir = path.resolve(__dirname, "fixtures/rfc8785");
  const vectorFiles = [
    { name: "arrays.json", desc: "Arrays and mixed structures" },
    { name: "french.json", desc: "Key sorting without locale collation" },
    { name: "structures.json", desc: "Nested objects, empty keys, and whitespace" },
    { name: "unicode.json", desc: "Preservation of unnormalized Unicode" },
    { name: "values.json", desc: "Numbers, literals, and string escaping" },
    { name: "weird.json", desc: "Surrogates, emojis, and high Unicode code points" },
  ];

  for (const { name, desc } of vectorFiles) {
    it(`correctly canonicalizes official vector: ${name} (${desc})`, () => {
      const inputRaw = fs.readFileSync(path.join(fixturesDir, "input", name), "utf-8");
      const expectedOutput = fs.readFileSync(path.join(fixturesDir, "output", name), "utf-8").trim();

      const parsed = JSON.parse(inputRaw);
      const actual = canonicalize(parsed);

      expect(actual).toBe(expectedOutput);
    });
  }
});

describe("RFC 8785 Number Serialization Edge Cases", () => {
  it("serializes 0 as '0'", () => {
    expect(canonicalize(0)).toBe("0");
    expect(canonicalize(0.0)).toBe("0");
  });

  it("serializes -0 as '0' (never '-0')", () => {
    expect(canonicalize(-0)).toBe("0");
    expect(canonicalize(-0.0)).toBe("0");
    expect(Object.is(-0, -0)).toBe(true);
    expect(canonicalize(-0)).toBe("0");
  });

  it("serializes small positive and negative integers", () => {
    expect(canonicalize(42)).toBe("42");
    expect(canonicalize(-42)).toBe("-42");
    expect(canonicalize(1)).toBe("1");
    expect(canonicalize(-1)).toBe("-1");
  });

  it("serializes safe integer boundaries", () => {
    expect(canonicalize(Number.MAX_SAFE_INTEGER)).toBe("9007199254740991");
    expect(canonicalize(Number.MIN_SAFE_INTEGER)).toBe("-9007199254740991");
  });

  it("formats decimal exponents per ECMAScript specification", () => {
    // Exactly 21 digits: serialized as plain integer string
    expect(canonicalize(1e20)).toBe("100000000000000000000");
    // Greater than 21 digits: serialized with exponent '1e+21'
    expect(canonicalize(1e21)).toBe("1e+21");

    // Negative exponents: 1e-6 is '0.000001', 1e-7 is '1e-7'
    expect(canonicalize(0.000001)).toBe("0.000001");
    expect(canonicalize(1e-6)).toBe("0.000001");
    expect(canonicalize(1e-7)).toBe("1e-7");
    expect(canonicalize(0.0000001)).toBe("1e-7");

    // Very large and small numbers
    expect(canonicalize(1e30)).toBe("1e+30");
    expect(canonicalize(1e-27)).toBe("1e-27");
  });

  it("formats floating point numbers without redundant trailing zeros", () => {
    expect(canonicalize(4.5)).toBe("4.5");
    expect(canonicalize(4.50)).toBe("4.5");
    expect(canonicalize(0.002)).toBe("0.002");
    expect(canonicalize(333333333.33333329)).toBe("333333333.3333333");
  });

  it("rejects non-finite numbers (NaN, Infinity, -Infinity)", () => {
    expect(() => canonicalize(NaN)).toThrow(RangeError);
    expect(() => canonicalize(Infinity)).toThrow(RangeError);
    expect(() => canonicalize(-Infinity)).toThrow(RangeError);
  });
});

describe("RFC 8785 Unicode Key Sorting Rules", () => {
  it("sorts object keys lexicographically by UTF-16 code units", () => {
    const input = { z: 1, a: 2, m: 3, B: 4, _x: 5, "@id": 6 };
    // ASCII code points: '@' (64) < 'B' (66) < '_' (95) < 'a' (97) < 'm' (109) < 'z' (122)
    expect(canonicalize(input)).toBe('{"@id":6,"B":4,"_x":5,"a":2,"m":3,"z":1}');
  });

  it("sorts regardless of initial key insertion order", () => {
    const aFirst = { a: 1, b: 2 };
    const bFirst = { b: 2, a: 1 };
    expect(canonicalize(aFirst)).toBe(canonicalize(bFirst));
    expect(canonicalize(aFirst)).toBe('{"a":1,"b":2}');
  });

  it("sorts keys without locale collation (French test)", () => {
    const french = {
      peach: "This sorting order",
      péché: "is wrong according to French",
      pêche: "but canonicalization MUST",
      sin: "ignore locale",
    };
    // In Unicode code units:
    // 'peach' (p, e, a...)
    // 'péché' (p, é [0x00e9], c...)
    // 'pêche' (p, ê [0x00ea], c...)
    // 'sin'   (s, i...)
    expect(canonicalize(french)).toBe(
      '{"peach":"This sorting order","péché":"is wrong according to French","pêche":"but canonicalization MUST","sin":"ignore locale"}'
    );
  });

  it("sorts surrogate pairs and supplementary characters correctly", () => {
    // High surrogate 0xD83D (emoji 😂) comes before BMP character 0xFB33 (דּ) in UTF-16 code units
    const obj = {
      "דּ": "hebrew",
      "😂": "emoji",
      "a": "ascii",
    };
    // 'a' (0x61) < 😂 (0xD83D...) < דּ (0xFB33)
    expect(canonicalize(obj)).toBe('{"a":"ascii","😂":"emoji","דּ":"hebrew"}');
  });

  it("recursively sorts keys in nested objects", () => {
    const nested = {
      z: { b: 1, a: 2 },
      a: { y: { d: 4, c: 3 }, x: [3, 2, 1] },
    };
    expect(canonicalize(nested)).toBe('{"a":{"x":[3,2,1],"y":{"c":3,"d":4}},"z":{"a":2,"b":1}}');
  });

  it("strictly preserves array element ordering", () => {
    const arr = [5, 4, 3, 2, 1];
    expect(canonicalize(arr)).toBe("[5,4,3,2,1]");

    const nested = { list: ["z", "a", "m"] };
    expect(canonicalize(nested)).toBe('{"list":["z","a","m"]}');
  });
});

describe("RFC 8785 String Escaping Rules", () => {
  it("escapes required characters: double quote and backslash", () => {
    expect(canonicalize('Hello "World"')).toBe('"Hello \\"World\\""');
    expect(canonicalize("C:\\path\\file")).toBe('"C:\\\\path\\\\file"');
  });

  it("escapes whitespace control characters as 2-character sequences", () => {
    expect(canonicalize("\b")).toBe('"\\b"');
    expect(canonicalize("\f")).toBe('"\\f"');
    expect(canonicalize("\n")).toBe('"\\n"');
    expect(canonicalize("\r")).toBe('"\\r"');
    expect(canonicalize("\t")).toBe('"\\t"');
  });

  it("escapes other C0 control characters (0x00 - 0x1F) as \\u00XX", () => {
    expect(canonicalize("\x00")).toBe('"\\u0000"');
    expect(canonicalize("\x07")).toBe('"\\u0007"');
    expect(canonicalize("\x1F")).toBe('"\\u001f"');
  });

  it("does NOT escape forward slashes", () => {
    expect(canonicalize("https://hallmark.dev/v/123")).toBe('"https://hallmark.dev/v/123"');
    expect(canonicalize("</script>")).toBe('"</script>"');
  });

  it("preserves literal UTF-8 characters without unicode escaping", () => {
    expect(canonicalize("€")).toBe('"€"');
    expect(canonicalize("日本語")).toBe('"日本語"');
    expect(canonicalize("🚀")).toBe('"🚀"');
  });
});

describe("JCS Object & JSON Value Handling", () => {
  it("serializes primitives", () => {
    expect(canonicalize(null)).toBe("null");
    expect(canonicalize(true)).toBe("true");
    expect(canonicalize(false)).toBe("false");
  });

  it("omits undefined and symbol properties from objects", () => {
    const obj = { a: 1, b: undefined, c: Symbol("test"), d: 2 };
    expect(canonicalize(obj)).toBe('{"a":1,"d":2}');
  });

  it("converts undefined in arrays to null", () => {
    const arr = [1, undefined, 3];
    expect(canonicalize(arr)).toBe("[1,null,3]");
  });

  it("invokes toJSON() on objects when present", () => {
    const obj = {
      date: new Date("2026-01-15T10:30:00.000Z"),
      custom: {
        toJSON() {
          return "custom-serialized";
        },
      },
    };
    expect(canonicalize(obj)).toBe('{"custom":"custom-serialized","date":"2026-01-15T10:30:00.000Z"}');
  });

  it("parseAndCanonicalize parses JSON strings and normalizes spacing and key order", () => {
    const input = `{\n  "b": 2,\n  "a": 1\n}`;
    expect(parseAndCanonicalize(input)).toBe('{"a":1,"b":2}');
  });
});
