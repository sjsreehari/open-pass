export class GitHubError extends Error {
  /**
   * Next bundles pages and pictures separately, so this class exists twice, while
   * the cache they share hands a failure from one to the other. `instanceof`
   * therefore looks at the name instead of asking which copy made it.
   */
  static [Symbol.hasInstance](e: unknown): boolean {
    return e instanceof Error && e.name === "GitHubError";
  }

  constructor(
    message: string,
    public code: "not_found" | "rate_limited" | "no_token" | "upstream",
  ) {
    super(message);
    this.name = "GitHubError";
  }
}
