import { defineConfig } from "@playwright/test";

// The site is served as it will be published: plain files, no build.
export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://127.0.0.1:4173", contextOptions: { reducedMotion: "reduce" } },
  webServer: { command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory site", url: "http://127.0.0.1:4173" },
});
