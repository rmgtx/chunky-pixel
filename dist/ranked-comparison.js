const tokens={"card.bottom":"22px","card.compact-radius":"20px","card.copy-side":"11px","card.copy-top":"17px","card.hover-lift":"3px","card.hover-shadow":"0px 3px 5px 0px #17191204, 0px 14px 24px -17px #17191235","card.inset":"14px","card.legend-gap":"16px","card.radius":"24px","card.shadow":"0px 2px 4px 0px #221c0e04, 0px 8px 20px -16px #24240d20","chart.accent":"#f75a24","chart.echo":"#ffc59d","chart.grid":"#e8e9e5","chart.height":"194px","chart.highlight":"#ffb452","chart.inactive":"#dedfdb","chart.ink":"#20211f","chart.pitch":"10px","chart.radius":"4.3px","chart.trace-radius":"1.35px","chart.width":"360px","color.accent":"#f75a24","color.action":"#20211e","color.action-hover":"#383a35","color.border":"#d2d3cd","color.focus":"#a83811","color.ink":"#20211e","color.input-edge":"#898b83","color.invalid":"#a62b15","color.line":"#e4e5df","color.link-hover":"#a4370f","color.muted-ink":"#575952","color.on-action":"#ffffff","color.page":"#f1f1ee","color.paper":"#ffffff","color.positive":"#23643d","color.sub":"#656862","color.tint":"#ffede3","color.track":"#eaeae6","control.compact-height":"36px","control.gap":"8px","control.height":"42px","control.icon":"18px","control.inset":"16px","control.outline":"3px","control.press-offset":"1px","control.radius":"12px","control.shadow":"0px 1px 4px 0px #181a120c","control.touch-height":"44px","control.track-inset":"4px","control.track-radius":"15px","desk.accent":"#f75a24","desk.ease":"cubic-bezier(0.2, 0.72, 0.19, 1)","desk.focus":"#a34016","desk.gap":"18px","desk.grid":"#e7e7e2","desk.ink":"#20211e","desk.inset-max":"32px","desk.inset-min":"20px","desk.line":"#e7e7e1","desk.page":"#f3f3ef","desk.paper":"#ffffff","desk.radius":"24px","desk.rail":"228px","desk.shadow":"0px 3px 5px -4px #32260b0c","desk.sub":"#666963","desk.trace-radius":"1.42px","dialog.gap":"30px","dialog.radius":"29px","dialog.width":"890px","layout.compact-gap":"13px","layout.gap":"18px","layout.max-width":"1176px","layout.one-column":"520px","layout.two-columns":"800px","motion.arch":"6000ms","motion.audience":"5000ms","motion.change":"850ms","motion.conversation":"4200ms","motion.curtain":"7600ms","motion.dialog":"250ms","motion.ease":"cubic-bezier(0.18, 0.75, 0.2, 1)","motion.exit":"140ms","motion.feedback":"160ms","motion.hover":"200ms","motion.press":"90ms","motion.seating":"9600ms","motion.select":"240ms","motion.settle":"2250ms","motion.skyline":"19200ms","motion.sunrise":"10000ms","motion.trail":"7600ms","night.grid":"#354044","night.ink":"#fffdfa","night.light":"#ffe4a7","night.line":"#374042","night.paper":"#171e21","night.sub":"#bec4c2","palette.amber":"#ffb452","palette.ash":"#656862","palette.clay":"#a4370f","palette.fog":"#f1f1ee","palette.gold":"#ffe4a7","palette.graphite":"#20211f","palette.ink":"#20211e","palette.ivory":"#fffdfa","palette.midnight":"#171e21","palette.mist":"#dedfdb","palette.peach":"#ffc59d","palette.persimmon":"#f75a24","palette.rust":"#a83811","palette.silver":"#bec4c2","palette.slate":"#374042","palette.stone":"#e4e5df","palette.trace":"#e8e9e5","palette.twilight":"#354044","palette.white":"#ffffff","solar.accent":"#f65c23","solar.focus":"#943d1b","solar.gap":"16px","solar.grid":"#e7e8e5","solar.ink":"#1b1c1b","solar.inset":"24px","solar.page":"#efefed","solar.paper":"#ffffff","solar.radius":"23px","solar.shadow":"0px 2px 4px 0px #2d2a2204, 0px 7px 14px -10px #25241b11, inset 0px 0px 0px 1px #1a1b1506","solar.sub":"#646561","space.10":"10px","space.11":"11px","space.12":"12px","space.13":"13px","space.14":"14px","space.15":"15px","space.16":"16px","space.17":"17px","space.18":"18px","space.2":"2px","space.20":"20px","space.22":"22px","space.24":"24px","space.28":"28px","space.3":"3px","space.30":"30px","space.32":"32px","space.36":"36px","space.4":"4px","space.40":"40px","space.48":"48px","space.6":"6px","space.8":"8px","status.caution.ink":"#805604","status.caution.night-ink":"#f5d48a","status.caution.night-tint":"#403421","status.caution.tint":"#fff2d2","status.neutral.ink":"#575952","status.neutral.night-ink":"#bec4c2","status.neutral.night-tint":"#374042","status.neutral.tint":"#f1f1ee","status.positive.ink":"#23643d","status.positive.night-ink":"#a3e2b7","status.positive.night-tint":"#1e392f","status.positive.tint":"#e6f3e9","status.unknown.ink":"#415f78","status.unknown.night-ink":"#b3cee6","status.unknown.night-tint":"#273947","status.unknown.tint":"#e9eff6","status.urgent.ink":"#9a2635","status.urgent.night-ink":"#ffb2b2","status.urgent.night-tint":"#46292e","status.urgent.tint":"#fce8e8","type.body":"16px","type.body-leading":"1.42","type.body-tracking":"-0.016","type.caption":"14px","type.control":"14px","type.control-leading":"1.25","type.control-tracking":"-0.014","type.emphasis":"550","type.family":"\"Helvetica Neue\", Helvetica, Arial, sans-serif","type.heading":"60px","type.heading-leading":"1.08","type.heading-tracking":"-0.06","type.label":"17px","type.label-tracking":"-0.029","type.legend":"13px","type.medium":"500","type.notes":"15px","type.prompt":"24px","type.reading":"54px","type.reading-leading":"1.09","type.reading-min":"39px","type.reading-phone":"45px","type.reading-tracking":"-0.058","type.regular":"400","type.section":"24px","type.section-leading":"1.18","type.section-tracking":"-0.036","type.title":"36px","type.title-tracking":"-0.049"};
// One reader for the chart, exact summaries and server-side validation.
// Rank the observed counts in each period independently. A missing count
// never competes for last place. A measured zero does.
function readRankedComparison(options){
  if(!options||typeof options!=='object'||Array.isArray(options))
    throw new TypeError('Ranked comparison requires an options object');
  for(const key of Object.keys(options)){
    if(!['unit','priorLabel','currentLabel','data','view','selected','max','onChange'].includes(key))
      throw new TypeError('Unknown ranked comparison option "'+key+'"');
  }
  const {unit,priorLabel,currentLabel,data,view='volume',selected,max,onChange}=options;
  function requireText(value,key){
    if(typeof value!=='string'||!value.trim())throw new TypeError(key+' must be a nonempty string');
  }
  requireText(unit,'unit');
  requireText(priorLabel,'priorLabel');
  requireText(currentLabel,'currentLabel');
  if(!['volume','growth','rank'].includes(view))throw new TypeError('view must be volume, growth or rank');
  if(onChange!==undefined&&typeof onChange!=='function')throw new TypeError('onChange must be a function');
  if(!Array.isArray(data)||!data.length)throw new TypeError('data must contain at least one {id, label, prior, current} row');

  const ids=new Set(),rows=[];
  let peak=0;
  for(const [i,item] of data.entries()){
    const key='data['+i+']';
    if(!item||typeof item!=='object'||Array.isArray(item))throw new TypeError(key+' must be a row');
    const {id,label,prior,current}=item;
    requireText(id,key+'.id');
    requireText(label,key+'.label');
    if(ids.has(id))throw new RangeError(key+'.id is a duplicate. Each row needs a unique id');
    ids.add(id);
    for(const field of ['prior','current']){
      const value=item[field];
      if(value===null)continue;
      if(!Number.isSafeInteger(value)||value<0)
        throw new RangeError(key+'.'+field+' must be a nonnegative safe integer or null for missing data');
      peak=Math.max(peak,value);
    }
    const delta=prior===null||current===null?null:current-prior;
    const growth=delta===null||prior===0?null:
      Math.abs(delta)<=Number.MAX_SAFE_INTEGER/100?delta*100/prior:delta/prior*100;
    rows.push({id,label:label.trim(),prior,current,delta,growth,priorRank:null,currentRank:null,move:null});
  }
  if(selected!==undefined&&!ids.has(selected))throw new RangeError('selected must match a row id');
  if(max!==undefined&&(!Number.isSafeInteger(max)||max<=0||max<peak))
    throw new RangeError('max must be a positive safe integer covering both periods (largest count '+peak+')');

  for(const field of ['prior','current']){
    const ranked=rows.filter(row=>row[field]!==null).sort((a,b)=>b[field]-a[field]);
    let rank=0;
    ranked.forEach((row,i)=>{
      if(!i||row[field]!==ranked[i-1][field])rank=i+1;
      row[field+'Rank']=rank;
    });
  }
  for(const row of rows){
    if(row.priorRank!==null&&row.currentRank!==null)row.move=row.priorRank-row.currentRank;
    Object.freeze(row);
  }
  // Sort true ties in source order. Near the safe-integer limit distinct
  // fractions can round to the same percentage, so compare exact products.
  const field=view==='growth'?'growth':'current';
  rows.sort((a,b)=>{
    if(a[field]===null||b[field]===null)return Number(a[field]===null)-Number(b[field]===null);
    if(field==='current')return b.current-a.current;
    const left=BigInt(a.current)*BigInt(b.prior),right=BigInt(b.current)*BigInt(a.prior);
    return left===right?0:left>right?-1:1;
  });
  return Object.freeze({
    unit:unit.trim(),priorLabel:priorLabel.trim(),currentLabel:currentLabel.trim(),
    view,max:max??Math.max(1,peak),selected:selected??rows[0].id,rows:Object.freeze(rows)
  });
}

// Two observed standings, joined by identity. Horizontal progress only
// orders the reveal. No intermediate point represents an observed rank.
const rankPathCache=new WeakMap();
function rankPaths(canvas,reading,t,activeId){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height||!reading.rows.length)return;
  const dpr=Math.min(3,Math.max(2,canvas.ownerDocument.defaultView.devicePixelRatio||1));
  const w=Math.round(width*dpr),h=Math.round(height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d');
  ctx.setTransform(w/width,0,0,h/height,0,0);
  ctx.clearRect(0,0,width,height);
  const clamp=v=>Math.max(0,Math.min(1,v));
  const smooth=v=>{const u=clamp(v);return u*u*(3-2*u)};
  let field=rankPathCache.get(canvas);
  if(!field||field.width!==width||field.height!==height||field.reading!==reading||field.activeId!==activeId){
    const {rows}=reading;
    const band=height/rows.length;
    const pitch=Math.min(parseFloat(tokens['chart.pitch'])*1.1,band*.78,width*.18);
    const edge=Math.min(8,width*.1),span=width-2*edge;
    // Tied items have separate label slots with the same printed rank.
    // Keep the host's stable order and leave missing endpoints at the end.
    const slots=key=>new Map([...rows].sort((a,b)=>(a[key]??Infinity)-(b[key]??Infinity))
      .map((row,i)=>[row,(i+.5)*band]));
    const prior=slots('priorRank'),current=slots('currentRank');
    const active=rows.find(row=>row.id===activeId);
    const paired=rows.filter(row=>row.priorRank!=null&&row.currentRank!=null);
    const selected=paired.find(row=>row===active);
    const marks=[],texture=[],interior=[];
    const bins=new Map();
    // Reserve the full animated radius. One mark at a crossing takes
    // precedence over a pair of touching dots or a clipped stroke.
    const stride=Math.ceil(width/pitch)+4;
    function place(mark,list){
      const {x,y,r}=mark;
      const key=Math.floor(x/pitch)+Math.floor(y/pitch)*stride;
      for(const shift of [-stride,0,stride])for(const dx of [-1,0,1]){
        const bucket=bins.get(key+shift+dx);
        if(!bucket)continue;
        for(const a of bucket){
          const room=Math.hypot(x-a.x,y-a.y)-a.r-pitch*.085;
          if(mark.r<=room)continue;
          // At a steep bend the chord can be shorter than the arc. Keep
          // the endpoint and let its nearest neighbor give up a little ink.
          if(!mark.hot||mark.end||room<r*.7)return;
          mark.r=room;
        }
      }
      if(!bins.has(key))bins.set(key,[]);
      bins.get(key).push(mark);list.push(mark);
    }
    const crossings=[];
    if(selected)for(const row of paired){
      const from=row.priorRank-selected.priorRank,to=row.currentRank-selected.currentRank;
      // Ties share a number. Only a reversal of
      // strict order earns a handoff along the path.
      if(from*to<0){
        const left=prior.get(row)-prior.get(selected),right=current.get(row)-current.get(selected);
        const fraction=left/(left-right);
        // Invert smoothstep to find this crossing even on a level path.
        crossings.push({fraction,u:.5-Math.sin(Math.asin(1-2*fraction)/3)});
      }
    }
    function path(row){
      const hot=row===selected,y0=prior.get(row),delta=current.get(row)-y0;
      // Resample by arc length so steep climbs keep the same breathing
      // room as level paths. The two observations stay at exact centers.
      const parts=64,lengths=[0];
      for(let j=1;j<=parts;j++){
        const dy=delta*(smooth(j/parts)-smooth((j-1)/parts));
        lengths.push(lengths[j-1]+Math.hypot(span/parts,dy));
      }
      const length=lengths[parts],intervals=Math.max(1,Math.round(length/pitch));
      const size=Math.min(pitch,length/intervals);
      let j=1;
      for(let i=0;i<=intervals;i++){
        const at=i*length/intervals;
        while(j<parts&&lengths[j]<at)j++;
        const u=i===intervals?1:(j-1+(at-lengths[j-1])/(lengths[j]-lengths[j-1]))/parts;
        const end=i===0||i===intervals;
        const handoff=hot&&crossings.some(c=>Math.hypot(span*(u-c.u),delta*(smooth(u)-c.fraction))<size*.8);
        const r=size*(hot?(end?.46:.435):(end?.38:.295));
        const mark={x:edge+span*u,y:y0+delta*smooth(u),r,hot,end,u,handoff};
        if(end)place(mark,marks);
        else interior.push(mark);
      }
    }
    if(selected)path(selected);
    for(const row of paired)if(row!==selected)path(row);
    // An interpolated mark must never displace a known endpoint.
    for(const mark of interior)place(mark,marks);
    // Missing observations never grow a path to the bottom row.
    const nx=Math.max(1,Math.round(span/pitch)),ny=Math.max(1,Math.round(band/pitch));
    for(let j=0;j<ny*rows.length;j++){
      const y=(j+.5)*band/ny;
      for(let k=0;k<=nx;k++)place({x:edge+k*span/nx,y,r:pitch*.122},texture);
    }
    field={width,height,reading,activeId,texture,marks};
    rankPathCache.set(canvas,field);
  }
  function dot(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  }
  for(const p of field.texture)dot(p.x,p.y,p.r,tokens['night.grid']);
  const lead=clamp(t)*1.21;
  for(const {x,y,r,hot,end,u,handoff} of field.marks){
    if(!hot){
      ctx.globalAlpha=end?.9:.66;
      dot(x,y,r,tokens['night.sub']);ctx.globalAlpha=1;
      continue;
    }
    // An open origin traces toward a solid destination. A short brighter
    // beat marks an actual pass, leaving the selected route in persimmon.
    const arrived=smooth((lead-u)/.16),beat=Math.sin(Math.PI*arrived);
    const color=beat>.44&&(handoff||end)?tokens['chart.highlight']:tokens['chart.accent'];
    ctx.globalAlpha=.42+.58*arrived;
    dot(x,y,r*(.72+.22*arrived+.12*beat),color);
    ctx.globalAlpha=1;
    if(u===0)dot(x,y,r*.43,tokens['night.paper']);
  }
}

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

export { mountRankedComparison, readRankedComparison };
