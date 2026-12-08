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
