// tests/role-switcher.spec.ts
import { test, expect } from '@playwright/test';

const BASE_URL = 'https://staging.d33711b3i0w77v.amplifyapp.com';
const ADMIN_EMAIL = 'admin@fithub.com';
const ADMIN_PASSWORD = 'admin123';
const MEMBER_EMAIL = 'emma.johnson@email.com';
const MEMBER_PASSWORD = 'member123';

test.describe('Role Switcher', () => {
  test.describe('Logged in as Admin', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(BASE_URL);
      await page.getByPlaceholder('admin@fithub.com').fill(ADMIN_EMAIL);
      await page.getByPlaceholder('••••••••').fill(ADMIN_PASSWORD);
      await page.getByRole('button', { name: 'Sign In' }).click();
      await expect(page.getByRole('heading', { name: 'Class Manager' })).toBeVisible();
    });

    test('should default to Admin role and show admin navigation', async ({ page }) => {
      await expect(page.getByRole('button', { name: /Classes/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Members/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Today/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Instructors/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Analytics/i })).toBeVisible();
    });

    test('should show admin class management controls in Admin role', async ({ page }) => {
      await expect(page.getByRole('button', { name: '+ Add Class' })).toBeVisible();
    });

    test('should switch to Member role and show member navigation', async ({ page }) => {
      await page.getByRole('button', { name: 'Member' }).click();

      await expect(page.getByRole('heading', { name: 'Class Calendar' })).toBeVisible();
      await expect(page.getByRole('button', { name: /Calendar/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /My Schedule/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Profile/i })).toBeVisible();
    });

    test('should hide admin controls when switched to Member role', async ({ page }) => {
      await page.getByRole('button', { name: 'Member' }).click();

      await expect(page.getByRole('button', { name: '+ Add Class' })).not.toBeVisible();
      await expect(page.getByRole('button', { name: /Members/i })).not.toBeVisible();
      await expect(page.getByRole('button', { name: /Analytics/i })).not.toBeVisible();
    });

    test('should restore Admin role and admin navigation after switching back', async ({ page }) => {
      await page.getByRole('button', { name: 'Member' }).click();
      await expect(page.getByRole('heading', { name: 'Class Calendar' })).toBeVisible();

      await page.getByRole('button', { name: 'Admin' }).click();

      await expect(page.getByRole('heading', { name: 'Class Manager' })).toBeVisible();
      await expect(page.getByRole('button', { name: /Classes/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Members/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Analytics/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /My Schedule/i })).not.toBeVisible();
    });
  });

  test.describe('Logged in as Member', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(BASE_URL);
      await page.getByPlaceholder('admin@fithub.com').fill(MEMBER_EMAIL);
      await page.getByPlaceholder('••••••••').fill(MEMBER_PASSWORD);
      await page.getByRole('button', { name: 'Sign In' }).click();
      await expect(page.getByRole('heading', { name: 'Class Calendar' })).toBeVisible();
    });

    test('should default to Member role and show member navigation', async ({ page }) => {
      await expect(page.getByRole('button', { name: /Calendar/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /My Schedule/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Profile/i })).toBeVisible();
    });

    test('should switch to Admin role and show admin navigation', async ({ page }) => {
      await page.getByRole('button', { name: 'Admin' }).click();

      await expect(page.getByRole('heading', { name: 'Class Manager' })).toBeVisible();
      await expect(page.getByRole('button', { name: /Classes/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Members/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Analytics/i })).toBeVisible();
    });

    test('should hide member-only navigation when switched to Admin role', async ({ page }) => {
      await page.getByRole('button', { name: 'Admin' }).click();

      await expect(page.getByRole('button', { name: /My Schedule/i })).not.toBeVisible();
      await expect(page.getByRole('button', { name: /Profile/i })).not.toBeVisible();
    });
  });
});
