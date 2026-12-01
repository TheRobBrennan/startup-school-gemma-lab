import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000",
    launchOptions: {
      args: process.env.PLAYWRIGHT_HOST_RULES ? [`--host-resolver-rules=${process.env.PLAYWRIGHT_HOST_RULES}`] : [],
    },
  },
});
