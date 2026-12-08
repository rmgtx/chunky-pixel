const tokens={"card.bottom":"22px","card.compact-radius":"20px","card.copy-side":"11px","card.copy-top":"17px","card.hover-lift":"3px","card.hover-shadow":"0px 3px 5px 0px #17191204, 0px 14px 24px -17px #17191235","card.inset":"14px","card.legend-gap":"16px","card.radius":"24px","card.shadow":"0px 2px 4px 0px #221c0e04, 0px 8px 20px -16px #24240d20","chart.accent":"#f75a24","chart.echo":"#ffc59d","chart.grid":"#e8e9e5","chart.height":"194px","chart.highlight":"#ffb452","chart.inactive":"#dedfdb","chart.ink":"#20211f","chart.pitch":"10px","chart.radius":"4.3px","chart.trace-radius":"1.35px","chart.width":"360px","color.accent":"#f75a24","color.action":"#20211e","color.action-hover":"#383a35","color.border":"#d2d3cd","color.focus":"#a83811","color.ink":"#20211e","color.input-edge":"#898b83","color.invalid":"#a62b15","color.line":"#e4e5df","color.link-hover":"#a4370f","color.muted-ink":"#575952","color.on-action":"#ffffff","color.page":"#f1f1ee","color.paper":"#ffffff","color.positive":"#23643d","color.sub":"#656862","color.tint":"#ffede3","color.track":"#eaeae6","control.compact-height":"36px","control.gap":"8px","control.height":"42px","control.icon":"18px","control.inset":"16px","control.outline":"3px","control.press-offset":"1px","control.radius":"12px","control.shadow":"0px 1px 4px 0px #181a120c","control.touch-height":"44px","control.track-inset":"4px","control.track-radius":"15px","desk.accent":"#f75a24","desk.ease":"cubic-bezier(0.2, 0.72, 0.19, 1)","desk.focus":"#a34016","desk.gap":"18px","desk.grid":"#e7e7e2","desk.ink":"#20211e","desk.inset-max":"32px","desk.inset-min":"20px","desk.line":"#e7e7e1","desk.page":"#f3f3ef","desk.paper":"#ffffff","desk.radius":"24px","desk.rail":"228px","desk.shadow":"0px 3px 5px -4px #32260b0c","desk.sub":"#666963","desk.trace-radius":"1.42px","dialog.gap":"30px","dialog.radius":"29px","dialog.width":"890px","layout.compact-gap":"13px","layout.gap":"18px","layout.max-width":"1176px","layout.one-column":"520px","layout.two-columns":"800px","motion.arch":"6000ms","motion.audience":"5000ms","motion.change":"850ms","motion.conversation":"4200ms","motion.curtain":"7600ms","motion.dialog":"250ms","motion.ease":"cubic-bezier(0.18, 0.75, 0.2, 1)","motion.exit":"140ms","motion.feedback":"160ms","motion.hover":"200ms","motion.press":"90ms","motion.seating":"9600ms","motion.select":"240ms","motion.settle":"2250ms","motion.skyline":"19200ms","motion.sunrise":"10000ms","motion.trail":"7600ms","night.grid":"#354044","night.ink":"#fffdfa","night.light":"#ffe4a7","night.line":"#374042","night.paper":"#171e21","night.sub":"#bec4c2","palette.amber":"#ffb452","palette.ash":"#656862","palette.clay":"#a4370f","palette.fog":"#f1f1ee","palette.gold":"#ffe4a7","palette.graphite":"#20211f","palette.ink":"#20211e","palette.ivory":"#fffdfa","palette.midnight":"#171e21","palette.mist":"#dedfdb","palette.peach":"#ffc59d","palette.persimmon":"#f75a24","palette.rust":"#a83811","palette.silver":"#bec4c2","palette.slate":"#374042","palette.stone":"#e4e5df","palette.trace":"#e8e9e5","palette.twilight":"#354044","palette.white":"#ffffff","solar.accent":"#f65c23","solar.focus":"#943d1b","solar.gap":"16px","solar.grid":"#e7e8e5","solar.ink":"#1b1c1b","solar.inset":"24px","solar.page":"#efefed","solar.paper":"#ffffff","solar.radius":"23px","solar.shadow":"0px 2px 4px 0px #2d2a2204, 0px 7px 14px -10px #25241b11, inset 0px 0px 0px 1px #1a1b1506","solar.sub":"#646561","space.10":"10px","space.11":"11px","space.12":"12px","space.13":"13px","space.14":"14px","space.15":"15px","space.16":"16px","space.17":"17px","space.18":"18px","space.2":"2px","space.20":"20px","space.22":"22px","space.24":"24px","space.28":"28px","space.3":"3px","space.30":"30px","space.32":"32px","space.36":"36px","space.4":"4px","space.40":"40px","space.48":"48px","space.6":"6px","space.8":"8px","status.caution.ink":"#805604","status.caution.night-ink":"#f5d48a","status.caution.night-tint":"#403421","status.caution.tint":"#fff2d2","status.neutral.ink":"#575952","status.neutral.night-ink":"#bec4c2","status.neutral.night-tint":"#374042","status.neutral.tint":"#f1f1ee","status.positive.ink":"#23643d","status.positive.night-ink":"#a3e2b7","status.positive.night-tint":"#1e392f","status.positive.tint":"#e6f3e9","status.unknown.ink":"#415f78","status.unknown.night-ink":"#b3cee6","status.unknown.night-tint":"#273947","status.unknown.tint":"#e9eff6","status.urgent.ink":"#9a2635","status.urgent.night-ink":"#ffb2b2","status.urgent.night-tint":"#46292e","status.urgent.tint":"#fce8e8","type.body":"16px","type.body-leading":"1.42","type.body-tracking":"-0.016","type.caption":"14px","type.control":"14px","type.control-leading":"1.25","type.control-tracking":"-0.014","type.emphasis":"550","type.family":"\"Helvetica Neue\", Helvetica, Arial, sans-serif","type.heading":"60px","type.heading-leading":"1.08","type.heading-tracking":"-0.06","type.label":"17px","type.label-tracking":"-0.029","type.legend":"13px","type.medium":"500","type.notes":"15px","type.prompt":"24px","type.reading":"54px","type.reading-leading":"1.09","type.reading-min":"39px","type.reading-phone":"45px","type.reading-tracking":"-0.058","type.regular":"400","type.section":"24px","type.section-leading":"1.18","type.section-tracking":"-0.036","type.title":"36px","type.title-tracking":"-0.049"};
// Booking Pace uses consecutive local calendar dates. UTC day arithmetic
// keeps the ordinal distance independent of the browser's time zone and DST.
function prepareBookingPace(options,previousCutoff){
  if(!options||typeof options!=='object'||Array.isArray(options))
    throw new TypeError('Booking Pace requires an options object with unit and data');
  for(const key of Object.keys(options)){
    if(!['unit','data','cutoff','max','onChange'].includes(key))
      throw new TypeError('Unknown Booking Pace option "'+key+'". Use unit, data, cutoff, max or onChange');
  }
  const {unit,data,cutoff,max,onChange}=options;
  if(typeof unit!=='string'||!unit.trim())throw new TypeError('unit must be a nonempty string');
  if(!Array.isArray(data)||!data.length)throw new TypeError('data must contain at least one daily {date, count} row');
  if(onChange!==undefined&&typeof onChange!=='function')throw new TypeError('onChange must be a function');

  let previousDay,total=0;
  const rows=[];
  for(const [i,row] of data.entries()){
    const key='data['+i+']';
    if(!row||typeof row!=='object'||Array.isArray(row))throw new TypeError(key+' must be a {date, count} row');
    const {date,count}=row;
    if(typeof date!=='string'||!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date))
      throw new TypeError(key+'.date must use YYYY-MM-DD');
    const day=Date.parse(date);
    if(!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==date)
      throw new RangeError(key+'.date is not a real calendar date');
    if(i&&day<=previousDay)throw new RangeError(key+'.date must follow the preceding date in ascending order, without duplicates');
    if(i&&day-previousDay!==86400000)
      throw new RangeError(key+'.date leaves a gap. Include every day and use 0 only for a verified zero');
    if(!Number.isSafeInteger(count)||count<0)
      throw new RangeError(key+'.count must be a nonnegative safe integer. Missing counts cannot be treated as zero');
    if(count>Number.MAX_SAFE_INTEGER-total)throw new RangeError(key+'.count makes the running total exceed Number.MAX_SAFE_INTEGER');
    total+=count;
    rows.push(Object.freeze({date,count,total}));
    previousDay=day;
  }
  if(max!==undefined&&(!Number.isSafeInteger(max)||max<=0||max<total))
    throw new RangeError('max must be a positive safe integer at least as large as the total ('+total+')');
  const scale=10**(String(total).length-1);
  const ceiling=Math.min(Number.MAX_SAFE_INTEGER,Math.max(1,total,Math.ceil(total/scale)*scale));
  const includes=date=>typeof date==='string'&&rows.some(row=>row.date===date);
  if(cutoff!==undefined&&!includes(cutoff))throw new RangeError('cutoff must match a YYYY-MM-DD date in data');
  const fallback=includes(previousCutoff)?previousCutoff:rows[Math.max(0,rows.length-8)].date;
  return Object.freeze({unit:unit.trim(),data:Object.freeze(rows),max:max??ceiling,cutoff:cutoff??fallback,onChange});
}

function bookingPaceReading(model,date=model.cutoff){
  const {data,unit}=model;
  const i=typeof date==='string'?(Date.parse(date)-Date.parse(data[0].date))/86400000:-1;
  const row=data[i];
  if(!row||row.date!==date)throw new RangeError('cutoff must match a YYYY-MM-DD date in data');
  const total=data.at(-1).total;
  return Object.freeze({date,count:row.count,through:row.total,later:total-row.total,total,unit});
}

function readBookingPace(options){
  return bookingPaceReading(prepareBookingPace(options));
}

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

export { mountBookingPace, readBookingPace };
