import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {read} from '../scripts/art.mjs';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
const url = new URL('../examples/foundations/index.html#benchmarks', import.meta.url).href;
const rows = JSON.parse(read('src/foundations/venue-sample.json'));
const colors = JSON.parse(read('tokens/resolved.json'));

try {
  const page = await browser.newPage({viewport: {width: 1280, height: 1450}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(4000);
  const plots = page.locator('#benchmarks svg.graph');
  const frame = () => plots.evaluateAll(charts => charts.map(plot =>
    [...plot.children].map(dot => [dot.cx.baseVal.value, dot.cy.baseVal.value,
      dot.r.baseVal.value, dot.getAttribute('fill'), dot.getAttribute('opacity')])));
  const centers = state => state.map(plot => plot.map(([x, y]) => [x, y]));
  const text = id => page.innerText('#bm-' + id);
  const button = (id, index) => page.locator('#bm-' + id + ' button').nth(index);
  const clock = new Date('2026-12-08T00:00:00Z');
  await page.clock.install({time: clock});
  await page.clock.pauseAt(new Date(+clock + 60000));
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#bm-lanes circle'), null, {polling: 30});
  await page.clock.runFor(240);
  const start = await frame();
  await page.clock.runFor(480);
  const middle = await frame();
  await page.clock.runFor(1000);
  const end = await frame();
  assert.equal(end.length, 7);
  for (const snapshot of [start, middle]) {
    assert.deepEqual(centers(snapshot), centers(end));
    for (const index of [0, 1, 5]) assert.notDeepEqual(snapshot[index], end[index]);
  }
  assert.equal(await text('distance'), '0.14');
  assert.deepEqual(await page.locator('.bm-show strong').allTextContents(), ['56.05%', '55.91%']);
  for (const fan of end.slice(-2)) {
    assert.equal(fan.length, 50);
    assert.equal(fan.filter(dot => dot[3] === colors['color.ink']).length, 28);
  }
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.reload();
  await page.clock.resume();
  await page.locator('#bm-lanes circle').first().waitFor({state: 'attached'});
  assert.deepEqual(await frame(), end);
  assert.equal(await text('peer-count'), '1,082 of 1,731');
  await button('days', 1).press('ArrowRight');
  assert.equal(await text('delta'), '−12.3');
  await button('lanes', 0).press('Enter');
  assert.equal(await button('days', 0).getAttribute('aria-pressed'), 'true');
  assert.equal(await text('distance'), '0.14');

  // Check the signed ends of the arrow against unrounded data. At the
  // narrowest width the shortest observed band must still have visible dots.
  for (const width of [1280, 1151, 810, 680, 521, 395, 390, 320]) {
    await page.setViewportSize({width, height: 1950});
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    const overflow = await page.evaluate(() => [document.documentElement,
      ...document.querySelectorAll('#sections, #sections button, #benchmarks article, #benchmarks button, #benchmarks .cp-picker-text')
    ].filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.id || node.textContent));
    assert.deepEqual(overflow, [], String(width));
    if (width !== 320 && width !== 1280) continue;
    for (const [index, row] of rows.entries()) {
      await button('days', Math.floor(index / 3)).click();
      await button('times', index % 3).click();
      const peers = rows.filter(s => s.time === row.time && s.id !== row.id);
      const sum = field => peers.reduce((n, s) => n + s[field], 0);
      const gap = 100 * row.arrived / row.eligible - 100 * sum('arrived') / sum('eligible');
      const state = await frame();
      const arrow = state[0].filter(d => d[3] === colors['color.accent']);
      assert.ok(arrow.every(([x]) => (x - 255) * gap > 0));
      assert.equal(Math.max(...arrow.map(([x]) => Math.abs(x - 255))), 10 * Math.abs(Math.round(gap)));
      assert.ok(state.slice(1, 5).every(lane => lane.some(d => d[3] === colors['night.sub'])));
      for (const plot of state) {
        for (const [i, [x, y, r]] of plot.entries()) {
          for (const [xx, yy, rr] of plot.slice(i + 1)) {
            if (xx === x && yy === y) continue; // Selected marker with a concentric center.
            assert.ok(Math.hypot(xx - x, yy - y) > r + rr + .5);
          }
        }
      }
    }
  }
  const pick = page.locator('#bm-first + .cp-picker');
  await pick.press('Enter');
  await pick.press('Home');
  await pick.press('Enter');
  assert.match(await text('verdict'), /Thursday/);
  assert.ok((await frame())[5].some(d => d[3] === colors['color.accent']));
  assert.deepEqual(errors, []);
  console.log('Benchmarks passed all 12 shows, close calls, animated and reduced geometry, keyboard and eight widths.');
} finally {
  await browser.close();
}
