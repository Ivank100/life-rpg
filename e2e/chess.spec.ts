import { expect, test } from '@playwright/test';

const painting = /parts are coloured in/;

test('entering a rating paints the picture, survives a reload and can be undone', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Chess' }).first().click();
  await expect(page).toHaveURL(/\/chess$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Chess' })).toBeVisible();
  await expect(page.getByRole('img', { name: painting })).toHaveAccessibleName(/0 of 10/);
  await expect(page.getByRole('heading', { name: 'Play 10 games' })).toBeVisible();

  // A typo is refused
  await page.getByRole('button', { name: 'Enter my rating' }).click();
  const field = page.getByLabel('Lichess rapid rating');
  await field.fill('19');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Enter a whole number from 400 to 4000.')).toBeVisible();

  await field.fill('1941');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('9 parts painted, +1,100 XP. Chess level 7!')).toBeVisible();
  await expect(page.getByRole('img', { name: painting })).toHaveAccessibleName(/9 of 10/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Reach 2000' })).toBeVisible();
  await expect(page.getByText('59 to go. It paints the blue and gold frame.')).toBeVisible();

  // 2000 finishes it; Undo goes back
  await page.getByRole('button', { name: 'Update my rating' }).click();
  await field.fill('2000');
  await field.press('Enter');
  await expect(page.getByRole('heading', { name: 'Finished!' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('heading', { name: 'Reach 2000' })).toBeVisible();

  // A drop keeps what's painted
  await page.getByRole('button', { name: 'Update my rating' }).click();
  await field.fill('1890');
  await field.press('Enter');
  await expect(page.getByText('110 to go.')).toBeVisible();
  await expect(page.getByRole('img', { name: painting })).toHaveAccessibleName(/9 of 10/);
});

test('fits a phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/chess');
  await expect(page.getByRole('img', { name: painting })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
