import path from 'path';
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const apiKey = process.env.API_KEY ?? process.env['x-api-key'] ?? '';

if (!apiKey) {
  throw new Error(
    'API key is missing. Copy .env.example to .env and set API_KEY (or x-api-key).',
  );
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  reporter: [
    ['list'],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],
  use: {
    // Trailing slash is required so relative paths like "records" resolve correctly.
    // "/records" would resolve to https://reqres.in/records (wrong).
    baseURL: 'https://reqres.in/api/collections/products/',
    extraHTTPHeaders: {
      'x-api-key': apiKey,
      'X-Reqres-Env': process.env.REQRES_ENV,
      'Content-Type': 'application/json',
    },
  },
});
