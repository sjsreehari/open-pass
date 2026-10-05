# Contributing to Hallmark

Thank you for your interest in contributing to Hallmark!

---

## 1. Development Setup

```bash
# 1. Clone your fork
git clone https://github.com/<your-username>/hallmark.git
cd hallmark

# 2. Install dependencies
pnpm install

# 3. Start local Postgres
docker compose up -d

# 4. Generate local signing keys
pnpm keygen

# 5. Push schema & run tests
pnpm db:push
pnpm test
```

---

## 2. Adding New Badge Rules

To propose or implement a new badge rule (e.g. for documentation, security reviews, or maintainers):

1. Define the criteria and evidence requirements in `lib/rules/types.ts`.
2. Implement your evaluation logic in `lib/rules/<category>.ts`.
3. Add comprehensive unit tests in `tests/unit/<category>.test.ts` covering both positive qualification and anti-gaming negative cases.
4. Add the rule definition to `prisma/seed.ts`.

---

## 3. Testing & Pull Request Guidelines

Before submitting your PR:
- Run `pnpm typecheck` to ensure zero TypeScript errors.
- Run `pnpm test` to verify all cryptographic and rules unit tests pass.
- Run `pnpm lint` to check code formatting.
- Ensure your PR references an issue or explains the motivation clearly.
