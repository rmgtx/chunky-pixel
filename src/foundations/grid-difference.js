// Count the same positions from the inside out on both sides. The white
// portion is the shared quantity, not a claim that visitors were identical.
(()=>{
  const card=$('#gap-grid'),get=selector=>card.querySelector(selector);
  const selects=[get('#gap-a'),get('#gap-b')];
  const group=get('#gap-period'),picker=get('#gap-window');
  const names=['45+ early','30–45 early','15–30 early','0–15 early','0–15 after','15–30 after','30+ after'];
  const labels=['Over 45 min before showtime','30–45 min before showtime','15–30 min before showtime',
    'Last 15 min before showtime','First 15 min after showtime','15–30 min after showtime','30+ min after showtime'];
  const label=s=>s.day+' · '+s.time;
  const sides=[...card.querySelectorAll('.gap-side')].map(side=>{
    const ctx=side.querySelector('canvas').getContext('2d');
    ctx.setTransform(50,0,0,50,0,0);
    return {ctx,count:side.querySelector('.gap-count')};
  });
  const base=tokens['night.ink'],extra=tokens['chart.accent'],quiet='#48565a';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>x*x*(3-2*x);
  let period=3,frame=0,started=null,visible=false,active=false,seen=false;

  // Keep the current weights on every mark. Interrupting a change starts
  // the next transition at the painted position instead of its old target.
  const marks=sides.map((_,k)=>Array.from({length:280},(_,i)=>({
    x:(k?Math.floor(i/14):19-Math.floor(i/14))+.5,y:13.5-i%14,
    fill:0,lead:0,fromFill:0,fromLead:0,toFill:0,toLead:0,delay:0,duration:1
  })));
  function draw(elapsed){
    let more=false;
    for(const [k,{ctx}] of sides.entries()){
      ctx.clearRect(0,0,20,14);
      for(const dot of marks[k]){
        const u=clamp((elapsed-dot.delay)/dot.duration);
        const w=smooth(u);
        dot.fill=dot.fromFill+(dot.toFill-dot.fromFill)*w;
        dot.lead=dot.fromLead+(dot.toLead-dot.fromLead)*w;
        if(u<1)more=true;
        const landing=u===1?0:Math.sin(u*Math.PI);
        const r=.174+.234*dot.fill+landing*.062;
        ctx.beginPath();ctx.arc(dot.x,dot.y,r,0,2*Math.PI);
        ctx.fillStyle=quiet;ctx.fill();
        if(dot.fill){
          ctx.globalAlpha=dot.fill;
          ctx.fillStyle=base;ctx.fill();
          if(dot.lead){
            ctx.globalAlpha=dot.lead;
            ctx.fillStyle=extra;ctx.fill();
          }
          ctx.globalAlpha=1;
        }
      }
    }
    active=more;
  }
  function tick(now){
    frame=0;
    if(!visible||!active||document.hidden)return;
    seen=true;
    started??=now;
    draw(motionPref.matches?Infinity:now-started);
    wake();
  }
  function wake(){
    if(active&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function transition(counts,enter){
    const common=Math.min(...counts),high=Math.max(...counts);
    const previous=marks.map(field=>field.filter(m=>m.fill>0).length);
    const low=Math.min(...previous,common),top=Math.max(...previous,high);
    // Matched pairs settle in lockstep. Emphasize the difference only once
    // the new common boundary can be read, even when the leader reverses.
    for(const [k,field] of marks.entries())field.forEach((dot,i)=>{
      const filled=Number(i<counts[k]),lead=Number(filled&&i>=common);
      dot.toFill=filled;dot.toLead=lead;
      dot.fromFill=enter?filled*.44:dot.fill;
      dot.fromLead=enter?lead*.72:dot.lead;
      dot.duration=enter?410:320;
      if(dot.fromFill===filled&&dot.fromLead===lead){
        dot.duration=1;dot.delay=-1;
      }else if(!filled){
        dot.delay=425*(top-1-i)/Math.max(1,top-1-common);
      }else if(lead){
        const spread=(i-common)/Math.max(1,high-common-1);
        dot.delay=enter?1510+610*spread:625+560*spread;
      }else{
        const spread=(i-low)/Math.max(1,common-low-1);
        dot.delay=enter?1050*i/Math.max(1,common-1):470*clamp(spread);
      }
    });
    started=null;
    draw(motionPref.matches?Infinity:0);
    wake();
  }

  function update(enter=false){
    const pair=selects.map(s=>venueShows[s.selectedIndex]);
    const counts=pair.map(s=>s.intervals[period]),gap=Math.abs(counts[0]-counts[1]);
    selects.forEach((select,k)=>{
      for(const option of select.options)option.disabled=option.index===selects[1-k].selectedIndex;
      select.dispatchEvent(new Event('cp-sync'));
      sides[k].count.textContent=counts[k];
      sides[k].count.setAttribute('aria-label',label(pair[k])+', '+counts[k]+' arrivals');
    });
    get('#gap-lead').textContent=gap;
    get('#gap-lead').toggleAttribute('data-tied',!gap);
    get('#gap-unit').textContent=gap?(gap===1?'more arrival':'more arrivals'):'difference in arrivals';
    get('#gap-winner').textContent=gap?label(pair[counts[0]>counts[1]?0:1]):'Both shows tied';
    get('#gap-when').textContent=labels[period];
    get('#gap-common').textContent=Math.min(...counts)+' matched';
    get('#gap-extra').textContent=gap+' extra';
    get('#gap-extra').hidden=!gap;
    transition(counts,enter||!seen);
  }
  function setPeriod(index,local){
    if(!Number.isInteger(index)||index<0||index>=names.length||index===period)return;
    period=index;
    choose(group,period);
    picker.selectedIndex=period;
    picker.dispatchEvent(new Event('cp-sync'));
    update();
    if(local)document.dispatchEvent(new CustomEvent('grid-window',{detail:{index}}));
  }
  names.forEach((name,i)=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=name;
    button.setAttribute('aria-label',labels[i]);
    button.setAttribute('aria-pressed',String(i===period));
    group.append(button);
    picker.add(new Option(labels[i],String(i)));
  });
  wire(group,i=>setPeriod(i,true));
  picker.selectedIndex=period;
  picker.onchange=()=>setPeriod(picker.selectedIndex,true);
  document.addEventListener('grid-window',e=>setPeriod(e.detail?.index,false));
  selects.forEach((select,k)=>{
    for(const show of venueShows)select.add(new Option(label(show),show.id));
    select.selectedIndex=k?6:1;
    select.onchange=()=>update();
  });
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.32;
    if(visible&&motionPref.matches)seen=true;
    if(!visible&&started!==null&&active)draw(Infinity);
    wake();
  },{threshold:[0,.32]});
  observer.observe(get('.gap-stage'));
  document.addEventListener('visibilitychange',wake);
  motionPref.addEventListener('change',()=>{if(motionPref.matches)draw(Infinity)});
  update(true);
})();
