import { expect, test, type Page } from '@playwright/test';

// The demo hero (see `db:seed --demo`) has: Body "From 1 km to the marathon" two steps in,
// Creative "First steps on the guitar" one step in, Spirit "Stillness" finished, and
// Social "Reconnect" abandoned.

const underWay = (page: Page) => page.getByRole('region', { name: 'Paths under way' });
const toBegin = (page: Page) => page.getByRole('region', { name: 'Paths to begin' });
const pathCard = (page: Page, name: string) => underWay(page).getByRole('article', { name });

test('each pillar has its own chapter, reached from the attribute list or the running header', async ({ page }) => {
  await page.goto('/old');
  await page.getByRole('region', { name: 'Attributes' }).getByRole('link', { name: 'Body' }).click();
  await expect(page).toHaveURL(/\/pillars\/body$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Body' })).toBeVisible();
  const chapters = page.getByRole('navigation', { name: 'Chapters' });
  await expect(chapters.getByRole('link', { name: 'Body (STR)' })).toHaveAttribute('aria-current', 'page');

  await chapters.getByRole('link', { name: 'Creative (ART)' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Creative' })).toBeVisible();
  await expect(pathCard(page, 'First steps on the guitar')).toBeVisible();
});

test('a path shows its steps in order: done, current, then locked', async ({ page }) => {
  await page.goto('/pillars/body');
  const card = pathCard(page, 'From 1 km to the marathon');
  await expect(card.getByText('2 of 6 steps')).toBeVisible();
  // Only the current step can be ticked.
  const tickBoxes = card.getByRole('button', { name: /^Complete step/ });
  await expect(tickBoxes).toHaveCount(1);
  await expect(tickBoxes).toHaveAccessibleName('Complete step 3: Run 5 km');
  await expect(card.getByText('Locked: Run 10 km')).toBeAttached();
});

test('starting a path, ticking its steps in order, and undoing the last one', async ({ page }) => {
  await page.goto('/pillars/body');
  await toBegin(page).getByRole('button', { name: 'Start “The push-up ladder”' }).click();
  const card = pathCard(page, 'The push-up ladder');
  await expect(card).toBeVisible();
  await expect(toBegin(page).getByText('The push-up ladder')).toHaveCount(0);

  await card.getByRole('button', { name: 'Complete step 1: Do 5 push-ups in a row' }).click();
  await expect(page.getByText(/for “Do 5 push-ups in a row”/)).toBeVisible();
  await expect(card.getByRole('button', { name: 'Complete step 2: Do 10 push-ups in a row' })).toBeVisible();
  await expect(card.getByText('1 of 5 steps')).toBeVisible();

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(card.getByRole('button', { name: 'Complete step 1: Do 5 push-ups in a row' })).toBeVisible();

  await page.reload();
  await expect(pathCard(page, 'The push-up ladder').getByText('0 of 5 steps')).toBeVisible();
});

test('finishing every step completes the path and pays the bonus', async ({ page }) => {
  await page.goto('/pillars/creative');
  await toBegin(page).getByRole('button', { name: 'Start “The sketchbook”' }).click();
  const card = pathCard(page, 'The sketchbook');
  for (let step = 1; step <= 5; step++) {
    const box = card.getByRole('button', { name: new RegExp(`^Complete step ${step}:`) });
    await expect(box).toBeEnabled();
    await box.click();
    if (step < 5) await expect(card.getByText(`${step} of 5 steps`)).toBeVisible();
  }
  await expect(page.getByText(/^Path finished! “The sketchbook” is complete/)).toBeVisible();
  await expect(card).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Finished paths' }).getByText('The sketchbook')).toBeVisible();
});

test('abandoning a path asks first, forfeits its XP and keeps the deeds crossed out', async ({ page }) => {
  await page.goto('/pillars/adventure');
  await toBegin(page).getByRole('button', { name: 'Start “Into the wild”' }).click();
  const card = pathCard(page, 'Into the wild');
  await card.getByRole('button', { name: 'Complete step 1: Hike 5 km' }).click();
  await expect(card.getByText('1 of 5 steps')).toBeVisible();

  await card.getByRole('button', { name: 'Abandon this path' }).click();
  await expect(card.getByText(/You lose the \d+ XP it has given you/)).toBeVisible();
  await card.getByRole('button', { name: 'Keep going' }).click();
  await expect(card).toBeVisible();

  await card.getByRole('button', { name: 'Abandon this path' }).click();
  await card.getByRole('button', { name: 'Abandon path' }).click();
  await expect(page.getByText(/^Abandoned “Into the wild”: \d+ XP forfeited\.$/)).toBeVisible();
  await expect(card).toHaveCount(0);
  await expect(toBegin(page).getByRole('button', { name: 'Start “Into the wild”' })).toBeVisible();
  const deeds = page.getByRole('region', { name: 'Recent deeds in Adventure' });
  await expect(deeds.getByRole('listitem').filter({ hasText: 'Hike 5 km' }).first()).toContainText('Forfeited');
});

test('history lists every deed with where it came from, and filters by path', async ({ page }) => {
  await page.goto('/history');
  const deeds = page.getByRole('list', { name: 'Deeds, newest first' });
  await expect(deeds.getByRole('listitem').first()).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'History pages' }).getByRole('link', { name: 'Older deeds' })).toBeVisible();

  await page.getByLabel('Path').selectOption({ label: 'From 1 km to the marathon' });
  await page.getByRole('button', { name: 'Show deeds' }).click();
  await expect(page).toHaveURL(/path=body-marathon/);
  await expect(deeds.getByText('From 1 km to the marathon, step 2')).toBeVisible();
  await expect(deeds.getByText('From 1 km to the marathon, step 1')).toBeVisible();

  await page.getByLabel('Path').selectOption({ label: 'Reconnect' });
  await page.getByRole('button', { name: 'Show deeds' }).click();
  await expect(page).toHaveURL(/path=social-reconnect/);
  await expect(deeds.getByRole('listitem')).toHaveCount(1);
  await expect(deeds.getByRole('listitem')).toContainText('Forfeited when the path was abandoned.');

  await page.getByRole('link', { name: 'Show everything' }).click();
  await expect(page).toHaveURL(/\/history$/);
});

test('on a phone, chapters are in a bar at the bottom', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/old');
  const nav = page.getByRole('navigation', { name: 'Chapters' });
  await nav.getByRole('link', { name: 'Pillars' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'The seven pillars' })).toBeVisible();
  await page.getByRole('link', { name: /^Spirit/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Spirit' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Finished paths' }).getByText('Stillness')).toBeVisible();
});
