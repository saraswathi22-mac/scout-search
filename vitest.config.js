import {
  defineConfig,
  mergeConfig,
  configDefaults,
} from "vitest/config";

import viteConfig from "./vite.config.js";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      globals: false,
      setupFiles: ["./src/test/setup.js"],
      exclude: [
        ...configDefaults.exclude,
        "**/.netlify/**",
      ],
    },
  }),
);
