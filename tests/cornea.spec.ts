import { test, expect } from '@playwright/test';

test.describe('Cornea OS — User Acceptance Testing (Simulated Business Day)', () => {
  test('renders Live Overview cleanly with Cornea Solutions logo and name', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByText('Cornea Solutions').first()).toBeVisible();
    await expect(page.getByText('Local Mode')).toBeVisible();
    await page.screenshot({ path: 'test-results/uat-overview-live.png', fullPage: true });
  });

  test('executes full simulated business day with real persistence outcomes', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // 1. Switch to isolated Demo workspace
    await page.getByRole('button', { name: 'Demo', exact: true }).click();
    await expect(page.getByText('Demo Mode Active')).toBeVisible();

    // 2. Inventory: Add a new spectacle frame and verify auto-generated SKU
    await page.getByRole('link', { name: 'Inventory' }).click();
    await page.getByRole('button', { name: 'Add Product' }).click();
    await page.getByPlaceholder('e.g. Classic Acetate Frame').fill('UAT Acetate Frame');
    await page.getByPlaceholder('e.g. Cornea Select').fill('Cornea UAT');
    await page.locator('input[type="number"]').nth(2).fill('1850'); // Selling Price
    await page.getByRole('button', { name: 'Save & Generate SKU' }).click();
    await expect(page.getByText('UAT Acetate Frame')).toBeVisible();
    await page.screenshot({ path: 'test-results/uat-inventory.png', fullPage: true });

    // 3. Barcode Studio: Verify SVG barcode renders without clipping
    await page.getByRole('link', { name: 'Barcode Studio' }).click();
    const barcodeSvg = page.locator('svg[aria-label^="Barcode "]').first();
    await expect(barcodeSvg).toBeVisible();
    const box = await barcodeSvg.boundingBox();
    expect(box && box.width > 40 && box.height > 20).toBe(true);
    await page.screenshot({ path: 'test-results/uat-barcodes.png', fullPage: true });

    // 4. Point of Sale: Sell the newly added frame and verify invoice saved
    await page.getByRole('link', { name: 'Point of Sale' }).click();
    await page.getByRole('button', { name: /UAT Acetate Frame/i }).click();
    await page.getByRole('button', { name: /Complete Sale/i }).click();
    await expect(page.getByText(/Invoice CS-INV-.* Saved/)).toBeVisible();
    await page.screenshot({ path: 'test-results/uat-pos-checkout.png', fullPage: true });

    // 5. Customers: Register a fictional customer
    await page.getByRole('link', { name: 'Customers' }).click();
    await page.getByRole('button', { name: 'Add Customer' }).click();
    await page.locator('input[required]').nth(0).fill('UAT Customer');
    await page.locator('input[required]').nth(1).fill('9000009999');
    await page.getByRole('button', { name: 'Save Customer' }).click();
    await expect(page.getByText('UAT Customer')).toBeVisible();

    // 6. Expenses: Record a shop expense
    await page.getByRole('link', { name: 'Expenses' }).click();
    await page.getByRole('button', { name: 'Record Expense' }).click();
    await page.locator('input[type="number"]').fill('1200');
    await page.getByRole('button', { name: 'Save Expense' }).click();
    await expect(page.getByText('₹1,200')).toBeVisible();

    // 7. Daily Closing: Close the business day & verify history entry
    await page.getByRole('link', { name: 'Daily Closing' }).click();
    await page.getByRole('button', { name: 'Close Business Day' }).click();
    await expect(page.getByText('Business day closing record saved.')).toBeVisible();
    await page.screenshot({ path: 'test-results/uat-daily-closing.png', fullPage: true });

    // 8. Reload and verify IndexedDB persistence
    await page.reload();
    await page.getByRole('link', { name: 'Inventory' }).click();
    await expect(page.getByText('UAT Acetate Frame')).toBeVisible();
  });

  test('has zero horizontal overflow on 390px mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Demo', exact: true }).click();
    await expect(page.getByText("Today's Sales")).toBeVisible();
    await expect(page.getByLabel('Scan barcode')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
    await page.screenshot({ path: 'test-results/uat-mobile-390.png', fullPage: true });
  });
});
