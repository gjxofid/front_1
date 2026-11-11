import { defineConfig, devices } from "@playwright/test";

const PORT = 3100; // 3000 is left free for the dev server
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    // /recommend must show the "no key" message, so make sure no key leaks in from the shell
    env: { AI_GATEWAY_API_KEY: "", VERCEL_OIDC_TOKEN: "" },
  },
});
