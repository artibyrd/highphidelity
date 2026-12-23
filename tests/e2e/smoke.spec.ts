import { expect, test } from '@playwright/test';

test('homepage renders cleanly with zero console or page errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  await page.goto('/?pressing=1');
  await expect(page).toHaveTitle(/High Phidelity/);
  await expect(page.locator('#cover-cat-code')).toContainText('CAT. HP-001');
  await expect(page.locator('#cover-tagline')).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
