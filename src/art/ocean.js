// A traveling surface. A fixed point sees one crest per period, independent
// of the projection and the number of particles drawn on the surface.
(() => {

  const mesh=[];
  const colors=['#cdd1ce','#a5aca9','#7a837f','#515b58','#343b38','#202521','#181b18'];
  for(let row=0;row<=45;row++){
    const z=(row-22.5)*4.4;
    const k=535/(535-z);
    for(let col=-39;col<=39;col++){
      const x=col*4.12;
      // A slight change in heading along the front gives the swell its bow.
      const u=(x*.89+z*.56+13*Math.sin(z*.024+x*.006))/168*2*Math.PI;
      mesh.push({x,z,k,u});
    }
  }
  art.swell=(ctx,t,s,prev,data)=>{
    const p=(t<0?.12:t/data.seconds)*Math.PI*2;
    const front=new Float32Array(721).fill(202);
    let lastX, lastY;
    const range=2*Math.PI;
    const samples2=[];
    // Compute a small near-to-far visibility mask. Marks behind the face of a
    // breaking crest do not bleed through the front of the wave.
    for(let i=mesh.length-1;i>=0;i--){
      const {x,z,k,u}=mesh[i];
      const a=u-p+.68,co=Math.cos(a),si=Math.sin(a);
      const rise=co+.19*Math.cos(2*a+.28)+.055*Math.cos(3*a);
      const b=(x*.012-z*.019)+p;
      const h=28*rise+5*Math.cos(b)+3.1*Math.sin(2*a+z*.055);
      const px=180+k*(x-8*si)*.985;
      const py=94+k*(.392*z-h*.96);
      const slot=Math.round(px*2);
      const gap=front[slot]-py;
      if(lastX>slot)for(let j=Math.max(0,slot);j<Math.min(721,lastX);j++){
        front[j]=Math.min(front[j],py+(lastY-py)*(j-slot)/(lastX-slot));
      }
      lastX=slot;lastY=py;
      if(px<2.4||px>357.6||py<2.4||py>191.6||gap<.31)continue;
      const fade=Math.min(1,(px-1)/31,(359-px)/31,(z+110)/40);
      const side=.5+.5*Math.sin(a+.32);
      const intensity=Math.max(0,Math.min(6,Math.round((.58*side+.21*(co+1)+.12*z/100)*6)));
      const crest=rise+.12*Math.sin(z*.06+2*a);
      const color=crest>1.03?'#f7541d':crest>.85?'#ff8d48':crest>.7?'#ffc597':colors[intensity];
      const radius=Math.min(k*(crest>.7?1.55:.88+.44*side+.19*(co+1)),.27+gap*.5);
      samples2.push([px,py,radius,color,fade]);
    }
    ctx.save();
    for(let j=0;j<19;j++)for(let i=0;i<36;i++){
      const x=5+10*i,y=7+10*j;
      const above=y<front[x*2]-6;
      if(above||y>154||x<21||x>339){
        ctx.beginPath();ctx.arc(x,y,1.15,0,range);ctx.fillStyle='#e6e8e4';ctx.fill();
      }
    }
    for(let i=samples2.length-1;i>=0;i--){
      const [x,y,r,col,opacity]=samples2[i];
      ctx.globalAlpha=opacity;ctx.fillStyle=col;
      ctx.beginPath();ctx.arc(x,y,r,0,range);ctx.fill();
    }
    ctx.restore();
  };
})();
