import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
  const p=await browser.newPage({viewport:{width:1180,height:850},reducedMotion:'reduce'});
  p.setDefaultTimeout(5000);
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  await p.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
  await p.goto(new URL('../examples/pace/index.html',import.meta.url).href);
  const selected=()=>p.locator('#pace-rows tr[data-cutoff]').getAttribute('data-date');
  const slider=p.getByRole('slider');
  const total=()=>p.innerText('#pace-total');
  assert.equal(await total(),'3,560');
  assert.equal(await selected(),'2026-06-21');
  await slider.press('ArrowRight');
  assert.equal(await selected(),'2026-06-22');
  await slider.press('Escape');
  assert.equal(await selected(),'2026-06-21');
  await p.getByText('Shipping',{exact:true}).click();
  assert.equal(await total(),'83,053');
  assert.equal(await p.locator('#pace-rows tr').count(),90);
  await p.getByText('Book drive',{exact:true}).click();
  await p.locator('[data-date="2026-03-06"] button').click();
  assert.equal(await p.innerText('#pace-count'),'0 that day');
  assert.match(await slider.getAttribute('aria-valuetext'),/35 books donated, 64 more/);
  await p.locator('[data-date="2026-03-06"] button').press('ArrowDown');
  assert.equal(await selected(),'2026-03-07');
  await p.click('#pace-input');
  const apply=async text=>{await p.fill('#pace-json',text);await p.click('#pace-apply')};
  await apply('{');
  assert.match(await p.innerText('#pace-status'),/syntax/);
  const options={unit:'cases',data:[{date:'2028-02-28',count:27},{date:'2028-03-01',count:9}]};
  await apply(JSON.stringify(options));
  assert.match(await p.innerText('#pace-status'),/gap/);
  assert.equal(await total(),'99');
  options.data.splice(1,0,{date:'2028-02-29',count:0});
  await apply(JSON.stringify({...options,cutoff:'2028-02-29'}));
  assert.equal(await total(),'36');
  assert.equal(await selected(),'2028-02-29');
  for(const width of [800,390,320]){
    await p.setViewportSize({width,height:850});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
  }
  const module=readFileSync(new URL('../dist/booking-pace.js',import.meta.url),'utf8');
  const result=await p.evaluate(async({module,options})=>{
    const url=URL.createObjectURL(new Blob([module],{type:'text/javascript'}));
    const {mountBookingPace}=await import(url);
    URL.revokeObjectURL(url);
    const host=document.createElement('div');
    document.body.append(host);
    const changed=[],report=r=>changed.push(r.date);
    const a=mountBookingPace(host,{...options,onChange:report});
    const b=mountBookingPace(host,{unit:'returns',data:[{date:'2028-02-29',count:0}]});
    const input=host.querySelector('input');
    input.focus();
    a.setCutoff('2028-02-29');a.setCutoff('2028-02-29');
    const old=a.read();
    let rejected=0;
    for(const f of [()=>a.update({...options,max:2}),()=>a.setCutoff('2029-07-01'),()=>a.setCutoff(undefined)]){
      try{f()}catch{rejected++}
    }
    const unchanged=a.read()===old;
    const data=Array.from({length:731},(_,i)=>({date:new Date(Date.UTC(2028,0,1+i)).toISOString().slice(0,10),count:i%2}));
    a.update({unit:'calls',data,onChange:report});
    const retained=a.read().date,focus=document.activeElement===input;
    const limits=[a.dateAt(-500),a.dateAt(9000)];
    const text=input.getAttribute('aria-valuetext');
    const box=host.querySelector('canvas').getBoundingClientRect();
    const middle=a.dateAt(box.x+box.width*.5);
    a.setCutoff(middle);
    const exact=a.read().date===middle;
    host.hidden=true;
    try{a.dateAt(0)}catch{rejected++}
    host.hidden=false;
    a.destroy();a.destroy();
    try{a.update(options)}catch{rejected++}
    const remaining=host.querySelectorAll('.cp-pace').length;
    const zero=b.read().total;
    b.destroy();
    return {focus,rejected,retained,unchanged,limits,exact,text,remaining,zero,changed,middle,empty:!host.children.length};
  },{module,options});
  assert.ok(result.focus&&result.exact&&result.unchanged&&result.empty);
  assert.equal(result.retained,'2028-02-29');
  assert.match(result.text,/Feb 29, 2028.*Dec 31, 2029/);
  assert.deepEqual(result.limits,['2028-01-01','2029-12-31']);
  assert.deepEqual(result.changed,['2028-02-29',result.middle]);
  assert.equal(result.remaining,1);
  assert.equal(result.zero,0);
  assert.equal(result.rejected,5);
  assert.deepEqual(errors,[]);
  console.log('Booking Pace passed offline datasets, JSON recovery, keyboard, lifecycle and exact multi-year selection.');
}finally{await browser.close()}
