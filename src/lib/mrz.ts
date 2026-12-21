// Machine-readable zone, the two lines at the bottom of every passport.
const clean = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<")
    .replace(/^<+|<+$/g, "");

const pad = (s: string, n = 44) => (s + "<".repeat(n)).slice(0, n);

export function passportNumber(login: string): string {
  let h = 5381;
  for (const c of login.toLowerCase()) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
  return `U${h.toString(36).toUpperCase().padStart(7, "0").slice(0, 7)}`;
}

export function mrzLines(opts: { login: string; name: string | null; merges: number; stamps: number; since: string | null }) {
  const name = clean(opts.name || opts.login);
  const line1 = pad(`P<OSS${name}<<${clean(opts.login)}`);
  const since = opts.since ? opts.since.slice(2, 10).replace(/-/g, "") : "000000";
  const line2 = pad(
    `${passportNumber(opts.login)}<OSS${since}<M${String(opts.merges).padStart(4, "0")}<S${String(opts.stamps).padStart(3, "0")}`,
  );
  return [line1, line2];
}
