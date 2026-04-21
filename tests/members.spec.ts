// tests/members.spec.ts
import { test, expect } from '@playwright/test';

const BASE_URL = 'https://staging.d33711b3i0w77v.amplifyapp.com';
const ADMIN_EMAIL = 'admin@fithub.com';
const ADMIN_PASSWORD = 'admin123';

test.describe('Member Directory', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByPlaceholder('admin@fithub.com').fill(ADMIN_EMAIL);
    await page.getByPlaceholder('••••••••').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('heading', { name: 'Class Manager' })).toBeVisible();

    await page.getByRole('button', { name: /Members/i }).click();
    await expect(page.getByRole('heading', { name: 'Member Directory' })).toBeVisible();
  });

  // ── List view ──────────────────────────────────────────

  test('should display table headers', async ({ page }) => {
    await expect(page.getByText('MEMBER')).toBeVisible();
    await expect(page.getByText('TIER')).toBeVisible();
    await expect(page.getByText('JOINED')).toBeVisible();
    await expect(page.getByText('BOOKINGS')).toBeVisible();
  });

  test('should display seeded members in the list', async ({ page }) => {
    await expect(page.getByText('Emma Johnson')).toBeVisible();
    await expect(page.getByText('Liam Smith')).toBeVisible();
    await expect(page.getByText('Olivia Brown')).toBeVisible();
  });

  test('should display member email addresses', async ({ page }) => {
    await expect(page.getByText('emma.johnson@email.com')).toBeVisible();
  });

  test('should display Basic and Premium tier badges', async ({ page }) => {
    await expect(page.getByText('Basic').first()).toBeVisible();
    await expect(page.getByText('Premium').first()).toBeVisible();
  });

  test('should show total member count', async ({ page }) => {
    await expect(page.getByText(/20 members/i)).toBeVisible();
  });

  // ── Search ─────────────────────────────────────────────

  test('should filter members by name', async ({ page }) => {
    await page.getByPlaceholder('Search members...').fill('Emma');

    await expect(page.getByText('Emma Johnson')).toBeVisible();
    await expect(page.getByText('Liam Smith')).not.toBeVisible();
  });

  test('should filter members by email', async ({ page }) => {
    await page.getByPlaceholder('Search members...').fill('liam.smith@email.com');

    await expect(page.getByText('Liam Smith')).toBeVisible();
    await expect(page.getByText('Emma Johnson')).not.toBeVisible();
  });

  test('should restore full list after clearing search', async ({ page }) => {
    const searchBox = page.getByPlaceholder('Search members...');
    await searchBox.fill('Emma');
    await expect(page.getByText('Liam Smith')).not.toBeVisible();

    await searchBox.clear();

    await expect(page.getByText('Emma Johnson')).toBeVisible();
    await expect(page.getByText('Liam Smith')).toBeVisible();
  });

  test('should show empty table when search matches no member', async ({ page }) => {
    await page.getByPlaceholder('Search members...').fill('zzz_no_match_zzz');

    await expect(page.getByText('Emma Johnson')).not.toBeVisible();
    await expect(page.getByText('Liam Smith')).not.toBeVisible();
  });

  // ── Detail panel ───────────────────────────────────────

  test('should open member detail panel on row click', async ({ page }) => {
    await page.getByText('Emma Johnson').click();

    await expect(page.getByRole('heading', { name: 'Member Details' })).toBeVisible();
    await expect(page.getByText('emma.johnson@email.com')).toBeVisible();
  });

  test('should display tier in the detail panel', async ({ page }) => {
    await page.getByText('Emma Johnson').click();

    await expect(page.getByRole('heading', { name: 'Member Details' })).toBeVisible();
    await expect(page.getByText('Basic')).toBeVisible();
  });

  test('should display booking history section in the detail panel', async ({ page }) => {
    await page.getByText('Emma Johnson').click();

    await expect(page.getByText('Booking History')).toBeVisible();
  });

  test('should display member since date in the detail panel', async ({ page }) => {
    await page.getByText('Emma Johnson').click();

    await expect(page.getByText(/Member since/i)).toBeVisible();
  });

  test('should close the detail panel via the ✕ button', async ({ page }) => {
    await page.getByText('Emma Johnson').click();
    await expect(page.getByRole('heading', { name: 'Member Details' })).toBeVisible();

    await page.getByRole('button', { name: '✕' }).click();

    await expect(page.getByRole('heading', { name: 'Member Details' })).not.toBeVisible();
  });
});
