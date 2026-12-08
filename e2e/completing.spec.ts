import { expect, test, type Page } from '@playwright/test';

const unique = (name: string) => `${name} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const dailyList = (page: Page) => page.getByRole('list', { name: 'Daily quests' });
const onceList = (page: Page) => page.getByRole('list', { name: 'One-time quests' });
const deeds = (page: Page) => page.getByRole('region', { name: 'Recent deeds' });

async function experience(page: Page): Promise<number> {
  const value = await page.locator('dl > div', { has: page.getByText('Experience', { exact: true }) }).locator('dd').textContent();
  return Number((value ?? '').replace(/[^\d]/g, ''));
}

async function addQuest(page: Page, title: string, opts: { attribute?: string; difficulty?: string; type?: 'Daily' | 'One-time' } = {}) {
  const form = page.getByRole('form', { name: 'Add a quest' });
  await form.getByLabel('Quest', { exact: true }).fill(title);
  if (opts.attribute) await form.getByLabel('Attribute').selectOption({ label: opts.attribute });
  if (opts.difficulty) await form.getByLabel('Difficulty').selectOption({ label: opts.difficulty });
  if (opts.type) await form.getByLabel('Type').selectOption({ label: opts.type });
  await form.getByRole('button', { name: 'Add quest' }).click();
  await expect(page.getByText(`Added “${title}”`)).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/old');
  await expect(dailyList(page)).toBeVisible();
});

test('ticking a daily seals it and records the XP; ticking again unmarks it', async ({ page }) => {
  const title = unique('Stretch');
  await addQuest(page, title, { attribute: 'Body (STR)', difficulty: 'Easy (10 XP)' });
  const xpBefore = await experience(page);

  await dailyList(page).getByRole('button', { name: `Complete “${title}”`, exact: true }).click();
  const seal = dailyList(page).getByRole('button', { name: `Mark “${title}” not done today`, exact: true });
  await expect(seal).toBeVisible();
  await expect(page.getByText(`+10 Body XP for “${title}”`)).toBeVisible();
  await expect.poll(() => experience(page)).toBe(xpBefore + 10);
  await expect(deeds(page).getByText(title)).toBeVisible();

  // It survives a reload: the completion is in the database.
  await page.reload();
  await expect(dailyList(page).getByRole('button', { name: `Mark “${title}” not done today`, exact: true })).toBeVisible();

  // Ticking the seal again takes it back for today.
  await dailyList(page).getByRole('button', { name: `Mark “${title}” not done today`, exact: true }).click();
  await expect(dailyList(page).getByRole('button', { name: `Complete “${title}”`, exact: true })).toBeVisible();
  await expect.poll(() => experience(page)).toBe(xpBefore);
  await page.reload();
  await expect(dailyList(page).getByRole('button', { name: `Complete “${title}”`, exact: true })).toBeVisible();
  await expect(deeds(page).getByText(title)).toHaveCount(0);
});

test('a finished one-time quest moves to your deeds, and Undo brings it back', async ({ page }) => {
  const title = unique('Fix the bike');
  await addQuest(page, title, { type: 'One-time' });

  await onceList(page).getByRole('button', { name: `Complete “${title}”`, exact: true }).click();
  await expect(onceList(page).getByText(title)).toHaveCount(0);
  await expect(deeds(page).getByText(title)).toBeVisible();

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(onceList(page).getByText(title)).toBeVisible();
  await expect(deeds(page).getByText(title)).toHaveCount(0);
});

test('a big enough deed levels up an attribute', async ({ page }) => {
  const title = unique('Hike to the summit');
  await addQuest(page, title, { attribute: 'Adventure (ADV)', difficulty: 'Boss (150 XP)', type: 'One-time' });
  await onceList(page).getByRole('button', { name: `Complete “${title}”`, exact: true }).click();
  await expect(page.getByText(/^Level up! Adventure reached level \d+\.$/)).toBeVisible();
  await expect(deeds(page).getByRole('listitem').filter({ hasText: title })).toContainText(/Adventure reached level \d+\./);
});

test('the day’s progress counts ticked dailies', async ({ page }) => {
  const progress = page.getByText(/daily quests done\.$/);
  const [done, total] = ((await progress.textContent()) ?? '').match(/\d+/g)!.map(Number);
  const title = unique('Floss');
  await addQuest(page, title);
  await expect(page.getByText(`${done} of ${total + 1} daily quests done.`)).toBeVisible();
  await dailyList(page).getByRole('button', { name: `Complete “${title}”`, exact: true }).click();
  await expect(page.getByText(`${done + 1} of ${total + 1} daily quests done.`)).toBeVisible();
});
