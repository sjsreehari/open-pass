/**
 * Hallmark — JCS (JSON Canonicalization Scheme) Implementation
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements RFC 8785 (JSON Canonicalization Scheme) for deterministic
 * JSON serialization before hashing and signing.
 *
 * JCS rules:
 * - Object keys sorted lexicographically (Unicode code point order)
 * - No whitespace
 * - Numbers serialized per ES6 specification
 * - Strings use Unicode escape sequences for control chars and non-ASCII
 */

/**
 * Canonicalizes a JSON-serializable value per RFC 8785 (JCS).
 * Returns the canonical UTF-8 string representation.
 */
export function canonicalize(value: unknown): string {
  return serializeValue(value);
}

function serializeValue(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) return "null";
  if (typeof value === "object" && typeof (value as { toJSON?: unknown }).toJSON === "function") {
    value = (value as { toJSON: () => unknown }).toJSON();
  }
  if (value === null) return "null";
  if (value === undefined) return "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return serializeNumber(value);
  if (typeof value === "string") return serializeString(value);
  if (Array.isArray(value)) return serializeArray(value);
  if (typeof value === "object") return serializeObject(value as Record<string, unknown>);
  throw new TypeError(`Cannot canonicalize value of type: ${typeof value}`);
}

function serializeNumber(n: number): string {
  if (!isFinite(n)) {
    throw new RangeError(`JCS: Cannot serialize non-finite number: ${n}`);
  }
  if (Object.is(n, -0)) return "0";
  return String(n);
}

function serializeString(str: string): string {
  let result = '"';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    const char = str.charAt(i);

    if (code === 0x22) {
      result += '\\"';
    } else if (code === 0x5c) {
      result += "\\\\";
    } else if (code === 0x08) {
      result += "\\b";
    } else if (code === 0x0c) {
      result += "\\f";
    } else if (code === 0x0a) {
      result += "\\n";
    } else if (code === 0x0d) {
      result += "\\r";
    } else if (code === 0x09) {
      result += "\\t";
    } else if (code < 0x20) {
      // Control characters → \uXXXX
      result += "\\u" + code.toString(16).padStart(4, "0");
    } else if (code >= 0xd800 && code <= 0xdbff) {
      // High surrogate — handle surrogate pair
      const nextCode = str.charCodeAt(i + 1);
      if (nextCode >= 0xdc00 && nextCode <= 0xdfff) {
        result += char + str.charAt(i + 1);
        i++;
      } else {
        result += "\\u" + code.toString(16).padStart(4, "0");
      }
    } else {
      result += char;
    }
  }
  result += '"';
  return result;
}

function serializeArray(arr: unknown[]): string {
  if (arr.length === 0) return "[]";
  const items = arr.map((item) => {
    if (item === undefined || typeof item === "symbol") {
      return "null";
    }
    return serializeValue(item);
  });
  return "[" + items.join(",") + "]";
}

function serializeObject(obj: Record<string, unknown>): string {
  const sortedKeys = Object.keys(obj).sort();
  const pairs: string[] = [];

  for (const key of sortedKeys) {
    const val = obj[key];
    if (val === undefined || typeof val === "symbol") {
      continue;
    }
    const serializedKey = serializeString(key);
    const serializedValue = serializeValue(val);
    pairs.push(serializedKey + ":" + serializedValue);
  }

  return "{" + pairs.join(",") + "}";
}

/**
 * Parses a JSON string and re-canonicalizes it.
 * Useful for verifying canonicalization of received credentials.
 */
export function parseAndCanonicalize(jsonString: string): string {
  const parsed = JSON.parse(jsonString) as unknown;
  return canonicalize(parsed);
}
