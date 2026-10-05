# Security Policy & Threat Model

Security is fundamental to Hallmark. Because Hallmark badges assert verifiable developer reputation, our threat model anticipates and defends against sophisticated forgery, tampering, and farming attacks.

---

## 1. Threat Model & Mitigations

| Threat | Attack Vector | Hallmark Mitigation |
| :--- | :--- | :--- |
| **Image Forgery** | Attacker downloads a Gold badge SVG/PNG and edits the username in Photoshop/Figma. | **The image is NOT the proof.** All badges link to `/v/<id>`. Verifiers check the cryptographic signature; image pixels convey zero trust without the verify URL. |
| **Credential Tampering** | Attacker modifies `level: "bronze"` to `"platinum"` or changes the GitHub login in the JSON. | **RFC 8785 (JCS) Canonicalization & Ed25519 Signature.** Changing even a single bit in the JSON changes the SHA-256 hash and invalidates the Ed25519 signature. (Tested by 10+ tamper unit tests). |
| **Fake Evidence / Merged farming** | Attacker creates dummy repos or opens and self-merges trivial commits within seconds. | **Rules Engine Anti-Gaming Filters:**<br>• Minimum 3 changed lines per PR.<br>• Excludes PRs opened and merged in &lt;10 seconds.<br>• Excludes repos owned by the contributor.<br>• Requires minimum stars and contributor counts for Gold/Platinum. |
| **Deleted / Reverted Evidence** | Attacker gets a badge, then deletes the repository or reverts the PR. | **Live GitHub Re-Check:** Verification page `/v/<id>` re-queries GitHub API to ensure evidence PRs are still merged on GitHub. |
| **Key Compromise** | An issuer signing key is leaked or compromised. | **Public Key Rotation & Revocation:**<br>• Keys are identified by key ID (`key-1`, `key-2`) via `/.well-known/keys.json`.<br>• Compromised keys can be retired without invalidating old credentials.<br>• Any compromised credential can be instantly revoked in `/admin`. |

---

## 2. Token Security & Storage

- GitHub OAuth tokens are encrypted at rest using **AES-256-GCM** with random 96-bit initialization vectors and 128-bit authentication tags.
- Tokens are decrypted only in memory when executing authorized GitHub API queries.
- Raw GitHub tokens are never logged or exposed in client bundles.
- We request only read-only public data scopes (`read:user`, `user:email`).

---

## 3. Privacy & IP Anonymization

- Visitor IP addresses logging verification queries are anonymized using salted SHA-256 hashes: `SHA-256(IP + salt)`.
- Raw IP addresses are never persisted in the database.

---

## 4. Reporting a Vulnerability

If you discover a security vulnerability in Hallmark, please report it via GitHub Security Advisories or email `security@hallmark.dev`. Please allow 48 hours for acknowledgment before any public disclosure.
