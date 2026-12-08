import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try {
  const p=await browser.newPage({viewport:{width:1300,height:920}});
  p.setDefaultTimeout(4000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
  const open=id=>p.goto(new URL('../examples/'+id+'/index.html',import.meta.url).href);
  const width=async w=>{
    await p.setViewportSize({width:w,height:920});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w,p.url()+' overflow');
  };
  await open('foundations');
  // Small utilities may use Lucide strokes. Pixel fields belong in the artwork.
  const checkChoices=async()=>{
    const choices=p.locator('.cp-picker,.cp-option,.cp-segments button');
    assert.equal(await choices.locator('.cp-matrix,.cp-pixel-mark,.sync-dots').count(),0);
    assert.ok(await choices.evaluateAll(els=>els.every(el=>el.querySelectorAll('circle, i').length<5)));
  };
  await checkChoices();
  assert.equal(await p.locator('#filter-actions button *, #sync-run *').count(),0);
  assert.equal(await p.innerText('#filter-scope'),'All nights · 6 shows');
  const action=name=>p.locator('#filter-actions [data-action='+name+']');
  const bookmark=action('bookmark'),copy=action('copy');
  for(const size of [16,18,20]){
    const glyph=p.locator('#glyphs svg[width="'+size+'"]').first();
    assert.equal((await glyph.boundingBox()).width,size);
    assert.equal(await glyph.evaluate(el=>getComputedStyle(el).strokeWidth),'2px');
  }
  const box=await bookmark.boundingBox();
  await bookmark.click();
  assert.equal(await bookmark.getAttribute('aria-pressed'),'true');
  assert.equal(await bookmark.innerText(),'Saved');
  await bookmark.press('Space');
  assert.equal(await bookmark.getAttribute('aria-pressed'),'false');
  assert.equal((await bookmark.boundingBox()).width,box.width);
  // Exercise rejection, a pending write and its resolution without touching the host clipboard.
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('denied'))}}));
  await copy.click();
  await p.locator('#source[open]').waitFor();
  assert.equal(await copy.innerText(),'Copy summary');
  await p.keyboard.press('Escape');
  await p.evaluate(()=>navigator.clipboard.writeText=value=>new Promise(resolve=>{window.summary=value;window.complete=resolve}));
  await copy.press('Enter');
  assert.equal(await copy.getAttribute('aria-busy'),'true');
  assert.equal(await copy.innerText(),'Copying…');
  await p.evaluate(()=>window.complete());
  assert.equal(await copy.innerText(),'Copied');
  assert.match(await p.evaluate(()=>window.summary),/515 of 656/);
  const night=p.locator('#study-night+.cp-picker'),slot=p.locator('#study-slot+.cp-picker');
  await night.press('Enter');
  await night.press('End');
  await night.press('Escape');
  assert.equal(await p.inputValue('#study-night'),'');
  await night.press('s');
  await night.press('Enter');
  assert.equal(await p.inputValue('#study-night'),'1');
  await slot.click();
  assert.equal(await p.getByRole('option').count(),4);
  await checkChoices();
  await p.getByRole('option',{name:/Sat · 6 PM/}).click();
  assert.equal(await p.innerText('.filter-report strong'),'96.7%');
  assert.equal(await p.innerText('#filter-scope'),'Sat · 6 PM · 1 show');
  assert.equal(await copy.innerText(),'Copy summary');
  const [selectedCSV]=await Promise.all([p.waitForEvent('download'),action('download').click()]);
  const {readFile}=await import('node:fs/promises');
  const lines=(await readFile(await selectedCSV.path(),'utf8')).split('\r\n');
  assert.equal(lines.length,2);
  assert.equal(lines[1],'2025-12-13,6 PM,120,116,96.7%');
  assert.equal(await action('download').innerText(),'CSV ready');
  await night.click();
  await p.locator('.filter-intro h2').click();
  assert.equal(await night.getAttribute('aria-expanded'),'false');
  await bookmark.click();
  await night.press('Enter');
  await night.press('Home');
  await night.press('Enter');
  assert.equal(await bookmark.innerText(),'Save view');
  assert.equal(await p.locator('#saved-views button *').count(),0);
  await p.locator('#saved-views button').click();
  assert.equal(await p.locator('#saved-views button').getAttribute('aria-current'),'true');
  assert.equal(await bookmark.innerText(),'Saved');
  assert.equal(await p.innerText('.filter-report strong'),'96.7%');
  assert.equal(await p.innerText('#filter-scope'),'Sat · 6 PM · 1 show');
  await bookmark.click();
  assert.ok(await p.locator('#saved-views').isHidden());
  await p.click('[data-panel=dashboard]');
  await p.click('#desk-date+.cp-picker');
  await p.getByRole('option',{name:/Sat, Dec 13/}).click();
  assert.equal(await p.locator('#desk-rows tr').count(),3);
  await p.click('[data-order=rate]');
  await p.locator('.desk-show').first().press('Enter');
  assert.equal(await p.locator('#desk-seating circle').count(),120);
  assert.equal(await p.innerText('#desk-pct'),'96.7%');
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('.desk-show:focus').count(),1);
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('#desk-export')]);
  const csv=(await import('node:fs')).readFileSync(await download.path(),'utf8').trim().split(/\r?\n/);
  assert.equal(csv.length,4);
  assert.ok(csv.slice(1).every(line=>line.startsWith('2025-12-13,')));
  assert.ok(csv[1].includes('116,96.7%'));
  await p.click('#sync-response+.cp-picker');
  await p.getByRole('option',{name:'Connection failure'}).click();
  const timestamp=await p.innerText('#sync-time');
  await p.click('#sync-run');
  await p.waitForSelector('#sync-demo[data-state=pending]');
  assert.equal(await p.innerText('#sync-run'),'Checking…');
  await p.waitForSelector('#sync-demo[data-state=failure]');
  assert.equal(await p.innerText('#sync-run'),'Retry');
  assert.equal(await p.innerText('#sync-time'),timestamp);
  assert.equal(await p.innerText('#sync-count'),'248');
  await p.click('#sync-run');
  await p.waitForSelector('#sync-demo[data-state=updated]');
  assert.equal(await p.innerText('#sync-count'),'251');
  assert.equal(await p.innerText('#sync-run'),'Refresh');
  await p.click('[data-panel=controls]');
  await p.waitForSelector("#variant[data-cp-track]");
  await p.evaluate(()=>new Promise(requestAnimationFrame));
  const save=p.locator('#save');
  await p.locator('#variant button').first().press('ArrowRight');
  assert.equal(await save.evaluate(b=>b.classList.contains('cp-primary')),false);
  assert.equal(await p.locator('#variant').evaluate(el=>getComputedStyle(el,'::before').transitionDuration.split(',')[0]),'0.24s');
  await p.locator('#density button').last().click();
  assert.equal(await save.evaluate(b=>b.offsetHeight),36);
  await p.locator('#icon').uncheck();
  assert.equal(await save.locator('svg').count(),0);
  await p.locator('#disable').check();
  assert.ok(await save.isDisabled());
  await p.locator('#disable').uncheck();
  await save.press('Space');
  assert.equal(await save.innerText(),'Saved');
  await p.fill('#name','');
  assert.equal(await p.getAttribute('#name','aria-invalid'),'true');
  await p.fill('#name','Friday shows');
  assert.equal(await p.getAttribute('#name','aria-invalid'),'false');
  await p.click('#nextShow');
  assert.ok(await p.locator('#nextShow').isDisabled());
  await p.locator('#period button[aria-pressed=true]').press('End');
  assert.equal(await p.innerText('#orders'),'1,602 orders');
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await save.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  assert.equal(await p.locator('#period').evaluate(el=>getComputedStyle(el,'::before').transitionDuration),'0s');
  for(const id of ['typography','motion','color','dashboard','controls']){
    await p.click('[data-panel='+id+']');
    for(const w of [1300,820,390,320])await width(w);
    if(id==='typography'){
      await p.fill('#specimen','123,456');
      assert.equal(await p.innerText('.spec .cp-reading'),'123,456');
    }
    if(id==='motion'){
      assert.ok((await p.locator('#motion .graph').first().boundingBox()).width>180);
      await p.getByRole('button',{name:'Show details'}).click();
      assert.ok(await p.locator('#motion dialog').isVisible());
      await p.keyboard.press('Escape');
    }
  }
  assert.ok(await p.locator('#filter-actions button').evaluateAll(els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)));
  await bookmark.press('Enter');
  assert.equal(await bookmark.innerText(),'Saved');
  assert.equal(await bookmark.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  await open('solar');
  for(const row of await p.locator('#rows button').all()){
    assert.equal(await row.locator('circle').count(),80);
    assert.equal(await row.locator('circle[r="3.32"]').count(),parseInt(await row.locator('.amt').innerText()));
  }
  await p.locator('.picker .cp-picker').click();
  await checkChoices();
  await p.getByRole('option',{name:'Kyoto'}).click();
  assert.equal(await p.innerText('.picker .cp-picker-text'),'Kyoto');
  await p.locator('.modes button').first().press('ArrowRight');
  assert.ok(await p.locator('table').first().isVisible());
  await open('venue');
  await width(320);
  const dates=p.locator('.td-actions .cp-picker');
  await dates.waitFor();
  assert.ok(await dates.locator('.cp-picker-text').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await dates.click();
  await checkChoices();
  await p.getByRole('option').last().click();
  assert.ok((await dates.innerText()).includes('14'));
  await dates.press('Enter');await dates.press('Home');await dates.press('Enter');
  assert.ok((await dates.innerText()).includes('11'));
  for(const w of [1300,390,320]){
    for(const section of ['overview','bookings','audience','shows','check-ins']){
      await p.locator('nav a[href="#'+section+'"]:visible').first().click();
      await width(w);
      const choice=p.locator('.cp-segments:visible').first();
      if(await choice.count()){
        const before=await choice.locator('[aria-pressed=true]').innerText();
        await choice.locator('[aria-pressed=true]').press('ArrowRight');
        assert.notEqual(await choice.locator('[aria-pressed=true]').innerText(),before);
      }
      if(section==='shows'){
        await p.locator('button.td-list-row').first().click();
        const next=p.getByRole('button',{name:'Next performance'});
        await next.press('Enter');
        assert.ok(await next.evaluate(b=>b===document.activeElement));
        await width(w);
      }
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Foundations, solar view switching, Ticket Desk navigation and show details passed.');
} finally {await browser.close()}
