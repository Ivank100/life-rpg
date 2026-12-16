import Database from 'better-sqlite3';
import { expect, test } from '@playwright/test';

/** Puts the test save back to before character creation, then to its demo hero afterwards. */
function setHero(name: string, look: string | null) {
  const db = new Database('data/e2e.db');
  db.prepare('update profile set name = ?, look = ? where id = 1').run(name, look);
  db.close();
}

let before: { name: string; look: string };
test.beforeEach(() => {
  const db = new Database('data/e2e.db', { readonly: true });
  before = db.prepare('select name, look from profile where id = 1').get() as typeof before;
  db.close();
});
test.afterEach(() => setHero(before.name, before.look));

test('a new save opens on character creation; Begin saves the hero and leads into the app', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  setHero('', null);

  await page.goto('/');
  await expect(page).toHaveURL('/hero');
  await expect(page.getByRole('heading', { level: 1, name: 'Create your hero' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Name' }).fill('  Ada   the Bold ');
  await page.getByRole('combobox', { name: 'Beard' }).selectOption('Braided');
  await expect(page.getByRole('button', { name: 'Show the whole hero' })).toBeVisible();
  await page.getByRole('button', { name: 'Woman', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Beard' })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Hair' }).selectOption('Two braids');
  await page.getByRole('group', { name: 'Hair colour' }).getByRole('button', { name: 'Fair' }).click();
  await page.screenshot({ path: info.outputPath('create.png') });
  await page.getByRole('button', { name: 'Begin' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Ada the Bold' })).toBeVisible();
  await page.getByRole('link', { name: 'Open the journal' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('list', { name: 'Stats' })).toBeVisible();

  // The hero on the main screen leads back to their page, who is still the same after a reload
  await page.getByRole('link', { name: 'See or change your hero' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Change my hero' }).click();
  await expect(page.getByRole('combobox', { name: 'Hair' })).toHaveValue('Two braids');
  await expect(page.getByRole('button', { name: 'Fair' })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('a changed hero is only kept when saved', async ({ page }) => {
  await page.goto('/hero');
  await page.getByRole('button', { name: 'Change my hero' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Someone else');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { level: 1, name: before.name })).toBeVisible();

  await page.getByRole('button', { name: 'Change my hero' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Nameless Hero' })).toBeVisible();
});

test('creation fits laptops without scrolling, and phones without sideways scrolling', async ({ page }) => {
  setHero('', null);
  for (const [width, height] of [[1236, 560], [611, 560], [1920, 1080], [390, 780], [360, 560]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/hero');
    await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible();
    const size = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
    expect(size[0], `${width} wide`).toBeLessThanOrEqual(0);
    if (width > 600) expect(size[1], `${height} tall`).toBeLessThanOrEqual(0);
  }
});
