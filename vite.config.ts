import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        // The domain package is pure: no Node APIs (Step 02 ticket).
        files: ["packages/domain/src/**"],
        rules: {
          "no-restricted-imports": ["error", { patterns: ["node:*"] }],
          "no-restricted-globals": [
            "error",
            "process",
            "Buffer",
            "__dirname",
            "__filename",
            "require",
          ],
        },
      },
    ],
  },
  run: {
    cache: true,
  },
});
