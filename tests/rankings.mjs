import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import charts from '../charts.json' with {type:'json'};
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
  const p=await browser.newPage({viewport:{width:1280,height:1600}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()});
  p.setDefaultTimeout(5000);
  const sample=charts.find(chart=>chart.id==='ranked-comparison');
  const url=new URL('../'+sample.example+sample.anchor,import.meta.url).href;
  await p.goto(url);
  const hashes=async()=>p.locator('#rankings canvas').evaluateAll(els=>els.map(el=>el.toDataURL())).then(
    frames=>frames.map(data=>createHash('sha256').update(data).digest('hex')));
  await p.waitForTimeout(210);
  const start=await hashes();
  await p.waitForTimeout(820);
  const mid=await hashes();
  await p.waitForTimeout(1550);
  const end=await hashes();
  for(const i of [0,4,5]){
    assert.notEqual(start[i],mid[i]);
    assert.notEqual(mid[i],end[i]);
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.reload();
  await p.waitForTimeout(150);
  assert.deepEqual(await hashes(),end);
  const hero=()=>p.locator('#rankings .cp-rank-value').allTextContents();
  const names=()=>p.locator('#rankings .cp-rank-item[aria-pressed=true]').evaluateAll(rows=>rows.map(row=>row.dataset.key));
  assert.deepEqual(await hero(),['467','#2','+50.6%']);
  await p.locator('#rk-volume button[data-key="Fri"]').press('ArrowDown');
  assert.deepEqual(await names(),Array(4).fill('Sat'));
  assert.deepEqual(await hero(),['366','#3','−26.7%']);
  await p.locator('#rk-period button').nth(1).click();
  assert.deepEqual(await hero(),['317','#4','−13.4%']);
  await p.locator('#rk-rank button[data-side=prior][data-key=Sun]').click();
  assert.deepEqual(await names(),Array(4).fill('Sun'));
  await p.locator('#rk-dataset button').last().click();
  assert.deepEqual(await hero(),['1,130','#3','+7.6%']);
  assert.match(await p.innerText('#rk-rank .cp-rank-note'),/tied/);
  await p.locator('#rk-rows button').getByText('Hill').click();
  assert.deepEqual(await hero(),['—','—','—']);
  await p.locator('#rk-period button').first().click();
  assert.deepEqual(await hero(),['112','#6','—']);
  assert.match(await p.innerText('#rk-growth'),/No baseline/);
  for(const width of [1440,1050,930,860,768,520,390,320]){
    await p.setViewportSize({width,height:1000});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#sections button,#rankings article,#rankings button,#rankings table')]
      .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.innerText.slice(0,40)));
    assert.deepEqual(overflow,[],'overflow at '+width+'px: '+overflow.join(','));
  }
  await p.click('#rk-input');
  const apply=async value=>{await p.fill('#rk-json',JSON.stringify(value));await p.click('#rk-apply')};
  await apply({...sample.options,max:1});
  assert.match(await p.innerText('#rk-status'),/max/);
  assert.deepEqual(await hero(),['112','#6','—']);
  await apply(sample.options);
  assert.deepEqual(await hero(),['60','#1','+50%']);
  await p.locator('#rk-dataset button').first().click();
  assert.deepEqual(await hero(),['467','#2','+50.6%']);
  const js=readFileSync(new URL('../dist/ranked-comparison.js',import.meta.url),'utf8');
  const actual=await p.evaluate(async({js,options})=>{
    const url=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
    const {mountRankedComparison}=await import(url);
    URL.revokeObjectURL(url);
    const host=document.createElement('div'),changes=[];
    document.body.append(host);
    const chart=mountRankedComparison(host,{...options,onChange:r=>changes.push(r.id)});
    const first=chart.read();
    chart.select('west');chart.select('west');
    const old=chart.read();
    let rejected=0;
    try{chart.update({...options,max:3})}catch{rejected++}
    const intact=old===chart.read();
    const data=options.data.map(row=>({...row,label:'<i>'+row.label+'</i>'}));
    host.querySelector('[aria-pressed=true]').focus();
    chart.update({...options,data,selected:undefined,view:'rank'});
    const retained=chart.read().selected,focus=host.contains(document.activeElement);
    const safe=!host.querySelector('i');
    chart.destroy();chart.destroy();
    try{chart.select('west')}catch{rejected++}
    return {first,rejected,intact,retained,changes,focus,safe,empty:!host.children.length};
  },{js,options:sample.options});
  assert.deepEqual(actual,{first:sample.expected,rejected:2,intact:true,retained:'west',changes:['west'],focus:true,safe:true,empty:true});
  assert.deepEqual(errors,[]);
  console.log('Rankings passed animation, linked selection, 8 widths, custom data, ties, missing counts and package lifecycle checks.');
}finally{await browser.close()}
