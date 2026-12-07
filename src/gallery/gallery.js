const $=s=>document.querySelector(s);
const arrow='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 14.5 14 4M4 4h10v10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
for(let i=0;i<25;i++)$('#logo').innerHTML+='<circle cx="'+(3.5+i%5*7)+'" cy="'+(3.5+Math.floor(i/5)*7)+'" r="'+(Math.abs(i%5-2)+Math.abs(Math.floor(i/5)-2)<3?3.08:1.38)+'" fill="'+(i===12?I:O)+'"/>';
document.querySelectorAll('nav a,.foot a').forEach(a=>a.insertAdjacentHTML('beforeend',arrow));
const viewer=$('#viewer'),pref=matchMedia('(prefers-reduced-motion: reduce)');
let inspected=null,then=0,raf=0;
// One Tab stop per group. Arrow keys preview the next choice immediately.
function markSelection(button,selected){
 button.setAttribute('aria-pressed',String(selected));
 button.tabIndex=selected?0:-1;
}
const pictures=new Map(),visible=new Set();
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}schedule()});
function makeCard(el,item,detail){
 el.classList.toggle('night',item.dark);
 el.innerHTML='<canvas width="900" height="485" aria-hidden="true"></canvas><span class="copy"><span class="title">'+item.title+'</span><span class="read"><strong></strong><small></small></span>'+(detail?'':'<span class="legend">'+item.story.slice(0,-1)+' · '+item.form+arrow+'</span>')+'</span>';
 const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
 ctx.scale(2.5,2.5);
 pictures.set(canvas,{item,detail,ctx,index:item.start,age:0,previous:null});observer.observe(canvas);
 update(el,item,item.start);
 draw(canvas,pref.matches||item.cadence==='On change'?-1:0);
}
function update(el,item,i){
 const {value:v,detail:sub}=item.samples[i];el.querySelector('strong').textContent=v;el.querySelector('small').textContent=sub;
}
function draw(canvas,t){
 const {item,ctx,index,previous}=pictures.get(canvas);
 paint(ctx,item,t,index,previous,item.samples[index].data,item.samples[previous]?.data);
}
function active(v){
 if(!v||v.detail!==viewer.open)return false;
 if(v.item.cadence==='Still')return false;
 if(v.item.cadence==='Loop')return true;
 if(v.item.cadence==='Once')return v.age<seconds('settle');
 return v.previous!=null&&v.age<seconds('change');
}
function render(now){
 raf=0;
 if(now-then>=31){
  const dt=(now-then)/1000;then=now;
  for(const canvas of visible){
   const view=pictures.get(canvas);
   if(!active(view))continue;
   view.age+=dt;draw(canvas,view.age);
  }
 }
 if([...visible].some(c=>active(pictures.get(c))))raf=requestAnimationFrame(render);
}
function schedule(){
 cancelAnimationFrame(raf);raf=0;
 if(pref.matches){for(const c of pictures.keys())draw(c,-1);return}
 if(document.hidden||!visible.size)return;
 then=performance.now();raf=requestAnimationFrame(render);
}
function select(i){
 const canvas=$('#sample canvas'),v=pictures.get(canvas);
 if(v.index!==i){
  v.previous=v.index;v.index=i;v.age=0;draw(canvas,pref.matches?-1:0);
  update($('#sample'),inspected,i);
  if(!pref.matches)$('#sample .read').animate([{opacity:.72,translate:'0 2px'},{opacity:1,translate:'0 0'}],{
   duration:seconds('feedback')*1000,easing:tokens['motion.ease']
  });
 }
 document.querySelectorAll('.choices button').forEach((b,j)=>markSelection(b,i===j));
 schedule();
}
function releaseSample(){
 const canvas=$('#sample canvas');
 if(!canvas)return;
 observer.unobserve(canvas);visible.delete(canvas);pictures.delete(canvas);
}
function inspect(item){
 releaseSample();
 inspected=item;
 $('#pattern').textContent=item.form;
 makeCard($('#sample'),item,true);
 $('.choices').replaceChildren();
 item.samples.forEach(({label},i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>select(i);$('.choices').append(b)});
 $('.explain').innerHTML='<h3 class="cp-section">'+item.question+'</h3><p>'+item.meaning+'</p><h4>'+item.story.slice(0,-1)+' · '+item.cadence+'</h4><p>'+item.action+'</p><h4>Data needed</h4><p>'+item.needs+'</p><h4>When to switch</h4><p>'+item.limit+'</p>';
 viewer.showModal();select(item.start);viewer.scrollTop=0;
}
$('#close').onclick=()=>viewer.close();
viewer.onclose=()=>{if(viewer.open)return;releaseSample();inspected=null;schedule()};
viewer.onclick=e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}};
for(const item of catalog){
 const tile=document.createElement('button');tile.className='tile';tile.dataset.group=item.group;tile.dataset.id=item.id;
 tile.setAttribute('aria-haspopup','dialog');tile.onclick=()=>inspect(item);$('#gallery').append(tile);makeCard(tile,item,false);
}
const guidance={
 '3D':'Explore depth. Choose a card to try three readings and see what the movement reveals.',
 Flat:'Whole dots form the picture. Smaller marks keep the grid visible in the spaces between.',
 Scenes:'Show a familiar action. The sun rises, a friend replies, or a curtain opens.',
 Paths:'Trace a meaningful sequence from its origin to its destination. Keep the route visible at rest.',
 Places:'Orient the viewer. A globe turns toward a site, and wind travels in from its source.',
 Counts:'Give each mark a fixed meaning. Keep the whole visible while the reader compares its parts.',
 Still:'Hold a single frame when movement would add no information.',
 Loop:'Repeat an action when seeing it again helps explain the subject or follow a path.',
 Once:'Guide the eye to a place, a peak or the end of a count. Hold the result.',
 'On change':'Keep the picture still until someone chooses a different reading. Emphasize only what changed.',
 Venue:'Fictional examples use ticket orders and timed first scans.'
};
const filters={style:['All','3D','Flat'],story:['All','Scenes','Paths','Places','Counts'],cadence:['All','Loop','Once','On change'],group:['All','Time','Shares','Places','Signals','Venue']};
for(const [key,choices] of Object.entries(filters)){
 const used=new Set(catalog.map(card=>card[key]));
 filters[key]=['All',...new Set([...choices.filter(label=>used.has(label)),...used])];
}
function filter(group){
 const key=$('#dimension').value;
 document.querySelectorAll('.filters button').forEach(b=>markSelection(b,b.textContent===group));
 let count=0;
 for(const tile of document.querySelectorAll('.tile')){
  const v=pictures.get(tile.querySelector('canvas'));
  tile.hidden=group!=='All'&&v.item[key]!==group;
  if(!tile.hidden)count++;
 }
 $('#count').textContent=count;
 $('#count').setAttribute('aria-label',count+(count===1?' card':' cards'));
 $('#guidance').textContent=guidance[group]||'';
 $('#guidance').hidden=!guidance[group]||($('#dimension').value==='group'&&group!=='Venue');
}
function browse(){
 $('.filters').replaceChildren();
 for(const group of filters[$('#dimension').value]){
  const b=document.createElement('button');b.setAttribute('aria-controls','gallery');b.textContent=group;b.onclick=()=>filter(group);$('.filters').append(b);
 }
 filter('All');
}
$('#dimension').onchange=browse;
const openStyle=new URLSearchParams(location.search).get('style');
if(openStyle==='3d'||openStyle==='flat')$('#dimension').value='style';
browse();
if(openStyle==='3d'||openStyle==='flat')filter(openStyle==='3d'?'3D':'Flat');
document.addEventListener('visibilitychange',schedule);pref.addEventListener('change',schedule);
