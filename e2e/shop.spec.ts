import Database from 'better-sqlite3';
import { expect, test } from '@playwright/test';

const FIRST_AID = [1, 2, 3, 4, 5, 6, 7];
type Save = { gear: string | null };

const DAY = 24 * 60 * 60 * 1000;

/** Runs on the test save: no purchases, fines or gear, with or without First aid ticked (three days ago) for its coins. */
function reset(withCoins: boolean) {
  const db = new Database('data/e2e.db');
  db.exec("delete from owned_items; delete from fines; update profile set gear = null where id = 1; delete from skill_steps where id like 'shop-%'");
  if (withCoins) for (const step of FIRST_AID) db.prepare('insert or ignore into skill_steps (id, path, step, done_at) values (?, ?, ?, ?)').run(`shop-${step}`, 'first-aid', step, Date.now() - 3 * DAY);
  db.close();
}
const savedGear = () => {
  const db = new Database('data/e2e.db', { readonly: true });
  const row = db.prepare('select gear from profile where id = 1').get() as Save;
  db.close();
  return JSON.parse(row.gear ?? '{}');
};

test.beforeEach(() => reset(true));
test.afterEach(() => reset(false));

test('try an item on, buy it, take it off and wear it again', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await page.getByRole('link', { name: /^Shop/ }).click();
  await expect(page).toHaveURL('/shop');
  const purse = page.getByRole('main').locator('header p');
  await expect(purse).toBeVisible();
  const coins = async () => Number((await purse.innerText()).replace(/\D/g, ''));
  const before = await coins();
  const hero = page.locator('section > svg');
  const plain = await hero.innerHTML();

  // Trying on changes the picture but not the save
  await page.getByRole('button', { name: 'Archer’s leather cap' }).click();
  await expect(page.getByRole('heading', { name: 'Archer’s leather cap' })).toBeVisible();
  expect(await hero.innerHTML()).not.toBe(plain);
  expect(savedGear()).toEqual({});

  await page.getByRole('button', { name: 'Buy for' }).click();
  await expect(page.getByRole('button', { name: 'Take off' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Archer’s leather cap Wearing' })).toBeVisible();
  expect(await coins()).toBe(before - 50);
  expect(savedGear()).toEqual({ head: 'head-ranger' });

  await page.getByRole('button', { name: 'Take off' }).click();
  await expect(page.getByRole('button', { name: 'Wear', exact: true })).toBeVisible();
  expect(await hero.innerHTML()).toBe(plain);

  // Tapping something you own wears it straight away
  await page.getByRole('button', { name: 'Boots', exact: true }).click();
  await page.getByRole('button', { name: 'Head', exact: true }).click();
  await page.getByRole('button', { name: 'Archer’s leather cap Wear' }).click();
  await expect(page.getByRole('button', { name: 'Archer’s leather cap Wearing' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Archer’s leather cap Wearing' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('what costs too much can be tried on but not bought', async ({ page }) => {
  reset(false);
  const db = new Database('data/e2e.db');
  db.prepare("insert into owned_items (item, price, bought_at) values ('body-king', 1000000, 1)").run();
  db.close();
  await page.goto('/shop');
  await page.getByRole('button', { name: 'King’s crown' }).click();
  await expect(page.getByText(/^You need [\d,]+ more coins$/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Buy/ })).toHaveCount(0);
});

test('a finished step says how many coins it brought', async ({ page }) => {
  reset(false);
  await page.goto('/paths/first-aid');
  await page.getByRole('button').filter({ hasText: /learn/i }).first().click();
  await expect(page.getByRole('status').getByText(/\+\d+ coins/)).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('status').getByText(/\+\d+ coins/)).toHaveCount(0);
});

test('taking back a step from an earlier day costs a fine, and spending more than you have shows a debt', async ({ page }) => {
  const db = new Database('data/e2e.db');
  db.prepare('insert into owned_items (item, price, bought_at) values (?, ?, ?)').run('head-crown', 1_000_000, Date.now());
  db.close();

  await page.goto('/');
  await expect(page.getByRole('link', { name: /^Shop/ })).toContainText(/owes [\d,]+ coins/);
  await page.goto('/shop');
  await expect(page.getByRole('main').locator('header p')).toContainText(/owes/);

  await page.goto('/paths/first-aid');
  await page.locator('button[aria-pressed="true"]:not([disabled])').last().click();
  await expect(page.getByRole('status').getByText(/fined \d+ coins? for an earlier day/)).toBeVisible();
});

test('the shop fits: no page scroll on laptops, none sideways anywhere, and the hero stays in sight on phones', async ({ page }) => {
  for (const [width, height] of [[1236, 560], [1920, 1080], [1000, 700], [611, 560], [390, 780], [360, 640]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/shop');
    await page.getByRole('button', { name: 'Weapons', exact: true }).click();
    await page.getByRole('button', { name: 'Phoenix bow' }).click();
    const size = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
    expect(size[0], `${width} wide`).toBeLessThanOrEqual(0);
    if (width > 900) expect(size[1], `${height} tall`).toBeLessThanOrEqual(0);
    await expect(page.getByRole('heading', { name: 'Phoenix bow' })).toBeInViewport({ ratio: 1 });
  }
});

test('pieces painted by Gemini are worn together with drawn ones, in the shop and on the hero pages', async ({ page }) => {
  const db = new Database('data/e2e.db');
  for (const id of ['head-kettle-hat', 'body-brigandine', 'gloves-ranger', 'gloves-patched-gloves', 'boots-riding-boots', 'weapon-hatchet']) db.prepare('insert into owned_items (item, price, bought_at) values (?, 0, 1)').run(id);
  db.close();
  await page.goto('/shop');
  for (const [tab, name] of [['Head', 'Kettle hat'], ['Chest', 'Leather brigandine'], ['Gloves', 'Patched gloves'], ['Boots', 'Riding boots'], ['Weapons', 'Hatchet']]) {
    await page.getByRole('button', { name: tab, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
    await expect(page.getByRole('button', { name: new RegExp(`^${name} (Wearing|Carrying)`) })).toBeVisible();
  }
  expect(savedGear()).toEqual({ head: 'head-kettle-hat', body: 'body-brigandine', gloves: 'gloves-patched-gloves', boots: 'boots-riding-boots', weapon: 'weapon-hatchet' });
  for (const url of ['/shop', '/', '/hero']) {
    await page.goto(url);
    for (const file of ['kettle-hat.webp', 'brigandine-', 'riding-boots.webp', 'patched-gloves-open.webp', 'patched-gloves-hold.webp', 'hatchet.webp']) await expect(page.locator(`svg image[href^="/shop/gemini/${file}"]`)).toHaveCount(1);
  }
});
