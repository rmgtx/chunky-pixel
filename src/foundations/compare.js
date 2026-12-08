// The final values and every occupied position are visible immediately.
// Matched counts settle together. Only the larger crowd extends past them.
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
  bins[4].insertAdjacentHTML('beforebegin','<div class="pair-zero">Showtime</div>');
  // The two shapes are fixed across all twelve performances. The number
  // of positions is independent of the largest value in the selected pair.
  const seats=Array.from({length:20},(_,row)=>{
    const n=29+2*row,r=(n+4)/2;
    return Array.from({length:n},(_,i)=>{
      const a=2*(i+.5+Math.floor(i*5/n))/(n+4)-1;
      const dx=Math.sin(a),dy=Math.cos(a);
      return {x:31.5+r*dx,y:r*dy-8,dx,dy,angle:Math.abs(a),row};
    }).sort((a,b)=>a.angle-b.angle);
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
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{const p=clamp(n);return p*p*(3-2*p)};
  // A reserved position is already legible before it takes its place.
  // One short lift along the local axis, then a spring into the final seat.
  function arrive(draw,x,y,dx,dy,age,extra){
    const p=clamp(age/430),drop=ease(p/.61),land=ease((p-.61)/.39);
    const lift=.24*Math.sin(Math.PI*drop);
    // Leave the neighboring positions clear even at maximum lift.
    const radius=.32+.131*drop-.046*land-.65*lift;
    const color=p===0?(extra?'#f68757':'#858882'):extra?(p<.62?col.glow:col.accent):col.ink;
    draw(x-dx*lift,y-dy*lift,radius,color);
  }
  const charts=[
    {el:find('.pair-house'),plot:find('.pair-house .pair-art'),duration:3200,draw(ms,[a,b]){
      const draw=art(this.plot.querySelector('canvas'),63);
      const max=Math.max(a.arrived,b.arrived),min=Math.min(a.arrived,b.arrived);
      const last=seats[min-1].row;
      seats.forEach(({x,y,dx,dy,row,angle},i)=>{
        if(i>=max)return draw(x,y,.20,col.quiet);
        const extra=i>=min;
        // Read the smaller audience from the front row to the back.
        // Then let the additional seats fan out over the same aisles.
        const delay=extra
          ? 1560+1100*(i-min)/Math.max(1,max-min-1)
          : 900*row/Math.max(1,last)+210*angle;
        arrive(draw,x,y,dx,dy,ms-delay,extra);
      });
    }},
    {el:find('.pair-rate'),plot:find('.pair-rate .pair-art'),duration:1910,draw(ms,pair){
      const totals=pair.map(show=>Math.round(rate(show)));
      this.plot.querySelectorAll('canvas').forEach((canvas,k)=>{
        const draw=art(canvas,26);
        ring.forEach(({x,y},i)=>{
          const count=totals[k],other=totals[1-k];
          const extra=i>=other&&i<count;
          const f=(i-other)/Math.max(1,count-other-1);
          const pulse=extra?Math.max(0,1-Math.abs(ms/1150-f*.78-.22)/.22):0;
          const color=i>=count?col.dim:extra?(pulse>.55?col.glow:col.accent):col.paper;
          draw(x,y,1.82*(i>=count?.244:.405+pulse*.073),color);
        });
      });
    }},
    {el:find('.pair-times'),plot:find('.pair-mirror'),duration:3600,draw(ms,pair){
      bins.forEach((row,j)=>{
        const totals=pair.map(show=>Math.round(show.intervals[j]/5));
        const common=Math.min(...totals),extraCount=Math.abs(totals[0]-totals[1]);
        const peak=row.hasAttribute('data-peak');
        row.querySelectorAll('canvas').forEach((canvas,k)=>{
          const draw=art(canvas,15);
          for(let i=0;i<60;i++){
            const column=Math.floor(i/4),x=(k?column:14-column)+.5,y=3.5-i%4;
            if(i>=totals[k]){draw(x,y,.194,col.quiet);continue}
            // Equal positions leave the middle together in each time
            // window. Read the unmatched ends, saving the largest for last.
            const extra=i>=common;
            const delay=extra
              ? (peak?2570:1550+105*j)+(peak?550:230)*(i-common)/Math.max(1,extraCount-1)
              : 195*j+34*column+14*(i%4);
            arrive(draw,x,y,k?1:-1,0,ms-delay,extra);
          }
        });
      });
    }}
  ];
  let pair,frame=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function arm(scene){
    scene.start=null;scene.done=false;
    // The chart can enter by a sliver at the fold. Paint immediately,
    // but wait for enough of it to be visible to tell the story.
    if(!root.hidden)scene.draw(reduced.matches?scene.duration:0,pair);
    scene.done=reduced.matches&&!root.hidden;
  }
  function step(now){
    frame=0;
    if(root.hidden||document.hidden)return;
    let more=false;
    for(const scene of charts){
      if(scene.done||(!scene.visible&&!reduced.matches))continue;
      scene.start??=now;
      const ms=reduced.matches?scene.duration:Math.min(scene.duration,now-scene.start);
      scene.draw(ms,pair);
      if(ms===scene.duration)scene.done=true;
      else more=true;
    }
    if(more)wake();
  }
  function wake(){if(!frame&&!root.hidden&&!document.hidden)frame=requestAnimationFrame(step)}
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const scene=charts.find(c=>c.plot===entry.target);
      scene.visible=entry.intersectionRatio>=.4;
    }
    wake();
  },{threshold:[0,.4]});
  charts.forEach(scene=>observer.observe(scene.plot));
  new MutationObserver(()=>{
    if(!root.hidden){
      arm(charts[0]);arm(charts[2]);
      if(!charts[1].done)arm(charts[1]);
      wake();
    }
  }).observe(root,{attributes:true,attributeFilter:['hidden']});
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
    const low=Math.min(a.arrived,b.arrived),high=Math.max(a.arrived,b.arrived);
    find('.pair-sum').innerHTML=count
      ? '<span>'+low+'</span> + <span>'+Math.abs(count)+' extra</span> = '+high
      : low+' at each show';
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
      row.firstChild.toggleAttribute('data-lead',gaps[i]>0);
      row.lastChild.toggleAttribute('data-lead',gaps[i]<0);
    });
    find('.pair-live').textContent=(count?winner(count)+' led by '+Math.abs(count)+' check-ins. ':'Both shows had '+a.arrived+' check-ins. ')+winner(points)+' led by '+Math.abs(points).toFixed(1)+' percentage points of turnout.';
    charts.forEach(arm);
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
