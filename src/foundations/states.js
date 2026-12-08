// The status text comes from the example feeds. Paint can be suspended or
// reduced independently, so no animation callback ever commits a result.
(()=>{
  const panel=$('#states');
  const cards=[...panel.querySelectorAll('article')];

  const results=cards.map(card=>card.querySelector('.state-result'));
  function report(i,phase,headline,detail){
    cards[i].dataset.phase=phase;
    const out=results[i];
    out.querySelector('strong').textContent=headline;
    out.querySelector('p').textContent=detail;
  }
  function busy(button,value){
    button.setAttribute('aria-disabled',String(value));
    button.setAttribute('aria-busy',String(value));
  }
  const canvases=cards.map(c=>c.querySelector('canvas'));
  const contexts=canvases.map(el=>{
    el.width=1350;el.height=450;
    const ctx=el.getContext('2d');
    ctx.setTransform(30,0,0,30,15,15);
    return ctx;
  });
  const tau=2*Math.PI,amber=tokens['chart.highlight'],cream=tokens['night.light'];
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  function dot(ctx,x,y,fill,r=.427){
    if(r<=0||x<-.5+r||x>44.5-r||y<-.5+r||y>14.5-r)return;
    ctx.fillStyle=fill;
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function field(ctx,night=false){
    ctx.clearRect(-.5,-.5,45,15);
    const color=tokens[night?'night.grid':'chart.grid'];
    for(let x=0;x<45;x++)for(let y=0;y<15;y++)dot(ctx,x,y,color,.132);
  }

  // Each pass reads one of three show reports. Only a received report
  // punches a hole along the bottom of the ticket.
  const loadStep=1950;
  let night=0,received=0,loadStart=0,loadTimer;
  function load(which){
    clearTimeout(loadTimer);
    night=which;received=0;loadStart=performance.now();
    const shows=fixtures.filter(row=>row.night===night);
    function receive(){
      const next=shows[received];
      canvases[0].setAttribute('aria-busy',String(!!next));
      if(next){
        report(0,'loading',received+' of '+shows.length+' reports','Reading check-ins for the '+next.time+' show…');
        loadTimer=setTimeout(()=>{received++;receive()},loadStep);
      }else{
        const total=key=>shows.reduce((n,row)=>n+row[key],0);
        report(0,'ready',total('scans')+' checked in','All three shows reported · '+total('reserved')+' tickets reserved');
      }
      wake();
    }
    receive();
  }
  wire($('#report-night'),i=>{if(i!==night)load(i)});
  const star=['....#....','...###...','...###...','#########','.#######.','..#####..','..##.##..','..#...#..'];
  function ticket(ctx,now,still){
    field(ctx);
    const done=received===3;
    const step=(now-loadStart)/loadStep;
    const sweep=still||done?-20:mix(6,38,ease((step-received-.07)/.84));
    for(let x=8;x<=36;x++)for(let y=1;y<=13;y++){
      const end=Math.min(x-8,36-x),edge=Math.min(y-1,13-y);
      if(end+edge<2||Math.hypot(end,y-7)<1.85)continue;
      if(x===28&&y%2===1)continue;
      if(y===11&&[15,18,21].includes(x)){
        const k=(x-15)/3;
        if(k<received)continue;
        dot(ctx,x,y,'#bd3b18',.23);continue;
      }
      const stub=x>28;
      const logo=star[y-2]?.[x-14]==='#';
      const bars=stub&&y>=3&&y<=11&&x>=30&&x<=34&&![4,7,8,10].includes(y);
      let color=logo?'#fff5e6':bars?ink:stub?'#ffbb65':x===28?'#c6481c':orange;
      if(Math.abs(x-sweep)<.65)color=cream;
      else if(Math.abs(x-sweep)<1.7&&!logo)color=amber;
      dot(ctx,x,y,color);
    }
    if(sweep>6)for(let y=0;y<=14;y++)dot(ctx,Math.round(sweep),y,y===0||y===14?ink:cream,y===0||y===14?.38:.31);
    return !done;
  }

  // A fixed 120-seat fan. The oversized-party filter returns a measured
  // zero. Seat positions are illustrative and one full mark is one ticket.
  const orders=[8,6,4,3,7,5,6,8,4,3,1,5,4,7,4];
  const seats=[];
  for(let row=0;row<6;row++){
    const count=10+4*row,r=18+2*row,span=2*Math.asin((7.2+2.25*row)/r);
    for(let i=0;i<count;i++){
      const angle=(i/(count-1)-.5)*span;
      seats.push([22+r*Math.sin(angle),5.6+1.66*row-r*(1-Math.cos(angle))]);
    }
  }
  let occupied=0,fromCount=0,seatStart=0;
  function filter(all){
    fromCount=occupied;
    occupied=orders.filter(n=>all||n>=10).reduce((sum,n)=>sum+n,0);
    seatStart=performance.now();
    report(1,occupied?'results':'empty',occupied?occupied+' tickets':'No matching orders',
      occupied?orders.length+' orders · One dot per ticket in a 120-seat house':'No group ordered 10 or more tickets. Try All orders.');
    wake();
  }
  wire($('#party-size'),i=>{if(Boolean(i)!==Boolean(occupied))filter(i)});
  function house(ctx,now,still){
    // Keep the faint lattice in the wings. Its positions give way to
    // the curved seating grid across the floor of the theater.
    ctx.clearRect(-.5,-.5,45,15);
    for(let x=0;x<45;x++)for(let y=0;y<15;y++){
      if(y<3||Math.abs(x-22)>Math.min(20,8+y*1.6))dot(ctx,x,y,tokens['chart.grid'],.132);
    }
    const t=still?2:(now-seatStart)/1000;
    // The house lights fall across the stage, then the reserved rows.
    for(let x=-7;x<=7;x++)for(let y=0;y<3;y++){
      if(Math.abs(x)>6-y)continue;
      dot(ctx,22+x,y,y===2?ink:Math.abs(x)<2?amber:orange);
    }
    for(let side of [-1,1])for(let x=0;x<7;x++)for(let y=0;y<6;y++){
      if(x+y>6||y>3)continue;
      dot(ctx,22+side*(9+x),y,['#c33c19',orange,'#ff9147'][x%3]);
    }
    seats.forEach(([x,y],i)=>{
      const rank=(i*43)%120;
      const a=rank<fromCount,b=rank<occupied;
      const fill=mix(+a,+b,ease((t-.05-y*.053)/.38));
      const light=still?0:Math.max(0,1-Math.abs(y-t*15)/2.8);
      dot(ctx,x,y,fill>.45?orange:light>.4?'#969b96':'#c7cac4',.304+.12*fill+.045*light);
    });
    return t<1.25;
  }

  // The two bridge leaves stay apart while the saved count is the only
  // available reading. A transfer crosses only after the feed responds.
  const retry=$('#retry-feed');
  let linked=false,connecting=false,bridgeStart=0,successAt=0,checks=0;
  function retryFeed(){
    if(connecting)return;
    connecting=true;bridgeStart=performance.now();
    busy(retry,true);retry.textContent='Checking…';
    report(2,'pending',linked?'251 orders':'248 orders',(linked?'Checking':'Reconnecting')+' · Last verified '+clock(linked?333+checks:330));
    wake();
    setTimeout(()=>{
      connecting=false;linked=true;successAt=performance.now();checks++;
      busy(retry,false);retry.textContent='Refresh';
      report(2,'ready','251 orders',(checks===1?'3 new orders':'No new orders')+' · Verified at '+clock(333+checks));
      wake();
    },1450);
  }
  retry.onclick=retryFeed;
  report(2,'failed','248 orders','Update failed · Showing the 5:30 PM count');
  function bridge(ctx,now,still){
    field(ctx);
    const t=(now-bridgeStart)/1000,after=(now-successAt)/1000;
    const lift=linked?0:connecting&&!still?1-ease(t/1.4)*.9:1;
    // Stone abutments, paired towers, suspension cables and a split deck.
    for(const side of [-1,1]){
      for(let x=0;x<=21;x++){
        const col=22+x*side;
        if(x>=9){
          dot(ctx,col,9,ink);
          if(x>=17)dot(ctx,col,10,'#828781');
          if(x>=10){
            const high=Math.round(1+6*(1-(1-(x-10)/11)**2));
            dot(ctx,col,high,orange);
            if(x%3===0)for(let y=high+1;y<9;y++)dot(ctx,col,y,'#adb0ab',.29);
          }
        }else if(x>0){
          const angle=lift*.82;
          dot(ctx,22+side*(9-(9-x)*Math.cos(angle)),9-(9-x)*Math.sin(angle),x<3?amber:orange);
        }
      }
      for(let y=1;y<=12;y++)for(const x of [9,10]){
        dot(ctx,22+x*side,y,y===1?orange:x===9?ink:'#505451');
      }
      for(let x=8;x<=11;x++)dot(ctx,22+x*side,12,ink);
    }
    if(linked)dot(ctx,22,9,orange);
    for(let x=0;x<45;x++){
      if(x%9<6)dot(ctx,x,13,'#8eaaa9',.34);
      if((x+4)%11<7)dot(ctx,x,14,'#bed0cd',.29);
    }
    if(connecting&&!still&&!linked){
      const front=Math.floor(ease(t/.95)*9);
      for(let i=0;i<3;i++)dot(ctx,2+front-i,8,amber);
    }
    if(linked&&!still&&after<1.25){
      const front=Math.round(mix(3,44,ease(after/1.18)));
      for(let i=0;i<3;i++)if(front-i>0)dot(ctx,front-i,8,i?orange:amber);
    }
    return connecting||(linked&&after<1.3);
  }

  // The dial shows the simulated wall clock. One lit minute mark equals
  // one minute since the last verified snapshot, capped at a full hour.
  const advance=$('#advance-clock'),refresh=$('#refresh-feed');
  let minutes=360,verified=342,ageStart=0,priorMinutes=minutes,priorAge=0,checking=false;
  function clock(value){
    return (Math.floor(value/60)%12||12)+':'+String(value%60).padStart(2,'0')+(value%1440<720?' PM':' AM');
  }
  function readAge(){
    const elapsed=minutes-verified,stale=elapsed>15;
    report(3,checking?'pending':stale?'stale':'fresh',elapsed?elapsed+' min old':'Just verified',
      (checking?'Checking…':stale?'Stale':'Current')+' · Verified '+clock(verified)+' · Now '+clock(minutes));
    advance.disabled=checking||elapsed>=60;
    refresh.disabled=!elapsed;
    wake();
  }
  advance.onclick=()=>{
    priorMinutes=minutes;priorAge=minutes-verified;
    minutes+=5;ageStart=performance.now();
    readAge();
  };
  refresh.onclick=()=>{
    if(checking)return;
    checking=true;busy(refresh,true);readAge();
    setTimeout(()=>{
      priorMinutes=minutes;priorAge=minutes-verified;
      verified=minutes;checking=false;ageStart=performance.now();
      const returnFocus=document.activeElement===refresh;
      busy(refresh,false);readAge();
      if(returnFocus)advance.focus({preventScroll:true});
    },950);
  };
  function skyline(ctx,now,still){
    field(ctx,true);
    const t=still?1:ease((now-ageStart)/1020);
    const time=mix(priorMinutes,minutes,t);
    const elapsed=Math.min(60,mix(priorAge,minutes-verified,t));
    const warm=minutes-verified>15;
    for(let x=0;x<45;x++){
      const d=Math.abs(x-22);
      if(d<8)continue;
      const roof=[12,11,9,9,10,7,5,7,9,10,8,8,9,11,12][d-8]+(x<22?0:Math.round(Math.cos(x*.9)*2));
      for(let y=roof;y<=14;y++){
        const lit=(x*11+y*7+x*y)%13<3&&y>roof;
        dot(ctx,x,y,lit?(warm?amber:cream):x%6<3?'#566466':'#414e51',lit?.39:.426);
      }
    }
    for(let i=0;i<60;i++){
      const a=i*tau/60,lag=(time%60-i+60)%60;
      const recent=lag<elapsed;
      dot(ctx,22+6.85*Math.sin(a),7-6.85*Math.cos(a),recent?(warm?'#ff782c':cream):i%5===0?'#ecf1eb':'#748084',recent?.309:i%5===0?.297:.167);
    }
    // Hands share one center. Distinct lengths preserve the time at rest.
    for(const [period,length,color] of [[720,3,cream],[60,5,tokens['night.ink']]]){
      const a=time*tau/period;
      for(let i=1;i<=length;i++)dot(ctx,22+i*Math.sin(a),7-i*Math.cos(a),color,.415);
    }
    dot(ctx,22,7,orange,.47);
    return t<1;
  }

  // Start a request once on first view. Leaving this panel or scrolling
  // away suspends paint. A returning card immediately reads current state.
  const scenes=[ticket,house,bridge,skyline],visible=new Set();
  // Initialize text even when a screen reader reaches a card offscreen.
  readInitial();
  function readInitial(){
    report(0,'loading','0 of 3 reports','Reading check-ins for the 5 PM show…');
    report(1,'empty','No matching orders','No group ordered 10 or more tickets. Try All orders.');
    report(3,'stale','18 min old','Stale · Verified 5:42 PM · Now 6:00 PM');
  }
  let started=false,frame=0,lastPaint=0;
  function paint(now){
    frame=0;
    if(panel.hidden||document.hidden)return;
    if(now-lastPaint<30&&!motionPref.matches){wake();return}
    lastPaint=now;
    let moving=false;
    for(const i of visible)if(scenes[i](contexts[i],now,motionPref.matches))moving=true;
    if(moving&&!motionPref.matches)wake();
  }
  function wake(){
    if(!frame&&visible.size&&!panel.hidden&&!document.hidden)frame=requestAnimationFrame(paint);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const i=canvases.indexOf(entry.target);
      if(entry.isIntersecting){
        visible.add(i);
        if(!started&&i===0){started=true;if(!loadStart)load(night)}
        if(i===1&&!seatStart)filter(false);
        if(i===3&&!ageStart){ageStart=performance.now();readAge()}
      }else visible.delete(i);
    }
    wake();
  });
  canvases.forEach(el=>observer.observe(el));
  motionPref.addEventListener('change',wake);
  document.addEventListener('visibilitychange',wake);
})();
