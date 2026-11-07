const fs = require('node:fs');
const path = require('node:path');
const packageDirectory = process.env.PATH.split(path.delimiter).map(directory => path.resolve(directory, '../playwright')).find(directory => fs.existsSync(path.join(directory, 'package.json')));
const { chromium } = require(packageDirectory);
const phase = process.argv[2] || 'after';
const output = path.resolve('../docs/ui-ux-update/product-cards');
fs.mkdirSync(output, { recursive: true });
const products = Array.from({ length: 8 }, (_, index) => ({ _id: 'card-' + index, name: ['Bộ sách giáo khoa và truyện đọc dành cho học sinh tiểu học', 'Áo khoác mùa đông còn tốt', 'Ba lô học sinh nhiều ngăn', 'Bộ đồ dùng học tập'][index % 4], description: 'Đồ dùng đã qua sử dụng, còn tốt và được đóng góp để gây quỹ cho cộng đồng.', category: 'books', images: [], price: 150000 + index * 25000, stockQuantity: index === 7 ? 0 : 5, condition: 'good', status: 'listed', suitableForMarketplace: true, listedOnMarketplace: true, campaign: { _id: 'campaign', title: 'Chung tay hỗ trợ sách vở và đồ dùng học tập cho trẻ em vùng cao' }, createdAt: '2026-11-01T08:00:00.000Z' }));
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (['fetch', 'xhr'].includes(request.resourceType()) && (url.port === '5000' || url.pathname.startsWith('/api/'))) return route.fulfill({ json: { success: true, data: { products, product: products[0], notifications: [] } }, headers: { 'Access-Control-Allow-Origin': '*' } });
      return route.continue();
    });
    const measurements = [];
    for (const locale of ['vi', 'en']) {
      await page.goto('http://127.0.0.1:3000/marketplace');
      await page.locator('select').first().selectOption(locale);
      await page.waitForFunction(value => document.documentElement.lang === value, locale);
      for (const width of [320, 390, 640, 768, 1024, 1280, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('http://127.0.0.1:3000/marketplace');
        await page.locator('article h3').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        measurements.push(await page.evaluate(({ locale, width }) => {
          const cards = [...document.querySelectorAll('article')];
          return { locale, width, cardWidth: cards[0].getBoundingClientRect().width, columns: getComputedStyle(cards[0].parentElement).gridTemplateColumns, pageOverflow: document.documentElement.scrollWidth > innerWidth, cards: cards.map(card => ({ titleFont: getComputedStyle(card.querySelector('h3')).fontSize, overflow: card.scrollWidth > card.clientWidth, actions: [...card.querySelectorAll('a.clay-btn-primary,a.clay-btn-outline,button.clay-btn-primary')].map(button => ({ text: button.textContent, width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height, font: getComputedStyle(button).fontSize, whiteSpace: getComputedStyle(button).whiteSpace, textOverflow: button.scrollWidth > button.clientWidth })) })) };
        }, { locale, width }));
        if (locale === 'vi' && [390, 768, 1024, 1440].includes(width)) await page.screenshot({ path: path.join(output, phase + '-' + width + '.png'), fullPage: true });
      }
    }
    fs.writeFileSync(path.join(output, phase + '.json'), JSON.stringify({ measurements, errors }, null, 2));
    console.log(JSON.stringify({ phase, errors, measurements: measurements.map(({ cards, ...row }) => ({ ...row, wrappedActions: cards.flatMap(card => card.actions).filter(action => action.height > 48).length, overflowingActions: cards.flatMap(card => card.actions).filter(action => action.textOverflow).length })) }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
