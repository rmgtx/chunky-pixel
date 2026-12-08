// One shared pair, three questions. Every mark keeps its final position.
// A short wave of light follows only the surplus on the larger side.
(()=>{
  const root=$('#compare'),find=sel=>root.querySelector(sel);
  const picks=[find('#pair-a'),find('#pair-b')];
  const label=s=>s.day+' · '+s.time;
  const rate=s=>100*s.arrived/s.eligible;
  const col={ink:tokens['chart.ink'],accent:tokens['chart.accent'],quiet:'#cfd1cb',
    paper:tokens['night.ink'],dim:'#506064',glow:tokens['chart.highlight']};
  const names=['45+ early','30–45 early','15–30 early','0–15 early','0–15 after','15–30 after','30+ after'];
  const intervals=['over 45 minutes before showtime','30–45 minutes before showtime','15–30 minutes before showtime',
    'in the last 15 minutes before showtime','in the first 15 minutes after showtime','15–30 minutes after showtime','at least 30 minutes after showtime'];
  const bins=names.map(name=>{
    const row=document.createElement('div');
    row.className='pair-bin';
    row.innerHTML='<strong></strong><canvas width="450" height="120" aria-hidden="true"></canvas><span>'+name+'</span><canvas width="450" height="120" aria-hidden="true"></canvas><strong></strong>';
    find('#pair-bins').append(row);
    return row;
  });
  // The two shapes are fixed across all twelve performances. The number
  // of positions is independent of the largest value in the selected pair.
  const seats=Array.from({length:20},(_,row)=>{
    const n=29+2*row,r=(n+4)/2;
    return Array.from({length:n},(_,i)=>{
      const a=2*(i+.5+Math.floor(i*5/n))/(n+4)-1;
      return [31.5+r*Math.sin(a),r*Math.cos(a)-8];
    });
  }).flat();
  const ring=[40,33,27].flatMap((n,lane)=>Array.from({length:n},(_,i)=>{
    const angle=(i+.5)/n,r=11.8-1.9*lane;
    return {x:13+r*Math.sin(angle*Math.PI*2),y:13-r*Math.cos(angle*Math.PI*2),angle};
  })).sort((a,b)=>a.angle-b.angle);
  function art(canvas,w){
    const ctx=canvas.getContext('2d'),scale=canvas.width/w;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,w,canvas.height/scale);
    return (x,y,r,color)=>{
      ctx.fillStyle=color;
      ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    };
  }
  const light=(t,f)=>Math.max(0,1-Math.abs(t-f*.78-.22)/.22);
  function fill(draw,x,y,i,count,other,step,t,dark=false){
    const extra=i>=other&&i<count;
    const pulse=extra?light(t,(i-other)/Math.max(1,count-other-1)):0;
    const color=i>=count?(dark?col.dim:col.quiet):extra?(pulse>.55?col.glow:col.accent):(dark?col.paper:col.ink);
    draw(x,y,step*(i>=count?.244:.405+pulse*.073),color);
  }
  const charts=[
    {el:find('.pair-house'),draw(t,[a,b]){
      const draw=art(this.el.querySelector('canvas'),63);
      const max=Math.max(a.arrived,b.arrived),min=Math.min(a.arrived,b.arrived);
      seats.forEach(([x,y],i)=>fill(draw,x,y,i,max,min,1,t));
    }},
    {el:find('.pair-rate'),draw(t,pair){
      const totals=pair.map(show=>Math.round(rate(show)));
      this.el.querySelectorAll('canvas').forEach((canvas,k)=>{
        const draw=art(canvas,26);
        ring.forEach(({x,y},i)=>fill(draw,x,y,i,totals[k],totals[1-k],1.82,t,true));
      });
    }},
    {el:find('.pair-times'),draw(t,pair){
      bins.forEach((row,j)=>{
        const totals=pair.map(show=>Math.round(show.intervals[j]/5));
        row.querySelectorAll('canvas').forEach((canvas,k)=>{
          const draw=art(canvas,15);
          for(let i=0;i<60;i++){
            const col=Math.floor(i/4);
            fill(draw,(k?col:14-col)+.5,3.5-i%4,i,totals[k],totals[1-k],1,t-.067*j);
          }
        });
      });
    }}
  ];
  let pair,frame=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function step(now){
    frame=0;
    if(root.hidden||document.hidden)return;
    let more=false;
    for(const scene of charts){
      if(!scene.visible||scene.done)continue;
      scene.start??=now;
      const t=reduced.matches?2:(now-scene.start)/1150;
      scene.draw(t,pair);
      if(t>=1.66)scene.done=true;
      else more=true;
    }
    if(more)wake();
  }
  function wake(){if(!frame&&!root.hidden&&!document.hidden)frame=requestAnimationFrame(step)}
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const scene=charts.find(c=>c.el===entry.target);
      scene.visible=entry.isIntersecting;
    }
    wake();
  });
  charts.forEach(scene=>observer.observe(scene.el));
  reduced.addEventListener('change',wake);
  document.addEventListener('visibilitychange',wake);
  function lead(id,diff,unit,detail){
    const el=find('#pair-'+id);
    el.innerHTML='<strong></strong><span><span></span><small></small></span>';
    el.querySelector('strong').textContent=diff;
    el.querySelector('span span').textContent=unit;
    el.querySelector('small').textContent=detail;
  }
  function change(){
    pair=picks.map(select=>venueShows[select.selectedIndex]);
    const [a,b]=pair;
    picks.forEach((select,i)=>{
      for(const option of select.options)option.disabled=option.index===picks[1-i].selectedIndex;
      select.dispatchEvent(new Event('cp-sync'));
    });
    const count=a.arrived-b.arrived,points=rate(a)-rate(b);
    const winner=diff=>diff===0?'Both shows':label(diff>0?a:b);
    lead('count',Math.abs(count),count?'more check-ins':'difference in check-ins',winner(count));
    lead('turnout',Math.abs(points).toFixed(1),points?'percentage points higher':'percentage point gap',winner(points));
    for(const [k,scene] of charts.slice(0,2).entries()){
      const values=scene.el.querySelector('.pair-values');
      values.replaceChildren();
      for(const show of pair){
        const div=document.createElement('div');
        div.innerHTML='<span></span><strong></strong>';
        div.firstChild.textContent=label(show);
        div.lastChild.textContent=show.arrived+(k?' of '+show.eligible:' of '+show.capacity);
        values.append(div);
      }
    }
    find('.pair-rate .pair-art').querySelectorAll('strong').forEach((el,k)=>el.textContent=rate(pair[k]).toFixed(1)+'%');
    find('.pair-axis').querySelectorAll('strong').forEach((el,k)=>el.textContent=label(pair[k]));
    const gaps=a.intervals.map((v,i)=>v-b.intervals[i]);
    const peak=gaps.reduce((best,n,i)=>Math.abs(n)>Math.abs(gaps[best])?i:best,0);
    lead('peak',Math.abs(gaps[peak]),'more arrivals',winner(gaps[peak]));
    find('#pair-where').textContent='The largest gap was '+intervals[peak]+'.';
    bins.forEach((row,i)=>{
      row.firstChild.textContent=a.intervals[i];
      row.lastChild.textContent=b.intervals[i];
      row.toggleAttribute('data-peak',i===peak);
    });
    find('.pair-live').textContent=(count?winner(count)+' led by '+Math.abs(count)+' check-ins. ':'Both shows had '+a.arrived+' check-ins. ')+winner(points)+' led by '+Math.abs(points).toFixed(1)+' percentage points of turnout.';
    charts.forEach(scene=>{scene.start=null;scene.done=false});
    wake();
  }
  picks.forEach((select,k)=>{
    for(const show of venueShows)select.add(new Option(label(show),show.id));
    select.selectedIndex=k?6:1;
    select.onchange=change;
  });
  find('#pair-swap').onclick=()=>{
    const [a,b]=picks.map(s=>s.selectedIndex);
    picks[0].selectedIndex=b;picks[1].selectedIndex=a;
    change();
  };
  change();
})();
