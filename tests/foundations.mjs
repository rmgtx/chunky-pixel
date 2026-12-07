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
  for(const id of ['typography','motion','color','controls']){
    await p.click('[data-panel='+id+']');
    for(const w of [1300,820,390,320])await width(w);
    if(id==='typography'){
      await p.fill('#specimen','123,456');
      assert.equal(await p.innerText('.spec .cp-reading'),'123,456');
    }
    if(id==='motion'){
      assert.ok((await p.locator('.graph').first().boundingBox()).width>180);
      await p.getByRole('button',{name:'Show details'}).click();
      assert.ok(await p.locator('#motion dialog').isVisible());
      await p.keyboard.press('Escape');
    }
  }
  await open('solar');
  await p.locator('.modes button').first().press('ArrowRight');
  assert.ok(await p.locator('table').first().isVisible());
  await open('venue');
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
