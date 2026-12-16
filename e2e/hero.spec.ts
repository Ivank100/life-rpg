import { expect, test } from '@playwright/test';

test('the hero page leads to a stat, a skill and a path, with no old menu on the way', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await expect(page.getByRole('list', { name: 'Stats' }).getByRole('link')).toHaveCount(4);
  await page.getByRole('link', { name: /^Strength/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Strength' })).toBeVisible();
  await page.getByRole('link', { name: /^Pull 0 of 37 painted/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pull' })).toBeVisible();
  await page.getByRole('link', { name: /^Front lever/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Front lever' })).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);

  await page.getByRole('link', { name: 'Pull' }).click();
  await page.getByRole('link', { name: 'Strength' }).click();
  await page.getByRole('link', { name: 'Hero' }).click();
  await expect(page.getByRole('list', { name: 'Stats' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('ticking the furthest step fills in the ones before it; Undo and unticking take them back', async ({ page }) => {
  await page.goto('/paths/running-distance');
  const steps = page.getByRole('list', { name: 'Steps' });
  await steps.getByRole('button', { name: /^5 km/ }).click();
  await expect(page.getByText('+175 XP')).toBeVisible();
  await expect(page.getByText('Running level 3!')).toBeVisible();
  await expect(page.getByText('3 of 8 done')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('0 of 8 done')).toBeVisible();

  await page.getByRole('button', { name: 'I did it' }).click();
  await expect(page.getByText('1 of 8 done')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: '3 km' })).toBeVisible();
  await steps.getByRole('button', { name: /^1 km/ }).click();
  await expect(page.getByText('0 of 8 done')).toBeVisible();
});

test('First aid is a herbal: learning a step inks it into the register, and tapping it takes it back', async ({ page }) => {
  await page.goto('/paths/first-aid');
  await expect(page.getByRole('heading', { level: 1, name: 'First aid' })).toBeVisible();
  const now = page.getByRole('region', { name: 'Learning now' });
  const steps = page.getByRole('list', { name: 'Steps' });
  await expect(now.getByRole('heading', { name: 'Emergency numbers' })).toBeVisible();

  await now.getByRole('button', { name: 'I learned it' }).click();
  await expect(page.getByText('1 of 7 learned')).toBeVisible();
  await expect(now.getByRole('heading', { name: 'Recovery position' })).toBeVisible();
  await expect(steps.getByRole('button', { name: /^Emergency numbers/ })).toHaveAttribute('aria-pressed', 'true');

  await steps.getByRole('button', { name: /^Pressure bandage/ }).click();
  await expect(page.getByText('3 of 7 learned')).toBeVisible();
  await expect(now.getByRole('heading', { name: 'Splint and sling' })).toBeVisible();

  await page.reload();
  await expect(page.getByText('3 of 7 learned')).toBeVisible();
  await steps.getByRole('button', { name: /^Pressure bandage/ }).click();
  await expect(page.getByText('2 of 7 learned')).toBeVisible();
  await steps.getByRole('button', { name: /^Recovery position/ }).click();
  await steps.getByRole('button', { name: /^Emergency numbers/ }).click();
  await expect(page.getByText('0 of 7 learned')).toBeVisible();
});

test('a path that needs another one stays closed', async ({ page }) => {
  await page.goto('/skills/core');
  await page.getByRole('link', { name: /Opens after L-sit/ }).click();
  await expect(page.getByText('Finish L-sit first.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'I did it' })).toHaveCount(0);
});

test('the Navigation and map scenes tick steps and fill in', async ({ page }, info) => {
  const undo = async () => {
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByText('Took back 1 step')).toBeVisible();
  };

  await page.goto('/skills/navigation');
  await page.getByRole('button', { name: 'I found them' }).click();
  await expect(page.getByRole('heading', { name: 'Find the North Star' })).toBeVisible();
  await expect(page.getByRole('img', { name: /Stars 1 of 4/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath('navigation.png') });
  await undo();
  await page.getByRole('link', { name: /^Map, 0 of 5/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Map' })).toBeVisible();

  await page.goto('/skills/running');
  await page.getByRole('button', { name: 'I ran 1 km' }).click();
  await expect(page.getByRole('heading', { name: 'Run 3 km' })).toBeVisible();
  const road = page.getByRole('img', { name: /1 of 8 places reached/ });
  await expect(road).toBeVisible();
  // The land is painted as far as the first stop
  await expect(road.locator('image')).toHaveAttribute('href', '/running/land-1.svg');
  await page.screenshot({ path: info.outputPath('running.png') });
  await undo();
  // The second path has a tab of its own, and changes the same picture
  await page.getByRole('tab', { name: 'Speed, 0 of 5' }).click();
  await page.getByRole('button', { name: 'I did it' }).click();
  await expect(page.getByRole('tab', { name: 'Speed, 1 of 5' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'Run 10 km under 60 min' })).toBeVisible();
  await expect(page.getByRole('img', { name: /0 of 8 places reached and 1 of 5 times beaten/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: /^Speed/ }).press('ArrowLeft');
  await expect(page.getByRole('heading', { name: 'Run 1 km' })).toBeVisible();
  await undo();

  await page.goto('/skills/swimming');
  await page.getByRole('button', { name: 'I swam 25 m' }).click();
  await expect(page.getByRole('heading', { name: 'Swim 100 m' })).toBeVisible();
  // Levitan's river: colour as far as the buoys swum, sepia beyond
  const river = page.getByRole('img', { name: /Evening Bells.*1 of 6 buoys reached/ });
  await expect(river).toBeVisible();
  await expect(river.locator('image[href="/swimming/evening-bells-sepia.jpg"]')).toHaveCount(1);
  await page.screenshot({ path: info.outputPath('swimming.png') });
  await undo();
  await page.getByRole('tab', { name: 'Strokes, 0 of 4' }).click();
  await page.getByRole('button', { name: 'I did it' }).click();
  await expect(page.getByRole('heading', { name: 'Swim 50 m backstroke' })).toBeVisible();
  await expect(page.getByRole('img', { name: /0 of 6 buoys reached and 1 of 4 strokes learned/ })).toBeVisible();
  await undo();
});

test('Navigation zooms into the stars, which light up with every step', async ({ page }, info) => {
  test.slow();
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (name: string) => page.screenshot({ path: info.outputPath(`${name}.png`) });
  const sky = (lit: number) => page.getByRole('img', { name: `Map of the night sky, ${lit} of 4 steps lit` });

  // Tapping the sky itself works as well as the words
  await page.goto('/skills/navigation');
  await page.getByRole('img', { name: /Stars 0 of 4/ }).click({ position: { x: 600, y: 60 }, force: true });
  await expect(page).toHaveURL(/look=stars$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Stars' })).toBeVisible();
  await expect(sky(0)).toBeVisible();
  await page.waitForTimeout(1400);
  await shot('stars-0');
  for (const [i, button] of ['I found them', 'I found it', 'I found it', 'I did it'].entries()) {
    await page.getByRole('button', { name: button }).click();
    await expect(sky(i + 1)).toBeVisible();
    await page.waitForTimeout(2700);
    await shot(`stars-${i + 1}`);
  }
  await expect(page.getByRole('status').getByRole('heading').first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Achievement' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(2500);
  await shot('stars-4-phone');
  await page.setViewportSize({ width: 360, height: 640 });
  await shot('stars-4-small');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByText('4 of 4 done').filter({ visible: true }).click();
  for (let left = 3; left >= 0; left--) {
    await page.getByRole('list', { name: 'Steps' }).getByRole('button').nth(left).click();
    await expect(sky(left)).toBeVisible();
  }
  await page.getByText('0 of 4 done').filter({ visible: true }).click();
  await page.waitForTimeout(3700);
  await shot('stars-0-phone');
  await page.getByRole('link', { name: 'Navigation' }).click();
  await expect(page.getByRole('link', { name: 'Stars, 0 of 4' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Navigation zooms into the sun, which climbs with every step', async ({ page }, info) => {
  test.slow();
  const summary = (done: number) => page.getByText(`${done} of 4 done`).filter({ visible: true });
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (name: string) => page.screenshot({ path: info.outputPath(`${name}.png`) });

  await page.goto('/skills/navigation');
  await page.getByRole('link', { name: 'Sun, 0 of 4' }).click();
  await page.waitForTimeout(250);
  await shot('zoom-a');
  await page.waitForTimeout(150);
  await shot('zoom-b');
  await expect(page).toHaveURL(/look=sun$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sun' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Navigation' })).toBeHidden();
  await page.waitForTimeout(1000);
  await shot('sun-0');
  for (let done = 1; done <= 4; done++) {
    await page.getByRole('button', { name: 'I did it' }).click();
    await expect(page.getByRole('img', { name: `The sun over the hills, ${done} of 4 steps up` })).toBeVisible();
    await page.waitForTimeout(done === 4 ? 2100 : 2400);
    await shot(`sun-${done}`);
  }
  await expect(page.getByRole('status').getByRole('heading', { name: 'Shadow Reader' })).toBeVisible();
  await page.waitForTimeout(1500);
  await shot('sun-won');

  // The browser's Back button flies out again; a reload stays up close.
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Navigation' })).toBeVisible();
  await page.getByRole('link', { name: 'Sun, 4 of 4' }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Achievement' })).toContainText('Shadow Reader');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(2300);
  await shot('sun-4-phone');
  await summary(4).click();
  await shot('list-phone');
  for (let left = 3; left >= 0; left--) {
    await page.getByRole('list', { name: 'Steps' }).getByRole('button').nth(left).click();
    await expect(summary(left)).toBeVisible();
    if (left === 2) {
      await summary(2).click();
      await page.waitForTimeout(3700);
      await shot('sun-2-phone');
      await summary(2).click();
    }
  }
  await page.getByRole('link', { name: 'Navigation' }).click();
  await expect(page.getByRole('link', { name: 'Sun, 0 of 4' })).toBeVisible();
  await expect(page).toHaveURL(/navigation$/);
  expect(errors).toEqual([]);
});

test('Navigation zooms into the map, which fills in with every step', async ({ page }, info) => {
  test.slow();
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (name: string) => page.screenshot({ path: info.outputPath(`${name}.png`) });
  const map = (drawn: number) => page.getByRole('img', { name: `Map of hills and a river, ${drawn} of 5 steps drawn in` });
  const sizes = { full: [1236, 560], half: [611, 560], square: [890, 880], upright: [950, 1000], phone: [390, 844], small: [360, 600] };
  const everySize = async (name: string) => {
    for (const [size, [width, height]] of Object.entries(sizes)) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      await shot(`map-${name}-${size}`);
    }
    await page.setViewportSize({ width: 1236, height: 560 });
  };

  // Tapping the trail itself works as well as the words
  await page.setViewportSize({ width: 1236, height: 560 });
  await page.goto('/skills/navigation');
  const trail = (await page.getByRole('img', { name: /map 0 of 5/ }).boundingBox())!;
  await page.mouse.click(trail.x + trail.width * 0.2, trail.y + trail.height * 0.79);
  await expect(page).toHaveURL(/look=map$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Map' })).toBeVisible();
  await expect(map(0)).toBeVisible();
  await page.waitForTimeout(1600);
  await everySize('0');
  for (let drawn = 1; drawn <= 5; drawn++) {
    await page.getByRole('button', { name: 'I did it' }).click();
    await expect(map(drawn)).toBeVisible();
    await page.waitForTimeout(2300);
    await shot(`map-${drawn}`);
  }
  await expect(page.getByRole('status').getByRole('heading', { name: 'Pathfinder' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Achievement' })).toContainText('Pathfinder');
  await page.waitForTimeout(2300);
  await everySize('5');
  await page.getByText('5 of 5 done').filter({ visible: true }).click();
  for (let left = 4; left >= 0; left--) {
    await page.getByRole('list', { name: 'Steps' }).getByRole('button').nth(left).click();
    await expect(map(left)).toBeVisible();
  }
  await page.getByRole('link', { name: 'Navigation' }).click();
  await expect(page.getByRole('link', { name: 'Map, 0 of 5' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Geography has a map per branch, and finishing one earns an achievement', async ({ page }, info) => {
  await page.goto('/skills/geography');
  await page.getByRole('link', { name: 'Capitals, 0 of 7' }).click();
  await page.getByRole('button', { name: 'I named them all' }).click();
  await expect(page.getByRole('img', { name: /Capitals, 1 of 7 done/ })).toBeVisible();
  await page.getByRole('link', { name: 'Geography' }).click();
  await expect(page.getByRole('link', { name: 'Countries, 0 of 10' })).toBeVisible();

  await page.getByRole('link', { name: 'The land, 0 of 7' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'The land' })).toBeVisible();
  for (let done = 1; done <= 7; done++) {
    await page.getByRole('button', { name: 'I did it' }).click();
    // Next keeps the page you came from in the document, hidden: look only in the visible one.
    await expect(page.getByRole('main').getByText(`${done} of 7 done`, { exact: true })).toBeVisible();
  }
  const popup = page.getByRole('status').filter({ hasText: 'Achievement earned' });
  await expect(popup.getByRole('heading', { name: 'Terra Cognita' })).toBeVisible();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: info.outputPath('popup.png') });
  // It goes away, and the plaque stays on the page.
  await expect(popup).toHaveCount(0, { timeout: 9000 });
  await expect(page.getByRole('region', { name: 'Achievement' })).toContainText('Terra Cognita');
  await page.screenshot({ path: info.outputPath('plaque.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: info.outputPath('plaque-phone.png') });
  await page.goto('/skills/geography');
  // The menu counts the steps; achievements are only on the paths.
  await expect(page.getByRole('link', { name: 'The land, 7 of 7' })).toBeVisible();
  await expect(page.getByRole('main').getByText('Terra Cognita')).toHaveCount(0);
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath('menu-phone.png') });

  // Undoing the last step takes the achievement back.
  await page.goto('/paths/geography-land');
  await page.getByText('All 7 steps').click();
  await page.getByRole('button', { name: /^Draw the world map/ }).click();
  await expect(page.getByText('6 of 7 done', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Achievement' })).toHaveCount(0);
});

test('finishing a whole skill earns a second, grand achievement, and pages you choose from show none', async ({ page }, info) => {
  test.slow();
  const finish = async (path: string, last: RegExp) => {
    await page.goto(`/paths/${path}`);
    await page.getByRole('list', { name: 'Steps' }).getByRole('button', { name: last }).click();
    await expect(page.getByRole('status').getByText('Achievement earned')).toBeVisible();
  };
  const photo = async (name: string) => {
    await page.waitForTimeout(700);
    await page.screenshot({ path: info.outputPath(`${name}.png`) });
  };

  await page.goto('/skills/swimming');
  await page.getByRole('button', { name: 'I swam 25 m' }).click();
  await expect(page.getByText('+75 XP')).toBeVisible();
  await page.waitForTimeout(1500);
  await photo('xp');
  await finish('swimming-distance', /^3.8 km/);
  await expect(page.getByText('Skill mastered')).toHaveCount(0);
  await finish('swimming-strokes', /^100 m medley/);
  await expect(page.getByRole('status').getByRole('heading', { name: 'Lord of the Tides' })).toBeVisible();
  await page.waitForTimeout(2500);
  await photo('both');
  await page.setViewportSize({ width: 390, height: 844 });
  await photo('both-phone');
  await page.goto('/skills/swimming');
  await expect(page.getByRole('heading', { name: 'Distance: all done' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Achievement' })).toHaveCount(0);
  await photo('scene-phone');
  await page.setViewportSize({ width: 1280, height: 800 });
  await photo('scene');

  // The other kinds of page
  await finish('body-pistol-squat', /^5 each leg holding/);
  await finish('body-flexibility', /^Front splits on both/);
  await page.goto('/skills/legs');
  await expect(page.getByRole('link', { name: /^Pistol squat/ })).toContainText('5 of 5');
  await expect(page.getByRole('region', { name: 'Achievement' })).toHaveCount(0);
  await photo('skill');
  await page.goto('/paths/body-flexibility');
  await expect(page.getByRole('region', { name: 'Achievement' })).toContainText('Split Decision');
  await photo('path');
  await finish('navigation-stars', /^Work out your latitude/);
  await finish('navigation-sun', /^Point to all four/);
  await finish('navigation-map', /^From coordinates/);
  await page.goto('/skills/navigation');
  await expect(page.getByRole('heading', { name: 'All done' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Achievement' })).toHaveCount(0);
  await photo('night');

  // Later tests start from an empty save.
  for (const [path, first] of [
    ['swimming-distance', 6],
    ['swimming-strokes', 4],
    ['body-pistol-squat', 5],
    ['body-flexibility', 7],
    ['navigation-stars', 4],
    ['navigation-sun', 4],
    ['navigation-map', 5],
  ] as const) {
    await page.goto(`/paths/${path}`);
    for (let left = first - 1; left >= 0; left--) {
      await page.getByRole('list', { name: 'Steps' }).getByRole('button').nth(left).click();
      await expect(page.getByRole('main').getByText(`${left} of ${first} done`)).toBeVisible();
    }
  }
});

test('training paints the Strength paintings', async ({ page }, info) => {
  await page.goto('/paths/body-weighted-dips');
  await page.getByRole('list', { name: 'Steps' }).getByRole('button', { name: /^\+80 kg/ }).click();
  await expect(page.getByText('16 of 16 done')).toBeVisible();
  await page.goto('/stats/strength');
  await expect(page.getByRole('link', { name: /^Push 16 of 32 painted/ })).toBeVisible();
  // Four sketches, and the paint over Push
  await expect(page.locator('main img')).toHaveCount(5);
  await expect
    .poll(() => page.locator('main img').evaluateAll((all) => all.every((img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0)))
    .toBe(true);
  await page.screenshot({ path: info.outputPath('strength.png') });
  await page.goto('/paths/body-weighted-dips');
  await page.getByRole('list', { name: 'Steps' }).getByRole('button', { name: /^\+80 kg/ }).click();
  await expect(page.getByText('15 of 16 done')).toBeVisible();
});

test('every page fits a laptop window without scrolling', async ({ page }, info) => {
  test.slow();
  for (const [width, height] of [
    [1236, 560], // the owner's, at 1.5x scale
    [1366, 650],
    [1536, 740],
    [1920, 950],
  ]) {
    await page.setViewportSize({ width, height });
    for (const path of ['/', '/stats/strength', '/stats/intellect', '/skills/pull', '/skills/running', '/skills/swimming', '/skills/navigation', '/skills/geography', '/skills/thai', '/paths/mind-thai-survival', '/paths/mind-thai-script', '/paths/geography-countries', '/paths/body-weighted-dips', '/paths/first-aid', '/chess', '/chess/online', '/chess/board']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
      expect.soft(size, `${path} at ${width}`).toEqual([width, height]);
    }
  }
  await page.goto('/paths/geography-countries');
  await page.getByText('All 10 steps').click();
  await expect(page.getByRole('button', { name: /^Southeast Asia/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath('steps.png') });
});

test('fits a phone without sideways scrolling', async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ['/', '/achievements', '/stats/strength', '/skills/legs', '/skills/navigation', '/skills/running', '/skills/swimming', '/skills/geography', '/skills/thai', '/paths/mind-thai-survival', '/paths/mind-thai-script', '/paths/body-weighted-dips', '/paths/navigation-sun']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
  // Maps fit the screen whole, without swiping.
  for (const path of ['/skills/running', '/skills/swimming', '/paths/geography-countries', '/skills/navigation']) {
    await page.goto(path);
    const map = page.getByRole('img', { name: /^(An old map|A painted road|Levitan|Old world map|Night sky)/ });
    await expect(map).toBeVisible();
    expect((await map.boundingBox())!.width).toBeLessThanOrEqual(360);
  }
  // On a tall phone Running's land grows to fill the screen: one screen exactly, and more land than the road alone.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/skills/running');
  const road = page.getByRole('img', { name: /^A painted road/ });
  await expect(road).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(844);
  const box = (await road.boundingBox())!;
  expect(box.height).toBeGreaterThan(box.width * 0.6);
  // Half a laptop screen: no scrolling, and the button in view
  await page.setViewportSize({ width: 611, height: 560 });
  for (const path of ['/skills/running', '/skills/swimming']) {
    await page.goto(path);
    await expect(page.getByRole('button', { name: /^I (ran|swam)/ })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([611, 560]);
  }
  // Navigation and its close-ups are exactly one screen: phones with or without the browser's bars, half a laptop screen, and an upright window.
  for (const [width, height] of [[390, 844], [390, 664], [360, 600], [611, 560], [950, 1000]]) {
    await page.setViewportSize({ width, height });
    for (const look of ['', '?look=stars', '?look=sun', '?look=map']) {
      await page.goto(`/skills/navigation${look}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollHeight), `${look} at ${width}x${height}`).toBeLessThanOrEqual(height);
      await expect(page.getByRole('button', { name: /^I (found|did)/ })).toBeInViewport({ ratio: 1 });
    }
  }
  await page.goto('/skills/navigation');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: info.outputPath('sky-new.png') });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.screenshot({ path: info.outputPath('sky-tablet.png') });
});
