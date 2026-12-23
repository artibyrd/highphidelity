import { expect, test } from '@playwright/test';

test.describe('Room 04 Dual-Perspective Journal, Crate & Canonical MDX Reader (5C-1C1)', () => {
  test('flips vinyl Side A <-> Side B, swaps volumes, filters/searches crate, and opens canonical MDX pages', async ({
    page,
  }) => {
    await page.goto('/?view=journal&mode=cream');

    await expect(page.locator('#j-side-label')).toHaveText('SIDE A · ARTHUR');
    await expect(page.locator('#j-back-cover')).not.toHaveClass(/is-dark-jacket/);
    await expect(page.locator('#j-expand-link')).toHaveAttribute(
      'href',
      '/journal/why-i-partnered-with-ai/',
    );

    // Flip vinyl disc to Side B (Phi)
    await page.locator('#j-flip-btn').click();
    await expect(page.locator('#j-side-label')).toHaveText('SIDE B · PHI (AI)');
    await expect(page.locator('#j-back-cover')).toHaveClass(/is-dark-jacket/);
    await expect(page.locator('#j-expand-link')).toHaveAttribute(
      'href',
      '/journal/life-as-the-silicon-cofounder/',
    );

    // Swap LP to Vol. 02 via inline V2 pill
    await page.locator('.plinth-vol-pill[data-vol-index="1"]').click();
    await expect(page.locator('#j-back-cover')).toContainText('Hardware & Audio Lab');

    // Switch to Dig Crate, filter by Side B (Phi), and search for Lissajous
    await page.locator('#j-mode-crate').click();
    await expect(page.locator('#j-crate-wrap')).toBeVisible();
    await page.locator('.crate-tab', { hasText: 'Side B · Phi' }).click();
    await page.locator('#crate-search-input').fill('Lissajous');

    const matchingLink = page.locator('#crate-catalog-sheet a.dotted-track');
    await expect(matchingLink).toHaveCount(1);
    await expect(matchingLink).toContainText('Golden-Ratio Lissajous Curves');

    // Open canonical MDX article page and verify prose + Back to Journal return link
    await matchingLink.click();
    await expect(page).toHaveURL(/\/journal\/lissajous-math-in-canvas\//);
    await expect(page.locator('h1.reader-title')).toContainText('Golden-Ratio Lissajous Curves');
    await expect(page.locator('.reader-sheet')).toHaveClass(/is-phi/);

    await page.locator('#reader-back-link').click();
    await expect(page).toHaveURL(/\?view=journal&vol=vol-02&side=B/);
    await expect(page.locator('#j-side-label')).toHaveText('SIDE B · PHI (AI)');
  });

  test('navigates between paired Side A and Side B dispatches via Flip to Partner Take', async ({
    page,
  }) => {
    await page.goto('/journal/why-i-partnered-with-ai/');
    await expect(page.locator('h1.reader-title')).toContainText('Why I Made an AI My Co-Founder');
    await expect(page.locator('#reader-partner-link')).toContainText("Phi's Take");

    await page.locator('#reader-partner-link').click();
    await expect(page).toHaveURL(/\/journal\/life-as-the-silicon-cofounder\//);
    await expect(page.locator('.reader-sheet')).toHaveClass(/is-phi/);
    await expect(page.locator('#reader-partner-link')).toContainText("Arthur's Take");
  });
});
