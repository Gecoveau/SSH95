import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5195",
    channel: process.env.CHROME_CHANNEL || "chromium",
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: "npm run dev -- --port 5195 --strictPort",
    url: "http://127.0.0.1:5195",
    reuseExistingServer: false,
  },
});
