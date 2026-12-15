import { expect, test, type Page } from '@playwright/test';

const SIZES = { laptop: [1236, 560], half: [611, 560], phone: [390, 844], short: [390, 664] } as const;

test('Thai: ten pictures to colour in, then nine more, then the whole skill', async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const main = page.getByRole('main');
  const claim = main.getByRole('button', { name: /^I did it/ });
  const count = (text: string) => main.getByText(text, { exact: true });

  /** A picture at every size; none may scroll sideways or hide the button. */
  const everySize = async (name: string, button = true) => {
    for (const [size, [width, height]] of Object.entries(SIZES)) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), `${name} at ${size}`).toBe(width);
      if (button) await expect.soft(main.locator('[class*="act"] > [class*="claim"]'), `${name} at ${size}`).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: info.outputPath(`${name}-${size}.png`) });
    }
    await page.setViewportSize({ width: 1236, height: 560 });
  };
  const open = async (path: string) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  };

  await page.setViewportSize({ width: 1236, height: 560 });
  await open('/skills/thai');
  await everySize('menu-0', false);

  // A small picture goes into the frame; the frame still opens the path
  const speaking = page.getByRole('group', { name: 'Survival Thai, pictures' });
  await expect(main.getByText('Next: Say hello')).toBeVisible();
  await expect(speaking.getByRole('button', { name: 'Say hello' })).toHaveAttribute('aria-pressed', 'true');
  await speaking.getByRole('button', { name: 'Take a taxi' }).click();
  await expect(main.getByText('5. Take a taxi')).toBeVisible();
  await expect(speaking.getByRole('button', { name: 'Say hello' })).toHaveAttribute('aria-pressed', 'false');

  // Reading and writing is closed until Survival Thai is finished
  await page.getByRole('link', { name: 'Reading and writing, Locked, finish Survival Thai first' }).click();
  await expect(page.getByRole('heading', { name: 'Finish Survival Thai first' })).toBeVisible();
  await expect(claim).toHaveCount(0);
  await everySize('locked');
  // Its pictures can be looked at, but not ticked
  await main.getByRole('button', { name: 'Consonants, not done yet' }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Not yet' })).toBeDisabled();
  await expect(page.getByRole('dialog')).toContainText('after Survival Thai');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Go to Survival Thai' }).click();
  await expect(count('0 of 10')).toBeVisible();
  await everySize('words-0');

  // Opening a picture: arrow keys turn, Escape goes back to where you were
  await main.getByRole('button', { name: 'Take a taxi, not done yet' }).click();
  const taxi = page.getByRole('dialog', { name: 'Take a taxi' });
  await expect(taxi.getByRole('button', { name: 'Close' })).toBeFocused();
  await expect(taxi.getByRole('button', { name: 'Not yet' })).toBeDisabled();
  await everySize('opened', false);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog', { name: 'Set a time to meet' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(main.getByRole('button', { name: /^Set a time to meet/ })).toBeFocused();

  // The first step from its picture, the rest from the strip
  await main.getByRole('button', { name: 'Say hello, next' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'I did it' }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Done' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(count('1 of 10')).toBeVisible();
  for (let done = 2; done <= 4; done++) {
    await claim.click();
    await expect(count(`${done} of 10`)).toBeVisible();
  }
  await main.getByRole('button', { name: 'Undo last step' }).click();
  await expect(count('3 of 10')).toBeVisible();
  await page.waitForTimeout(2200);
  await everySize('words-3');
  // Back on the menu, the picture in the frame has moved on, and its strip has followed
  await page.getByRole('link', { name: 'Thai', exact: true }).click();
  await expect(main.getByText('Next: Order food')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(speaking.getByRole('button', { name: 'Order food' })).toBeInViewport({ ratio: 1 });
  await everySize('menu-3', false);
  await page.getByRole('link', { name: 'Survival Thai, 3 of 10' }).click();
  await expect(count('3 of 10')).toBeVisible();
  for (let done = 4; done <= 9; done++) {
    await claim.click();
    await expect(count(`${done} of 10`)).toBeVisible();
  }
  // A double tap on the last step doesn't follow the link that takes the button's place
  await claim.dblclick();
  await expect(page.getByRole('status').getByRole('heading', { name: 'Guest of Siam' })).toBeVisible();
  await expect(page).toHaveURL(/survival$/);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: info.outputPath('won.png') });
  await page.reload();
  await expect(page.getByRole('region', { name: 'Achievement' })).toContainText('Guest of Siam');
  await everySize('words-10');

  await page.getByRole('link', { name: 'Start Reading and writing' }).click();
  await expect(count('0 of 9')).toBeVisible();
  for (let done = 1; done <= 9; done++) {
    if (done === 5) {
      await page.reload();
      await page.waitForTimeout(800);
      await everySize('script-4');
      await main.getByRole('button', { name: 'Tones, done' }).click();
      await page.waitForTimeout(300);
      await everySize('script-opened', false);
      await page.keyboard.press('Escape');
    }
    await claim.click();
    await expect(count(`${done} of 9`)).toBeVisible();
  }
  await expect(page.getByRole('status').getByRole('heading', { name: 'Voice of Siam' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Achievement' })).toContainText('Skill mastered');
  await page.waitForTimeout(800);
  await everySize('script-9');
  await page.getByRole('link', { name: 'Back to Thai' }).click();
  await expect(page.getByRole('link', { name: 'Survival Thai, 10 of 10' })).toBeVisible();
  await everySize('menu-won', false);

  // Later tests start from an empty save.
  await undoAll(page, '/paths/mind-thai-script', 9);
  await undoAll(page, '/paths/mind-thai-survival', 10);
  expect(errors).toEqual([]);
});

async function undoAll(page: Page, path: string, total: number) {
  await page.goto(path);
  for (let left = total - 1; left >= 0; left--) {
    await page.getByRole('main').getByRole('button', { name: 'Undo last step' }).click();
    await expect(page.getByRole('main').getByText(`${left} of ${total}`, { exact: true })).toBeVisible();
  }
}
