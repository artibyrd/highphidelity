import { expect, test } from '@playwright/test';

test.describe('Room 03 Co-Founders Eurorack Patchbay & SSL LED Console (4C-1B)', () => {
  test('renders 6/6 pre-patched SVG cables, glowing SSL LEDs, and enforces Core Value #3 ship-gate in Rewire Mode', async ({
    page,
  }) => {
    await page.goto('/?view=founders&mode=cream');

    await expect(page.locator('#pb-counter')).toHaveText('PATCHED: 6 / 6');
    await expect(page.locator('#pb-svg path[data-cable]')).toHaveCount(6);
    await expect(page.locator('#pb-led-human .led-seg.is-lit-human')).not.toHaveCount(0);
    await expect(page.locator('#pb-led-ai .led-seg.is-lit-ai')).not.toHaveCount(0);

    // Click Stage 05 (Launch) nameplate to inspect 95% Human / 5% AI balance without unplugging its jack
    await page.locator('.stage-bay[data-stage-idx="4"] .stage-nameplate').click();
    await expect(page.locator('#pb-led-h-lbl')).toContainText('95%');
    await expect(page.locator('#pb-led-a-lbl')).toContainText('5%');
    await expect(page.locator('#pb-title-h')).toHaveText('100% Human Final Sign-Off');

    // Enter Rewire Mode -> unplugs all 6 cables and drops LEDs to unpatched
    await page.locator('#pb-unplug').click();
    await expect(page.locator('#pb-counter')).toHaveText('PATCHED: 0 / 6');
    await expect(page.locator('#pb-svg path[data-cable]')).toHaveCount(0);
    await expect(page.locator('#pb-led-human .led-seg.is-lit-human')).toHaveCount(0);

    // Core Value #3 check: attempt to patch Phi AI (Code & Tests) into Publish OK -> BLOCKED!
    await page.locator('[data-source-id="a-tdd"]').click();
    await page.locator('[data-target-id="t-ship"]').click();
    await expect(page.locator('#pb-lcd-badge')).toHaveText('SIGNAL CLIP');
    await expect(page.locator('#pb-lcd-text')).toContainText('Final Human OK');
    await expect(page.locator('#pb-counter')).toHaveText('PATCHED: 0 / 6');

    // Patch Arthur's red Final Human OK cable into Publish OK -> ALLOWED!
    await page.locator('[data-source-id="h-mk1"]').click();
    await page.locator('[data-target-id="t-ship"]').click();
    await expect(page.locator('#pb-counter')).toHaveText('PATCHED: 1 / 6');
    await expect(page.locator('[data-target-id="t-ship"]')).toHaveClass(/is-patched-gate/);
    await expect(page.locator('#pb-svg path[data-cable="h-mk1->t-ship"]')).toHaveCount(1);

    // Restore all 6 cables
    await page.locator('#pb-auto').click();
    await expect(page.locator('#pb-counter')).toHaveText('PATCHED: 6 / 6');
    await expect(page.locator('#pb-lcd-badge')).toHaveText('LOCKED 6/6');
    await expect(page.locator('#pb-svg path[data-cable]')).toHaveCount(6);
  });
});
