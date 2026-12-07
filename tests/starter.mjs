import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
try {
  const p=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.route(/^https?:/i,route=>{errors.push(route.request().url());return route.abort()});
  await p.goto(new URL('../examples/starter/index.html',import.meta.url).href);
  assert.deepEqual(errors,[]);
  const values=()=>p.locator('figcaption strong').allTextContents();
  assert.deepEqual(await values(),['83.3%','42%','78%']);
  await p.getByRole('combobox').click();
  await p.getByRole('option',{name:'Evening'}).click();
  assert.deepEqual(await values(),['66.7%','50%','86.3%']);
  for(const width of [320,390,800,1300]){
    await p.setViewportSize({width,height:875});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  }
  // Load the actual distribution as an ES module, with no web server.
  const js=readFileSync(new URL('../dist/index.js',import.meta.url),'utf8');
  const output=await p.evaluate(async source=>{
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    const {mountStory,stories,mountPixelAction}=await import(url);
    const button=document.createElement('button');
    button.textContent='Save view';
    const action=mountPixelAction(button,'bookmark');
    action.setState('success');
    if(button.querySelectorAll('circle').length!==49||button.dataset.cpAction!=='success')throw Error('Missing action field');
    action.destroy();
    if(button.childNodes.length!==1||button.dataset.cpAction||button.textContent!=='Save view')throw Error('Action teardown');
    URL.revokeObjectURL(url);
    const slot=document.createElement('div');document.body.append(slot);
    let readings=0;
    for(const story of stories){
      const card=mountStory(slot,story.id);
      for(const [i,sample] of story.samples.entries()){
        card.update(sample.data?{data:sample.data}:{sample:i});
        if(slot.querySelector('strong').textContent!==sample.value)throw Error('Value drift: '+story.id);
        const image=slot.querySelector('canvas').getContext('2d').getImageData(0,0,900,485);
        if(!image.data.some(n=>n))throw Error('Empty: '+story.id);
        readings++;
      }
      card.destroy();if(slot.childNodes.length)throw Error('Leaked a card');
    }
    const card=mountStory(slot,'arch',{data:{earlier:200,count:605,total:1000}});
    let failed=false;
    try {card.update({data:{earlier:600,count:500,total:1000}})}catch{failed=true}
    const preserved=slot.querySelector('strong').textContent;
    card.destroy();
    return {readings,failed,preserved};
  },js);
  const catalog=JSON.parse(readFileSync(new URL('../stories.json',import.meta.url)));
  assert.deepEqual(output,{readings:catalog.reduce((n,c)=>n+c.samples.length,0),failed:true,preserved:'60.5%'});
  assert.deepEqual(errors,[]);
  console.log('Starter and module passed all readings, invalid update, teardown and offline checks.');
} finally {await browser.close()}
