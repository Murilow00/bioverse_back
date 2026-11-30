import { defineConfig } from "cypress";
import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), ".env") });

const apiKey = process.env.CYPRESS_API_KEY || process.env.API_KEY;

export default defineConfig({
  env: apiKey ? { API_KEY: apiKey } : {},
  e2e: {
    baseUrl: "http://localhost:3000",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js"
  }
});
