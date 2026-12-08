import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright');
const venue=['line','bar','area','scatter','bubble','heatmap','crosstab'];
const traffic=['pie','treemap'];
const types=[...venue,...traffic,'map'];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try {
  const p=await browser.newPage({viewport:{width:1300,height:920},reducedMotion:'reduce'});
  p.setDefaultTimeout(5000);
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  // Inspect the actual canvas centers, independent of antialiasing or device scale.
  await p.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype;
    const {arc,clearRect}=proto;
    proto.clearRect=function(...args){
      if(this.canvas.closest('[data-chart="area"],[data-chart="line"]'))this.marks=[];
      return clearRect.apply(this,args);
    };
    proto.arc=function(x,y,r,...args){
      this.marks?.push({x,y,r});
      return arc.call(this,x,y,r,...args);
    };
  });
  await p.goto(new URL('../examples/foundations/index.html#charts',import.meta.url).href);
  const grid=p.locator('#charts #atlas-grid'),dialog=p.locator('#atlas-detail');
  const card=type=>grid.locator('article[data-chart="'+type+'"]');
  const active=type=>card(type).locator('.atlas-actions .cp-segments button[aria-pressed=true]');
  await grid.waitFor();
  assert.deepEqual(await grid.locator('article[data-chart]').evaluateAll(els=>els.map(el=>el.dataset.chart).sort()),[...types].sort());
  async function checkGroups(time,source,site){
    for(const type of types){
      const expected=venue.includes(type)?time:traffic.includes(type)?source:site;
      assert.deepEqual(await active(type).allInnerTexts(),[expected],type+' active choice');
    }
  }
  async function checkGeometry(){
    const marks=type=>card(type).locator('canvas').evaluate(c=>c.getContext('2d').marks);
    const area=await marks('area');
    const columns=new Map();
    for(const {x,y,r} of area){
      if(!columns.has(x))columns.set(x,new Map());
      const cells=columns.get(x);
      cells.set(y,Math.max(cells.get(y)||0,r));
    }
    const rows=[...columns.values()][0];
    const centers=[...rows.keys()].sort((a,b)=>b-a);
    assert.ok(centers.length>=6&&columns.size>=12);
    for(const cells of columns.values()){
      assert.deepEqual([...cells.keys()].sort((a,b)=>b-a),centers,'trace, cap and fill must share rows');
      let empty=false;
      for(const y of centers){
        if(cells.get(y)<2)empty=true;
        else assert.ok(!empty,'no floating dots above a hole');
      }
    }
    const line=await marks('line');
    assert.equal(line.filter(m=>m.r>4).length,32);
    for(const [i,a] of line.entries())for(const b of line.slice(i+1)){
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r,'line dots need breathing room');
    }
  }
  await checkGroups('6 PM','Search','Lisbon');
  await card('line').scrollIntoViewIfNeeded();
  await p.waitForFunction(()=>document.querySelector('[data-chart=line] canvas').getContext('2d').marks?.length);
  await checkGeometry();
  const date=card('area').getByRole('slider');
  const reading=()=>date.getAttribute('aria-valuetext');
  assert.match(await reading(),/Dec 7, 2,106 tickets, 785 more/);
  assert.equal(await card('heatmap').locator('.atlas-stat strong').innerText(),'256');
  await date.press('Home');
  assert.match(await reading(),/Nov 13, 262 tickets, 2,629 more/);
  await date.press('End');
  assert.match(await reading(),/Dec 14, 2,891 tickets, 0 more/);
  await date.press('ArrowLeft');
  assert.match(await reading(),/Dec 13, 2,866 tickets, 25 more/);
  await date.press('Escape');
  assert.equal(await date.inputValue(),'24');
  const box=await date.boundingBox();
  const point=k=>box.x+box.width*(46+344*k/31)/400;
  await p.mouse.move(point(24),box.y+box.height/2);
  await p.mouse.down();await p.mouse.move(point(11),box.y+box.height/2,{steps:9});await p.mouse.up();
  assert.match(await reading(),/Nov 24, 852 tickets, 2,039 more/);
  const readouts=()=>grid.locator('.atlas-stat').allInnerTexts();
  const initial=await readouts();
  assert.equal(initial.length,types.length);
  await active('line').press('ArrowRight');
  await checkGroups('7 PM','Search','Lisbon');
  assert.match(await reading(),/Nov 24, 694 tickets, 1,614 more/);
  assert.equal(await card('heatmap').locator('.atlas-stat strong').innerText(),'204');
  await date.press('Escape');
  assert.notDeepEqual(await readouts(),initial);
  await active('crosstab').press('Home');
  await checkGroups('5 PM','Search','Lisbon');
  assert.match(await reading(),/Dec 7, 1,725 tickets, 554 more/);
  assert.equal(await card('heatmap').locator('.atlas-stat strong').innerText(),'274');
  await active('pie').press('ArrowRight');
  await checkGroups('5 PM','Referrals','Lisbon');
  await active('treemap').press('End');
  await card('map').getByRole('button',{name:'Kyoto',exact:true}).click();
  await checkGroups('5 PM','Direct','Kyoto');

  // Each visual has a readable fallback. Test both ways out of the native dialog.
  for(const type of types){
    const open=card(type).locator('.atlas-actions > .cp-button');
    await open.press('Enter');
    await dialog.waitFor();
    const table=dialog.locator('table');
    assert.ok(await table.locator('th').count(),type+' column labels');
    assert.match(await table.locator('td').allInnerTexts().then(cells=>cells.join(' ')),/\d/,type+' numeric data');
    const text=await table.innerText();
    if(traffic.includes(type))for(const label of ['Search','Referrals','Direct'])assert.ok(text.includes(label),type+' '+label);
    if(type==='map')for(const value of ['Lisbon','64','Austin','52','Kyoto','39'])assert.ok(text.includes(value),'map '+value);
    if(type==='line')await p.keyboard.press('Escape');
    else await dialog.getByRole('button',{name:'Close'}).click();
    await dialog.waitFor({state:'hidden'});
    assert.ok(await open.evaluate(el=>el===document.activeElement),type+' focus restored');
  }
  await p.locator('#atlas-about').press('Enter');
  await dialog.waitFor();
  assert.ok((await dialog.locator('#atlas-body').innerText()).trim().length>100,'Research notes are present');
  await p.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  for(const width of [1300,820,390,320]){
    await p.setViewportSize({width,height:920});
    // The selected surface is placed by ResizeObserver on the next layout.
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await checkGeometry();
    const overflow=await p.locator('#charts').evaluate(el=>[el,...el.querySelectorAll('article,.atlas-actions,.cp-segments,button')]
      .filter(node=>node.scrollWidth>node.clientWidth+1).map(node=>node.id||node.dataset.chart||node.className));
    assert.deepEqual(overflow,[],'Chart overflow at '+width+'px: '+overflow.join(', '));
  }
  const mobile=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
  await mobile.goto(new URL('../examples/foundations/index.html#charts',import.meta.url).href);
  const touchDate=mobile.locator('.pace-date');
  const area=await touchDate.boundingBox();
  await mobile.touchscreen.tap(area.x+area.width*(46+344*11/31)/400,area.y+area.height/2);
  assert.equal(await touchDate.inputValue(),'11');
  await mobile.close();
  assert.deepEqual(errors,[]);
  console.log('Ten charts passed linked selection, keyboard, data dialogs, research notes and four widths.');
} finally {await browser.close()}
