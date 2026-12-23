import { expect, test } from '@playwright/test';

test('homepage tracer bullet renders cleanly with zero console or page errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  await page.goto('/');
  await expect(page).toHaveTitle(/High Phidelity/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('High Phidelity');

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
