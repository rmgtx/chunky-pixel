// Booking Pace is a cumulative chart for daily increments in any domain.
// Keep exact values in the DOM. A dense series may share a display column,
// but selection, the marker, and callbacks always use the full daily ledger.
function mountBookingPace(host,options){
  if(!host||host.nodeType!==1||typeof host.append!=='function')throw new TypeError('A chart host element is required');
  let model=prepareBookingPace(options);
  const doc=host.ownerDocument,win=doc.defaultView;
  const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
  const dates=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  const number=new Intl.NumberFormat('en-US');
  const short=new Intl.NumberFormat('en-US',{notation:'compact',maximumSignificantDigits:3});
  const format=n=>number.format(n);
  const background=tokens['night.paper'],foreground=tokens['night.ink'],accent=tokens['chart.accent'];
  const muted=tokens['night.sub'],grid=tokens['night.grid'],amber=tokens['chart.highlight'];
  const root=doc.createElement('div');
  root.className='cp-pace';
  root.innerHTML='<div class="cp-pace-key"><span></span><span></span></div>'+
    '<canvas class="cp-pace-plot" aria-hidden="true"></canvas>'+
    '<input type="range" min="0" step="1" class="cp-pace-input pace-date">';
  const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
  const field=root.querySelector('input'),[before,after]=root.querySelectorAll('span');
  const scale=()=>Math.min(3,Math.max(2,win.devicePixelRatio||1));
  let day,reset,reading,labels,geometry,drag=null,destroyed=false;
  let frame=0,start=null,entered=false,visible=false,previous=null,pending=true;
  const assertLive=()=>{if(destroyed)throw new Error('Booking Pace has been destroyed')};
  const indexOf=date=>(Date.parse(date)-Date.parse(model.data[0].date))/86400000;
  const clamp=v=>Math.min(1,Math.max(0,v));
  const ease=v=>{const u=clamp(v);return u*u*(3-2*u)};
  function label(i){
    if(!labels.has(i)){
      const date=model.data[i].date;
      const year=model.data[0].date.slice(0,4)!==model.data.at(-1).date.slice(0,4);
      labels.set(i,dates.format(new Date(date))+(year?', '+date.slice(0,4):''));
    }
    return labels.get(i);
  }
  function sync(i){
    day=i;reading=bookingPaceReading(model,model.data[i].date);
    const last=model.data.length-1;
    before.textContent=format(reading.through)+' by '+label(day);
    after.textContent=day===last?'0 later':'+'+format(reading.later)+' through '+label(last);
    field.max=String(last);field.value=String(day);
    field.setAttribute('aria-label','Compare '+model.unit+' by date');
    field.setAttribute('aria-valuetext',label(day)+', '+format(reading.through)+' '+model.unit+', '+
      format(reading.later)+' more through '+label(last)+', '+format(reading.count)+' on this day');
  }
  function layout(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height){geometry=null;return}
    const dpr=scale();
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    }
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    const font=(width<370?12:14)+'px '+tokens['type.family'];
    ctx.font='500 '+font;
    const tick=n=>n<10000?format(n):short.format(n);
    const ticks=[0,Math.floor(model.max/2),model.max].filter((n,i,a)=>a.indexOf(n)===i);
    const left=Math.max(width*.115,Math.ceil(Math.max(...ticks.map(v=>ctx.measureText(tick(v)).width)))+(width<370?12:19));
    const right=width-Math.max(width*.025,13),span=Math.max(1,right-left);
    const top=23,base=height-40,rise=base-top;
    const last=model.data.length-1;
    const y=value=>base-rise*(value/model.max);
    // Use a single lattice for the data, its upper edge, the marker and
    // the unused field. Exact daily values belong in the ledger and key.
    const intervals=Math.max(2,Math.round(span/12));
    const step=span/intervals,rows=Math.max(1,Math.round(rise/step));
    const dy=rise/rows,r=Math.min(step,dy)*.403;
    const column=i=>last?Math.round(i*intervals/last):Math.round(intervals/2);
    const x=k=>left+step*k;
    const level=n=>n===0?0:Math.max(1,Math.round(rows*(n/model.max)));
    const center=row=>base-(row-.5)*dy;
    const indices=Array.from({length:intervals+1},(_,k)=>Math.round(k*last/intervals));
    geometry={width,height,left,span,x,y,r,indices,rows,tick,ticks,font,last,column,level,center};
  }
  function paint(t){
    if(!geometry)return;
    const {width,height,left,x,y,r,indices,rows,tick,ticks,font,last,column,level,center:cy}=geometry;
    const selected=column(day),split=x(selected),threshold=level(reading.through);
    const cut=cy(Math.max(1,threshold)),splitTime=.13+.51*day/Math.max(1,last);
    ctx.clearRect(0,0,width,height);
    function dot(px,py,radius,color){
      ctx.beginPath();ctx.arc(px,py,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    }
    function text(value,px,py,color,align='center',weight=500){
      ctx.font=weight+' '+font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
      ctx.fillText(value,px,py);
    }
    for(const v of ticks)text(tick(v),left-10,y(v),muted,'right');
    const ref=previous;
    // A new dataset traverses the cutoff once. Like-for-like updates give
    // motion only to a changed edge or a change of category at the cutoff.
    const oldSelected=ref?column(ref.day):-1;
    const oldThreshold=ref?level(ref.through):0;
    for(let k=0;k<indices.length;k++){
      const px=x(k),i=k===selected?day:indices[k];
      const value=model.data[i].total;
      const heightInDots=last||k===selected?level(value):0;
      const onset=i<=day?splitTime*i/Math.max(1,day):
        splitTime+.085+(.765-splitTime)*(i-day)/(last-day);
      const old=ref?.data[k===oldSelected?ref.day:indices[k]];
      const oldHeight=old?level(old.total):0;
      for(let row=1;row<=rows;row++){
        const py=cy(row);
        if(k===selected&&row===Math.max(1,threshold))continue;
        if(row>heightInDots){dot(px,py,r*.335,grid);continue}
        const edge=row===heightInDots;
        // A change below one row can still change the color of its edge.
        const later=value>reading.through&&(row>threshold||edge);
        const held=old&&row<=oldHeight&&later===(old.total>ref.through&&(row>oldThreshold||row===oldHeight));
        const u=held?1:ease((t-onset-row/rows*.061)/.085);
        const lift=Math.sin(Math.PI*u);
        ctx.globalAlpha=.37+.63*u;
        dot(px,py,r*(.72+.28*u+.17*lift),later?(edge&&lift>.48?amber:accent):foreground);
        ctx.globalAlpha=1;
      }
    }
    // Highlight existing trace positions above the selected stack.
    for(let row=Math.max(1,threshold)+1;row<=rows;row++)dot(split,cy(row),r*.335,muted);
    dot(split,cut,r*1.12,foreground);
    dot(split,cut,r*.59,t<splitTime+.06&&!ref?amber:background);
    ctx.font='600 '+font;
    const half=ctx.measureText(label(day)).width/2;
    const center=Math.max(half+21,Math.min(width-half-21,split));
    const ty=height-15;
    if(day&&center-half-18>left+ctx.measureText(label(0)).width)text(label(0),left,ty,muted,'left');
    if(day<last&&center+half+18<x(column(last))-ctx.measureText(label(last)).width)text(label(last),x(column(last)),ty,muted,'right');
    text(label(day),center,ty,foreground,'center',600);
    for(const dir of [-1,1]){
      if((!day&&dir<0)||(day===last&&dir>0))continue;
      const px=center+(half+8)*dir;
      ctx.strokeStyle=muted;ctx.lineWidth=1.5;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(px,ty-4);ctx.lineTo(px+dir*3.5,ty);ctx.lineTo(px,ty+4);ctx.stroke();
    }
  }
  function stop(){
    if(frame)win.cancelAnimationFrame(frame);
    frame=0;start=null;pending=false;previous=null;
  }
  function settle(){stop();paint(1)}
  function step(now){
    frame=0;
    if(!visible||motion.matches||doc.hidden||!geometry){settle();return}
    start??=now;
    const duration=previous?parseFloat(tokens['motion.change']):3600;
    const t=Math.min(1,(now-start)/duration);
    if(t>=1){settle();return}
    paint(t);frame=win.requestAnimationFrame(step);
  }
  function wake(){
    if(motion.matches){settle();return}
    if(visible&&geometry&&!doc.hidden&&pending&&!frame)frame=win.requestAnimationFrame(step);
  }
  function configure(next,initial){
    const old=model,prior=reading,priorIndex=day;
    stop();drag=null;model=next;labels=new Map();
    reset=initial.cutoff===undefined?Math.max(0,model.data.length-8):indexOf(initial.cutoff);
    sync(indexOf(model.cutoff));
    if(prior&&model.max===old.max&&model.data.length===old.data.length&&model.data[0].date===old.data[0].date&&model.unit===old.unit){
      previous={data:old.data,day:priorIndex,through:prior.through};
    }
    layout();pending=true;
    paint(visible&&!motion.matches?0:1);wake();
  }
  function setCutoff(date){
    assertLive();
    if(typeof date!=='string')throw new TypeError('cutoff must match a YYYY-MM-DD date in data');
    if(date===reading.date){settle();return}
    const row=bookingPaceReading(model,date);
    sync(indexOf(row.date));settle();
    model.onChange?.(reading);
  }
  function dateAt(clientX){
    assertLive();
    if(!Number.isFinite(clientX))throw new TypeError('clientX must be a finite viewport coordinate');
    const box=canvas.getBoundingClientRect();
    if(!box.width||!geometry)throw new Error('Booking Pace must be visible to resolve a pointer position');
    const {width,left,span,last}=geometry;
    const index=Math.round(clamp(((clientX-box.left)*width/box.width-left)/span)*last);
    return model.data[index].date;
  }
  function resize(){
    if(destroyed)return;
    layout();
    if(!frame)paint(1);
    wake();
  }
  const life=new win.AbortController(),listen=(el,name,cb)=>el.addEventListener(name,cb,{signal:life.signal});
  listen(field,'input',()=>setCutoff(model.data[field.valueAsNumber].date));
  listen(field,'keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();setCutoff(model.data[reset].date)}
  });
  const inspect=e=>setCutoff(dateAt(e.clientX));
  listen(root,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,ready:e.pointerType!=='touch'};
    root.setPointerCapture(e.pointerId);
    if(drag.ready){field.focus({preventScroll:true});inspect(e)}
  });
  listen(root,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.ready){
      const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
      if(Math.max(dx,dy)<6)return;
      if(dy>dx){drag=null;return}
      drag.ready=true;
    }
    inspect(e);
  });
  listen(root,'pointerup',e=>{if(e.pointerId===drag?.id){drag=null;inspect(e)}});
  for(const event of ['lostpointercapture','pointercancel'])listen(root,event,()=>{drag=null});
  const sizes=new win.ResizeObserver(resize);
  const observer=new win.IntersectionObserver(([entry])=>{
    if(destroyed)return;
    visible=entry.intersectionRatio>=.35;
    if(!visible&&frame)settle();
    if(visible)entered=true;
    wake();
  },{threshold:[0,.35]});
  listen(motion,'change',()=>{if(motion.matches)settle()});
  listen(doc,'visibilitychange',()=>{if(doc.hidden&&entered)settle();else wake()});
  host.append(root);configure(model,options);
  sizes.observe(canvas);observer.observe(canvas);
  return {
    read(){assertLive();return reading},
    setCutoff,dateAt,
    update(replacement){
      assertLive();
      const next=prepareBookingPace(replacement,reading.date);
      configure(next,replacement);
    },
    destroy(){
      if(destroyed)return;
      destroyed=true;stop();life.abort();sizes.disconnect();observer.disconnect();root.remove();
    }
  };
}
