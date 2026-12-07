// A folded height field. Trail vertices and ground take the same projection.
// Elevations in this illustrative landscape are 10 m per vertical unit.
(() => {
  const clamp = x => Math.min(1,Math.max(0,x));
  const ease = x => clamp(x)**2 * (3-2*clamp(x));
  const sq = x => x*x;
  function height(x,y){
    const fold = 5*Math.sin(y*.086+x*.035)+3*Math.sin(x*.16-y*.055);
    const hill = (cx,cy,rx,ry,h,slant=0) =>
      h*Math.exp(-sq((x-cx+fold+slant*(y-cy))/rx)-sq((y-cy)/ry));
    return hill(24,-34,38,49,93,.27) + hill(27,-32,16,19,14)
      + hill(-71,-12,32,42,66,-.28) + hill(-105,5,28,38,28)
      + hill(89,5,33,47,63,.39) + hill(120,-30,20,23,21)
      + hill(-14,19,48,27,25,.39) + hill(-36,-56,39,31,28)
      + hill(23,57,53,21,10,-.4) + hill(121,52,23,27,12);
  }
  const routes=[
    [[-88,79],[-53,71],[-29,56],[-39,45],[-25,34],[6,24],[-7,13],[10,3],[21,-5],[15,-15],[29,-33]],
    [[3,78],[-29,68],[-41,56],[-38,47],[-71,36],[-86,28],[-66,20],[-61,9],[-79,-12]],
    [[-17,85],[23,77],[51,66],[83,59],[96,52],[78,41],[67,32],[78,23],[94,16],[87,4]]
  ];
  const ground=[];
  const steps=88, rows=50;
  for(let j=0;j<=rows;j++){
    const y=89-j*3.56;
    const row=[];
    for(let i=0;i<=steps;i++){
      const x=(i-steps/2)*3.53;
      const z=height(x,y), dx=(height(x+1,y)-height(x-1,y))/2,dy=(height(x,y+1)-height(x,y-1))/2;
      // The light rakes across the folds from the upper left.
      const normal=(.84*dx-.28*dy+.51)/Math.hypot(1,dx,dy);
      const distance=clamp((y+87)/160);
      const fade=ease((Math.abs(x)-136)/30)*.65+ease((y-64)/27)*.72;
      const density=clamp(.70-.49*normal+.21*distance-.6*fade);
      const r=.42+density*.8+.18*distance;
      const grey=Math.round(222-194*density);
      row.push({x,y,z,r,ink:'rgb('+grey+','+(grey+2)+','+Math.max(0,grey-2)+')'});
    }
    ground.push(row);
  }
  function project(x,y,z,cs,sn){
    return [180+x*cs-y*sn,130+.394*(x*sn+y*cs)-.91*z];
  }
  // Sample the trail on the surface, then space its dots by projected length
  // in the middle view. Keeping their identities fixed avoids flicker on turn.
  function buildTrail(knots){
    const path=[];
    let length=0,last;
    for(let i=0;i<knots.length-1;i++)for(let j=0;j<28;j++){
      const t=j/28, a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(i+2,knots.length-1)];
      const [x,y]=[0,1].map(q=>b[q]+.5*t*(c[q]-a[q]+t*(2*a[q]-5*b[q]+4*c[q]-d[q]+t*(3*(b[q]-c[q])+d[q]-a[q]))));
      const z=height(x,y),p=project(x,y,z,Math.cos(.24),Math.sin(.24));
      if(last)length+=Math.hypot(p[0]-last[0],p[1]-last[1]);
      last=p;path.push({x,y,z,length});
    }
    const [x,y]=knots.at(-1),z=height(x,y);
    const dots=[], count=Math.round(length/6.1);
    let k=0;
    for(let i=0;i<count;i++){
      const d=length*i/count;
      while(k<path.length-1&&path[k].length<d)k++;
      dots.push(path[k]);
    }
    dots.push({x,y,z});
    return dots;
  }
  const trails=routes.map(buildTrail);
  const edge=new Float32Array(724);
  const dot=(ctx,x,y,r,ink)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();
  };
  art.terrain=(ctx,t,s)=>{
    const beat=t<0?5.75:t%7.6;
    const climb=ease((beat-.35)/4.72);
    const view=climb-ease((beat-5.6)/2);
    const yaw=.10+.28*view,cs=Math.cos(yaw),sn=Math.sin(yaw);
    edge.fill(200);
    // Project rows from front to back. Interpolate each row into a skyline
    // buffer so the near face hides the entire back slope between dots.
    for(const row of ground){
      let lx,ly;
      for(const p of row){
        const [x,y]=project(p.x,p.y,p.z,cs,sn);
        const k=Math.round(x*2);
        const pitch=edge[k]-y;
        if(pitch>.86&&x>p.r&&x<360-p.r&&y>p.r&&y<194-p.r){
          const radius=Math.min(p.r,.44*pitch+.16*sn);
          dot(ctx,x,y,radius,p.ink);
        }
        if(lx!==undefined)for(let a=Math.max(0,lx+1);a<=Math.min(723,k);a++){
          const sample=ly+(y-ly)*(a-lx)/(k-lx);
          if(sample<edge[a])edge[a]=sample;
        }
        lx=k;ly=y;
      }
    }
    for(let x=5;x<360;x+=10)for(let y=7;y<194;y+=10)
      if(y+4<edge[x*2])dot(ctx,x,y,1.18,'#e9eae6');
    const trail=trails[s], end=trail.length-1;
    const points=trail.map(p=>project(p.x,p.y,p.z,cs,sn));
    for(const [x,y] of points)dot(ctx,x,y,3.48,'white');
    points.forEach(([x,y],i)=>{
      const d=climb*end-i, lit=t>=0&&d>=0&&d<5?1-d/5:0;
      dot(ctx,x,y,2.34+.45*lit,lit>.56?'#ffab28':'#fa511b');
    });
    if(t>=0&&climb>0&&climb<1){
      const tip=climb*end,index=Math.floor(tip),u=tip-index;
      const [ax,ay]=points[index],[bx,by]=points[index+1];
      const px=ax+(bx-ax)*u,py=ay+(by-ay)*u;
      const size=3.55*ease(Math.min(tip,end-tip)/1.75);
      dot(ctx,px,py,size+.72,'white');dot(ctx,px,py,size,'#f46a1e');
    }
    const [x,y]=points[end];
    dot(ctx,x,y,6.05,'white');dot(ctx,x,y,4.85,'#f7551b');dot(ctx,x,y,2.1,'white');
    const [x0,y0]=points[0];
    dot(ctx,x0,y0,4.4,'white');dot(ctx,x0,y0,3.15,'#232420');
  };
})();
