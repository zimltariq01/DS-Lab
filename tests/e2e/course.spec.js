import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Start every test from a clean device.
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('e2e-started')) {
      localStorage.clear();
      sessionStorage.setItem('e2e-started', '1');
    }
  });
});

test('open a lesson and step through it with the keyboard', async ({ page }) => {
  await page.goto('#/regression/1');
  await expect(page.locator('h1')).toHaveText('What is a line fit?');
  await expect(page).toHaveTitle(/What is a line fit\? · Regression · DS Lab/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#\/regression\/1\/2$/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#\/regression\/1\/3$/);
  await expect(page.getByRole('heading', { name: 'Slope', level: 2 })).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/#\/regression\/1\/2$/);
  // The Code tab shows Python for the current step.
  await page.getByRole('tab', { name: 'Code' }).click();
  await expect(page.locator('.code-block')).toContainText('import numpy as np');
});

test('switch to Roman Urdu and keep it after a reload', async ({ page }) => {
  await page.goto('#/');
  await page.getByRole('button', { name: /Roman Urdu/ }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ur-Latn');
  await expect(page.locator('.hero h1')).toContainText('khel');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ur-Latn');
  await page.goto('#/classification/1');
  await expect(page.locator('h1')).toHaveText('Line se probability tak');
});

test('answer a chapter quiz and see the summary', async ({ page }) => {
  await page.goto('#/big-o/quiz');
  const questions = page.locator('.quiz-q');
  const n = await questions.count();
  expect(n).toBeGreaterThan(2);
  for (let i = 0; i < n; i++) {
    await questions.nth(i).locator('.options button').first().click();
  }
  await expect(page.locator('.quiz-summary')).toBeVisible();
  await expect(page.locator('.qs-list li')).toHaveCount(n);
});

test('progress persists: finishing a lesson is remembered', async ({ page }) => {
  await page.goto('#/clustering/1');
  const total = await page.locator('.timeline li, .timeline button').count();
  for (let i = 0; i < Math.max(total, 8); i++) await page.keyboard.press('ArrowRight');
  await page.getByRole('tab', { name: /Quiz/ }).click();
  // Try options until the quick question is answered correctly.
  const opts = page.locator('.lt-panel .options button, .side-panel .options button, [role="tabpanel"] .options button');
  const count = await opts.count();
  for (let i = 0; i < count; i++) {
    const b = opts.nth(i);
    if (await b.isDisabled()) break;
    await b.click();
    if ((await page.locator('.feedback.right').count()) > 0) break;
  }
  await expect(page.locator('.feedback.right')).toBeVisible();
  await page.reload();
  await page.goto('#/clustering');
  await expect(page.locator('.lesson-row').first().locator('.tick:not(.empty)')).toBeVisible();
  await page.goto('#/');
  await expect(page.locator('.resume-card')).toBeVisible();
});

test('a Break It challenge can be solved and awards a badge', async ({ page }) => {
  await page.goto('#/challenges/break/classification/1');
  await page.locator('input[type=range]').fill('1');
  await expect(page.locator('.win-card')).toBeVisible();
  await page.goto('#/score');
  await expect(page.locator('.badge-item.earned', { hasText: 'The perfect memoriser' })).toBeVisible();
});

test('unknown pages show a friendly 404', async ({ page }) => {
  await page.goto('#/no-such-chapter/9');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.error-card')).toBeVisible();
});

test('practice questions: answer one, filter by chapter', async ({ page }) => {
  await page.goto('#/practice');
  await expect(page.locator('h1')).toHaveText('Practice questions');
  const items = page.locator('.practice-item');
  await expect(items).toHaveCount(49);
  // Unshuffled on the first round, so the second option is the right one for question 1.
  await items.first().locator('.option').nth(1).click();
  await expect(items.first().locator('.pill.done')).toBeVisible();
  await page.getByRole('group', { name: 'Filter by chapter' }).getByRole('button', { name: /SQL/ }).click();
  await expect(items).toHaveCount(4);
});

test('hard problems: check an answer and reveal a solution', async ({ page }) => {
  await page.goto('#/hard');
  await expect(page.locator('h1')).toHaveText('Hard problems');
  const first = page.locator('.hard-card').first();
  await first.getByRole('textbox').fill('9');
  await first.getByRole('button', { name: 'Check' }).click();
  await expect(first).not.toHaveClass(/solved/);
  await first.getByRole('textbox').fill('1.4');
  await first.getByRole('button', { name: 'Check' }).click();
  await expect(first).toHaveClass(/solved/);
  await first.getByRole('button', { name: 'Show worked solution' }).click();
  await expect(first.locator('.hard-solution ol li').first()).toBeVisible();
});
