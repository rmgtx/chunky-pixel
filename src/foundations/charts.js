// Three independent sample domains. Each selection updates all views of that sample.
(()=>{
  const sources={
    shows:{choices:['5 PM','6 PM','7 PM'],index:1},
    traffic:{choices:['Search','Referrals','Direct'],values:[500,300,200],index:0},
    solar:{choices:['Lisbon','Austin','Kyoto'],values:[64,52,39],index:0}
  };
  const fmt=n=>n.toLocaleString('en-US');
  const rate=s=>100*s.arrived/s.eligible;
  const maxBy=(rows,get)=>rows.reduce((a,b)=>get(b)>get(a)?b:a);
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const isoDays=venueShows[0].bookings.map((_,i)=>new Date(Date.UTC(2025,10,13+i)).toISOString().slice(0,10));
  const dates=isoDays.map(date=>new Date(date)
    .toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}));
  const times=sources.shows.choices;
  const nights=[...new Set(venueShows.map(s=>s.day))];
  const series=times.map(time=>{
    const shows=venueShows.filter(s=>s.time===time);
    const daily=dates.map((_,i)=>sum(shows.map(s=>s.bookings[i])));
    let total=0;
    const cumulative=daily.map(n=>total+=n);
    return {time,shows,daily,cumulative,total,peak:daily.indexOf(Math.max(...daily)),
      busy:maxBy(shows,s=>s.arrived),best:maxBy(shows,rate),rush:maxBy(shows,s=>s.intervals[3]),
      orders:maxBy(shows,s=>s.orders)};
  });
  const cards=[
    ['area','Booking pace','Area','shows',true],
    ['heatmap','Final 15 minutes','Heatmap','shows'],
    ['line','Daily bookings','Line','shows',true],
    ['bar','Check-ins by night','Bar','shows'],
    ['map','Solar output by site','Map','solar'],
    ['scatter','Tickets vs. check-ins','Scatter','shows'],
    ['crosstab','Turnout by show','Crosstab','shows'],
    ['bubble','Order size and volume','Bubble','shows',true],
    ['pie','Share of visits','Pie','traffic'],
    ['treemap','Traffic by source','Treemap','traffic']
  ];
  function describe({type,source}){
    const {index:i,choices,values}=sources[source];
    if(source!=='shows'){
      const site=source==='solar',value=values[i];
      return {stat:site?[value+' kWh',choices[i]+' · daily output','Selected site in orange']:
          [value/10+'%',choices[i]+' · '+value+' of 1,000 visits','One dot = 5 visits'],
        note:site?'The line connects the site name to its location. The marker identifies the selected site. Read the energy output below.':
          'The highlight follows the selected source through its share of 1,000 visits. Both charts use the same 200 dots.',
        head:site?['Site','Daily output (kWh)']:['Source','Visits','Share'],
        rows:choices.map((name,k)=>site?[name,values[k]]:[name,values[k],values[k]/10+'%'])};
    }
    const {shows,time,peak,daily,cumulative,total,busy,best,rush,orders}=series[i];
    switch(type){
      case 'line':case 'area':{
        const line=type==='line';
        return {stat:line?[daily[peak],'tickets on '+dates[peak],'Peak day · Four '+time+' shows']:
          [fmt(total),'tickets across four '+time+' shows','Drag or tap to change the date'],
          note:(line?'Follow the 32 daily counts from left to right. Orange marks the busiest booking day.':
            'Whole rows show the shape of the running total. The table gives exact daily values. Orange shows bookings after the chosen date. Drag, tap or use the arrow keys to move the date. Escape returns to Dec 7.')+' All four '+time+' shows combined.',
          head:['Booking day','Daily','To date'],rows:dates.map((date,k)=>[date,daily[k],fmt(cumulative[k])])};
      }
      case 'bar':return {stat:[busy.arrived,'check-ins · '+busy.day+' at '+time,'Busiest night · One dot ≈ 10 people'],
        note:'All four columns have room for 960 people. The highlight picks out the busiest night above the quietest night’s count.',
        head:['Night','Check-ins','Capacity'],rows:shows.map(s=>[s.day,s.arrived,s.capacity])};
      case 'scatter':return {stat:[busy.arrived,'of '+busy.eligible+' tickets scanned','Most check-ins · '+busy.day+' at '+time],
        note:'Each point is one performance. Read eligible tickets horizontally and check-ins vertically. Orange picks out the four '+time+' shows in order of ticket count.',
        head:['Show','Eligible','Check-ins'],rows:venueShows.map(s=>[s.day+' '+s.time,s.eligible,s.arrived])};
      case 'crosstab':return {stat:[rate(best).toFixed(1)+'%','best turnout · '+best.day+' at '+time,best.arrived+' of '+best.eligible+' eligible tickets'],
        note:'Each cell divides check-ins by eligible tickets. A full row of ten dots means 100%. The tinted column follows the chosen showtime.',
        head:['Show','In','Eligible','Turnout'],rows:venueShows.map(s=>[s.day+' '+s.time,s.arrived,s.eligible,rate(s).toFixed(1)+'%'])};
      case 'heatmap':return {stat:[rush.intervals[3],'arrivals · '+rush.day+' at '+time,'Busiest final 15 minutes at '+time],
        note:'First scans in the 15 minutes before each show. Each dot is about 20 arrivals. Darker orange means busier. Black dots mark the lead over the next busiest night at the selected hour.',
        head:['Night',...times],rows:nights.map(day=>[day,...venueShows.filter(s=>s.day===day).map(s=>s.intervals[3])])};
      case 'bubble':return {stat:[orders.orders,'orders · '+orders.day+' at '+time,'Area = orders · Height = tickets per order'],
        note:'Bubble area shows order volume, with roughly four orders per dot. Height shows average tickets per order. Orange marks the night with the most orders.',
        head:['Night','Orders','Tickets','Average'],rows:shows.map(s=>[s.day,s.orders,s.issued,(s.issued/s.orders).toFixed(2)])};
    }
  }

  // Show the complete dataset from the first frame. Each card keeps the same
  // scale across showtimes and settles to its reduced-motion rendering.
  function render(card,t){
    const {type,source,ctx,night}=card,index=sources[source].index;
    ctx.setTransform(3,0,0,3,0,0);ctx.clearRect(0,0,400,208);
    if(source!=='shows')return atlasArt(type,ctx,t,index);
    if(type==='heatmap')return drawArrivalHeat(ctx,t,index,venueShows);
    const {shows,daily,peak,busy,orders,time}=series[index];
    const trace=tokens[night?'night.grid':'chart.grid'],sub=tokens[night?'night.sub':'color.sub'];
    const fg=night?tokens['night.ink']:ink,glow=tokens['chart.highlight'];
    function dot(x,y,r,color){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    }
    function label(text,x,y,color=sub,align='center',size=14,bold=false){
      ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
      ctx.font=(bold?'600 ':'500 ')+size+'px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(text,x,y);
    }
    const light=f=>Math.max(0,1-Math.abs(t*1.42-.21-f)/.21);
    const clear=(px,py,r,other)=>(px-other.px)**2+(py-other.py)**2>=(r+other.r+.85)**2;
    function lattice(left,top,dx,dy,w,h,occupied){
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){
        const px=left+x*dx,py=top+y*dy;
        if(occupied.every(m=>clear(px,py,1.45,m)))dot(px,py,1.45,trace);
      }
    }
    if(type==='line'){
      const values=daily,top=300;
      const x=k=>43+k*11.2,y=value=>171-150*value/top;
      for(const v of [0,top/2,top])label(fmt(v),34,y(v),sub,'right',13);
      for(const k of [0,10,20,31])label(dates[k],x(k),195,sub,k===0?'left':k===31?'right':'center',13);
      // Reserve the largest animated footprint of each reading. Short
      // segments need no connector. Keep the trace grid out of those gaps.
      const marks=values.map((v,k)=>({px:x(k),py:y(v),r:k===peak?5.95:4.65,k}));
      const joins=[];
      for(let k=1;k<marks.length;k++){
        const a=marks[k-1],b=marks[k],dx=b.px-a.px,dy=b.py-a.py;
        const len=Math.hypot(dx,dy),r=1.65;
        const available=len-a.r-b.r-2*(r+1.1);
        const n=1+Math.floor(available/5.2);
        for(let j=0;j<n;j++){
          const u=(a.r+r+1.1+(n===1?available/2:j*available/(n-1)))/len;
          const px=a.px+dx*u,py=a.py+dy*u;
          if(joins.every(m=>clear(px,py,r,m)))joins.push({px,py,r,k:k-1+u});
        }
      }
      const occupied=marks.concat(joins);
      for(let col=0;col<32;col++)for(let row=0;row<16;row++){
        const px=x(col),py=21+10*row;
        const labelCenter=x(peak)+(peak<2?25:0);
        if(Math.abs(px-labelCenter)<16&&Math.abs(py-y(values[peak])+16)<10)continue;
        if(occupied.every(m=>clear(px,py,1.45,m)))dot(px,py,1.45,trace);
      }
      for(const m of joins)dot(m.px,m.py,m.r,light(m.k/31)>.45?glow:sub);
      for(const {px,py,r,k} of marks){
        const pulse=light(k/31);
        dot(px,py,r-.38*(1-pulse),k===peak?orange:pulse>.38?glow:fg);
        if(k===peak)label(values[k],px+(k<2?13:0),py-16,fg,k<2?'left':'center',14,true);
      }
    }else if(type==='bar'){
      const base=Math.round(Math.min(...shows.map(s=>s.arrived))/10);
      shows.forEach((s,k)=>{
        const x=50+100*k,n=Math.round(s.arrived/10),hot=s===busy;
        for(let j=0;j<96;j++){
          const pulse=hot&&j>=base&&j<n?light((j-base)/Math.max(1,n-base-1)):0;
          dot(x+((j%8)-3.5)*10.6,167-Math.floor(j/8)*11.5,
            j<n?4.44+.6*pulse:1.8,j>=n?trace:hot?pulse>.4?glow:orange:ink);
        }
        label(s.arrived,x,13,hot?tokens['color.link-hover']:fg,'center',16,true);
        label(s.day,x,194,sub);
      });
    }else if(type==='scatter'){
      const X=n=>44+(n-400)*.68,Y=n=>159-(n-250)*.36;
      // Reserve every observation's outer halo before drawing the guides.
      // A change in paint order must never put a guide through another show.
      const marks=venueShows.map(s=>({px:X(s.eligible),py:Y(s.arrived),r:s.time===time?8:5.9}));
      const guides=[];
      function guide(px,py){
        if(marks.every(m=>clear(px,py,1.35,m)))guides.push({px,py,r:1.35});
      }
      const bx=X(busy.eligible),by=Y(busy.arrived);
      for(let a=bx-12;a>=44;a-=6)guide(a,by);
      for(let a=by+12;a<=159;a+=6)guide(bx,a);
      lattice(44,33,11.333,10.5,31,13,marks.concat(guides));
      for(const {px,py,r} of guides)dot(px,py,r,orange);
      label('Check-ins',44,12,sub,'left',13);
      for(const n of [250,425,600])label(n,34,Y(n),sub,'right',13);
      for(const n of [400,650,900])label(n,X(n),176,sub,'center',13);
      label('Eligible tickets',214,196,sub,'center',13);
      const sorted=[...shows].sort((a,b)=>a.eligible-b.eligible);
      for(const s of [...venueShows.filter(s=>s.time!==time),...sorted]){
        const sel=s.time===time,x=X(s.eligible),y=Y(s.arrived);
        const pulse=sel?light(sorted.indexOf(s)/3):0;
        dot(x,y,sel?8:5.9,'white');dot(x,y,sel?6.7+pulse:4.7,sel?pulse>.4?glow:orange:'#687674');
        if(s===busy)dot(x,y,2.4,ink);
      }
    }else if(type==='bubble'){
      const y=v=>105-(v-4)*146;
      label('Tickets per order',38,11,sub,'left',13);
      // Reserve the largest pulse, including the tight innermost turn
      // of each sunflower. Use the same packing density for every night.
      const pitch=5.04,radius=3.42,lift=.24;
      const bubbles=shows.map((s,k)=>({
        px:80+90*k,py:y(s.issued/s.orders),s,
        r:Math.sqrt(Math.round(s.orders/4)-.5)*pitch+radius+lift
      }));
      lattice(39,32,11,146/14,33,15,bubbles);
      for(const n of [3.5,4,4.5])label(n.toFixed(1),29,y(n),sub,'right',13);
      for(const {px,py,s} of bubbles){
        const units=s.orders/4,hot=s===orders;
        for(let j=0;j<Math.round(units);j++){
          const r=Math.sqrt(j+.5)*pitch,a=j*2.3999632297;
          const pulse=hot?light(Math.sqrt((j+.5)/units)):0;
          dot(px+Math.sin(a)*r,py+Math.cos(a)*r,radius+pulse*lift,hot?pulse>.4?glow:orange:fg);
        }
        label(s.day,px,193,sub);
      }
    }
  }

  function cross(card){
    const {index}=sources.shows;
    const rows=nights.map(day=>{
      const cells=times.map((time,k)=>{
        const s=venueShows.find(s=>s.day===day&&s.time===time);
        const color=k===index?orange:ink;
        const marks=Array.from({length:10},(_,j)=>'<circle cx="'+(j*10+5)+'" cy="5" r="4" fill="'+
          (j<Math.round(rate(s)/10)?color:'#d5d7d1')+'"/>').join('');
        return '<td'+(k===index?' data-spot':'')+(s===series[index].best?' data-peak':'')+'>'+rate(s).toFixed(1)+
          '%<svg viewBox="0 0 100 10" aria-hidden="true">'+marks+'</svg></td>';
      });
      return '<tr><th scope="row">'+day+'</th>'+cells.join('')+'</tr>';
    });
    card.plot.innerHTML='<table class="atlas-cross" aria-label="Turnout by night and time"><thead><tr><th scope="col">Night</th>'+
      times.map((time,k)=>'<th scope="col"'+(k===index?' data-spot':'')+'>'+time+'</th>').join('')+
      '</tr></thead><tbody>'+rows.join('')+'</tbody></table>';
  }

  const detail=$('#atlas-detail');
  function open(title,description,head,rows){
    $('#atlas-title').textContent=title;
    $('#atlas-body').innerHTML='<p>'+description+'</p><table aria-label="'+title+'"><thead><tr>'+
      head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(([label,...cells])=>'<tr><th scope="row">'+label+'</th>'+cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+
      '</tbody></table>';
    detail.showModal();detail.scrollTop=0;
  }
  $('#atlas-about').onclick=()=>open('Research notes',
    '<a href="https://aclanthology.org/2026.findings-eacl.177.pdf#page=12" target="_blank" rel="noopener">DashboardQA, Table 8</a> counted 298 visuals on 112 curated Tableau Public dashboards. These ten chart types appeared most often in that sample. The last three tied.</p><p>A separate <a href="https://www.tableau.com/sites/default/files/2024-12/Analyzing_Dashboard_Design_in_the_Wild.pdf#page=8" target="_blank" rel="noopener">census of 25,620 dashboards</a> also found bars, lines, maps and tables common. Both studies cover Tableau Public. All examples here use fictional data.',
    ['Chart type','Instances'],[['Line',86],['Bar',79],['Area',31],['Scatter',30],['Map',25],['Crosstab',12],['Pie',9],['Bubble',7],['Heatmap',7],['Treemap',7]]);

  function update(card){
    const {index}=sources[card.source],{stat}=describe(card);
    choose(card.group,index);
    card.reading.innerHTML='<strong>'+stat[0]+'</strong><span>'+stat[1]+'<small>'+stat[2]+'</small></span>';
    if(card.type==='crosstab')cross(card);
    if(card.type==='area'){
      const max=Math.ceil(Math.max(...series.map(s=>s.total))/1000)*1000;
      const data=series[index].daily.map((count,i)=>({date:isoDays[i],count}));
      const options={unit:'tickets',data,max};
      if(card.pace)card.pace.update(options);
      else card.pace=mountBookingPace(card.plot,options);
      return;
    }
    card.start=null;card.done=false;
    if(card.duration&&card.visible&&!card.ready)render(card,1);
  }
  const views=cards.map(([type,title,kind,source,night])=>{
    const el=document.createElement('article');
    el.dataset.chart=type;el.setAttribute('aria-labelledby','atlas-'+type);
    if(night)el.className='atlas-night';
    const {index,choices}=sources[source];
    el.innerHTML='<div class="atlas-title"><h3 id="atlas-'+type+'">'+title+'</h3><span>'+kind+'</span></div>'+
      '<div class="atlas-plot">'+(type==='crosstab'||type==='area'?'':'<canvas width="1200" height="624" aria-hidden="true"></canvas>')+'</div>'+
      '<div class="atlas-reading"><div class="atlas-stat"></div></div>'+
      '<div class="atlas-actions"><div class="cp-segments cp-compact" role="group" aria-label="'+title+'">'+
      choices.map((label,k)=>'<button type="button" aria-pressed="'+(index===k)+'">'+label+'</button>').join('')+
      '</div><button class="cp-button cp-compact cp-ghost" type="button" aria-label="Data for '+title+'">Data</button></div>';
    $('#atlas-grid').append(el);
    const group=el.querySelector('.cp-segments'),plot=el.querySelector('.atlas-plot');
    const card={type,source,night,group,plot,reading:el.querySelector('.atlas-stat'),ctx:plot.querySelector('canvas')?.getContext('2d')};
    if(type==='heatmap')card.duration=3400;
    wire(group,k=>{
      if(sources[source].index===k)return;
      sources[source].index=k;
      $('#atlas-announcement').textContent=choices[k]+(source==='shows'?' selected for seven Ticket Desk charts.':
        source==='traffic'?' selected for both traffic charts.':' selected for the map.')+' '+describe(card).stat.join(' · ');
      for(const peer of views)if(peer.source===source)update(peer);
      wake();
    });
    el.querySelector('.cp-button').onclick=()=>{
      const {note,head,rows}=describe(card);
      open(title+(source==='shows'?' · '+times[sources.shows.index]:''),
        type==='area'?note+' <a href="../pace/index.html">Try your own data</a>':note,head,rows);
    };
    update(card);
    return card;
  });
  let frame=0;
  function wake(){
    if(!frame&&!document.hidden&&!$('#charts').hidden)frame=requestAnimationFrame(step);
  }
  function step(now){
    frame=0;
    if(document.hidden||$('#charts').hidden)return;
    for(const card of views){
      if(!card.ready||card.done)continue;
      card.start??=now;
      const t=motionPref.matches?1:Math.min(1,(now-card.start)/(card.duration||1350));
      if(card.ctx)render(card,t);
      else if(!motionPref.matches){
        card.plot.querySelectorAll('td[data-spot] svg').forEach((row,k)=>{
          row.querySelectorAll('circle[fill="'+orange+'"]').forEach((mark,j)=>{
            mark.animate([{fill:orange},{fill:tokens['chart.highlight']},{fill:orange}],{duration:340,delay:185*k+43*j});
          });
        });
      }
      card.done=!card.ctx||t===1;
      if(!card.done)wake();
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const card=views.find(c=>c.plot===entry.target);
      card.visible=entry.isIntersecting;
      card.ready=card.visible&&(!card.duration||entry.intersectionRatio>=.38);
      if(card.duration&&card.visible&&!card.ready&&!card.done){
        // A sliver at the fold deserves a complete still. Reserve the entrance
        // until the reader can see it. Scrolling away ends an active study.
        render(card,1);
        if(card.start!==null)card.done=true;
      }
    }
    wake();
  },{threshold:[0,.38]});
  const chartsPanel=$('#charts');
  new MutationObserver(()=>{
    if(!chartsPanel.hidden)return;
    for(const card of views)if(card.duration){
      card.start=null;card.done=false;card.ready=false;
    }
  }).observe(chartsPanel,{attributes:true,attributeFilter:['hidden']});
  for(const card of views)if(!card.pace)observer.observe(card.plot);
  motionPref.addEventListener('change',()=>{
    if(motionPref.matches)for(const animation of $('#atlas-grid').getAnimations({subtree:true}))animation.cancel();
    wake();
  });
  document.addEventListener('visibilitychange',wake);
})();
