// Separate the question each view answers. Every track uses integer slots
// for the active dots, quiet traces, and marks that describe the difference.
function paintRankTrack(canvas,row,view,limit,t,oldRow){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const scale=Math.min(3,Math.max(2,canvas.ownerDocument.defaultView.devicePixelRatio||1));
  const w=Math.round(width*scale),h=Math.round(height*scale);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d');
  ctx.setTransform(w/width,0,0,h/height,0,0);ctx.clearRect(0,0,width,height);
  const ink=tokens['chart.ink'],orange=tokens['chart.accent'],trace=tokens['chart.inactive'];
  const progress=v=>{const u=Math.min(1,Math.max(0,v));return u*u*(3-2*u)};
  const volume=view==='volume';
  const n=Math.max(1,Math.floor(width/(volume?10:20))-(volume?0:1));
  const pitch=Math.min(11,width/(volume?n:2*n+1)),r=Math.min(pitch,9.6)*.415;
  const count=(value,slots)=>value===null?null:Math.round(slots*(value/limit));
  const dot=(x,y,color,phase,retiring=false)=>{
    // The still silhouette stays readable while the emphasis moves.
    const u=progress(phase),pulse=Math.sin(Math.PI*u);
    const radius=retiring?r*(.39+.61*u):color?r*(.68+.32*u+.18*pulse):r*.39;
    ctx.globalAlpha=retiring?.25+.75*u:color?.35+.65*u:1;
    ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);
    ctx.fillStyle=!retiring&&color===orange&&pulse>.8?tokens['chart.highlight']:color||trace;
    ctx.fill();ctx.globalAlpha=1;
  };
  if(volume){
    const before=count(row.prior,2*n),after=count(row.current,2*n);
    const paired=before!==null&&after!==null;
    const shared=paired?Math.min(before,after):Math.max(before??0,after??0);
    const gap=paired?Math.abs(after-before):0;
    const previous=oldRow?[count(oldRow.prior,2*n),count(oldRow.current,2*n)]:null;
    const tone=(lane,different)=>different?orange:lane?ink:tokens['color.sub'];
    for(const [lane,amount] of [before,after].entries()){
      if(amount===null)continue;
      for(let j=0;j<2*n;j++){
        const x=(width-n*pitch)/2+(Math.floor(j/2)+.5)*pitch;
        const y=height*.5+(lane?11:-11)+(j%2-.5)*9.5;
        const extra=j>=shared;
        const phase=extra?(t-.49-.32*(j-shared)/Math.max(1,gap))/.18:
          (t-.33*j/Math.max(1,shared)-lane*.05)/.17;
        const next=j>=amount?null:tone(lane,extra);
        const prior=previous&&j<previous[lane]?tone(lane,previous[1-lane]!==null&&j>=previous[1-lane]):null;
        // On a common scale matched dots stay fixed. Only the boundary
        // advances or retreats, finishing on its new whole slot.
        if(previous&&prior&&!next&&t<1){
          const retreat=(previous[lane]-1-j)/Math.max(1,previous[lane]-amount);
          dot(x,y,prior,1-(t-.5*retreat)/.42,true);
        }else dot(x,y,next,previous&&next===prior?1:phase);
      }
    }
  }else if(row.growth!==null){
    const side=Math.sign(row.growth);
    const amount=count(Math.abs(row.growth),3*n);
    for(let j=0;j<3*n;j++){
      const y=height/2+(j%3-1)*9.6;
      for(const dir of [-1,1]){
        const x=width/2+dir*(1+Math.floor(j/3))*pitch;
        const fill=dir===side&&j<amount;
        dot(x,y,fill?(side>0?orange:ink):null,(t-.72*j/Math.max(1,amount))/.24);
      }
    }
    for(let j=-1;j<=1;j++)dot(width/2,height/2+j*9.6,tokens['color.sub'],1);
  }
}

function mountRankedComparison(host,options){
  if(!host||host.nodeType!==1||!host.ownerDocument.defaultView)throw new TypeError('A chart host element is required');
  const doc=host.ownerDocument,win=doc.defaultView;
  let reading=readRankedComparison(options),onChange=options.onChange;
  const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
  const num=new Intl.NumberFormat('en-US');
  const fmt=n=>n===null?'—':num.format(n);
  const sign=n=>n>0?'+':n<0?'−':'';
  const signed=n=>n===null?'—':sign(n)+fmt(Math.abs(n));
  const percent=n=>n===null?'—':n!==0&&Math.abs(n)<.05?sign(n)+'<0.1%':sign(n)+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:1})+'%';
  const rank=n=>n===null?'—':'#'+n;
  function make(parent,tag,cls,text){
    const el=doc.createElement(tag);el.className=cls;
    if(text!==undefined)el.textContent=text;
    parent.append(el);return el;
  }
  const root=make(host,'div','cp-rank');
  const summary=make(root,'div','cp-rank-summary');
  const hero=make(summary,'strong','cp-rank-value');
  const context=make(summary,'div','cp-rank-context');
  const name=make(context,'span',''),detail=make(context,'small','');
  const board=make(root,'div','cp-rank-board');
  const note=make(root,'div','cp-rank-note');
  const buttons=new Map(),tracks=[];
  let paths,limit,oldRows,disposed=false,visible=false,frame=0,start=null,mode='enter',pending=true;
  const check=()=>{if(disposed)throw new Error('Ranked comparison has been destroyed')};
  const current=()=>reading.rows.find(row=>row.id===reading.selected);
  function describe(){
    const {view,unit,selected,priorLabel,currentLabel}=reading;
    const row=current(),{label,prior,current:now,priorRank,currentRank,delta,growth,move}=row;
    const incomplete=delta===null,change=delta===0?'No change':signed(delta)+' '+unit;
    const counts=fmt(prior)+' → '+fmt(now)+' '+unit;
    hero.textContent=view==='volume'?fmt(now):view==='growth'?percent(growth):rank(currentRank);
    name.textContent=view==='volume'?label+' · '+currentLabel:label;
    detail.textContent=incomplete?'Missing '+[prior===null?priorLabel:'',now===null?currentLabel:''].filter(Boolean).join(' and '):
      view==='volume'?change+' from '+priorLabel:
      view==='growth'?prior===0?'No baseline · '+counts:counts:
      (move===0?'Held position':(move>0?'Up ':'Down ')+Math.abs(move))+' · '+rank(priorRank)+' → '+rank(currentRank);
    for(const el of buttons.values()){
      const active=el.dataset.key===selected;
      el.setAttribute('aria-pressed',String(active));
      el.tabIndex=active&&el.dataset.side!=='prior'?0:-1;
    }
  }
  function choice(parent,row,side){
    const el=make(parent,'button','cp-rank-item');
    el.type='button';el.dataset.key=row.id;el.dataset.side=side;
    const summary=[row.label,reading.priorLabel+', '+(row.prior===null?'missing':fmt(row.prior)+' '+reading.unit+', rank '+row.priorRank),
      reading.currentLabel+', '+(row.current===null?'missing':fmt(row.current)+' '+reading.unit+', rank '+row.currentRank),
      row.growth===null?(row.prior===0?'no baseline':'change unavailable'):percent(row.growth)+' change'];
    el.setAttribute('aria-label',summary.join('. '));
    buttons.set(side+'|'+row.id,el);
    return el;
  }
  function compose(){
    const {rows,view,priorLabel,currentLabel,unit}=reading;
    root.dataset.view=view;
    buttons.clear();tracks.length=0;paths=null;board.replaceChildren();
    const heading=make(board,'div','cp-rank-head');
    if(view==='rank'){
      make(heading,'span','',priorLabel);make(heading,'span','',currentLabel);
      const field=make(board,'div','cp-rank-field');
      const left=make(field,'div','cp-rank-side');
      paths=make(field,'canvas','cp-rank-paths');paths.setAttribute('aria-hidden','true');
      const right=make(field,'div','cp-rank-side');
      const previous=[...rows].sort((a,b)=>(a.priorRank??Infinity)-(b.priorRank??Infinity));
      for(const [period,items,parent] of [['prior',previous,left],['current',rows,right]]){
        for(const row of items){
          const el=choice(parent,row,period);
          make(el,'span','cp-rank-place',rank(row[period+'Rank']));
          const text=make(el,'span','cp-rank-label',row.label);text.title=row.label;
        }
      }
      const ties=[previous,rows].some((items,j)=>items.some((row,i)=>{
        const field=j?'currentRank':'priorRank';
        return i&&row[field]!=null&&row[field]===items[i-1][field];
      }));
      note.textContent='Select a row to trace its position.'+(ties?' Equal ranks are tied.':'')+
        (rows.some(r=>r.move===null)?' Missing counts have no path.':'');
    }else{
      const volume=view==='volume';
      limit=volume?reading.max:Math.max(1,Math.ceil(rows.reduce((max,row)=>Math.max(max,Math.abs(row.growth??0)),0)/10)*10);
      make(heading,'span','',volume?unit.charAt(0).toUpperCase()+unit.slice(1):'Change');
      if(volume){
        make(heading,'span','cp-rank-period',priorLabel);make(heading,'span','cp-rank-period',currentLabel);
      }else{
        const scale=make(heading,'span','cp-rank-scale');
        for(const s of ['−'+fmt(limit)+'%','0','+'+fmt(limit)+'%'])make(scale,'span','',s);
        make(heading,'span','',currentLabel);
      }
      const plot=make(board,'div','cp-rank-list');
      for(const row of rows){
        const el=choice(plot,row,'row');
        const text=make(el,'span','cp-rank-label',row.label);text.title=row.label;
        const canvas=make(el,'canvas','cp-rank-track');canvas.setAttribute('aria-hidden','true');
        tracks.push({row,canvas});
        if(volume){
          make(el,'span','cp-rank-prior',fmt(row.prior));make(el,'span','cp-rank-number',fmt(row.current));
        }else{
          if(row.growth===null)make(el,'span','cp-rank-na',row.delta===null?'Missing count':'No baseline');
          make(el,'span','cp-rank-number',percent(row.growth));
        }
      }
      note.textContent=volume?'Orange shows the gap. Full track = '+fmt(limit)+'.':
        priorLabel+' to '+currentLabel+' · Change relative to '+priorLabel+'.';
      if(volume&&rows.some(row=>row.delta===null))note.textContent+=' A dash means missing.';
    }
    describe();
  }
  function paint(t){
    if(paths){rankPaths(paths,reading,t,reading.selected);return}
    tracks.forEach(({row,canvas},i)=>{
      const part=mode==='pick'?(row.id===reading.selected?t:1):Math.min(1,Math.max(0,(t-.16*i/tracks.length)/.84));
      paintRankTrack(canvas,row,reading.view,limit,part,mode==='update'?oldRows?.get(row.id):null);
    });
  }
  function stop(){
    if(frame)win.cancelAnimationFrame(frame);
    frame=0;start=null;
    for(const el of buttons.values())for(const a of el.getAnimations())a.cancel();
  }
  function settle(){stop();pending=false;paint(1)}
  function tick(now){
    frame=0;
    if(disposed)return;
    if(!visible||doc.hidden||motion.matches){settle();return}
    start??=now;
    const duration=mode==='pick'?(paths?1200:820):mode==='enter'?(paths?2250:1900):1250;
    const t=Math.min(1,(now-start)/duration);
    paint(t);
    if(t<1)frame=win.requestAnimationFrame(tick);
    else{pending=false;start=null}
  }
  function wake(){
    if(!pending||frame||disposed)return;
    if(motion.matches){settle();return}
    if(visible&&!doc.hidden)frame=win.requestAnimationFrame(tick);
  }
  function begin(nextMode){
    stop();mode=nextMode;pending=true;
    paint(visible&&!motion.matches?0:1);wake();
  }
  function select(id){
    check();
    if(!reading.rows.some(row=>row.id===id))throw new RangeError('selected must match a row id');
    if(reading.selected===id)return;
    reading=Object.freeze({...reading,selected:id});describe();begin('pick');onChange?.(current());
  }
  const life=new win.AbortController(),listen=(el,key,fn)=>el.addEventListener(key,fn,{signal:life.signal});
  listen(board,'click',e=>{
    const el=e.target.closest('button');
    if(el)select(el.dataset.key);
  });
  listen(board,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const el=e.target.closest('button');if(!el)return;
    const list=[...el.parentElement.children],i=list.indexOf(el);
    const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:list.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    const target=list[Math.max(0,Math.min(list.length-1,next))];
    target.focus({preventScroll:true});select(target.dataset.key);
  });
  const observer=new win.IntersectionObserver(([entry])=>{
    if(disposed)return;
    visible=entry.isIntersecting;
    if(!visible&&frame)settle();
    wake();
  });
  const sizes=new win.ResizeObserver(()=>{if(!disposed&&!frame)paint(1)});
  listen(motion,'change',()=>{if(motion.matches)settle()});
  listen(doc,'visibilitychange',()=>{if(doc.hidden&&frame)settle();else wake()});
  compose();begin('enter');observer.observe(board);sizes.observe(board);
  return {
    read(){check();return reading},select,
    update(next){
      check();
      let replacement=readRankedComparison(next);
      const retain=next.selected===undefined&&replacement.rows.some(row=>row.id===reading.selected);
      if(retain)replacement=Object.freeze({...replacement,selected:reading.selected});
      const old=new Map(),focus=board.contains(doc.activeElement);
      if(visible&&!motion.matches&&reading.view===replacement.view){
        for(const [key,button] of buttons)old.set(key,button.getBoundingClientRect().top);
      }
      oldRows=reading.view==='volume'&&replacement.view==='volume'&&reading.unit===replacement.unit&&reading.max===replacement.max?
        new Map(reading.rows.map(row=>[row.id,row])):null;
      stop();reading=replacement;onChange=next.onChange;compose();begin('update');
      if(focus)[...buttons.values()].find(b=>b.tabIndex===0)?.focus({preventScroll:true});
      if(!paths)for(const [key,el] of buttons){
        if(!old.has(key))continue;
        const amount=old.get(key)-el.getBoundingClientRect().top;
        if(Math.abs(amount)>1)el.animate([{transform:'translateY('+amount+'px)'},{transform:'none'}],
          {duration:430,easing:tokens['motion.ease']});
      }
    },
    destroy(){
      if(disposed)return;
      disposed=true;stop();life.abort();observer.disconnect();sizes.disconnect();root.remove();
    }
  };
}
