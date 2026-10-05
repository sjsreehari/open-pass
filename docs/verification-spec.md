# Hallmark Verification Specification v1.0

This document specifies the cryptographic credential format, canonicalization procedure, hashing, signing algorithms, and independent verification workflow for **Hallmark** badges.

---

## 1. Overview & Standards Compatibility

Hallmark credentials are built to conform with:
- **W3C Verifiable Credentials Data Model v2.0**
- **1EdTech Open Badges 3.0**
- **RFC 8785: JSON Canonicalization Scheme (JCS)**
- **RFC 8037: Ed25519 (EdDSA) in JOSE / COSE**

The cryptographic proof is independent of any image file. While Hallmark renders dynamic SVGs and shareable PNG cards, the image itself is merely a visual reference to a canonical credential URL (`https://<host>/v/<credentialId>`).

---

## 2. Credential Document Structure

Each issued badge is represented by an unsigned JSON document, plus an attached `proof` object.

```json
{
  "@context": [
    "https://www.w3.org/ns/credentials/v2",
    "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json"
  ],
  "id": "https://hallmark.dev/v/octo-react-gold",
  "type": [
    "VerifiableCredential",
    "OpenBadgeCredential"
  ],
  "issuer": {
    "id": "https://hallmark.dev",
    "name": "Hallmark"
  },
  "validFrom": "2026-01-15T10:30:00.000Z",
  "credentialSubject": {
    "githubLogin": "octocat",
    "githubId": 583231,
    "achievement": {
      "badgeType": "contributor",
      "level": "gold",
      "repo": "facebook/react",
      "criteria": "Merged 15+ pull requests and submitted 5+ code reviews",
      "evidence": {
        "mergedPRs": 18,
        "reviews": 6,
        "firstContribution": "2024-03-12T00:00:00Z",
        "prUrls": [
          "https://github.com/facebook/react/pull/28001",
          "https://github.com/facebook/react/pull/28450"
        ]
      }
    }
  },
  "proof": {
    "type": "Ed25519Signature2020",
    "created": "2026-01-15T10:30:01.000Z",
    "verificationMethod": "https://hallmark.dev/.well-known/keys.json#key-1",
    "proofValue": "4QeE...base64url...F9k="
  }
}
```

---

## 3. Signing Flow

1. **Construct Unsigned Credential**: Assemble the JSON document containing all fields except `proof`.
2. **Canonicalize (JCS)**: Serialize the unsigned document according to **RFC 8785 (JSON Canonicalization Scheme)**. All object keys are sorted lexicographically by Unicode code point, whitespace is removed, and numeric/string encodings follow standard rules.
3. **SHA-256 Hashing**: Compute the SHA-256 digest of the canonical UTF-8 bytes. The 64-character lowercase hex string is stored in the database as `contentHash`.
4. **Sign with Ed25519**: Sign the exact canonical byte stream with the issuer's Ed25519 private key seed.
5. **Assemble Proof**: Attach the proof object containing `type: "Ed25519Signature2020"`, the creation timestamp, the key URL identifier (`verificationMethod`), and the base64url-encoded signature (`proofValue`).

---

## 4. Independent Verification Procedure (Offline)

Any third party can verify a Hallmark credential without trusting the Hallmark web application:

1. **Retrieve the Credential**: Download the raw signed credential JSON from `https://<host>/v/<id>.json` or read from a local file.
2. **Separate Document & Proof**: Extract the `proof` object. The remaining document is the unsigned credential.
3. **Canonicalize & Hash**: Run RFC 8785 canonicalization on the unsigned credential and calculate its SHA-256 hash. Verify that it matches the issuer's recorded content hash.
4. **Fetch the Public Key**: Extract the URL from `proof.verificationMethod` (e.g. `https://<host>/.well-known/keys.json#key-1`). Retrieve the public key corresponding to the key ID fragment.
5. **Verify the Signature**: Run Ed25519 verification over the canonical bytes using the public key and `proof.proofValue`.
6. **Live Evidence Audit (Optional)**: Query the GitHub API for the pull request URLs listed in `credentialSubject.achievement.evidence.prUrls` to verify they remain merged.

### Standalone CLI Verifier

We provide an open source CLI verifier requiring zero reliance on Hallmark servers beyond public key discovery:

```bash
npx hallmark-verify https://hallmark.dev/v/octo-react-gold
```
