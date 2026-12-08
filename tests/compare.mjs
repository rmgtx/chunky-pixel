import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const shows=JSON.parse(readFileSync(new URL('../src/foundations/venue-sample.json',import.meta.url)));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try {
  const p=await browser.newPage({viewport:{width:1300,height:920},reducedMotion:'reduce'});
  p.setDefaultTimeout(5000);
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  await p.goto(new URL('../examples/foundations/index.html#compare',import.meta.url).href);
  await p.locator('#compare').waitFor();
  assert.deepEqual(await p.locator('#compare .pair-lead strong').allTextContents(),['64','7.3','38']);
  assert.deepEqual(await p.locator('#compare .pair-lead small').allTextContents(),['Thu · 6 PM','Sat · 5 PM','Thu · 6 PM']);
  assert.deepEqual(await p.locator('#compare .pair-rate .pair-art strong').allTextContents(),['75.6%','82.9%']);
  await p.locator('#pair-swap').click();
  assert.deepEqual(await p.locator('.pair-axis strong').allTextContents(),['Sat · 5 PM','Thu · 6 PM']);
  const first=p.getByRole('combobox',{name:/^First performance/});
  await first.press('Enter');
  assert.equal(await p.getByRole('option',{name:'Thu · 6 PM'}).getAttribute('aria-disabled'),'true');
  await p.keyboard.press('Home');
  await p.keyboard.press('Enter');
  assert.equal(await first.innerText(),'Thu · 5 PM');
  // Check every ordered pair, including the 422–422 tie. Turnout differences
  // must use unrounded rates, independent of the painted whole-dot positions.
  const pairs=await p.evaluate(()=>{
    const a=document.querySelector('#pair-a'),b=document.querySelector('#pair-b'),out=[];
    const values=selector=>Array.from(document.querySelectorAll(selector),el=>Number(el.textContent));
    for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)if(i!==j){
      a.selectedIndex=i;b.selectedIndex=j;
      a.dispatchEvent(new Event('change'));
      const winners=Array.from(document.querySelectorAll('.pair-bin'),row=>
        Number(row.firstChild.hasAttribute('data-lead'))-Number(row.lastChild.hasAttribute('data-lead')));
      out.push({i,j,winners,leads:values('#compare .pair-lead strong'),bins:values('.pair-bin strong')});
    }
    return out;
  });
  assert.equal(pairs.length,shows.length*(shows.length-1));
  for(const {i,j,winners,leads,bins} of pairs){
    const a=shows[i],b=shows[j];
    const gap=Math.abs(a.arrived/a.eligible-b.arrived/b.eligible)*100;
    assert.deepEqual(leads,[Math.abs(a.arrived-b.arrived),Number(gap.toFixed(1)),Math.max(...a.intervals.map((v,k)=>Math.abs(v-b.intervals[k])))]);
    assert.deepEqual(winners,a.intervals.map((v,k)=>Math.sign(v-b.intervals[k])));
    assert.deepEqual(bins,a.intervals.flatMap((v,k)=>[v,b.intervals[k]]));
  }
  for(const width of [1300,820,390,320]){
    await p.setViewportSize({width,height:920});
    assert.ok(await p.locator('#compare').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&
      [...el.querySelectorAll('.cp-picker-text')].every(l=>l.scrollWidth<=l.clientWidth+1)), 'Comparison overflow at '+width);
  }
  assert.deepEqual(errors,[]);
  console.log('Show comparison passed for '+pairs.length+' ordered pairs, keyboard selection, swap and four widths.');
} finally {await browser.close()}
