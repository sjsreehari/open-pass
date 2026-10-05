<p align="center">
  <img src="https://raw.githubusercontent.com/your-org/hallmark/main/public/logo.svg" width="96" height="96" alt="Hallmark Logo" />
</p>

<h1 align="center">Hallmark</h1>

<p align="center">
  <strong>Cryptographically verifiable badges for open source contributions.</strong><br />
  Signed with Ed25519 • RFC 8785 Canonical JSON • W3C Verifiable Credentials &amp; Open Badges 3.0
</p>

<p align="center">
  <!-- Dogfooding: Project's own verified contributor badge -->
  <a href="https://hallmark.dev/r/your-org/hallmark">
    <img src="https://img.shields.io/badge/Hallmark-Verified%20Contributor-06b6d4?logo=github&style=flat-square" alt="Verified Contributor" />
  </a>
  <a href="https://github.com/your-org/hallmark/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="MIT License" />
  </a>
  <a href="https://github.com/your-org/hallmark/actions">
    <img src="https://img.shields.io/badge/CI-Passing-10b981?style=flat-square" alt="CI Status" />
  </a>
  <a href="https://hallmark.dev/.well-known/keys.json">
    <img src="https://img.shields.io/badge/Keys-Ed25519%20JWKS-f59e0b?style=flat-square" alt="Public Keys" />
  </a>
</p>

<br />

> **The badge image is not the proof.**  
> Anyone can fake an image in Photoshop. The real proof is an **Ed25519-signed credential** behind a public verification URL. Hallmark provides mathematical integrity for open source achievements.

---

## ⚡ Key Features

- 🛡️ **Mathematical Trust**: Credentials follow **W3C Verifiable Credentials 2.0** and **Open Badges 3.0** with **RFC 8785 (JCS)** canonicalization and **Ed25519** signatures.
- 🔄 **Live 3-Point Audit**: Verification at `/v/<id>` validates (a) cryptographic signature, (b) content hash integrity, and (c) live GitHub pull request state.
- 🖼️ **Dynamic SVG Badges**: Auto-updating vector shields for your repository and profile READMEs (`/badge/<id>.svg`).
- 📇 **1200x630 Share Cards**: High-resolution shareable PNG cards with embedded QR codes linking directly to the verification page (`/card/<id>.png`).
- 💼 **One-Click LinkedIn Certification**: Direct Add-to-Profile certification URLs with prefilled authority and verification IDs.
- 🤖 **GitHub Action Included**: `hallmark/badge-action` automatically comments on merged PRs inviting contributors to claim their badge.
- 💻 **Offline CLI Verifier**: Verify credentials independently using `npx hallmark-verify <url>` with zero reliance on our servers.
- 🛡️ **Anti-Gaming Engine**: Rejects trivial changes under 3 lines, rapid self-merges (&lt;10s), and user-owned repositories for contributor tier calculations.

---

## 🔍 How Verification Works

```mermaid
sequenceDiagram
    autonumber
    actor Contributor as Developer
    participant Hallmark as Hallmark Engine
    participant GitHub as GitHub GraphQL API
    actor Verifier as Recruiter / Peer

    Contributor->>Hallmark: Connect GitHub & Scan
    Hallmark->>GitHub: Query merged PRs & reviews
    GitHub-->>Hallmark: Contribution history
    Hallmark->>Hallmark: Anti-gaming filters & JCS Canonicalization
    Hallmark->>Hallmark: Sign canonical bytes with Ed25519 key
    Hallmark-->>Contributor: Issue badge URL (/v/<id>)
    
    Note over Contributor: Embed in README or LinkedIn
    
    Verifier->>Hallmark: Visit /v/<id> (or run offline CLI)
    Hallmark->>GitHub: Live re-check (PRs still merged?)
    Hallmark-->>Verifier: ✅ Verified (Valid Signature + Hash Match)
```

---

## 🚀 Quick Start (Local Setup in 60 Seconds)

### Prerequisites
- Node.js >= 20.0
- `pnpm` (install with `npm i -g pnpm`)
- Docker & Docker Compose

### 1. Clone & Start Database
```bash
git clone https://github.com/your-org/hallmark.git
cd hallmark

# Start PostgreSQL on port 5432
docker compose up -d
```

### 2. Install & Generate Signing Keys
```bash
# Install dependencies
pnpm install

# Approve build scripts (pnpm v10+)
pnpm approve-builds --all

# Generate Ed25519 keypair and create .env.local
pnpm keygen
```

### 3. Push Database Schema & Seed Demo Badges
```bash
# Create tables in PostgreSQL
pnpm db:push

# Seed demo users, repositories, and signed credentials
pnpm db:seed
```

### 4. Run Development Server
```bash
pnpm dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!

---

## 🧪 Running Tests

Hallmark comes with an automated unit test suite covering key generation, JCS canonicalization, token encryption, rules engine, and **tamper tests** (every tamper test must fail verification):

```bash
# Run unit test suite
pnpm test
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Public URL of your Hallmark deployment | `http://localhost:3000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://hallmark:...@localhost:5432/hallmark` |
| `AUTH_SECRET` | NextAuth encryption secret (32+ chars) | Generated with `openssl rand -hex 32` |
| `GITHUB_CLIENT_ID` | GitHub OAuth App Client ID | From GitHub Developer Settings |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App Client Secret | From GitHub Developer Settings |
| `SIGNING_PRIVATE_KEY` | Base64url Ed25519 private key seed | Generated via `pnpm keygen` |
| `SIGNING_PUBLIC_KEY` | Base64url Ed25519 public key | Generated via `pnpm keygen` |
| `SIGNING_KEY_ID` | Key identifier for rotation support | `key-1` |
| `TOKEN_ENCRYPTION_KEY` | AES-256 hex key for OAuth tokens at rest | 64-character hex string |
| `ADMIN_GITHUB_LOGINS` | Comma-separated list of admin logins | `your-github-login` |
| `IP_HASH_SALT` | Salt for privacy-safe verification logging | 32-character hex string |

---

## 🏆 Badge Tiers & Criteria

| Tier | Merged PRs | Code Reviews | Tenure / Criteria | Anti-Gaming Rules |
| :--- | :---: | :---: | :--- | :--- |
| 🥉 **Bronze** | 1 | 0 | First merged PR in project | Minimum 3 changed lines, &gt;10s merge window |
| 🥈 **Silver** | 5 | 0 | 5 non-trivial merged PRs | Excludes docs-only unless opted in |
| 🥇 **Gold** | 15 | 5 | Multi-contributor impact | Repo must have &ge;10 stars |
| 💎 **Platinum** | 30 | 20 | Sustained activity over 6+ months | Repo must have &ge;50 stars and &ge;5 contributors |

---

## 💻 Standalone Verification CLI

Verify any Hallmark credential offline:

```bash
# Verify via URL
npx hallmark-verify https://hallmark.dev/v/octo-react-gold

# Verify a local JSON file
npx hallmark-verify ./my-badge.json
```

---

## 📚 Documentation

- [System Architecture](docs/architecture.md)
- [Verification Specification](docs/verification-spec.md)
- [Public API Reference](docs/api.md)
- [Self-Hosting Guide](docs/self-hosting.md)
- [Security Policy & Threat Model](SECURITY.md)
- [Roadmap & Good First Issues](docs/ROADMAP.md)

---

## 📄 License

MIT License &copy; 2026 Hallmark Contributors.
