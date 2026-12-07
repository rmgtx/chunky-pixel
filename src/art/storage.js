// Sixty equal bins. Open bays keep the same dotted geometry as occupied
// ones. Separate the three decks along their vertical axis for inspection.
(() => {
  const sides=[
    ['#ff9555','#ff621e','#ce4013'],
    ['#ffb073','#ff7628','#e2511a'],
    ['#ff9a57','#f85c1d','#b93918']
  ];
  const bays=[];
  for(let level=0;level<3;level++)for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    bays.push({level,i,j,order:level*20+(3-j)*5+i});
  }
  const project=(i,j,h,spread)=>{
    const x=(i-2.5)*.8-(j-2)*.6,z=(i-2.5)*.6+(j-2)*.8;
    return [180+x*38,97+z*7.35-(h-1.5)*17.5-spread];
  };
  const blocks=bays.map(({i,j,level,order})=>{
    const points=[];
    for(let side=0;side<3;side++){
      const cols=side===2?6:8,rows=side===0?6:5;
      for(let u=0;u<cols;u++)for(let v=0;v<rows;v++){
        const a=.06+.88*(u+.5)/cols,b=.06+.88*(v+.5)/rows;
        const dx=side===2?.96:a,dy=side===1?.96:side===2?a:b,dh=side===0?.96:b;
        const [x,y]=project(i+dx,j+dy,level+dh,0);
        points.push([x,y,side,u===0||v===0||u===cols-1||v===rows-1]);
      }
    }
    const hull=[[0,0,1],[1,0,1],[1,0,0],[1,1,0],[0,1,0],[0,1,1]].map(([a,b,h])=>project(i+a,j+b,level+h,0));
    return {points,hull,order,level,depth:i*.6+j*.8+level*8};
  }).sort((a,b)=>a.depth-b.depth);
  art.storage=(ctx,t,s,prev,data)=>{
    const n=data.used,k=easeInOut(t,1.45);
    backdrop(ctx,(x,y)=>Math.abs(x-180)<130&&Math.abs(y-97)<95-Math.abs(x-180)*.16);
    for(const {points,hull,order,level} of blocks){
      const dy=(1-level)*44.5*k;
      const occupied=order<n;
      {
        ctx.beginPath();
        for(const [x,y] of hull)ctx.lineTo(x,y+dy);
        ctx.closePath();ctx.fillStyle=occupied?'white':'rgba(255,255,255,.83)';ctx.fill();
      }
      for(const [x,y,face,edge] of points){
        if(!occupied&&!edge)continue;
        const r=occupied?[1.02,1.39,1.38][face]:.81;
        dot(ctx,x,y+dy,r,occupied?sides[level][face]:['#c9cfca','#b2bab4','#969e99'][face]);
      }
    }
  };
})();
