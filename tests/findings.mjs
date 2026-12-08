import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
const url=new URL('../examples/foundations/index.html#findings',import.meta.url).href;
const tokens=JSON.parse(readFileSync(new URL('../tokens/resolved.json',import.meta.url),'utf8'));
const rgb=hex=>'rgb('+hex.slice(1).match(/../g).map(s=>parseInt(s,16)).join(', ')+')';
try{
  const p=await browser.newPage({viewport:{width:1280,height:1380}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
  p.setDefaultTimeout(5000);
  await p.goto(url);
  const circles=p.locator('#fd-arch svg circle');
  const snapshot=()=>circles.evaluateAll(nodes=>nodes.map(n=>[n.cx.baseVal.value,n.cy.baseVal.value,n.r.baseVal.value,n.getAttribute('fill')]));
  const places=dots=>dots.map(([x,y])=>[x,y]);
  const changed=async()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  const pick=async(id,k)=>{await p.locator('#fd-'+id+' button').nth(k).click();await changed()};
  const pressed=id=>p.locator('#fd-'+id+' [aria-pressed=true]');
  await p.waitForTimeout(260);
  const first=await snapshot();
  await p.waitForTimeout(530);
  const middle=await snapshot();
  await p.waitForTimeout(900);
  const end=await snapshot();
  assert.equal(first.length,100);
  assert.notDeepEqual(first,middle);
  assert.notDeepEqual(middle,end);
  for(const frame of [first,middle,end]){
    assert.deepEqual(places(frame),places(end));
    for(const [i,[x,y,r]] of frame.entries()){
      assert.ok(x>=r&&x<=260-r&&y>=r&&y<=136-r);
      for(const [xx,yy,rr] of frame.slice(i+1))assert.ok(Math.hypot(xx-x,yy-y)>rr+r+.5);
    }
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.reload();await changed();
  assert.deepEqual(await snapshot(),end);
  assert.match(await p.innerText('#fd-claim'),/Friday.*Thursday/);
  assert.match(await p.innerText('#fd-proof'),/33 more.*8.6 percentage points/);
  const tables=[
    ['Saturday',274,'54.9%',55,'1,664','2,279'],
    ['Thursday',256,'45.5%',45,'1,721','2,891'],
    ['Thursday',204,'48.3%',48,'1,504','2,308']
  ];
  for(const [k,[leader,final,share,dots,count,eligible]] of tables.entries()){
    await pick('times',k);
    for(const [index,tone] of ['positive','caution','unknown','urgent'].entries()){
      await pick('modes',index);
      assert.equal(await p.getAttribute('#fd-state','data-tone'),tone);
      assert.equal(await p.getAttribute('#fd-coverage','data-tone'),tone);
      const claim=await p.innerText('#fd-claim');
      if(!index){
        assert.ok(claim.includes(leader));
        assert.ok((await p.innerText('#fd-arrival')).includes(final));
        assert.equal(await p.innerText('#fd-share'),share);
        assert.equal((await snapshot()).filter(m=>m[3]===tokens['chart.accent']).length,dots);
        assert.ok((await p.innerText('#fd-next')).includes(count+' of '+eligible));
      }else{
        assert.doesNotMatch(claim,/led on turnout|biggest crowd|led in both/);
        assert.equal(await p.locator('#fd-arch').isHidden(),index===2);
        assert.ok((await p.innerText('#fd-evidence')).includes(eligible));
      }
      await p.click('#fd-open');
      const table=p.locator('#fd-dialog tbody');
      assert.equal(await table.locator('tr').count(),4);
      assert.equal(await table.locator('[data-conflict]').count(),Number(index===3));
      if(index===1)assert.match(await table.locator('tr').nth(2).innerText(),/—\s+—\s+—/);
      if(index===2)assert.equal(((await table.innerText()).match(/—/g)||[]).length,12);
      if(index===3)assert.match(await table.locator('tr').first().innerText(),/\*\s+—\s+—/);
      await p.keyboard.press('Escape');
      assert.ok(await p.locator('#fd-open').evaluate(el=>document.activeElement===el));
    }
  }
  await pressed('modes').press('Home');
  assert.equal(await pressed('modes').innerText(),'Complete');
  assert.deepEqual(await snapshot(),end);
  for(const [theme,prefix] of ['','night-'].entries()){
    await pick('surface',theme);
    for(const tone of ['neutral','positive','caution','unknown','urgent']){
      const label=p.locator('#fd-palette [data-tone="'+tone+'"]');
      const actual=await label.evaluate(el=>[getComputedStyle(el).color,getComputedStyle(el).backgroundColor]);
      assert.deepEqual(actual,['ink','tint'].map(role=>rgb(tokens['status.'+tone+'.'+prefix+role])));
    }
  }
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('offline')}}}));
  await p.getByRole('button',{name:'Copy Verified colors'}).click();
  assert.match(await p.locator('#source textarea').inputValue(),/--cp-status-positive-night-ink.*\n.*--cp-status-positive-night-tint/);
  await p.keyboard.press('Escape');
  for(const width of [1440,1100,920,760,540,412,390,320]){
    await p.setViewportSize({width,height:960});await changed();
    const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('#sections button,#findings article,#findings button,#fd-palette')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.textContent.slice(0,20)));
    assert.deepEqual(overflow,[],'Overflow at '+width+' px: '+overflow.join(', '));
  }
  await p.click('#fd-open');
  assert.ok(await p.locator('#fd-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));
  assert.deepEqual(errors,[]);
  console.log('Findings passed 12 JtB scenarios, fixed arch geometry, reduced motion, status colors, copy fallback and eight widths.');
}finally{await browser.close()}
