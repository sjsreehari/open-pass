import { LOGIN_RE, REPO_PART_RE } from "./config";
import { plainPath } from "./lang";
import { isKind } from "./work";

/** The username in "@name", "github.com/name" or a full profile link. */
export const cleanLogin = (v: string) => v.trim().replace(/^https?:\/\//i, "").replace(/^(www\.)?github\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0];

/** Turns whatever someone pastes into the page that can answer it. Pure. */
export function lookup(input: string): string | null {
  // people often paste the whole README snippet: the link target is what counts
  const snippet = /<a\s[^>]*href="([^"\s]+)"/i.exec(input) ?? /\]\(([^\s()]+)\)\s*$/.exec(input.trim());
  const text = (snippet ? snippet[1] : input).trim();
  const pull = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/\s]+)\/([^/\s]+)\/pull\/(\d+)/i.exec(text) ?? /^([^/\s#]+)\/([^/\s#]+)#(\d+)$/.exec(text);
  if (pull && REPO_PART_RE.test(pull[1]) && REPO_PART_RE.test(pull[2])) return `/v/${pull[1]}/${pull[2]}/${pull[3]}`;

  const onGitHub = /^(?:https?:\/\/)?(?:www\.)?github\.com(?:\/|$)/i.test(text);
  const path = text.replace(/^https?:\/\/[^/]+/i, "").replace(/^(www\.)?github\.com/i, "").split(/[?#]/)[0].replaceAll("%40", "@");
  // a page of ours may have its language in front: /es/@ada
  const parts = (onGitHub ? path : plainPath(path)).split("/").filter(Boolean);
  // our picture addresses start with what they show; on GitHub those words are just names
  const picture = !onGitHub && parts.length > 1 && /^(badge|stamp|visa|passport)$/.test(parts[0]) ? parts.shift() : null;
  const [who, owner, repoRaw, kindRaw] = parts;
  const login = (who ?? "").replace(/^@/, "").replace(/\.svg$/, "");
  if (!LOGIN_RE.test(login)) return null;
  // a badge that counts across every project, as its picture or as the page it links to
  const total = picture === "badge" ? owner?.replace(/\.svg$/, "") : owner === "badges" ? /[?&]badge=([a-z]+)(?:[&#]|$)/.exec(text)?.[1] : undefined;
  if (!onGitHub && !repoRaw && (picture === "badge" || owner === "badges")) return `/@${login}/badges${total && /^[a-z]+$/.test(total) ? `?badge=${total}` : ""}`;
  if (!onGitHub && !repoRaw && owner === "travel-back") return `/@${login}/travel-back`;
  const repo = repoRaw?.replace(/\.svg$/, "");
  if (owner && repo && REPO_PART_RE.test(owner) && REPO_PART_RE.test(repo)) {
    const kind = kindRaw?.replace(/\.(svg|gif)$/, "");
    return `/@${login}/${owner}/${repo}${kind && isKind(kind) ? `/${kind}` : ""}`;
  }
  return parts.length === 1 ? `/@${login}` : null;
}
