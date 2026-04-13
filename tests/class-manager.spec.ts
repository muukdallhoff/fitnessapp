// tests/class-manager.spec.ts
import { test, expect } from '@playwright/test';

const BASE_URL = 'https://staging.d33711b3i0w77v.amplifyapp.com';
const ADMIN_EMAIL = 'admin@fithub.com';
const ADMIN_PASSWORD = 'admin123';

test.describe('Authentication', () => {
  test('should log in as admin and land on Class Manager', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByPlaceholder('admin@fithub.com').fill(ADMIN_EMAIL);
    await page.getByPlaceholder('••••••••').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByRole('heading', { name: 'Class Manager' })).toBeVisible();
  });

  test('should show an error for invalid credentials', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByPlaceholder('admin@fithub.com').fill('wrong@email.com');
    await page.getByPlaceholder('••••••••').fill('wrongpassword');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText(/invalid email or password/i)).toBeVisible();
  });

  test('should log out and return to the login page', async ({ page }) => {
    await page.goto(BASE_URL);

    await page.getByPlaceholder('admin@fithub.com').fill(ADMIN_EMAIL);
    await page.getByPlaceholder('••••••••').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByRole('heading', { name: 'Class Manager' })).toBeVisible();

    await page.getByRole('button', { name: 'Logout' }).click();

    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
  });
});

test.describe('Class Manager — Admin', () => {
  // Log in before each test in this group
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByPlaceholder('admin@fithub.com').fill(ADMIN_EMAIL);
    await page.getByPlaceholder('••••••••').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('heading', { name: 'Class Manager' })).toBeVisible();
  });

  test('should display the existing class list', async ({ page }) => {
    // The seeded data has 8 classes — verify at least some are visible
    await expect(page.getByText('Sunrise Vinyasa')).toBeVisible();
    await expect(page.getByText('Power CrossFit')).toBeVisible();
  });

  test('should add a new class', async ({ page }) => {
    await page.getByRole('button', { name: '+ Add Class' }).click();

    // Modal should appear
    await expect(page.getByRole('heading', { name: 'Add New Class' })).toBeVisible();

    // Fill in the form
    await page.getByLabel('Class Name').fill('Morning Flow');
    await page.getByLabel('Type').selectOption('Yoga');
    await page.getByLabel('Instructor').selectOption('Maya Chen');
    await page.getByLabel('Day').selectOption('Wednesday');
    await page.getByLabel('Time').fill('08:00');
    await page.getByLabel('Duration').selectOption('60 min');
    await page.getByLabel('Capacity').fill('25');
    await page.getByLabel('Difficulty').selectOption('Beginner');
    await page.getByLabel('Description').fill('A relaxing morning yoga flow for all levels.');
    await page.getByLabel('Equipment').fill('Yoga mat');

    await page.getByRole('button', { name: 'Add Class' }).click();

    // Modal should close and toast should confirm success
    await expect(page.getByRole('heading', { name: 'Add New Class' })).not.toBeVisible();
    await expect(page.getByText('Class added!')).toBeVisible();

    // New class should appear in the list
    await expect(page.getByText('Morning Flow')).toBeVisible();
  });

  test('should not add a class without a name', async ({ page }) => {
    await page.getByRole('button', { name: '+ Add Class' }).click();
    await expect(page.getByRole('heading', { name: 'Add New Class' })).toBeVisible();

    // Leave Class Name empty and submit
    await page.getByRole('button', { name: 'Add Class' }).click();

    // Should show an error toast and keep the modal open
    await expect(page.getByText('Class name is required')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Add New Class' })).toBeVisible();
  });

  test('should edit an existing class', async ({ page }) => {
    // Click Edit on the first class (Sunrise Vinyasa)
    const firstClassRow = page.locator('div').filter({ hasText: 'Sunrise Vinyasa' }).first();
    await firstClassRow.getByRole('button', { name: 'Edit' }).click();

    await expect(page.getByRole('heading', { name: 'Edit Class' })).toBeVisible();

    // Update the class name
    await page.getByLabel('Class Name').clear();
    await page.getByLabel('Class Name').fill('Sunrise Vinyasa — Updated');

    await page.getByRole('button', { name: 'Save Changes' }).click();

    // Modal should close and toast should confirm
    await expect(page.getByRole('heading', { name: 'Edit Class' })).not.toBeVisible();
    await expect(page.getByText('Class updated!')).toBeVisible();

    // Updated name should appear in the list
    await expect(page.getByText('Sunrise Vinyasa — Updated')).toBeVisible();
  });

  test('should cancel editing without saving changes', async ({ page }) => {
    const firstClassRow = page.locator('div').filter({ hasText: 'Sunrise Vinyasa' }).first();
    await firstClassRow.getByRole('button', { name: 'Edit' }).click();

    await expect(page.getByRole('heading', { name: 'Edit Class' })).toBeVisible();

    await page.getByLabel('Class Name').clear();
    await page.getByLabel('Class Name').fill('This Should Not Be Saved');

    await page.getByRole('button', { name: 'Cancel' }).click();

    // Modal should close
    await expect(page.getByRole('heading', { name: 'Edit Class' })).not.toBeVisible();

    // Original name should still be in the list
    await expect(page.getByText('Sunrise Vinyasa')).toBeVisible();
    await expect(page.getByText('This Should Not Be Saved')).not.toBeVisible();
  });

  test('should delete a class', async ({ page }) => {
    // Count classes before deletion
    const classesBefore = await page.getByRole('button', { name: '🗑' }).count();

    // Delete the last class in the list
    await page.getByRole('button', { name: '🗑' }).last().click();

    // Toast should confirm deletion
    await expect(page.getByText('Class deleted')).toBeVisible();

    // One fewer delete button should now exist
    const classesAfter = await page.getByRole('button', { name: '🗑' }).count();
    expect(classesAfter).toBe(classesBefore - 1);
  });
});
