/* Ten strands for share of traffic. Five rows of twenty guests show arrival timing.
   Both layouts are computed once in 360 × 194 design space. */
(() => {
  'use strict';
  const tau=2*Math.PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const dot=(ctx,x,y,r,ink)=>{
    ctx.fillStyle=ink;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  };
  function ramp(from,to){
    const a=[16,8,0].map(n=>(from>>n)&255), b=[16,8,0].map(n=>(to>>n)&255);
    return Array.from({length:33},(_,i)=>'rgb('+a.map((v,j)=>Math.round(v+(b[j]-v)*i/32)).join(',')+')');
  }
  const palette=[
    ramp(0xf75a24,0xffcf61),ramp(0x20211f,0x989991),ramp(0xff8b30,0xffe07d)
  ];
  const inactive=['#f5b097','#898b84','#ffd08c'];
  // Three bundles pass alternately above and below each other. The final
  // ten lanes share the same centerline, with no marks drawn through a crossing.
  const bandSize=[5,3,2], spacing=9.45;
  const controls=[
    [39,36,40,55,87,118,132,123,96,74,71,72.5,75,81,85,84],
    [99,107,109,91,63,47,44,53,84,105,109,110.3,112.8,118.8,122.8,121.8],
    [148,156,158,152,135,104,88,81,76,96,126,133.925,136.425,142.425,146.425,145.425]
  ];
  function center(knots,u){
    const f=u*(knots.length-1),i=Math.floor(f),x=f-i;
    const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[Math.min(knots.length-1,i+1)],d=knots[Math.min(knots.length-1,i+2)];
    return b+.5*x*((c-a)+x*((2*a-5*b+4*c-d)+x*(-a+3*b-3*c+d)));
  }
  const braid=[],field=[];
  for(let i=0;i<36;i++){
    const u=i/35,x=5+i*10;
    const order=u<.37?[0,1,2]:u<.52?[2,0,1]:[1,0,2];
    const visible=[];
    for(const k of order){
      const count=bandSize[k],mid=center(controls[k],u);
      for(let lane=0;lane<count;lane++){
        const offset=lane-(count-1)/2;
        const y=mid+offset*spacing;
        if(visible.some(v=>Math.abs(v-y)<9.3))continue;
        visible.push(y);
        braid.push({x,y,u,k,offset});
      }
    }
    for(let j=0;j<19;j++){
      const y=7+10*j;
      if(visible.every(v=>Math.abs(v-y)>8.5))field.push([x,y]);
    }
  }
  function flow(ctx,t,w,h,selection=0){
    ctx.save();
    ctx.scale(w/360,h/194);
    for(const [x,y] of field)dot(ctx,x,y,1.22,'#ebece7');
    // Follow the chosen source into the common outlet, then hold the result.
    // At rest and with reduced motion the same bundle remains identifiable.
    const head=t<0?-1:(t%5.4)/2.7-.20;
    for(const {x,y,u,k,offset} of braid){
      if(k!==selection){dot(ctx,x,y,3.62,inactive[k]);continue}
      const d=head-u-offset*.014*(1-smooth((u-.52)/.38));
      const light=smooth(1-Math.abs(d)/(d<0?.115:.235));
      dot(ctx,x,y,4.09+.45*light,palette[k][Math.round(32*light)]);
    }
    ctx.restore();
  }

  // Each column holds five guests. The gutters indicate the two time
  // boundaries. Width represents people, never elapsed minutes.
  const periods=[
    {label:'Earlier',cols:4,x:15.5},
    {label:'Final 15 min',cols:12,x:92},
    {label:'At or after',cols:4,x:296.5}
  ];
  const warm=ramp(0xf75a24,0xffb042);
  function distribution(ctx,t,w,h,selection=1){
    ctx.save();
    ctx.scale(w/360,h/194);
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const type=(size,weight)=>{ctx.font=weight+' '+size+'px "Helvetica Neue", Helvetica, Arial, sans-serif'};
    for(const [i,{label,cols,x}] of periods.entries()){
      const focus=i===selection,center=x+(cols-1)*8;
      ctx.fillStyle=focus?'#20211f':'#62655f';
      type(22,550);
      ctx.fillText(cols*5+'%',center,22);
      type(15,500);
      ctx.fillText(label,center,46);
      for(let col=0;col<cols;col++){
        // A single accent moves across the selection in under half a second.
        // The number, position and category of all 100 marks stay fixed.
        const age=t-.25*col/(cols-1);
        const light=focus&&age>0&&age<.21?Math.sin(Math.PI*age/.21)**2:0;
        for(let row=0;row<5;row++){
          dot(ctx,x+16*col,73+row*16,focus?6.85+.55*light:6.23,
            focus?warm[Math.round(32*light)]:'#cbcdc6');
        }
      }
    }
    type(15,500);
    for(const [x,label] of [[77.75,'−15 min'],[282.25,'Start']]){
      for(let j=0;j<14;j++)dot(ctx,x,65+7*j,j===13?2.9:1.38,j===13?'#252622':'#969992');
      ctx.fillStyle='#53564f';
      ctx.fillText(label,x,177);
    }
    ctx.restore();
  }
  Object.assign(storyExtras,{flow,distribution});
})();
