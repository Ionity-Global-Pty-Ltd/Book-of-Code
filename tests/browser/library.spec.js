import { test, expect } from '@playwright/test';

test('search, shareable details, saved resources and personal ratings work', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.card')).toHaveCount(18);
  await page.locator('#search').fill('GNU Bash');
  await page.getByRole('button', { name: 'GNU Bash', exact: true }).click();
  await expect(page.locator('#detail')).toBeVisible();
  await page.locator('#rating').selectOption('4');
  await expect(page).toHaveURL(/resource=/);
  const link = page.url();
  await page.getByRole('button', { name: 'Close resource details' }).click();
  await page.locator('[data-save]').first().click();
  await page.locator('#saved').click();
  await expect(page.locator('.card')).toHaveCount(1);
  await expect(page.locator('.card')).toContainText('4 / 5');
  await page.reload();
  await expect(page.locator('.card')).toHaveCount(1);
  await page.goto(link);
  await expect(page.locator('#detail-title')).toHaveText('GNU Bash');
  await expect(page.locator('#rating')).toHaveValue('4');
});
test('complete chapter pages are readable and mobile layouts never overflow', async ({ page }) => {
  await page.goto('/chapters/shell-one-liners/');
  await expect(page.locator('pre').first()).toBeVisible();
  await expect(page.locator('article')).toContainText('Shell One-liners');
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('.card').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
});
test('chapter index, alphabetical filtering and numbered pages are navigable and shareable', async ({ page }) => {
  await page.goto('/chapters/');
  await expect(page.getByRole('heading', { name: 'Explore the chapters.' })).toBeVisible();
  await expect(page.locator('.chapter-grid a')).toHaveCount(15);
  await page.locator('.chapter-grid a').first().click();
  await expect(page.locator('h1')).toHaveText('CLI Tools');
  await expect(page.locator('.chapter-pagination')).toContainText('GUI Tools');
  await page.goto('/');
  await page.locator('#alphabet').getByRole('button', { name: 'G', exact: true }).click();
  await expect(page).toHaveURL(/initial=G/);
  await expect(page.locator('.card h3').first()).toHaveText(/^G/i);
  await page.locator('#page-numbers').getByRole('button', { name: 'Page 2', exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await page.reload();
  await expect(page.locator('#page-label')).toContainText('Page 2');
  await expect(page.locator('#alphabet').getByRole('button', { name: 'G', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /Explore containers/ }).click();
  await expect(page.locator('#search')).toHaveValue('containers');
});
test('AI consent, grounded response and service failures are explicit', async ({ page }) => {
  await page.goto('/');
  await page.locator('#ai-open').click();
  await page.locator('#token').fill('test-token-not-a-secret');
  await page.locator('#question').fill('network monitoring');
  await page.locator('#consent').check();
  let requestBody;
  await page.route('https://models.github.ai/**', async route => {
    requestBody = route.request().postDataJSON();
    await route.fulfill({ json: { choices: [{ message: { content: 'Study the monitoring sources [1].' } }] } });
  });
  await page.locator('#ai-submit').click();
  await expect(page.locator('#ai-answer')).toContainText('Study the monitoring sources');
  expect(JSON.parse(requestBody.messages[1].content.split('Catalogue excerpts:\n')[1]).length).toBeLessThanOrEqual(8);
  await expect(page.locator('#ai-answer a').first()).toBeVisible();
  await page.unroute('https://models.github.ai/**');
  await page.route('https://models.github.ai/**', route => route.fulfill({ status: 403, body: '{}' }));
  await page.locator('#ai-submit').click();
  await expect(page.locator('#ai-answer')).toContainText('AI unavailable');
  await page.getByRole('button', { name: 'Close AI assistant' }).click();
  await page.locator('#ai-open').click();
  await expect(page.locator('#token')).toHaveValue('');
  expect(await page.evaluate(() => localStorage.getItem('book-of-code-study') || '')).not.toContain('test-token');
});
