import { expect, test } from '@playwright/test';

test.describe('Component 1 (1B) — Gatefold Cover, Polarity Toggle & Left Spine Shell', () => {
  test('swaps pressings via button click and R shortcut without repeating', async ({ page }) => {
    await page.goto('/?pressing=1');

    await expect(page.locator('#cover-cat-code')).toContainText('HP-001');
    await expect(page.locator('#cover-remix-idx')).toHaveText('01 / 08');

    await page.locator('#cover-remix-btn').click();
    await expect(page.locator('#cover-remix-idx')).not.toHaveText('01 / 08');
    const secondIdx = await page.locator('#cover-remix-idx').textContent();

    await page.waitForTimeout(450);
    await page.keyboard.press('r');
    await expect(page.locator('#cover-remix-idx')).not.toHaveText(secondIdx ?? '');
  });

  test('toggles Jazz Cream / Midnight Dark cleanly, persists across reload, and stays pinned bottom-left on desktop', async ({
    page,
    viewport,
  }) => {
    await page.goto('/?pressing=1&mode=cream');
    await expect(page.locator('html')).toHaveAttribute('data-polarity', 'cream');

    const coverBtn = page.locator('#cover-theme-btn');
    await expect(coverBtn).toBeVisible();
    if (viewport && viewport.width >= 1024) {
      const box = await coverBtn.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeLessThan(80);
      expect(box!.y).toBeGreaterThan(viewport.height - 100);
    }

    await coverBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-polarity', 'midnight');
    await expect(coverBtn).toHaveAttribute('aria-pressed', 'true');

    // Reload without ?mode to confirm localStorage persistence
    await page.goto('/?pressing=1');
    await expect(page.locator('html')).toHaveAttribute('data-polarity', 'midnight');

    // Toggle back via keyboard shortcut M
    await page.keyboard.press('m');
    await expect(page.locator('html')).toHaveAttribute('data-polarity', 'cream');
  });

  test('opens gatefold into Left Vinyl Spine, switches rooms by click and 1-4 shortcuts, and closes back to cover', async ({
    page,
    viewport,
  }) => {
    await page.goto('/?pressing=1&mode=cream');

    await page.locator('#gatefold-open-btn').click();
    await expect(page.locator('#studio-app')).toHaveClass(/is-open/);
    await expect(page.locator('[data-room-panel="releases"]')).toHaveClass(/is-active/);

    // Verify spine bottom-left theme toggle stays anchored at the bottom on desktop
    const spineThemeBtn = page.locator('#spine-theme-btn');
    await expect(spineThemeBtn).toBeVisible();
    if (viewport && viewport.width >= 1024) {
      const box = await spineThemeBtn.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeLessThan(80);
      expect(box!.y).toBeGreaterThan(viewport.height - 100);
    }

    // Switch rooms via spine tab click
    await page.locator('.spine-btn[data-room="values"]').click();
    await expect(page.locator('[data-room-panel="values"]')).toHaveClass(/is-active/);
    await expect(page).toHaveURL(/view=values/);

    // Switch rooms via keyboard shortcuts 3 and 4
    await page.keyboard.press('3');
    await expect(page.locator('[data-room-panel="founders"]')).toHaveClass(/is-active/);
    await expect(page).toHaveURL(/view=founders/);

    await page.keyboard.press('4');
    await expect(page.locator('[data-room-panel="journal"]')).toHaveClass(/is-active/);
    await expect(page).toHaveURL(/view=journal/);

    // Fold gatefold closed via Phi logo button
    await page.locator('#spine-close-btn').click();
    await expect(page.locator('#studio-app')).not.toHaveClass(/is-open/);
    await expect(page).toHaveURL(/view=cover/);
  });

  test('deep-links directly into a room and Midnight polarity via query params', async ({
    page,
  }) => {
    await page.goto('/?view=founders&mode=midnight');
    await expect(page.locator('#studio-app')).toHaveClass(/is-open/);
    await expect(page.locator('[data-room-panel="founders"]')).toHaveClass(/is-active/);
    await expect(page.locator('html')).toHaveAttribute('data-polarity', 'midnight');
  });
});
