import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try{
  // Fit the entire study in one viewport so all observers are active.
  const p=await browser.newPage({viewport:{width:1120,height:4100}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
  for(const section of ['compare','charts']){
    const url=new URL('../examples/foundations/index.html#'+section,import.meta.url).href;
    const canvas=p.locator('#'+section+' canvas');
    const capture=async()=> (await canvas.evaluateAll(els=>els.map(c=>c.toDataURL())))
      .map(data=>createHash('sha256').update(data).digest('hex'));
    const ready=async()=>{
      await p.goto(url);
      await p.reload();
      await p.waitForFunction(section=>{
        const plots=[...document.querySelectorAll('#'+section+' canvas')];
        return plots.length>0&&plots.every(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v));
      },section,{timeout:5000});
    };
    await p.emulateMedia({reducedMotion:'no-preference'});
    await ready();
    await p.waitForTimeout(490);
    const mid=await capture();
    await p.waitForTimeout(1800);
    const end=await capture();
    assert.notDeepEqual(mid,end,section+' must highlight a reading');
    await p.waitForTimeout(150);
    assert.deepEqual(await capture(),end,section+' must settle');
    await p.emulateMedia({reducedMotion:'reduce'});
    await ready();
    assert.deepEqual(await capture(),end,section+' reduced motion must paint the exact settled frame');
    assert.equal(await p.locator('#'+section).evaluate(el=>el.getAnimations({subtree:true}).length),0);
  }
  assert.deepEqual(errors,[]);
  console.log('Comparison and chart motion settles to the reduced-motion image offline.');
}finally{await browser.close()}
