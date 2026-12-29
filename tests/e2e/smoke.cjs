// Browser smoke test: open the built sites on desktop and phone, in zh/en/ja,
// and fail on any console error (including Content-Security-Policy violations)
// or broken core interaction.
// Usage: node tests/e2e/smoke.cjs <base-url-of-current> <base-url-of-legacy>
const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');

(async () => {

const [current, legacy] = process.argv.slice(2);
const failures = [];
const step = async (name, fn) => {
  try { await fn(); console.log(`ok   ${name}`); }
  catch (err) { failures.push(name); console.log(`FAIL ${name}\n     ${err.message.split('\n')[0]}`); }
};

async function open(browser, url, { lang = 'zh', phone = false } = {}) {
  const context = await browser.newContext(phone ? { ...devices['iPhone 13'] } : { viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    // etf_history.json and vix.json are optional; older snapshots legitimately 404 on them.
    if (/status of 404/.test(m.text()) && /(etf_history|vix)\.json/.test(m.location().url || '')) return;
    errors.push(m.text());
  });
  await page.addInitScript(l => { try { localStorage.setItem('orbit-language', l); } catch {} }, lang);
  await page.goto(url);
  await page.waitForSelector('#tableBody tr', { timeout: 15000 });
  await page.waitForTimeout(400);
  return { page, errors, close: () => context.close() };
}

const browser = await chromium.launch();

for (const lang of ['zh', 'en', 'ja']) {
  await step(`desktop ${lang}: renders 80 ETFs with history, regime and no errors`, async () => {
    const { page, errors, close } = await open(browser, current, { lang });
    assert.equal(await page.$$eval('#tableBody tr', r => r.length), 80);
    assert.notEqual((await page.textContent('#regimeTitle')).trim(), '');
    assert.match(await page.textContent('#tableBody tr:first-child'), /[↑↓=]/);
    assert.ok(await page.$('.peer-tag'), 'correlated cluster should be tagged in leaders');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(overflow, 0, 'page scrolls sideways');
    assert.deepEqual(errors, []);
    await close();
  });
}

await step('desktop: row opens drawer with sparkline; star filter keeps only starred', async () => {
  const { page, errors, close } = await open(browser, current);
  await page.click('#tableBody tr:nth-child(2) td:nth-child(3)');
  await page.waitForSelector('.history-block svg.spark', { timeout: 5000 });
  await page.keyboard.press('Escape');
  await page.click('#tableBody tr:first-child .etf-star');
  await page.click('#setupFilter [data-setup="starred"]');
  assert.equal(await page.$$eval('#tableBody tr', r => r.length), 1);
  assert.deepEqual(errors, []);
  await close();
});

await step('share link #etf=XXX opens that ETF; closing clears it; keyboard opens rows', async () => {
  const { page, errors, close } = await open(browser, current.replace(/\/?$/, '/') + '#etf=XLK');
  await page.waitForSelector('#detailDrawer.open', { timeout: 5000 });
  assert.match(await page.textContent('#drawerContent .detail-code'), /XLK/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'drawerClose');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => location.hash), '');
  await page.focus('#tableBody tr:nth-child(3)');
  const ticker = await page.getAttribute('#tableBody tr:nth-child(3)', 'data-code');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#detailDrawer.open', { timeout: 5000 });
  assert.equal(await page.evaluate(() => location.hash), `#etf=${ticker}`);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.code), ticker, 'focus returns to the row');
  assert.deepEqual(errors, []);
  await close();
});

await step('language button cycles en -> zh -> ja and remembers the choice', async () => {
  const { page, errors, close } = await open(browser, current, { lang: 'en' });
  const label = () => page.textContent('#langLabel');
  assert.equal(await label(), 'English');
  await page.click('#langCycle');
  assert.equal(await label(), '中文');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'zh-CN');
  assert.match(await page.textContent('#etfView thead'), /代码/);
  await page.click('#langCycle');
  assert.equal(await label(), '日本語');
  await page.click('#langCycle');
  assert.equal(await label(), 'English');
  await page.click('#langCycle');
  // open() re-seeds the language on every load, so check what the page stored instead of reloading.
  assert.equal(await page.evaluate(() => localStorage.getItem('orbit-language')), 'zh', 'choice is remembered');
  assert.deepEqual(errors, []);
  await close();
});

await step('theme toggle follows the system, then switches and remembers light/dark', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(current); await page.waitForSelector('#tableBody tr');
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const darkBg = await bg();
  assert.equal(await page.getAttribute('#themeToggle', 'data-current'), 'dark', 'follows a dark system');
  await page.click('#themeToggle');
  assert.equal(await page.getAttribute('#themeToggle', 'data-current'), 'light');
  assert.notEqual(await bg(), darkBg, 'background changes');
  await page.reload(); await page.waitForSelector('#tableBody tr');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light', 'choice survives a reload');
  assert.deepEqual(errors, []);
  await context.close();
});

await step('phone: four key columns, toggle shows all, no sideways page scroll', async () => {
  const { page, errors, close } = await open(browser, current, { phone: true });
  const visible = () => page.$$eval('#etfView thead th', t => t.filter(th => getComputedStyle(th).display !== 'none').length);
  assert.equal(await visible(), 4);
  await page.click('#colToggle');
  assert.equal(await visible(), 14);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  assert.deepEqual(errors, []);
  await close();
});

await step('rotation map toggle, group strip filter and regime signals', async () => {
  const { page, errors, close } = await open(browser, current);
  assert.ok(await page.isVisible('#mapToggle'));
  const dots = await page.$$eval('#scatterChart .rot-dot', d => d.length);
  assert.ok(dots > 0 && dots < 80, `rotation dots ${dots}`);          // SPY is the origin, not a dot
  const tails = await page.$$eval('#scatterChart .rot-tail', t => t.length);
  assert.ok(tails > 0 && tails <= 5, `trails ${tails}`);
  // Any dot shows its own trail on focus, and drops it again.
  await page.focus('#scatterChart .rot-dot:not(.named)');
  assert.equal(await page.$$eval('#scatterChart .rot-tail', t => t.length), tails + 1);
  await page.focus('#searchInput');
  assert.equal(await page.$$eval('#scatterChart .rot-tail', t => t.length), tails);
  assert.equal(await page.getAttribute('#mapToggle [data-map="rotation"]', 'aria-pressed'), 'true');
  assert.ok((await page.textContent('#canaryNote')).includes('EEM'));
  assert.equal(await page.isVisible('#mapNote'), false, 'chart help starts closed');
  await page.click('.scatter-panel .hint summary');
  assert.ok(await page.isVisible('#mapNote'));
  const groups = await page.$$eval('#groupStrip button.group-row', r => r.map(x => x.dataset.group));
  assert.equal(groups.length, 9);
  await page.click(`#groupStrip [data-group="${groups[0]}"]`);
  assert.equal(await page.inputValue('#groupSelect'), groups[0]);
  const shown = await page.$$eval('#tableBody tr', r => r.length);
  assert.ok(shown > 0 && shown < 80);
  await page.click(`#groupStrip [data-group="${groups[0]}"]`);
  assert.equal(await page.inputValue('#groupSelect'), 'all');
  await page.click('#mapToggle [data-map="return"]');
  assert.equal(await page.$$eval('#scatterChart .rot-dot', d => d.length), 0);
  await page.reload(); await page.waitForSelector('#tableBody tr');
  assert.equal(await page.$$eval('#scatterChart .rot-dot', d => d.length), 0, 'return view is remembered');
  assert.ok(await page.evaluate(() => ['16px "Hanken Grotesk"', '16px "Source Serif 4"'].every(f => document.fonts.check(f))), 'self-hosted typeface loads');
  assert.deepEqual(errors, []);
  await close();
});

await step('legacy snapshot hides rotation toggle and rotation columns stay empty', async () => {
  const { page, errors, close } = await open(browser, legacy);
  assert.ok(!(await page.isVisible('#mapToggle')));
  assert.ok(await page.$$eval('#scatterChart .dot', d => d.length) > 0);
  assert.ok(!(await page.isVisible('#regimeSignals')));
  assert.equal(await page.$$eval('#groupStrip button.group-row', r => r.length) > 0, true);
  assert.deepEqual(errors, []);
  await close();
});

await step('legacy snapshot without history still renders', async () => {
  const { page, errors, close } = await open(browser, legacy);
  assert.ok(await page.$$eval('#tableBody tr', r => r.length) > 0);
  assert.notEqual((await page.textContent('#regimeTitle')).trim(), '');
  assert.deepEqual(errors, []);
  await close();
});

await step('stock screener tab renders', async () => {
  const { page, errors, close } = await open(browser, current);
  await page.click('[data-view="stocks"]');
  await page.waitForSelector('#stockRows tr', { timeout: 10000 });
  assert.deepEqual(errors, []);
  await close();
});

await step('stock tab stays hidden while the list is over a week old', async () => {
  const { page, errors, close } = await open(browser, legacy);
  await page.waitForFunction(() => document.querySelector('#stockStatus').classList.contains('stale'));
  assert.equal(await page.isVisible('[data-view="stocks"]'), false);
  assert.equal(await page.isVisible('[data-view="vix"]'), true);
  assert.deepEqual(errors, []);
  await close();
});

await step('VIX watch tab renders and keeps status in the browser', async () => {
  const { page, errors, close } = await open(browser, current);
  await page.click('[data-view="vix"]');
  await page.waitForSelector('.vix-signal-name', { timeout: 10000 });
  assert.match(await page.textContent('.vix-line-out'), /STATUS: OUT \| (NO SIGNAL|BUY SIGNAL)/);
  await page.click('[data-status="IN"]');
  assert.match(await page.textContent('.vix-line-out'), /STATUS: IN/);
  await page.reload();
  await page.waitForSelector('.vix-signal-name', { timeout: 10000 });
  assert.match(await page.textContent('.vix-line-out'), /STATUS: IN/);
  assert.ok(await page.$$eval('.vix-table tbody tr', r => r.length) > 0);
  assert.deepEqual(errors, []);
  await close();
});

await step('phone: stock table keeps every column, including the ticker', async () => {
  const { page, errors, close } = await open(browser, current, { phone: true });
  await page.click('[data-view="stocks"]');
  await page.waitForSelector('#stockRows tr', { timeout: 10000 });
  const hidden = await page.$$eval('#stockTable thead th', t => t.filter(th => getComputedStyle(th).display === 'none').length);
  assert.equal(hidden, 0, 'stock columns hidden on phone');
  assert.notEqual((await page.textContent('#stockRows tr:first-child td:nth-child(2)')).trim(), '');
  assert.deepEqual(errors, []);
  await close();
});

await step('phone: VIX watch has no sideways page scroll', async () => {
  const { page, errors, close } = await open(browser, current, { phone: true });
  await page.click('[data-view="vix"]');
  await page.waitForSelector('.vix-table tbody tr', { timeout: 10000 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'page scrolls sideways');
  assert.deepEqual(errors, []);
  await close();
});

await step('legacy site without vix.json shows a no-data notice', async () => {
  const { page, errors, close } = await open(browser, legacy);
  await page.goto(legacy + '#vix');
  await page.waitForFunction(() => /No data|暂无数据|データなし/.test(document.getElementById('vixStatus').textContent));
  assert.deepEqual(errors, []);
  await close();
});

await browser.close();
if (failures.length) { console.log(`\n${failures.length} smoke check(s) failed`); process.exit(1); }
console.log('\nAll smoke checks passed');
})().catch(err => { console.error(err); process.exit(1); });
