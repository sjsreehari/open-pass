# Hallmark Public API v1 Documentation

All endpoints return JSON unless requesting `.svg` or `.png` formats. Cross-Origin Resource Sharing (CORS) is enabled on all public `GET` routes.

---

## 1. Verification API

### `GET /api/v1/verify/:id`
Executes full cryptographic and live GitHub verification of a credential.

#### Response `200 OK`
```json
{
  "valid": true,
  "status": "verified",
  "credentialId": "octo-react-gold",
  "checks": {
    "signatureValid": true,
    "hashMatches": true,
    "evidenceRechecked": true,
    "evidenceRecheckNote": "Verified against live GitHub Pull Request records."
  },
  "details": {
    "contentHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "keyId": "key-1",
    "publicKey": "ZgNPlzYINH3YkfIzDbzZ-pFw05D0X1TpaukLiB6e7oE",
    "issuedAt": "2026-01-15T10:30:00.000Z",
    "holder": {
      "githubLogin": "octocat",
      "githubId": 583231
    },
    "achievement": {
      "badgeType": "contributor",
      "level": "gold",
      "repo": "facebook/react",
      "criteria": "Merged 15+ pull requests and submitted 5+ code reviews"
    }
  }
}
```

---

## 2. Raw Credential Endpoint

### `GET /v/:id.json`
Returns the exact W3C OpenBadge 3.0 signed Verifiable Credential document.

---

## 3. User Credentials

### `GET /api/v1/users/:login/credentials`
Lists all public credentials earned by a specific GitHub user.

---

## 4. Public Keys (JWKS)

### `GET /.well-known/keys.json`
Returns public keys in JWK Set format for Ed25519 signature verification.

---

## 5. Dynamic Badge Images

- `GET /badge/:id.svg` (`?style=compact|card&theme=dark|light`)
- `GET /badge/:login/:owner/:repo.svg`
- `GET /card/:id.png` (1200x630 share card with QR code)
- `GET /u/:login/badge.svg` (Combined profile summary badge)
