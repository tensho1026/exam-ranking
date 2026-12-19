import { expect, test } from '@playwright/test';

test('shows service status and navigates directly to the ranking page', async ({
  page,
}) => {
  await page.route('**/api/health', (route) =>
    route.fulfill({
      json: { status: 'ok', app: 'up', database: 'up' },
    }),
  );

  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: '模試成績管理' }),
  ).toBeVisible();
  await expect(page.getByRole('status')).toContainText('接続済み');

  await page.getByRole('link', { name: '模試一覧' }).click();
  await expect(page).toHaveURL('/exams');
  await expect(page.getByRole('heading', { name: '模試一覧' })).toBeVisible();

  await page.getByRole('link', { name: 'ランキング' }).click();
  await expect(page).toHaveURL('/rankings');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'ランキング' })).toBeVisible();
});

test('distinguishes a failed database from a rate-limited check', async ({
  page,
}) => {
  let limited = false;
  await page.route('**/api/health', (route) =>
    limited
      ? route.fulfill({
          status: 429,
          json: { statusCode: 429, message: 'Too Many Requests' },
        })
      : route.fulfill({
          status: 503,
          json: { status: 'degraded', app: 'up', database: 'down' },
        }),
  );

  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('稼働中');
  await expect(page.getByRole('status')).toContainText('接続できません');

  limited = true;
  await page.getByRole('button', { name: '再確認' }).click();
  await expect(page.getByRole('status')).toContainText(
    '確認回数の上限に達しました',
  );
});
