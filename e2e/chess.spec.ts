import { expect, test } from '@playwright/test';

const painting = /parts are coloured in/;

test('entering a rating paints the picture, survives a reload and can be undone', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /^Intellect/ }).click();
  await page.getByRole('link', { name: /^Chess/ }).click();
  await expect(page).toHaveURL(/\/chess$/);
  await page.getByRole('link', { name: 'Online, 0 of 10 painted' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Online' })).toBeVisible();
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
  await expect(page.getByText('+1,100 XP')).toBeVisible();
  await expect(page.getByText('Chess level 7!')).toBeVisible();
  await expect(page.getByRole('img', { name: painting })).toHaveAccessibleName(/9 of 10/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Reach 2000' })).toBeVisible();
  await expect(page.getByText('59 to go. It paints the blue and gold frame.')).toBeVisible();

  // 2000 finishes it; Undo goes back
  await page.getByRole('button', { name: 'Update my rating' }).click();
  await field.fill('2000');
  await field.press('Enter');
  await expect(page.getByRole('status').getByRole('heading', { name: 'Champion of the Court' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('heading', { name: 'Reach 2000' })).toBeVisible();

  // A drop keeps what's painted
  await page.getByRole('button', { name: 'Update my rating' }).click();
  await field.fill('1890');
  await field.press('Enter');
  await expect(page.getByText('110 to go.')).toBeVisible();
  await expect(page.getByRole('img', { name: painting })).toHaveAccessibleName(/9 of 10/);
});

test('over the board has its own screen, ticked step by step', async ({ page }) => {
  await page.goto('/chess');
  await page.getByRole('link', { name: 'Over the board, 0 of 8 painted' }).click();
  await expect(page).toHaveURL(/\/chess\/board$/);
  await page.getByRole('button', { name: 'I joined a club' }).click();
  await expect(page.getByText('+25 XP')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Play your first tournament' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('heading', { name: 'Join a chess club' })).toBeVisible();

  await page.getByRole('button', { name: 'I joined a club' }).click();
  await expect(page.getByRole('img', { name: painting })).toHaveAccessibleName(/1 of 8/);
  await page.getByRole('main').getByRole('link', { name: 'Chess' }).click();
  await expect(page.getByRole('link', { name: 'Over the board, 1 of 8 painted' })).toBeVisible();
});

test('finishing both paths earns the Chess achievement', async ({ page }, info) => {
  await page.goto('/chess/online');
  await page.getByRole('button', { name: /my rating$/ }).click();
  await page.getByLabel('Lichess rapid rating').fill('2000');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status').getByRole('heading', { name: 'Champion of the Court' })).toBeVisible();

  await page.goto('/chess/board');
  const painted = page.getByRole('img', { name: painting });
  await expect(painted).toBeVisible();
  const start = Number((await painted.getAttribute('aria-label'))!.match(/(\d) of 8/)![1]);
  for (let done = start + 1; done <= 8; done++) {
    await page.getByRole('button', { name: /^I (joined|played|got|reached)/ }).click();
    await expect(painted).toHaveAccessibleName(new RegExp(`${done} of 8`));
  }
  await expect(page.getByRole('status').getByRole('heading', { name: 'King of Both Courts' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Achievement' })).toContainText('Victor of the Tourney');
  await page.screenshot({ path: info.outputPath('board.png') });
  await page.goto('/chess');
  // Pages you choose from show no achievements.
  await expect(page.getByRole('link', { name: 'Over the board, 8 of 8 painted' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Achievement' })).toHaveCount(0);
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath('menu.png') });
});

test('fits a phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/chess', '/chess/online', '/chess/board']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});
