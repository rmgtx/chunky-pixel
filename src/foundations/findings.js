// Claims are derived from the same four source rows as the evidence dialog.
// The scenario switch changes the inputs before any superlatives are chosen.
(()=>{
  const byId=id=>document.getElementById('fd-'+id);
  const days={Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};
  const times=['5 PM','6 PM','7 PM'],modes=['complete','partial','pending','conflict'];
  const fmt=n=>n===null?'—':n.toLocaleString('en-US');
  const pct=n=>n===null?'—':n.toFixed(1)+'%';
  const text=(id,value)=>{byId(id).textContent=value};
  function badge(id,tone,label){
    const el=byId(id);el.dataset.tone=tone;el.textContent=label;
  }
  let time=2,mode=0,report;
  const arch=byId('arch'),plot=arch.querySelector('svg');
  // One fixed field of 100 seats. Advance through angles together so a
  // changed share moves only the boundary of the previously filled sector.
  const seats=[];
  for(const [band,size] of [16,22,28,34].entries()){
    for(let i=0;i<size;i++){
      const fraction=(i+.5)/size,a=fraction*Math.PI,radius=54+band*22;
      const node=svg('circle',{cx:130-Math.cos(a)*radius,cy:128-Math.sin(a)*radius});
      plot.append(node);seats.push({fraction,node});
    }
  }
  seats.sort((a,b)=>a.fraction-b.fraction);
  let previous=null,target=null,frame=0,started=null,visible=false;
  function paint(t){
    if(target===null)return;
    const from=previous??0,distance=Math.abs(target-from);
    seats.forEach(({node},k)=>{
      const added=k>=from&&k<target,removed=k>=target&&k<from;
      const order=added?k-from:from-1-k;
      const phase=Math.min(1,Math.max(0,(t-.70*order/Math.max(1,distance))/.30));
      const ease=phase*phase*(3-2*phase);
      const fill=added?ease:removed?1-ease:Number(k<target);
      const beat=added||removed?Math.sin(Math.PI*ease):0;
      node.setAttribute('r',String(2.2+2.18*fill+.28*beat));
      node.setAttribute('fill',beat>.6?tokens['chart.highlight']:fill>0?tokens['chart.accent']:tokens['night.sub']);
      node.setAttribute('opacity',String(.43+.57*fill));
    });
  }
  function settle(){
    cancelAnimationFrame(frame);frame=0;started=null;paint(1);previous=target;
  }
  function tick(now){
    frame=0;if(!visible||motionPref.matches||document.hidden){settle();return}
    started??=now;
    const t=Math.min(1,(now-started)/(previous===null?1450:780));
    if(t===1){settle();return}
    paint(t);frame=requestAnimationFrame(tick);
  }
  function wake(){
    if(target===null||target===previous||frame)return;
    if(motionPref.matches){settle();return}
    if(visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function showArch(share){
    if(frame)settle();
    target=share===null?null:Math.round(share);
    arch.hidden=target===null;
    text('share',pct(share));
    arch.setAttribute('aria-label',share===null?'No share available':pct(share)+' of check-ins occurred in the final 15 minutes.');
    if(target===null){previous=null;return}
    paint(visible&&!motionPref.matches?0:1);wake();
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible&&frame)settle();else wake();
  }).observe(arch);
  motionPref.addEventListener('change',()=>{if(motionPref.matches)settle()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame)settle();else wake()});

  function evidence(entries){
    const foot=byId('evidence');
    foot.replaceChildren();
    for(const [value,label] of entries){
      const block=document.createElement('span'),n=document.createElement('strong');
      n.textContent=value;block.append(n,label);foot.append(block);
    }
  }
  function fillReports(){
    const {rows,time,coverage,eligible,arrived}=report;
    text('dialog-title',time+' reports');
    text('description',byId('head').textContent+' '+(coverage==='complete'?'':'A dash means unavailable. ')+
      (coverage==='conflict'?'The disputed count is marked with an asterisk.':''));
    const body=byId('body');body.replaceChildren();
    for(const row of rows){
      const tr=body.insertRow(),th=document.createElement('th');
      th.scope='row';th.textContent=row.day;tr.append(th);
      const conflict=row.arrived>row.eligible;
      for(const val of [fmt(row.eligible),fmt(row.arrived)+(conflict?'*':''),pct(row.rate),fmt(row.final)])tr.insertCell().textContent=val;
      if(conflict)tr.cells[2].setAttribute('data-conflict','');
    }
    text('math',coverage==='complete'?'Turnout = first scans ÷ eligible tickets. The overall rate uses '+fmt(arrived)+' first scans and '+fmt(eligible)+' eligible tickets.':
      byId('next').textContent);
  }
  function update(){
    report=findingReport(venueShows,times[time],modes[mode]);
    const {coverage,rows,leader,busiest,rush,eligible,reported}=report;
    const slot=report.time,hour=parseInt(slot),window=(hour-1)+':45–'+slot;
    text('scope','Turnout · '+slot);
    if(coverage==='complete'){
      badge('state','positive','Verified');
      const same=leader===busiest;
      text('claim',same?days[leader.day]+' led in both crowd size and turnout.':
        days[busiest.day]+' drew the biggest crowd. '+days[leader.day]+' led on turnout.');
      const second=rows.filter(r=>r!==leader).sort((a,b)=>b.rate-a.rate)[0];
      text('proof',same?
        fmt(leader.arrived)+' of '+fmt(leader.eligible)+' eligible tickets were scanned. That put '+days[leader.day]+' '+(leader.rate-second.rate).toFixed(1)+' percentage points ahead of '+days[second.day]+'.':
        days[busiest.day]+' had '+fmt(busiest.arrived-leader.arrived)+' more check-ins. '+days[leader.day]+'’s turnout was '+(leader.rate-busiest.rate).toFixed(1)+' percentage points higher.');
      evidence((same?[leader,second]:[busiest,leader]).map(r=>[pct(r.rate),days[r.day]+' · '+fmt(r.arrived)+' of '+fmt(r.eligible)]));
      badge('coverage','positive','4 of 4 verified');
      text('head','Overall turnout was '+pct(report.rate)+' across all four nights.');
      text('next',fmt(report.arrived)+' of '+fmt(eligible)+' eligible tickets were scanned across the four '+slot+' shows.');
    }else{
      const conflict=coverage==='conflict',waiting=coverage==='pending';
      const tone=conflict?'urgent':waiting?'unknown':'caution';
      badge('state',tone,conflict?'Conflict':waiting?'Awaiting scans':'Partial data');
      text('claim',conflict?'Thursday’s scans exceed the ticket count.':waiting?'Ticket totals are in. Turnout is still unknown.':'Saturday’s missing scans leave the turnout ranking open.');
      text('proof',conflict?'The report lists '+fmt(rows[0].arrived)+' first scans for '+fmt(rows[0].eligible)+' tickets. Thursday’s turnout is withheld until the counts agree.':
        waiting?'All four shows have ticket counts. We need their first scans to measure attendance.':
        'Three nights have reported. Saturday has '+fmt(rows[2].eligible)+' eligible tickets and no confirmed attendance count.');
      evidence([[fmt(eligible),'Eligible tickets'],[reported+' of 4','Usable reports']]);
      badge('coverage',tone,conflict?'Counts conflict':waiting?'Pending':'Missing report');
      text('head',conflict?'Reconcile Thursday’s counts before publishing.':waiting?'Wait for the first scan reports.':'Check Saturday’s scan export.');
      text('next',conflict?'Check the eligible ticket list and look for duplicate scans. The other three reports are available.':
        waiting?'Keep attendance blank until scans arrive. Zero means the show had no check-ins.':
        'Confirm the export includes the '+slot+' show, then refresh the four-night comparison.');
    }
    const focus=rush||rows.find(row=>row.day==='Fri'&&row.share!==null);
    if(focus){
      badge('rush-state','neutral',days[focus.day]);
      text('arrival',fmt(focus.final)+' people arrived in the last 15 minutes.');
      text('rush-proof',rush?days[focus.day]+' had the most arrivals in this window across all four nights.':
        'Friday’s report is complete. The four-night ranking is on hold.');
      showArch(focus.share);
      text('window','');
      for(const label of [window,fmt(focus.final)+' of '+fmt(focus.arrived)+' check-ins']){
        const item=document.createElement('span');item.textContent=label;byId('window').append(item);
      }
    }else{
      badge('rush-state','unknown','Not reported');
      text('arrival','The final arrival count is still unknown.');
      text('rush-proof','First scans from '+window+' will show how much of the crowd arrived just before the show.');
      showArch(null);text('window',window+' · Awaiting all four nights');
    }
    fillReports();
    text('live',slot+'. '+byId('claim').textContent+' '+byId('head').textContent);
  }
  wire(byId('times'),i=>{if(i!==time){time=i;update()}});
  wire(byId('modes'),i=>{if(i!==mode){mode=i;update()}});
  byId('open').onclick=()=>byId('dialog').showModal();
  const palette=byId('palette');
  const roles=[
    ['neutral','Scheduled','A planned event or a routine stage.'],
    ['positive','Verified','The underlying counts agree.'],
    ['caution','Partial data','A known gap limits the claim.'],
    ['unknown','Pending','The result is still unknown.'],
    ['urgent','Counts conflict','Resolve the discrepancy before use.']
  ];
  for(const [role,label,use] of roles){
    const wrap=document.createElement('div'),copy=document.createElement('button'),detail=document.createElement('p');
    wrap.className='fd-swatch';copy.type='button';
    copy.innerHTML='<span class="cp-status" data-tone="'+role+'">'+label+'</span>'+icon('copy',16);
    copy.setAttribute('aria-label','Copy '+label+' colors');
    copy.onclick=()=>{
      const prefix='--cp-status-'+role+'-'+(palette.dataset.surface==='night'?'night-':'');
      copyValue('color: var('+prefix+'ink);\nbackground: var('+prefix+'tint);',label+' colors copied');
    };
    detail.textContent=use;wrap.append(copy,detail);palette.append(wrap);
  }
  wire(byId('surface'),i=>{palette.dataset.surface=i?'night':'paper'});
  update();
})();
