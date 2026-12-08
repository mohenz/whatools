import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: { include: ["lib/**/*.test.ts", "features/**/*.test.ts", "engine/**/*.test.ts", "server/**/*.test.ts"] },
});
