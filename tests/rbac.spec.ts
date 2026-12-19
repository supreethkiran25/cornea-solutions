import { test, expect } from '@playwright/test';

test.describe('Cornea OS — RBAC & Login Verification', () => {
  test('renders private login screen with official branding and no fake auth', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Cornea Solutions' })).toBeVisible();
    await expect(page.getByText(/No public registration/i)).toBeVisible();
    await expect(page.getByText(/Local Mode:/i)).toBeVisible();

    // Verify password visibility toggle
    const pwdInput = page.locator('input[autocomplete="current-password"]');
    await expect(pwdInput).toHaveAttribute('type', 'password');
    await page.getByLabel('Show password').click();
    await expect(pwdInput).toHaveAttribute('type', 'text');
    await page.screenshot({ path: 'test-results/rbac-login-desktop.png', fullPage: true });
  });

  test('manages employees, custom roles, and activity history in Settings', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Team & Permissions' }).click();
    await expect(page.getByText('Local Mode Notice:')).toBeVisible();

    // Create employee
    await page.getByRole('button', { name: 'Create Employee' }).click();
    await page.locator('label:has-text("Full Name") input').fill('Anil Kumar');
    await page.locator('label:has-text("Username") input').fill('anil_sales');
    await page.getByRole('button', { name: 'Save Employee Profile' }).click();
    await expect(page.getByText('Anil Kumar')).toBeVisible();

    // Suspend employee
    await page.getByRole('button', { name: 'Suspend' }).click();
    await expect(page.getByText('suspended')).toBeVisible();

    // Create custom role
    await page.getByRole('button', { name: 'Roles & Permissions' }).click();
    await page.getByPlaceholder('New role name...').fill('Lens Specialist');
    await page.locator('input[placeholder="New role name..."] + button').click();
    await expect(page.getByRole('heading', { name: 'Lens Specialist' })).toBeVisible();

    // Verify Activity History
    await page.getByRole('button', { name: 'Activity History' }).click();
    await expect(page.getByText('Employee Created')).toBeVisible();
    await expect(page.getByText('Account Suspended')).toBeVisible();
    await expect(page.getByText('Role Created')).toBeVisible();

    await page.screenshot({ path: 'test-results/rbac-team-desktop.png', fullPage: true });
  });
});
