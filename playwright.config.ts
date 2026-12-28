import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 30000,
  use: {
    baseURL: "http://127.0.0.1:3098",
    launchOptions: {
      executablePath: process.env.CHROME_BIN,
      args: ["--no-sandbox"],
    },
  },
  webServer: {
    command: "npm start -- -H 127.0.0.1 -p 3098",
    url: "http://127.0.0.1:3098",
  },
});
