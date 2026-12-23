import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    // "server-only" throws outside Next, and the tests are a server too
    alias: { "@": at("./src"), "server-only": at("./tests/server-only.ts") },
  },
  test: { include: ["tests/**/*.test.ts"], setupFiles: ["./tests/offline.ts"], testTimeout: 20_000 },
});
