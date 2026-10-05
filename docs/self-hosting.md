# Self-Hosting Hallmark

Hallmark is fully open source under the MIT License and can be self-hosted on any Docker or Node.js infrastructure.

---

## 1. Prerequisites

- Node.js >= 20.0
- pnpm >= 9.0
- PostgreSQL database (or Docker Compose)
- GitHub OAuth Application

---

## 2. One-Command Local Setup

```bash
# 1. Clone repository
git clone https://github.com/your-org/hallmark.git
cd hallmark

# 2. Start PostgreSQL container
docker compose up -d

# 3. Install dependencies
pnpm install

# 4. Generate Ed25519 signing keys
pnpm keygen

# 5. Push Prisma schema
pnpm db:push

# 6. Seed demo credentials
pnpm db:seed

# 7. Start development server
pnpm dev
```

Visit `http://localhost:3000` to explore the landing page, dashboard, and demo badges!

---

## 3. GitHub OAuth Application Configuration

1. Visit [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers).
2. Click **New OAuth App**:
   - **Application Name**: `Hallmark (Self-Hosted)`
   - **Homepage URL**: `https://your-domain.com`
   - **Authorization Callback URL**: `https://your-domain.com/api/auth/callback/github`
3. Copy **Client ID** and generate a **Client Secret**.
4. Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in your `.env.local`.

---

## 4. Production Deployment Checklist

- [ ] Set `NEXT_PUBLIC_APP_URL` to your production HTTPS domain (no trailing slash).
- [ ] Store `SIGNING_PRIVATE_KEY` securely in secret manager; never commit to git.
- [ ] Set `TOKEN_ENCRYPTION_KEY` to a 64-character hex string (32 bytes).
- [ ] Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for multi-instance distributed rate limiting.
- [ ] Point DNS to your server or Vercel / Railway / Fly.io instance.
