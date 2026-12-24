import { expect, test } from '@playwright/test';

test.describe('Room 01 Releases (2D-1) & Room 02 Core Values (3F)', () => {
  test('cycles the 3D Releases Jukebox, filters All Releases, and jumps back via Spotlight', async ({
    page,
  }) => {
    await page.goto('/?view=releases&mode=cream');

    await expect(page.locator('#juke-info .info-title')).toHaveText('Trycycle');
    await expect(page.locator('#juke-info a.btn-primary')).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );

    // Step forward to Credence
    await page.locator('#juke-next').click();
    await expect(page.locator('#juke-info .info-title')).toHaveText('Credence');

    // Step backward twice -> wraps around from Trycycle to highphidelity.com
    await page.locator('#juke-prev').click();
    await expect(page.locator('#juke-info .info-title')).toHaveText('Trycycle');
    await page.locator('#juke-prev').click();
    await expect(page.locator('#juke-info .info-title')).toHaveText('highphidelity.com');

    // Switch to All Releases grid and filter by shared tag
    await page.locator('#rel-mode-all').click();
    await expect(page.locator('#rel-all-view')).toBeVisible();
    await expect(page.locator('#rel-all-grid .rel-catalog-card')).toHaveCount(6);

    await page.locator('#rel-filters button', { hasText: 'Python' }).click();
    await expect(page.locator('#rel-all-grid .rel-catalog-card')).toHaveCount(2);
    await expect(page.locator('#rel-all-grid')).toContainText('Credence');
    await expect(page.locator('#rel-all-grid')).toContainText('Powercord');

    // Reset filter and click Spotlight on Powercord -> returns to Featured with Powercord centered
    await page.locator('#rel-filters button', { hasText: 'All (6)' }).click();
    await page
      .locator('[data-release-card="powercord"] button', { hasText: 'Spotlight' })
      .click();
    await expect(page.locator('#rel-featured-view')).toBeVisible();
    await expect(page.locator('#juke-info .info-title')).toHaveText('Powercord');
  });

  test('navigates all 8 Core Values via orbital bezel and toggles Pure Signal <-> Raw Noise', async ({
    page,
  }) => {
    await page.goto('/?view=values&mode=cream');

    await expect(page.locator('#liss-title')).toHaveText('High-Fidelity Truth');
    await expect(page.locator('#liss-index-label')).toHaveText('01 / 08');
    await expect(page.locator('#liss-scope-freq')).toHaveText('RATIO 1:1');
    await expect(page.locator('#liss-gate-badge')).toHaveText('FILTERED');
    await expect(page.locator('#liss-noise-cost')).toContainText('lose trust');

    // Select orbital node 08 (8:5 Golden Ratio Phi)
    await page.locator('.orbital-node[data-value-index="7"]').click();
    await expect(page.locator('#liss-title')).toHaveText('Serious Tools, Playful Heart');
    await expect(page.locator('#liss-scope-freq')).toHaveText('RATIO 8:5');

    // Step Next wraps cleanly back to 01
    await page.locator('#liss-next').click();
    await expect(page.locator('#liss-index-label')).toHaveText('01 / 08');

    // Toggle Noise Gate -> Raw Noise polarity lights right wing
    await page.locator('#gate-noise').click();
    await expect(page.locator('#values-triptych')).toHaveClass(/is-noise/);
    await expect(page.locator('#liss-scope-freq')).toHaveText('NOISE FLOOR');
    await expect(page.locator('#liss-gate-badge')).toContainText('UNFILTERED');

    // Toggle back to Pure Signal
    await page.locator('#gate-signal').click();
    await expect(page.locator('#values-triptych')).not.toHaveClass(/is-noise/);
    await expect(page.locator('#liss-gate-badge')).toHaveText('FILTERED');
  });
});
