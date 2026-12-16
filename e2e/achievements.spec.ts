import { expect, test } from '@playwright/test';

test('achievements: reached from the hero, earned ones first, the rest grey with their goal', async ({ page }, info) => {
  test.slow();
  const earned = page.getByRole('list', { name: 'Earned' });
  const notYet = page.getByRole('list', { name: 'Not yet' });

  await page.goto('/');
  await page.getByRole('link', { name: 'Achievements 0 of 39' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Achievements' })).toBeVisible();
  await expect(page.getByText('None yet')).toBeVisible();
  await expect(notYet.getByRole('listitem')).toHaveCount(39);
  await page.screenshot({ path: info.outputPath('none.png') });

  // Each opens the page where it's earned
  await notYet.getByRole('link', { name: 'Pillar of the Keep Dip with +80 kg' }).click();
  await expect(page).toHaveURL(/body-weighted-dips$/);
  await page.getByRole('list', { name: 'Steps' }).getByRole('button', { name: /^\+80 kg/ }).click();
  await expect(page.getByText('16 of 16 done')).toBeVisible();

  for (const [size, width, height] of [['laptop', 1236, 560], ['half', 611, 560], ['phone', 390, 844], ['small', 360, 640]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Achievements 1 of 39' })).toBeVisible();
    await page.screenshot({ path: info.outputPath(`hero-${size}.png`) });
    await page.goto('/achievements');
    await expect(earned.getByRole('link', { name: /^Pillar of the Keep/ })).toBeVisible();
    await expect(earned.getByRole('time')).toHaveCount(1);
    await expect(notYet.getByRole('listitem')).toHaveCount(38);
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), size).toBe(width);
    await page.screenshot({ path: info.outputPath(`list-${size}.png`) });
  }

  // Later tests start from an empty save
  await page.goto('/paths/body-weighted-dips');
  for (let left = 15; left >= 0; left--) {
    await page.getByRole('list', { name: 'Steps' }).getByRole('button').nth(left).click();
    await expect(page.getByText(`${left} of 16 done`)).toBeVisible();
  }
});
