const $=s=>document.querySelector(s);
const svg=(name,attrs)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  return el;
};
const circle=(parent,cx,cy,r,fill)=>parent.append(svg('circle',{cx,cy,r,fill}));
const ink=tokens['color.ink'],orange=tokens['color.accent'];
for(let n=0;n<25;n++){
  const x=n%5,y=Math.floor(n/5);
  circle($('#logo'),3.5+x*7,3.5+y*7,Math.abs(x-2)+Math.abs(y-2)<3?3.08:1.38,n===12?ink:orange);
}
// The pointer's tip meets the target on press. Each mark stays a whole circle.
const cursor=[
  'o','oo','ooo','oooo','ooooo','oooooo','ooooooo','oooooooo','oooo#####','oo#oo#','o# oo#',' #  oo#','    ##'
];
cursor.forEach((line,y)=>[...line].forEach((v,x)=>{
  if(v!==' ')circle($('#pointer'),104+x*10.5,94+y*10.5,4.65,v==='o'?orange:ink);
}));
const rays=svg('g',{class:'rays'});
for(const [u,v] of [[-1,0],[0,-1],[.75,-.75],[-.75,.75]]){
  for(const n of [2.6,3.6,4.6])circle(rays,104+u*n*11,94+v*n*11,4.3,orange);
}
$('#pointer').append(rays);
let timeout;
function notice(text){
  $('#notice').textContent=text;
  clearTimeout(timeout);
  timeout=setTimeout(()=>$('#notice').textContent='',2300);
}
async function copyValue(value,message){
  try{await navigator.clipboard.writeText(value);notice(message)}
  catch{
    $('#source textarea').value=value;
    $('#source').showModal();$('#source textarea').select();
  }
}
function choose(group,index){
  Array.from(group.children).forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===index));
    button.tabIndex=i===index?0:-1;
  });
}
function wire(group,onSelect){
  const buttons=[...group.children];
  choose(group,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
  buttons.forEach((button,i)=>{
    button.onclick=()=>{choose(group,i);onSelect(i,button)};
  });
}
const panels=[...document.querySelectorAll('[data-panel]')];
function showPanel(){
  const index=Math.max(0,panels.findIndex(b=>b.dataset.panel===location.hash.slice(1)));
  choose($('#sections'),index);
  for(const [i,button] of panels.entries())$('#'+button.dataset.panel).hidden=i!==index;
}
wire($('#sections'),(i,b)=>{history.replaceState(null,'','#'+b.dataset.panel);showPanel()});
window.addEventListener('hashchange',showPanel);showPanel();
const save=$('#save');
let style=0,compact=false,saved=false,pressed=false;
const star=save.firstElementChild;
function describe(){
  $('#state').textContent=save.disabled?'Disabled':pressed?'Pressed':saved?'Saved':save.matches(':focus-visible')?'Focused':save.matches(':hover')?'Hover':'Default';
}
function configure(){
  save.className=['cp-button',['cp-primary','','cp-ghost'][style],compact?'cp-compact':''].filter(Boolean).join(' ');
  save.disabled=$('#disable').checked;
  if($('#icon').checked)save.prepend(star);else star.remove();
  star.querySelector('use').setAttribute('href',saved?'#check':'#bookmark');
  save.querySelector('span').textContent=saved?'Saved':'Save view';
  save.parentNode.toggleAttribute('data-done',saved&&!save.disabled);
  save.setAttribute('aria-label',saved?'Remove saved view':'Save view');
  describe();
}
wire($('#variant'),i=>{style=i;configure()});
wire($('#density'),i=>{compact=i===1;configure()});
$('#icon').onchange=$('#disable').onchange=configure;
save.onclick=()=>{
  saved=!saved;pressed=false;configure();
  if(saved&&!motionPref.matches){
    for(const ray of rays.children){
      ray.animate([{opacity:0},{opacity:1,offset:.4},{opacity:0}],{
        duration:parseFloat(tokens['motion.select']),delay:60*(Array.from(rays.children).indexOf(ray)%3),fill:'both'
      });
    }
  }
};
for(const event of ['focus','blur','pointerenter','pointerleave','pointerdown','pointerup','pointercancel','keydown','keyup']){
  save.addEventListener(event,e=>{
    if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
    pressed=e.type==='pointerdown'||e.type==='keydown';
    describe();
  });
}
new ResizeObserver(()=>{
  if(save.offsetWidth)$('#size').textContent=save.offsetWidth+' × '+save.offsetHeight+' px';
}).observe(save);
$('#copyButton').onclick=()=>{
  const sample=save.cloneNode(true);
  sample.removeAttribute('id');sample.removeAttribute('aria-label');
  sample.querySelector('span').textContent='Save view';
  const icon=sample.querySelector('svg');
  if(icon){
    icon.setAttribute('viewBox','0 0 20 20');
    icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');
    icon.setAttribute('stroke-width','1.7');icon.setAttribute('stroke-linejoin','round');
    icon.replaceChildren($('#bookmark path').cloneNode());
  }
  copyValue(sample.outerHTML,'Button HTML copied');
};
wire($('#period'),i=>{
  $('#range').textContent=['Dec 7','Dec 7 – 13','December'][i];
  $('#orders').textContent=['54 orders','428 orders','1,602 orders'][i];
});
const input=$('#name');
function count(){
  const empty=!input.value.trim();
  input.setAttribute('aria-invalid',String(empty));
  $('#hint').classList.toggle('error',empty);
  $('#hint').textContent=empty?'Enter a view name':'View name';
  $('#chars').textContent=input.value.length+' / '+input.maxLength;
}
input.oninput=count;count();
let show=1;
function step(delta){
  show+=delta;
  $('#show').textContent=['5:00 PM','7:30 PM','9:00 PM'][show];
  $('#position').textContent=show+1+' of 3';
  $('#prev').disabled=show===0;$('#nextShow').disabled=show===2;
}
$('#prev').onclick=()=>step(-1);$('#nextShow').onclick=()=>step(1);

const roles=[
 ['Display','heading','Evening shows'],['Reading','reading','12,840'],['Title','title','Ticket Desk'],
 ['Section','section','Booking trends'],['Label','label','Tickets reserved'],['Body','body','Most guests arrived in the final 15 minutes.'],
 ['Caption','caption','428 orders this week']
];
for(const [name,key,sample] of roles){
  const row=document.createElement('div');
  row.className='spec';
  row.innerHTML='<span>'+name+'</span><div class="cp-'+name.toLowerCase()+'">'+sample+'</div><small></small>';
  $('#typeRows').append(row);
}
function typeset(){
  document.querySelectorAll('.spec').forEach((row,i)=>{
    const demo=row.children[1],css=getComputedStyle(demo);
    demo.textContent=$('#specimen').value||roles[i][2];
    row.lastChild.textContent=parseFloat(css.fontSize).toFixed(1).replace(/\.0$/,'')+' px · '+css.fontWeight;
  });
}
$('#specimen').oninput=typeset;window.addEventListener('resize',typeset);typeset();

const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
function preference(){$('#pref').textContent=motionPref.matches?'Reduced motion · system preference':'System motion enabled'}
motionPref.addEventListener('change',preference);preference();
const rhythms=[
  ['press','Press','A 1 px step confirms contact.','<button class="cp-button cp-primary">Copy time</button>'],
  ['feedback','Feedback','Color settles after hover.','<button class="cp-button">Copy time</button>'],
  ['select','Selection','The surface follows the new choice.','<div class="cp-segments" role="group" aria-label="Selection direction"><button aria-pressed="true">Left</button><button aria-pressed="false">Right</button></div>'],
  ['dialog','Dialog','A short rise brings details into view.','<button class="cp-button">Show details</button>']
];
const [x1,y1,x2,y2]=tokens['motion.ease'].match(/[.0-9]+/g).map(Number);
const bez=(t,a,b)=>3*t*(1-t)*((1-t)*a+t*b)+t**3;
for(const [role,title,note,action] of rhythms){
  const row=document.createElement('div'),duration=tokens['motion.'+role];
  row.className='timing';
  row.innerHTML='<div><strong>'+title+' · '+duration+'</strong><span class="cp-caption">'+note+'</span></div><div></div><div>'+action+'</div>';
  const plot=svg('svg',{viewBox:'0 0 360 72',class:'graph','aria-hidden':true});
  for(let i=0;i<36;i++){
    const progress=i/35*parseFloat(tokens['motion.dialog'])/parseFloat(duration);
    let a=0,b=1;
    for(let j=0;j<16;j++){const mid=(a+b)/2;if(bez(mid,x1,x2)<progress)a=mid;else b=mid}
    const y=66-60*bez(a,y1,y2);
    for(let j=0;j<7;j++)if(Math.abs(y-6-j*10)>6)circle(plot,5+i*10,6+j*10,1.35,tokens['chart.grid']);
    circle(plot,5+i*10,y,progress<=1?4.25:2,progress<=1?orange:tokens['chart.inactive']);
  }
  row.children[1].className='graph-wrap';
  row.children[1].append(plot);
  row.children[1].insertAdjacentHTML('beforeend','<div class="axis"><span>0 ms</span><span>'+tokens['motion.dialog']+'</span></div>');
  $('#timings').append(row);
  if(role==='dialog')row.querySelector('button').onclick=()=>$('#motion dialog').showModal();
  else if(role==='select'){
    // Horizontal position over time. Moving left ends at the lower endpoint.
    const direction=i=>{plot.style.transform=i?'none':'scaleY(-1)'};
    direction(0);
    wire(row.querySelector('.cp-segments'),direction);
  }
  else row.querySelector('button').onclick=()=>copyValue(duration,duration+' copied');
}
for(const [key,label] of [['ink','Ink'],['accent','Persimmon'],['paper','Paper'],['page','Fog'],['sub','Secondary'],['focus','Focus'],['positive','Success'],['invalid','Error']]){
  const swatch=document.createElement('button'),hex=tokens['color.'+key];
  swatch.className='swatch';swatch.style.setProperty('--tone',hex);
  swatch.innerHTML='<span></span><strong>'+label+'</strong><small>'+hex+'</small>';
  swatch.onclick=()=>copyValue('var(--cp-color-'+key+')',label+' variable copied');
  $('#swatches').append(swatch);
}
for(const [key,label] of [['control.gap','Icon gap'],['control.inset','Button inset'],['layout.gap','Card gap'],['dialog.gap','Dialog gap'],['control.radius','Button'],['control.track-radius','Choice track'],['card.radius','Story card'],['dialog.radius','Dialog']]){
  const radius=key.includes('radius'),v=tokens[key],line=document.createElement('div');
  line.className='measure';
  line.innerHTML=label+'<i style="'+(radius?'border-radius:0 '+v+' 0 0':'width:'+v)+'"></i><span>'+v+'</span>';
  $(radius?'#corners':'#spacing').append(line);
}
