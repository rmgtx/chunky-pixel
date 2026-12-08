// The seven columns never rescale. A single-window view uses the same
// fourteen positions in one line on small screens.
(()=>{
  const root=$('#show-grid'),panel=$('#grids'),body=$('#sg-rows'),axis=$('#sg-axis');
  const picker=$('#sg-window'),filter=$('#sg-filter'),compact=matchMedia('(max-width:875px)');
  const names=['45+','30–45','15–30','0–15','0–15','15–30','30+'];
  const windows=['Over 45 min before showtime','30–45 min before showtime','15–30 min before showtime',
    'Last 15 min before showtime','First 15 min after showtime','15–30 min after showtime','30+ min after showtime'];
  const times=['All shows','5 PM','6 PM','7 PM'];
  const fmt=n=>n.toLocaleString('en-US');
  const label=s=>s.day+' '+s.time;
  const enabled=show=>!scope||show.time===times[scope];
  const has=n=>Number.isSafeInteger(n)&&n>=0;
  const units=n=>has(n)?Math.ceil(n/20):0;
  let windowIndex=3,scope=0,visible=false,frame=0,first=true;
  const buttons=names.map((name,j)=>{
    const th=document.createElement('th'),button=document.createElement('button');
    th.scope='col';th.dataset.column=j;
    button.type='button';button.textContent=name;button.setAttribute('aria-label',windows[j]);
    button.onclick=()=>select(j,true);
    button.onkeydown=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const next={ArrowRight:(j+1)%7,ArrowLeft:(j+6)%7,Home:0,End:6}[e.key];
      if(next===undefined)return;
      e.preventDefault();buttons[next].focus();select(next,true);
    };
    th.append(button);axis.lastElementChild.before(th);
    picker.add(new Option(windows[j],String(j)));
    return button;
  });

  // Every show has 14 slots. A small positive remainder always gets a
  // whole circle of its own, distinguishable from the neutral grid.
  const palette=[tokens['color.border'],'#b3b8b4',tokens['chart.ink'],tokens['chart.accent']]
    .map((hex,i)=>[...[1,3,5].map(x=>parseInt(hex.slice(x,x+2),16)),[1.65,2.8,4.08,4.22][i]]);
  function target(kind,n){
    const color=palette[kind];
    return n===20||!kind?color:[...color.slice(0,3),Math.max(2.22,color[3]*Math.sqrt(n/20))];
  }
  function field(){
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    return {canvas,ctx:canvas.getContext('2d'),dots:Array.from({length:14},()=>({now:palette[0],to:0}))};
  }
  const rows=venueShows.map(show=>{
    const tr=document.createElement('tr');
    tr.dataset.show=show.id;
    tr.innerHTML='<th scope="row"><span>'+show.day+'</span> '+show.time+'</th>';
    const cells=windows.map((_,j)=>{
      const td=tr.insertCell(),value=show.intervals[j],plot=field();
      td.dataset.column=j;
      const content=document.createElement('div'),number=document.createElement('span');
      content.className='sg-cell';number.textContent=has(value)?value:'—';
      if(!has(value)){
        number.setAttribute('aria-label','Window unavailable');
        plot.canvas.style.visibility='hidden';
      }
      content.append(plot.canvas,number);td.append(content);
      td.onclick=()=>select(j,true);
      return {td,plot,value};
    });
    const total=tr.insertCell();
    total.className='sg-all';total.textContent=has(show.arrived)?show.arrived:'—';
    body.append(tr);
    return {show,tr,cells};
  });

  const moving=new Set();
  function paint(plot,now){
    const {ctx,canvas,dots}=plot;
    const slim=compact.matches;
    const w=slim?560:280,h=slim?40:80;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.setTransform(4,0,0,4,0,0);ctx.clearRect(0,0,w/4,h/4);
    let active=false;
    dots.forEach((d,i)=>{
      if(d.from){
        const t=Math.min(1,Math.max(0,(now-d.at)/d.span));
        const u=t*t*(3-2*t);
        d.now=d.from.map((v,k)=>v+(d.target[k]-v)*u);
        // A counted dot lands in its own slot. Departing dots contract
        // in reverse count order while the next window fills from zero.
        if(t===1){d.from=null;d.now=d.target}
        else{
          if(d.to>=2)d.now[3]+=.48*Math.sin(Math.PI*t);
          active=true;
        }
      }
      const [r,g,b,radius]=d.now;
      const x=5+10*(slim?i:Math.floor(i/2)),y=slim?5:15-10*(i%2);
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);
      ctx.fillStyle='rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';ctx.fill();
    });
    if(!active)moving.delete(plot);
  }
  function step(now){
    frame=0;
    const settle=motionPref.matches||!visible||document.hidden||panel.hidden;
    moving.forEach(plot=>paint(plot,settle?Infinity:now));
    if(moving.size)frame=requestAnimationFrame(step);
  }
  function wake(){if(!frame&&moving.size)frame=requestAnimationFrame(step)}
  function changePlots(mode){
    const slim=compact.matches,start=performance.now();
    const instant=mode==='still'||motionPref.matches||!visible||document.hidden||panel.hidden;
    if(slim)moving.clear();
    for(const {show,cells} of rows){
      const inScope=enabled(show);
      cells.forEach(({plot,value},j)=>{
        if(slim&&j!==windowIndex)return;
        const count=units(value);
        let dirty=mode==='still'||slim;
        plot.dots.forEach((d,i)=>{
          const next=i>=count?0:!inScope?1:j===windowIndex?3:2;
          if(mode==='entry'&&j===windowIndex&&next===3){
            d.now=[...palette[3].slice(0,3),2.65];d.to=-1;
          }
          const n=next?Math.min(20,value-i*20):0;
          if(next===d.to&&n===d.amount&&mode!=='still')return;
          dirty=true;
          const entering=next>=2&&next>d.to;
          d.to=next;d.amount=n;d.target=target(next,n);
          if(instant){d.from=null;d.now=d.target;return}
          d.from=d.now;
          const phase=entering?i:Math.max(0,(slim&&mode==='window'?13:count-1)-i);
          d.at=start+phase*(mode==='entry'?96:45)+(entering&&mode==='window'?90:0);
          d.span=mode==='entry'?460:320;
        });
        if(dirty){moving.add(plot);paint(plot,instant?Infinity:start)}
      });
    }
    wake();
  }
  function layout(){
    // Discard stale layout-specific coordinates on a breakpoint crossing.
    moving.clear();
    for(const {cells} of rows){
      for(const {plot} of cells)plot.dots=Array.from({length:14},()=>({now:palette[0],to:0}));
      // On a phone, the seven windows share a single visible row of
      // positions. Changes start from the actual previous frame.
      if(compact.matches)for(const {plot} of cells)plot.dots=cells[0].plot.dots;
    }
    changePlots('still');
  }
  function describe(){
    const list=venueShows.filter(enabled),reported=list.filter(s=>has(s.intervals[windowIndex]));
    const values=reported.map(s=>s.intervals[windowIndex]),max=Math.max(...values);
    const leaders=reported.filter(s=>s.intervals[windowIndex]===max);
    const tied=leaders.length>1;
    $('#sg-value').textContent=reported.length?fmt(max):'—';
    $('#sg-leader').textContent=reported.length?(tied?'Tie · ':'Most arrivals · ')+leaders.map(label).join(' and '):'No reports';
    $('#sg-focus').textContent=windows[windowIndex];
    $('#sg-total').textContent=reported.length?fmt(values.reduce((sum,n)=>sum+n,0))+' arrivals in this window':'Awaiting counts';
    $('#sg-coverage').textContent=reported.length===list.length?'Across '+list.length+' shows':reported.length+' of '+list.length+' shows reporting';
    picker.selectedIndex=windowIndex;picker.dispatchEvent(new Event('cp-sync'));
    buttons.forEach((b,j)=>{
      const selected=j===windowIndex;
      b.tabIndex=selected?0:-1;b.setAttribute('aria-pressed',String(selected));
      b.parentNode.toggleAttribute('data-current',selected);
    });
    for(const {tr,show,cells} of rows){
      tr.toggleAttribute('data-muted',!enabled(show));
      tr.setAttribute('aria-hidden',String(!enabled(show)));
      cells.forEach(({td},j)=>{
        td.toggleAttribute('data-current',j===windowIndex);
        td.toggleAttribute('data-win',j===windowIndex&&leaders.includes(show));
      });
    }
  }
  function select(j,local){
    if(!Number.isInteger(j)||j<0||j>=7||j===windowIndex)return;
    windowIndex=j;describe();changePlots('window');
    if(local)document.dispatchEvent(new CustomEvent('grid-window',{detail:{index:j}}));
  }
  wire(filter,i=>{
    if(scope===i)return;
    scope=i;describe();changePlots('filter');
  });
  picker.onchange=()=>select(picker.selectedIndex,true);
  document.addEventListener('grid-window',e=>select(e.detail?.index,false));
  const columns=buttons.map((b,j)=>[b.parentNode,...rows.map(r=>r.cells[j].td)]);
  columns.forEach(col=>col.forEach(cell=>{
    for(const type of ['pointerenter','pointerleave'])cell.addEventListener(type,e=>{
      if(e.pointerType==='mouse'&&!compact.matches)col.forEach(td=>td.toggleAttribute('data-over',type==='pointerenter'));
    });
  }));
  describe();layout();
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.24;
    if(visible&&first){first=false;changePlots('entry')}
    if(!visible)wake();
  },{threshold:[0,.24]});
  observer.observe(body);
  new MutationObserver(()=>{if(panel.hidden){first=true;wake()}}).observe(panel,{attributes:true,attributeFilter:['hidden']});
  compact.addEventListener('change',layout);
  document.addEventListener('visibilitychange',wake);
  motionPref.addEventListener('change',wake);
})();
