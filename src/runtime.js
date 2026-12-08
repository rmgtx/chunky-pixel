// Pure readings and DOM bindings share one validation path. No arbitrary
// caption overrides: a value and its geometry must describe the same data.
const lookup = new Map(catalog.map(card => [card.id, card]));
const format = new Intl.NumberFormat('en-US', {maximumFractionDigits:3});
const num = n => format.format(n);
const percent = ratio => num(Math.round(ratio * 1000) / 10) + '%';
const completion = d => Math.min(100,Math.round(d.value / d.goal * 100));
const seconds = name => {
  const duration=tokens['motion.'+name];
  return parseFloat(duration)/(duration.endsWith('ms')?1000:1);
};
const width = parseFloat(tokens['chart.width']), height = parseFloat(tokens['chart.height']);

function cardFor(id) {
  const item=lookup.get(id);
  if (!item) throw new RangeError('Unknown story: ' + id);
  return item;
}
function readStory(id, data) {
  const item=cardFor(id);
  if(item.binding!=='data') throw new TypeError(id+' is a study. Use a sample or implement a data binding.');
  if(!data || typeof data!=='object' || Array.isArray(data)) throw new TypeError('Expected a data object for '+id);
  const required=Object.keys(item.samples[0].data);
  if(Object.keys(data).length!==required.length || required.some(k=>!Object.hasOwn(data,k)))
    throw new TypeError('Expected exactly: '+required.join(', '));
  const check=(ok,why)=>{if(!ok)throw new RangeError(id+': '+why)};
  const range=(k,lo,hi,integer=true)=>{
    const n=data[k];
    check((integer?Number.isSafeInteger(n):Number.isFinite(n)) && n>=lo && n<=hi,k+' out of range');
    return n;
  };
  const count=k=>range(k,0,Number.MAX_SAFE_INTEGER);
  if('total' in data)range('total',1,Number.MAX_SAFE_INTEGER);
  const {total}=data;
  let value, detail;
  switch(id){
    case 'sun':
      check(typeof data.time==='string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(data.time),'use local HH:mm');
      check(typeof data.location==='string' && data.location.trim(),'supply a location');
      value=data.time; detail=data.location;break;
    case 'target': {
      const actual=range('value',0,1e9,false),goal=range('goal',.001,1e9,false);
      value=percent(actual/goal); detail=num(actual)+' of '+num(goal)+' kWh';break;
    }
    case 'arch': {
      const n=count('count');check(count('earlier')<=total-n,'windows exceed total');
      value=percent(n/total); detail=num(n)+' of '+num(total)+' first scan'+(total===1?'':'s');break;
    }
    case 'curtain':
      check(count('before')<=total,'before exceeds total');
      value=percent(data.before/total);detail=num(data.before)+' of '+num(total)+' first scan'+(total===1?'':'s');break;
    case 'party':
      check(count('orders')<=total,'orders exceeds total');
      value=range('size',1,8)+(data.size===1?' ticket':' tickets');
      detail=num(data.orders)+(data.orders===1?' order':' orders')+' · '+percent(data.orders/total);break;
    case 'theatre':
      value=percent(range('scanned',0,120)/120);detail=data.scanned+' of 120 reservations';break;
    case 'storage':
      value=range('used',0,60)+' of 60';detail=(60-data.used)+' open';break;
    case 'moon': {
      const f=range('fraction',0,1,false);
      value=percent(f); detail=f===0?'new moon':f===1?'full moon':f===.5?'first quarter':f<.5?'waxing crescent':'waxing gibbous';break;
    }
    case 'chat':
      check(count('referred')<=total,'referred exceeds total');
      value=percent(data.referred/total);detail=num(data.referred)+' by word of mouth';break;
    case 'turbine':
      value=num(range('rpm',1,60,false))+' rpm';detail=num(60/data.rpm)+' s per turn';break;
    case 'swell':
      value=num(range('seconds',1,120,false))+' s';detail='between crests';break;
    default: throw new Error('No binding for '+id);
  }
  return {title:item.title,value,detail};
}

function paint(ctx,item,t,index,previous,data,prior){
  ctx.save();
  try {
    ctx.clearRect(0,0,width,height);
    if(item.cadence==='Still')t=-1;
    if(t<0&&['sun','arch','chat'].includes(item.id))t=0;
    if(storyExtras[item.id])storyExtras[item.id](ctx,t,width,height,index);
    else art[item.id](ctx,t,index,previous,data,prior);
  } finally {ctx.restore()}
}

function mountStory(host,id,options={}){
  const item=cardFor(id);
  if(!host || host.nodeType!==1 || host.childNodes.length)throw new TypeError('Provide an empty host element');
  const figure=document.createElement('figure');
  figure.className='cp-story'+(item.dark?' cp-night':'');
  figure.innerHTML='<canvas aria-hidden="true" width="900" height="485"></canvas><figcaption><span></span><strong></strong><small></small></figcaption>';
  const canvas=figure.querySelector('canvas'),ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/width,canvas.height/height);
  const pref=matchMedia('(prefers-reduced-motion: reduce)');
  let current,previous,visible=false,disposed=false,frame=0,age=0,last=0;
  const draw=t=>paint(ctx,item,t,current.index,previous?.index,current.data,previous?.data);
  const limit=()=>item.cadence==='Still'?0:item.cadence==='Loop'?Infinity:item.cadence==='Once'?seconds('settle'):previous?seconds('change'):0;
  function tick(now){
    frame=0;
    if(now-last>=31){
      age+=(now-last)/1000;last=now;draw(age);
    }
    if(age<limit()) frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;
    if(disposed)return;
    if(pref.matches){draw(-1);return}
    if(visible&&!document.hidden&&age<limit()){last=performance.now();frame=requestAnimationFrame(tick)}
  }
  function update(next){
    if(disposed)throw new Error('Story was destroyed');
    if(!next || typeof next!=='object' || Array.isArray(next) || Object.keys(next).some(k=>!['data','sample'].includes(k)) || ('sample' in next && 'data' in next))
      throw new TypeError('Use either {sample} or {data}');
    const index='sample' in next?next.sample:item.start;
    if(!Number.isInteger(index)||!item.samples[index])throw new RangeError('Invalid sample');
    const sample=item.samples[index],data='data' in next?next.data:sample.data;
    const reading=item.binding==='data'||'data' in next?readStory(id,data):sample;
    previous=current;current={index,data:data&&{...data}};age=0;
    figure.querySelector('span').textContent=item.title;
    figure.querySelector('strong').textContent=reading.value;
    figure.querySelector('small').textContent=reading.detail;
    draw(pref.matches||limit()===0?-1:0);sync();
  }
  update(options);
  host.append(figure);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  observer.observe(figure);
  pref.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return {update,destroy(){
    disposed=true;cancelAnimationFrame(frame);observer.disconnect();
    pref.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);
    figure.remove();
  }};
}
