import { expect, test } from '@playwright/test';

test.describe('tiny-artboard studio', () => {
  test('renders studio, mounts iframes, supports interact mode and theme switching', async ({
    page,
  }) => {
    await page.goto('/__artboard');

    await expect(page.locator('.ta-sidebar')).toBeVisible();
    await expect(page.locator('.ta-board-slot')).toHaveCount(17);

    // Wait for the interactive buttons board iframe to mount and render
    const buttonsFrame = page.frameLocator('iframe[data-frame-board-id="atom-buttons"]');
    const counterBtn = buttonsFrame.locator('[data-counter]');
    await expect(counterBtn).toHaveText('Clicked 0');

    // In default Pan mode, canvas has ta-mode-pan class
    await expect(page.locator('.ta-viewport')).toHaveClass(/ta-mode-pan/);

    // Switch to Interact mode and click the button inside the iframe
    await page.getByRole('button', { name: 'Interact', exact: true }).click();
    await expect(page.locator('.ta-viewport')).not.toHaveClass(/ta-mode-pan/);

    await counterBtn.click();
    await expect(counterBtn).toHaveText('Clicked 1');

    // Switch global app theme to Dark and verify iframe root gets .dark class
    const themeSelect = page.getByLabel('Global app theme');
    await themeSelect.selectOption('dark');
    await expect(buttonsFrame.locator(':root')).toHaveClass(/dark/);

    // Search in sidebar filters boards
    const searchInput = page.locator('.ta-sidebar-search input');
    await searchInput.fill('Bottom Sheet');
    await expect(page.locator('.ta-tree-item')).toHaveCount(1);
    await expect(page.locator('.ta-tree-item-title')).toHaveText('Bottom Sheet — Mobile');

    // Toggle Debug HUD with D key (blur input first) and verify buttons work even in Pan mode
    await searchInput.press('Escape');
    await page.keyboard.press('d');
    await expect(page.locator('.ta-debug-hud')).toBeVisible();
    await expect(page.locator('.ta-debug-hud')).toContainText('/ 17');

    await page.getByRole('button', { name: 'Pan', exact: true }).click();
    await expect(page.locator('.ta-viewport')).toHaveClass(/ta-mode-pan/);
    await page.locator('.ta-debug-hud').getByRole('button', { name: '2x' }).click();
    await expect(page.locator('.ta-debug-hud')).toContainText('/ 34');
  });

  test('keeps sidebar closed by default on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/__artboard');
    await expect(page.locator('.ta-sidebar')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open Sidebar' })).toBeVisible();
  });
});
