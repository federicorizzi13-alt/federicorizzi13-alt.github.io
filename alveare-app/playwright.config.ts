import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100/alveare/",
    trace: "off",
  },
  webServer: {
    // L'export statico genera gli URL con prefisso /alveare (basePath), ma
    // scrive i file in out/ senza quel prefisso: li serviamo da una
    // sottocartella "alveare" perché i link interni combacino.
    command:
      "rm -rf .e2e-serve && mkdir -p .e2e-serve && cp -r out .e2e-serve/alveare && npx serve .e2e-serve -p 3100",
    url: "http://localhost:3100/alveare/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: {
          executablePath: "/opt/pw-browsers/chromium",
        },
      },
    },
  ],
});
