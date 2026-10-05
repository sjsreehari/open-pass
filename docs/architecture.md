# Hallmark Architecture & Technical Design

Hallmark is designed for developer trust, high caching efficiency, cryptographic integrity, and zero lock-in.

---

## System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client
        Browser[Web Browser / Dashboard]
        CLI[hallmark-verify CLI]
        GH[GitHub Readme / Action]
    end

    subgraph Hallmark Platform [Next.js App Router]
        API[/api/v1/ endpoints]
        Pages[App Pages /v/:id, /u/:login]
        SVG[Dynamic SVG Badge Engine]
        PNG[PNG Share Card Engine (Resvg + Satori)]
        Rules[Rules Engine (/lib/rules)]
        Crypto[Ed25519 Signing & JCS /lib/crypto]
    end

    subgraph Storage & Upstream
        DB[(PostgreSQL + Prisma)]
        GH_API[(GitHub GraphQL API)]
        LRU[(In-Memory LRU / Redis)]
    end

    Browser -->|OAuth Login| API
    GH -->|Request SVG| SVG
    CLI -->|Fetch Keys| API
    Pages -->|Verify Credential| Crypto
    API -->|Fetch Contributions| GH_API
    API -->|Cache Requests| LRU
    API -->|Persist Credentials| DB
    Crypto -->|Sign Credential| DB
```

---

## Core Components

### 1. Cryptographic Engine (`/lib/crypto`)
- `signing.ts`: Ed25519 key generation, canonicalization, SHA-256 hashing, signing, and signature verification.
- `jcs.ts`: Strict RFC 8785 JSON Canonicalization Scheme implementation.
- `encryption.ts`: AES-256-GCM authenticated token encryption protecting GitHub access tokens at rest.
- `ip-hash.ts`: Salted privacy-safe SHA-256 hashing for audit logs.

### 2. Badge Rules Engine (`/lib/rules`)
- Contributor badge tiers: Bronze, Silver, Gold, Platinum.
- Anti-gaming mitigations:
  - Minimum changed lines requirement (ignores trivial changes < 3 lines).
  - Rapid self-merge detection (ignores PRs merged < 10s after creation).
  - Excludes user's own repositories for contributor badge issuance.
  - Star and unique contributor count thresholds for Gold/Platinum.

### 3. Rendering Pipeline (`/lib/svg`, `/app/card`)
- Dynamic SVG badges: Compact shields-style and detailed card variants with `?theme=dark|light`.
- 1200x630 shareable PNG cards generated via `@resvg/resvg-js` with embedded QR codes.

### 4. Key Management & Rotation
- Private key seed is stored in server-only environment variable `SIGNING_PRIVATE_KEY`.
- Public keys are exposed via standard JWKS format at `/.well-known/keys.json` with unique key IDs (`key-1`, `key-2`), allowing rotation without invalidating older credentials.
