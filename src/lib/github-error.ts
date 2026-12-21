export class GitHubError extends Error {
  constructor(
    message: string,
    public code: "not_found" | "rate_limited" | "no_token" | "upstream",
  ) {
    super(message);
  }
}
