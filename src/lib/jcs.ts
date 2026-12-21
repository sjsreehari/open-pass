// RFC 8785 JSON Canonicalization Scheme for the JSON shapes we sign
// (objects, arrays, strings, finite numbers, booleans, null).
// Shared by the server and the in-browser verifier.
export function canonicalize(value: unknown): string {
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Non-finite number");
    return JSON.stringify(value);
  }
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort((a, b) => {
        // RFC 8785 sorts by UTF-16 code units
        return a < b ? -1 : a > b ? 1 : 0;
      });
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`).join(",")}}`;
  }
  throw new Error(`Cannot canonicalize ${typeof value}`);
}
