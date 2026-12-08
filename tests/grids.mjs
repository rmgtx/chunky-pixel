import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const fixture=JSON.parse(readFileSync(new URL('../src/foundations/venue-sample.json',import.meta.url)));
const url=new URL('../examples/foundations/index.html#grids',import.meta.url).href;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
  const errors=[];
  async function open(reducedMotion,width,hasTouch=false){
    const p=await browser.newPage({viewport:{width,height:2550},reducedMotion,hasTouch});
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
    await p.goto(url);
    await p.locator('#week-visits').waitFor();
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    return p;
  }
  const selectors=['#sg-rows tr:nth-child(2) [data-column="3"] canvas',
    '#sg-rows tr:nth-child(7) [data-column="3"] canvas','#gap-grid canvas','#week-visits'];
  const capture=async p=>Promise.all(selectors.map(async selector=>{
    const images=await p.locator(selector).evaluateAll(list=>list.map(c=>c.toDataURL()));
    return createHash('sha256').update(images.join('')).digest('hex');
  }));
  const p=await open('reduce',1300);
  const initial=await capture(p);
  assert.equal(await p.locator('#sg-rows .sg-cell').count(),84);
  assert.deepEqual(await p.locator('#sg-rows .sg-cell span').allTextContents(),fixture.flatMap(s=>s.intervals.map(String)));
  assert.equal(await p.innerText('#sg-value'),'274');
  assert.equal(await p.innerText('#sg-total'),'2,182 arrivals in this window');
  assert.deepEqual(await p.locator('.gap-count').allTextContents(),['256','274']);
  assert.equal(await p.innerText('#gap-lead'),'18');
  await p.locator('#sg-filter button').nth(2).click();
  assert.equal(await p.innerText('#sg-value'),'256');
  assert.equal(await p.locator('#sg-rows tr[data-muted]').count(),8);
  const filtered=await capture(p);
  assert.equal(initial[0],filtered[0],'same 256 must keep the exact mark');
  assert.notEqual(initial[1],filtered[1],'filtered Sat should recede');
  assert.deepEqual(filtered.slice(2),initial.slice(2),'showtime filter is local to matrix');
  await p.locator('#sg-axis [aria-pressed=true]').press('ArrowRight');
  assert.equal(await p.innerText('#gap-lead'),'38');
  assert.equal(await p.innerText('#gap-winner'),'Thu · 6 PM');
  await p.locator('#gap-period button').nth(2).click();
  await p.locator('#sg-filter button').first().click();
  assert.equal(await p.locator('#sg-rows [data-win]').count(),2);
  assert.match(await p.innerText('#sg-leader'),/Tie.*Thu 6 PM.*Thu 7 PM/);
  assert.equal(await p.locator('#sg-window').inputValue(),'2');
  await p.locator('#week-grid [data-week="10"]').click();
  assert.equal(await p.innerText('#week-total'),'409');
  await p.locator('#week-table [aria-pressed=true]').press('ArrowRight');
  assert.equal(await p.innerText('#week-total'),'440');
  assert.match(await p.innerText('#week-peak'),/Thu.*82/);
  for(const k of [0,1,2]){
    await p.locator('#week-period button').nth(k).click();
    assert.equal(await p.locator('#week-table [aria-pressed=true]').getAttribute('data-week'),String(k*4+3));
    for(let j=0;j<4;j++){
      await p.locator('#week-table button').nth(j).click();
      const selected=await p.locator('#week-table td[data-on] b').allTextContents();
      assert.equal(selected.length,7);
      assert.equal(Number(await p.innerText('#week-total')),selected.reduce((n,x)=>n+Number(x),0));
    }
    await p.locator('#week-table button').nth(2).click();
  }

  // Exercise each window once for every ordered pair, including ties and real zeroes.
  const results=await p.evaluate(()=>{
    const a=document.querySelector('#gap-a'),b=document.querySelector('#gap-b'),out=[];
    for(const [k,button] of [...document.querySelectorAll('#gap-period button')].entries()){
      button.click();
      for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)if(i!==j){
        a.selectedIndex=i;b.selectedIndex=j;a.dispatchEvent(new Event('change'));
        out.push([i,j,k,...Array.from(document.querySelectorAll('.gap-count'),c=>Number(c.textContent)),
          Number(document.querySelector('#gap-lead').textContent),document.querySelector('#gap-extra').hidden]);
      }
    }
    return out;
  });
  assert.equal(results.length,924);
  for(const [i,j,k,...readings] of results){
    const a=fixture[i].intervals[k],b=fixture[j].intervals[k];
    assert.deepEqual(readings,[a,b,Math.abs(a-b),a===b]);
  }

  for(const width of [1300,1160,960,876,820,560,390,320]){
    await p.setViewportSize({width,height:2550});
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#sections,#grids article,#grids .cp-picker-text,#grids .cp-segments,#grids table,#grids button')].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.id||n.className||n.tagName));
    assert.deepEqual(overflow,[],'Overflow at '+width+'px');
  }
  const touch=await open('reduce',390,true);
  await touch.locator('#sg-window + .cp-picker').tap();
  await touch.getByRole('option',{name:'First 15 min after showtime'}).tap();
  assert.equal(await touch.innerText('#gap-lead'),'38');
  assert.equal(await touch.locator('#sg-rows td[data-column]:visible').count(),12);
  await touch.locator('#week-table tbody tr').first().locator('td').nth(1).tap();
  assert.equal(await touch.innerText('#week-total'),'409');

  // Motion should affect only the positions whose meaning changed.
  const live=await open('no-preference',1300);
  await live.waitForTimeout(2700);
  assert.deepEqual(await capture(live),initial,'first reading equals reduced motion');
  await live.locator('#sg-filter button').nth(2).click();
  await live.waitForTimeout(235);
  const moving=await capture(live);
  assert.equal(moving[0],initial[0]);
  assert.notEqual(moving[1],initial[1]);
  assert.notEqual(moving[1],filtered[1]);
  await live.locator('#gap-period button').nth(4).click();
  await live.locator('#week-period button').nth(1).click();
  await live.waitForTimeout(350);
  const middle=await capture(live);
  assert.notEqual(middle[2],initial[2]);
  assert.notEqual(middle[3],initial[3]);
  await live.locator('#sg-filter button').first().click();
  await live.locator('#sg-axis [data-column="3"] button').click();
  await live.locator('#week-period button').last().click();
  await live.waitForTimeout(1850);
  assert.deepEqual(await capture(live),initial,'interrupted changes must settle without drift');
  assert.deepEqual(errors,[]);
  console.log('Three grids passed 924 comparisons, 12 weeks, fixed-scale motion, keyboard, touch, reduced motion and eight widths.');
}finally{await browser.close()}
