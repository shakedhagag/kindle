import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    typecheck: { enabled: true, include: ["tests/**/*.test.ts"] },
  },
});
