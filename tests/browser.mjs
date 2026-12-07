// Optional browser smoke test. Install Playwright and its Chromium browser
// separately, then run: node tests/browser.mjs
// PLAYWRIGHT_PATH can point to an existing Playwright package directory.
// CHROMIUM_PATH can point to an existing Chromium executable.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const playwright = process.env.PLAYWRIGHT_PATH;
const { chromium } = require(playwright ? resolve(playwright) : 'playwright');
const stories = JSON.parse(await readFile(new URL('../stories.json', import.meta.url), 'utf8'));
const gallery = new URL('../examples/gallery/index.html', import.meta.url);
const sampleCount = stories.reduce((n, story) => n + story.samples.length, 0);

async function checkFilters(page) {
  const filters = page.locator('.filters');
  for (const key of ['style', 'story', 'cadence', 'group']) {
    await page.getByRole('combobox',{name:/Group cards by/}).click();
    await page.getByRole('option').nth(['style','story','cadence','group'].indexOf(key)).click();
    const groups = [...new Set(stories.map(story => story[key])), 'All'];
    assert.deepEqual((await filters.locator('button').allTextContents()).sort(), [...groups].sort(), key);
    for (const group of groups) {
      await filters.getByRole('button', { name: group, exact: true }).click();
      const expected = stories.filter(story => group === 'All' || story[key] === group);
      const visible = await page.locator('.tile:visible').evaluateAll(nodes => nodes.map(n => n.dataset.id));
      assert.deepEqual(visible, expected.map(story => story.id), key + ' / ' + group);
      assert.equal(await page.locator('#count').textContent(), String(expected.length));
      assert.equal(await filters.locator('[aria-pressed=true]').textContent(), group);
    }
  }
}

async function checkStories(page, width) {
  await page.setViewportSize({ width, height: 850 });
  const dialog = page.getByRole('dialog');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'Page overflow');
  for (const story of stories) {
    const tile = page.locator('.tile[data-id="' + story.id + '"]');
    const context = width + 'px / ' + story.id;
    await tile.press('Enter');
    await dialog.waitFor();
    assert.equal(await dialog.locator('h2').textContent(), story.form, context);
    const choices = dialog.locator('.choices button');
    assert.deepEqual(await choices.allTextContents(), story.samples.map(sample => sample.label), context);
    assert.equal(await dialog.locator('[aria-pressed=true]').textContent(), story.samples[story.start].label);
    for (const [i, sample] of story.samples.entries()) {
      await choices.nth(i).press('Space');
      const state = await dialog.evaluate(el => {
        const canvas = el.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        return {
          selected: [...el.querySelectorAll('.choices [aria-pressed=true]')].map(b => b.textContent),
          value: el.querySelector('.read strong').textContent,
          detail: el.querySelector('.read small').textContent,
          overflow: el.scrollWidth > el.clientWidth + 1,
          painted: new Uint32Array(pixels.buffer).some(pixel => pixel !== 0)
        };
      });
      assert.deepEqual(state, {
        selected: [sample.label], value: sample.value, detail: sample.detail,
        overflow: false, painted: true
      }, context + ' / ' + sample.label);
    }
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    // Native dialogs dispatch close asynchronously, after the open attribute clears.
    await page.evaluate(() => new Promise(requestAnimationFrame));
    assert.ok(await tile.evaluate(el => document.activeElement === el), context + ' focus return');
  }
  console.log(width + 'px — ' + stories.length + ' cards, ' + sampleCount + ' readings');
}

async function checkMotion(page) {
  // Check a visible, continuously moving scene. Waiting multiple frames
  // distinguishes a genuine still frame from the normal update interval.
  const canvas = page.locator('.tile[data-id="turbine"] canvas');
  await canvas.scrollIntoViewIfNeeded();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const still = await canvas.evaluate(async el => {
    const frame = () => new Promise(requestAnimationFrame);
    await frame();
    await frame();
    const first = el.toDataURL();
    for (let i = 0; i < 15; i++) await frame();
    return first === el.toDataURL();
  });
  assert.ok(still, 'Rotor kept moving with reduced motion');
  const reference = await canvas.evaluate(el => el.toDataURL());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(initial =>
    document.querySelector('.tile[data-id="turbine"] canvas').toDataURL() !== initial,
    reference
  );
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1300, height: 910 }, serviceWorkers: 'block' });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route(/^https?:/i, route => {
    errors.push('Unexpected network request ' + route.request().url());
    return route.abort();
  });
  await page.goto(gallery.href);
  assert.deepEqual(errors, []);
  await checkFilters(page);
  await checkMotion(page);
  for (const width of [1300, 760, 390, 320]) await checkStories(page, width);
  assert.deepEqual(await page.locator('button, a, [role="button"], video[controls], audio[controls]').evaluateAll(
    nodes => nodes.filter(el => el.matches('[controls]') || /\b(play|pause|replay|playback)\b/i.test(
      [el.textContent, el.ariaLabel, el.title].join(' ')
    )).map(el => el.outerHTML.slice(0, 150))
  ), [], 'Unexpected playback controls');
  assert.deepEqual(errors, []);
  console.log('Gallery filters, keyboard controls, motion preferences and offline rendering passed.');
} finally {
  await browser.close();
}
