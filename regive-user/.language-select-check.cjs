const fs = require('node:fs');
const path = require('node:path');
const packageDirectory = process.env.PATH.split(path.delimiter).map(directory => path.resolve(directory, '../playwright')).find(directory => fs.existsSync(path.join(directory, 'package.json')));
const { chromium } = require(packageDirectory);
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const user = { id: 'fixture-user', fullName: 'Test User', email: 'select@example.invalid', role: 'USER', isActive: true, isEmailVerified: true };
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (['fetch', 'xhr'].includes(request.resourceType()) && (url.port === '5000' || url.pathname.startsWith('/api/'))) return route.fulfill({ json: { success: true, data: { user, token: 'fixture-only', donations: [], registrations: [], orders: [], supportRequests: [], notifications: [] } }, headers: { 'Access-Control-Allow-Origin': '*' } });
      return route.continue();
    });
    await page.goto('http://127.0.0.1:3107/about');
    const combo = page.getByRole('combobox');
    await combo.click();
    await page.locator('.ant-select-item-option').filter({ hasText: 'EN' }).click();
    await page.waitForFunction(() => document.documentElement.lang === 'en');
    await page.reload();
    const persistedEnglish = await page.locator('html').getAttribute('lang') === 'en';
    await combo.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.documentElement.lang === 'vi');
    const guestOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await page.goto('http://127.0.0.1:3107/login');
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.locator('input[type=password]').fill('fixture-only');
    await page.locator('button[type=submit]').click();
    await page.waitForURL('**/me/dashboard');
    const dashboardOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await page.goto('http://127.0.0.1:3107/about');
    await page.getByRole('combobox').waitFor();
    const loggedInOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    console.log(JSON.stringify({ persistedEnglish, keyboardSwitchedToVietnamese: await page.locator('html').getAttribute('lang') === 'vi', guestOverflow, dashboardOverflow, loggedInOverflow, errors }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
