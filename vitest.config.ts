import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: [
      "tests/unit/**/*.test.{ts,tsx}",
      "tests/integration/**/*.test.{ts,tsx}",
      "tests/security/**/*.test.{ts,tsx}",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      include: [
        "src/lib/utils/**/*.{ts,tsx}",
        "src/lib/design/**/*.{ts,tsx}",
        "src/lib/auth/password.ts",
        "src/lib/auth/totp.ts",
        "src/lib/auth/rbac.ts",
        "src/lib/security/rate-limit.ts",
        "src/lib/jobs/queue.ts",
        "src/lib/db/seed-data.ts",
        "src/components/ui/**/*.{ts,tsx}",
        "src/components/design-system/**/*.{ts,tsx}",
        "src/services/learning.service.ts",
        "src/services/assignment.service.ts",
        "src/services/certificate.service.ts",
      ],
      exclude: ["src/**/*.d.ts", "src/components/**/index.ts"],
      thresholds: {
        lines: 85,
        functions: 85,
        branches: 85,
        statements: 85,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
