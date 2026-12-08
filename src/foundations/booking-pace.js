// The top dot sits on the exact daily total. Interior dots shade the area
// under it. Only tickets added after the chosen date get orange ink.
function bookingPace(canvas,dates,readSeries){
  const ctx=canvas.getContext('2d');
  const last=dates.length-1,initial=last-7;
  const X=k=>46+k*(344/last),Y=n=>168-130*n/3000;
  const foreground=tokens['night.ink'],muted=tokens['night.sub'],grid=tokens['night.grid'];
  const amber=tokens['chart.highlight'],accent=tokens['chart.accent'];
  const format=value=>value.toLocaleString('en-US');
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>{const u=clamp(v);return u*u*(3-2*u)};
  let day=initial,drag=null;

  // Let a native slider handle keyboard and assistive technology. Its
  // parent maps touch and pointer events to the plotted axis, excluding
  // the left label gutter and the browser-specific slider thumb width.
  const plot=canvas.parentElement;
  const field=document.createElement('input');
  field.type='range';field.min=0;field.max=last;field.value=day;
  field.setAttribute('aria-label','Compare tickets booked by this date with later bookings');
  field.className='pace-date';
  canvas.after(field);
  function sync(){
    const {cumulative,total,time}=readSeries();
    field.setAttribute('aria-valuetext',dates[day]+', '+format(cumulative[day])+' booked, '+
      format(total-cumulative[day])+' more through '+dates[last]+' for '+time+' shows');
  }
  function change(k){
    day=Math.max(0,Math.min(last,k));field.value=day;
    sync();
    // Direct manipulation always wins over a running entrance.
    canvas.dispatchEvent(new Event('pace-select'));
  }
  field.oninput=()=>change(field.valueAsNumber);
  field.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();change(initial)}
  };
  function at(e){
    const box=canvas.getBoundingClientRect();
    change(Math.round(((e.clientX-box.left)*400/box.width-X(0))/(X(last)-X(0))*last));
  }
  plot.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,ready:e.pointerType!=='touch'};
    plot.setPointerCapture(e.pointerId);
    if(drag.ready){field.focus({preventScroll:true});at(e)}
  };
  plot.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.ready){
      const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
      if(Math.max(dx,dy)<6)return;
      if(dy>dx){drag=null;return}
      drag.ready=true;
    }
    at(e);
  };
  plot.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    at(e);drag=null;
  };
  plot.onlostpointercapture=plot.onpointercancel=()=>{drag=null};

  function draw(t){
    const {cumulative:values,total}=readSeries(),baseline=values[day];
    function dot(x,y,r,fill){
      ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
    function text(value,x,y,fill,align='center',size=14,weight=500){
      ctx.fillStyle=fill;ctx.textAlign=align;ctx.textBaseline='middle';
      ctx.font=weight+' '+size+'px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(value,x,y);
    }
    // Both exact values stay printed as the daily booking curve develops.
    dot(6,11,4.6,foreground);
    text(format(baseline)+' by '+dates[day],18,12,foreground,'left',15,550);
    const extra=day===last?'0 later':'+'+format(total-baseline)+' through '+dates[last];
    text(extra,394,12,foreground,'right',15,550);
    dot(382-ctx.measureText(extra).width,11,4.6,accent);
    for(const n of [0,1500,3000])text(format(n),35,Y(n),muted,'right',13);
    const split=X(day),low=Y(baseline);
    // March in calendar order. Pause briefly at the cutoff so the second
    // movement can separate the new bookings from the carried total.
    const splitTime=.13+.51*day/last;
    const onset=k=>k<=day?splitTime*k/Math.max(day,1):
      splitTime+.085+(.85-splitTime-.085)*(k-day)/(last-day);
    for(let k=0;k<=last;k++){
      const x=X(k),top=Y(values[k]);
      const start=onset(k);
      // The unswept area is still a complete, quieter silhouette. A strip
      // of empty space preserves the outline even at small screen sizes.
      for(let row=0;row<13;row++){
        const y=163-row*10;
        if(y<top-8){dot(x,y,1.44,grid);continue}
        if(y<top+9)continue;
        const later=y<low&&k>day;
        const phase=(t-start-(168-y)/130*.061)/.085;
        const u=ease(phase),lift=Math.sin(Math.PI*u);
        ctx.globalAlpha=.37+.63*u;
        dot(x,y,3.04+u*1.11+lift*.92,later?accent:foreground);
        ctx.globalAlpha=1;
      }
      // The individual end-of-day position never snaps to a 200-ticket bin.
      const u=ease((t-start-.045)/.09);
      const later=k>day&&values[k]>baseline;
      const pulse=Math.sin(Math.PI*u);
      ctx.globalAlpha=.69+u*.31;
      dot(x,top,4.28+.8*pulse,later?(pulse>.48?amber:accent):foreground);
      ctx.globalAlpha=1;
    }
    // Mark the cutoff on the exact end-of-day position.
    const settle=ease((t-splitTime)/.065);
    for(let y=35;y<low-10;y+=6)dot(split,y,1.35,muted);
    dot(split,low,6.1,tokens['night.paper']);dot(split,low,4.9,foreground);
    dot(split,low,2.6,settle===1?tokens['night.paper']:amber);
    const labelX=Math.max(46,Math.min(358,split));
    if(split-X(0)>82)text(dates[0],X(0),194,muted,'left',13);
    if(X(last)-split>82)text(dates[last],X(last),194,muted,'right',13);
    if(day===0||day===last)text(dates[15],X(15),194,muted,'center',13);
    text(dates[day],labelX,194,foreground,'center',14,600);
    // A pair of open chevrons shows the horizontal axis is adjustable.
    const side=ctx.measureText(dates[day]).width/2+8;
    for(const dir of [-1,1]){
      if((day===0&&dir<0)||(day===last&&dir>0))continue;
      const x=labelX+side*dir;
      ctx.strokeStyle=muted;ctx.lineWidth=1.5;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(x,190);ctx.lineTo(x+dir*3.5,194);ctx.lineTo(x,198);ctx.stroke();
    }
  }
  return {draw,sync};
}
