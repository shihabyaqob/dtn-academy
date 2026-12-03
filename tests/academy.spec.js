const { test, expect } = require('@playwright/test');

// Fonts come from Google Fonts; block them so tests don't depend on the network.
test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
});

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text()) && !/ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  return errors;
}

test('dashboard renders with no script errors', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('digital twin networks');
  await expect(page.locator('.stn')).toHaveCount(7);
  await expect(page.locator('.bdg')).toHaveCount(11);
  await expect(page.locator('#save')).toHaveText(/this browser/);
  expect(errors).toEqual([]);
});

test('no sideways scrolling on any view', async ({ page }) => {
  for (const view of ['home', 'm0', 'm1', 'glossary', 'cards']) {
    await page.goto('/#' + view);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `#${view} overflows`).toBeLessThanOrEqual(1);
  }
});

test('module 0: hook, concepts and Twin or not lab award XP', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#m0');
  await page.locator('#stage .opt').nth(1).click();
  await expect(page.locator('.fb.good')).toBeVisible();

  await page.locator('.steps button', { hasText: 'Concepts' }).click();
  for (let i = 0; i < 6; i++) await page.locator('#cn').click();
  await expect(page.locator('.steps button', { hasText: 'Concepts' })).toHaveClass(/ok/);

  await page.locator('.steps button', { hasText: 'Lab' }).click();
  const answers = [0, 1, 2, 0, 1, 2, 0, 2, 1, 2];
  for (let i = 0; i < answers.length; i++) await page.locator(`.tile[data-i="${i}"][data-j="${answers[i]}"]`).click();
  await page.locator('#lc').click();
  await expect(page.getByText('Score: 10/10')).toBeVisible();

  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('dtnacademy.v1')));
  expect(state.xp).toBeGreaterThanOrEqual(120);
  expect(state.badges).toEqual(expect.arrayContaining(['first', 'spot']));
  expect(errors).toEqual([]);
});

test('module 0 check: a perfect run passes and earns Flawless', async ({ page }) => {
  await page.goto('/#m0');
  await page.locator('.steps button', { hasText: 'Check' }).click();
  await page.locator('#qs').click();
  // Answer every question correctly by reading the answer key from the page's own data.
  const key = { 'Who introduced': 1, 'Which three parts': 1, 'What does a DTN add': 1, 'Which flow sends': 3, 'Which flow depends': 2, 'According to Pan': 1, 'A live dashboard': 1, 'In the four-step': 2, 'Why has manual': 1, 'What is the main practical': 1 };
  for (let i = 0; i < 10; i++) {
    const q = await page.locator('#stage h2').innerText();
    const idx = Object.entries(key).find(([k]) => q.startsWith(k))[1];
    await page.locator('#qq .opt').nth(idx).click();
    await page.locator('#qx').click();
  }
  await expect(page.locator('#stage h2')).toHaveText(/100% · Passed/);
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('dtnacademy.v1')));
  expect(state.m.m0.quiz.best).toBe(100);
  expect(state.badges).toContain('flaw');
});

test('module 0 explain it back: short answers are refused, self-check works offline', async ({ page }) => {
  await page.goto('/#m0');
  await page.locator('.steps button', { hasText: 'Explain it back' }).click();
  await page.fill('#ta', 'too short');
  await page.locator('#tg').click();
  await expect(page.locator('#te')).toHaveText('Write at least 40 words first.');
  await page.fill('#ta', 'A digital twin network keeps a virtual copy of a real network in sync with live data. '.repeat(4));
  await page.locator('#tg').click();
  await page.locator('[data-k="0"]').check();
  await page.locator('[data-k="1"]').check();
  await page.locator('#sc').click();
  await expect(page.getByText('Self-check: 2 of 5 key points')).toBeVisible();
});

test('module 0 boss: the right set defeats the boss', async ({ page }) => {
  await page.goto('/#m0');
  await page.locator('.steps button', { hasText: 'Boss challenge' }).click();
  for (const i of [0, 1, 2]) await page.locator(`.opt[data-i="${i}"]`).click();
  await page.locator('#bc').click();
  await expect(page.getByText(/Boss defeated/)).toBeVisible();
});

test('module 1: Build the stack and Grade a twin', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#m1');
  await page.locator('.steps button', { hasText: 'Lab' }).click();
  const zones = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4];
  for (let i = 0; i < zones.length; i++) {
    await page.locator(`[data-p="${i}"]`).click();
    await page.locator(`[data-z="${zones[i]}"] h4`).click();
  }
  await page.locator('#lc').click();
  await expect(page.getByText('Score: 12/12')).toBeVisible();
  await page.locator('[data-pre="1"]').click();
  await expect(page.locator('#lvt')).toContainText('Level 3');
  await page.locator('[data-pre="2"]').click();
  await expect(page.locator('#lvt')).toContainText('Level 4');
  expect(errors).toEqual([]);
});

test('module 1 boss: one choice per row is enforced', async ({ page }) => {
  await page.goto('/#m1');
  await page.locator('.steps button', { hasText: 'Boss challenge' }).click();
  await page.locator('#bc').click();
  await expect(page.locator('#be')).toHaveText('Make a choice in every row.');
  for (const [r, o] of [[0, 1], [1, 1], [2, 0], [3, 1]]) await page.locator(`.tile[data-r="${r}"][data-o="${o}"]`).click();
  await page.locator('#bc').click();
  await expect(page.getByText(/Boss defeated/)).toBeVisible();
});

test('glossary search and flashcards', async ({ page }) => {
  await page.goto('/#glossary');
  await expect(page.locator('.term')).toHaveCount(44);
  await page.fill('#gq', 'twinning rate');
  await expect(page.locator('.term h3').first()).toHaveText('Twinning rate');
  await page.goto('/#cards');
  await page.locator('#flip').click();
  await page.locator('#yes').click();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('dtnacademy.v1')));
  expect(state.fcRight).toBe(1);
});

test('progress survives a reload', async ({ page }) => {
  await page.goto('/#m0');
  await page.locator('#stage .opt').nth(1).click();
  await page.reload();
  await page.goto('/#home');
  await expect(page.locator('.stat b').first()).not.toHaveText('0');
});

test('layout fits the screen: compact header, nav always reachable', async ({ page }) => {
  await page.goto('/#m0');
  const vw = page.viewportSize().width;
  const header = await page.locator('.strip').evaluate(e => e.offsetHeight);
  expect(header).toBeLessThanOrEqual(80);
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const name of ['Dashboard', 'Module 0', 'Module 1', 'Glossary']) await expect(nav.getByRole('link', { name })).toBeVisible();
  if (vw <= 760) {
    const box = await nav.boundingBox();
    expect(box.y + box.height).toBeGreaterThan(page.viewportSize().height - 4);
  }
  await page.locator('.steps button', { hasText: 'Boss challenge' }).click();
  await expect(page.locator('.steps button[aria-current="step"]')).toBeInViewport();
});

test('follows the system theme', async ({ page }) => {
  await page.goto('/');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const dark = await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  expect(bg).toBe(dark ? 'rgb(38, 38, 36)' : 'rgb(250, 249, 245)');
});
