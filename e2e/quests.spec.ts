import { expect, test, type Locator, type Page } from '@playwright/test';

/** A title no other test (or earlier run) will have used. */
const unique = (name: string) => `${name} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const questLog = (page: Page) => page.getByRole('region', { name: 'Quest Log' });
const dailyList = (page: Page) => questLog(page).getByRole('list', { name: 'Daily quests' });
const onceList = (page: Page) => questLog(page).getByRole('list', { name: 'One-time quests' });

/** Quest titles in the order the list shows them. */
async function titles(list: Locator): Promise<string[]> {
  const labels = await list
    .getByRole('button', { name: /^Edit “/ })
    .evaluateAll((buttons) => buttons.map((b) => b.getAttribute('aria-label') ?? ''));
  return labels.map((l) => l.replace(/^Edit “/, '').replace(/”$/, ''));
}

/** Titles of just these quests, in list order. */
async function orderOf(list: Locator, names: string[]): Promise<string[]> {
  return (await titles(list)).filter((t) => names.includes(t));
}

async function addQuest(
  page: Page,
  title: string,
  opts: { attribute?: string; difficulty?: string; type?: 'Daily' | 'One-time' } = {},
) {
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
  await expect(questLog(page)).toBeVisible();
});

test('loads without browser errors', async ({ page }) => {
  // Catches hydration mismatches (server and browser rendering different HTML) and other runtime errors.
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.reload();
  await expect(dailyList(page)).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});

test('adds a quest and keeps it after a reload', async ({ page }) => {
  const title = unique('Learn a sea shanty');
  await addQuest(page, title, { attribute: 'Mind (INT)', difficulty: 'Hard (50 XP)', type: 'One-time' });

  const row = onceList(page).getByRole('listitem').filter({ hasText: title });
  await expect(row).toContainText('Mind');
  await expect(row).toContainText('Hard');
  await expect(page.getByRole('form', { name: 'Add a quest' }).getByLabel('Quest', { exact: true })).toHaveValue('');

  await page.reload();
  await expect(onceList(page).getByText(title)).toBeVisible();
});

test('explains what is missing instead of adding an empty quest', async ({ page }) => {
  const before = await titles(dailyList(page));
  await page.getByRole('form', { name: 'Add a quest' }).getByRole('button', { name: 'Add quest' }).click();
  await expect(page.getByText('Give the quest a name.')).toBeVisible();
  expect(await titles(dailyList(page))).toEqual(before);
});

test('edits a quest in place', async ({ page }) => {
  const title = unique('Stretch');
  const renamed = unique('Stretch for 10 minutes');
  await addQuest(page, title);

  await dailyList(page).getByRole('button', { name: `Edit “${title}”` }).click();
  const editor = page.getByRole('form', { name: `Edit “${title}”` });
  await editor.getByLabel('Quest', { exact: true }).fill(renamed);
  await editor.getByLabel('Difficulty').selectOption({ label: 'Boss (150 XP)' });
  await editor.getByRole('button', { name: 'Save' }).click();

  await expect(editor).toBeHidden();
  const row = dailyList(page).getByRole('listitem').filter({ hasText: renamed });
  await expect(row).toContainText('Boss');
  // Focus returns to the quest's edit button.
  await expect(row.getByRole('button', { name: `Edit “${renamed}”` })).toBeFocused();

  await page.reload();
  await expect(dailyList(page).getByText(renamed)).toBeVisible();
  await expect(dailyList(page).getByText(title, { exact: true })).toHaveCount(0);
});

test('Escape cancels an edit without saving', async ({ page }) => {
  const title = unique('Drink water');
  await addQuest(page, title);
  await dailyList(page).getByRole('button', { name: `Edit “${title}”` }).click();
  const editor = page.getByRole('form', { name: `Edit “${title}”` });
  await editor.getByLabel('Quest', { exact: true }).fill('Something else');
  await page.keyboard.press('Escape');
  await expect(editor).toBeHidden();
  await expect(dailyList(page).getByText(title)).toBeVisible();
});

test('keeps the type of a quest that has history', async ({ page }) => {
  await dailyList(page).getByRole('button', { name: 'Edit “Sleep 7+ hours”' }).click();
  const editor = page.getByRole('form', { name: 'Edit “Sleep 7+ hours”' });
  await expect(editor.getByLabel('Type')).toBeDisabled();
  await expect(editor.getByText('Fixed: this quest has history.')).toBeVisible();
  await editor.getByRole('button', { name: 'Cancel' }).click();
});

test('removes a quest, and Undo brings it back', async ({ page }) => {
  const keep = unique('Journal');
  const gone = unique('Doomscroll less');
  await addQuest(page, keep);
  await addQuest(page, gone);

  await dailyList(page).getByRole('button', { name: `Remove “${keep}”` }).click();
  await expect(dailyList(page).getByText(keep)).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(dailyList(page).getByText(keep)).toBeVisible();

  await dailyList(page).getByRole('button', { name: `Remove “${gone}”` }).click();
  await expect(page.getByText(`Removed “${gone}”`)).toBeVisible();

  await page.reload();
  await expect(dailyList(page).getByText(keep)).toBeVisible();
  await expect(dailyList(page).getByText(gone)).toHaveCount(0);
});

test('reorders with the keyboard', async ({ page }) => {
  const a = unique('Alpha');
  const b = unique('Bravo');
  await addQuest(page, a);
  await addQuest(page, b);
  expect(await orderOf(dailyList(page), [a, b])).toEqual([a, b]);

  const total = (await titles(dailyList(page))).length;
  const grip = dailyList(page).getByRole('button', { name: `Move “${b}”`, exact: true });
  await expect(grip).toBeEnabled();
  await grip.focus();
  // Wait for each step like a person would: the screen-reader announcements
  // confirm the quest was picked up, then moved one place up.
  await page.keyboard.press('Space');
  await expect(grip).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByText(`“${b}” moved to position ${total - 1} of ${total}.`)).toHaveCount(1);
  await page.keyboard.press('Space');

  await expect.poll(() => orderOf(dailyList(page), [a, b])).toEqual([b, a]);
  await page.reload();
  await expect(dailyList(page).getByText(b)).toBeVisible();
  expect(await orderOf(dailyList(page), [a, b])).toEqual([b, a]);
});

test('reorders by dragging the handle', async ({ page }) => {
  const a = unique('First');
  const b = unique('Second');
  const c = unique('Third');
  for (const t of [a, b, c]) await addQuest(page, t, { type: 'One-time' });

  const list = onceList(page);
  const handle = list.getByRole('button', { name: `Move “${a}”`, exact: true });
  const target = list.getByRole('button', { name: `Move “${c}”`, exact: true });
  await expect(handle).toBeEnabled();
  const from = (await handle.boundingBox())!;
  const to = (await target.boundingBox())!;

  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2 + 8, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2 + 6, { steps: 20 });
  await page.mouse.up();

  await expect.poll(() => orderOf(list, [a, b, c])).toEqual([b, c, a]);
  await page.reload();
  // The list streams in after the page shell; wait for it before reading the order.
  await expect(onceList(page).getByText(a)).toBeVisible();
  expect(await orderOf(onceList(page), [a, b, c])).toEqual([b, c, a]);
});
