// Orthographic view of a fixed lunar sphere. A directional light rotates
// through its phases. The projected lit fraction is (1 + cos(angle)) / 2.
(() => {

  const spots=[[-.32,-.30,.32],[.08,-.18,.20],[.34,-.04,.225],[.62,-.26,.123],
    [-.74,.075,.19],[-.29,.029,.217],[-.054,.25,.089],[-.5,.38,.07],[.45,.47,.076],
    [.04,.66,.088],[-.48,.19,.037],[.16,-.64,.08],[.24,.008,.078],[.36,-.35,.09],
    [-.61,-.55,.054],[-.14,-.38,.045],[.70,.29,.03],[.58,.58,.053],[.53,-.119,.055]];
  const sky=[],surface=[];
  for(let y=0;y<19;y++)for(let x=0;x<36;x++){
    const u=5+x*10,v=7+y*10;
    if(Math.hypot(u-180,v-97)>99)sky.push([u,v]);
  }
  // Sample latitude rings at nearly equal arc lengths so that the limb
  // recedes naturally, with visibly smaller, closer marks.
  for(let j=0;j<93;j++){
    const lat=((j+.5)/93-.5)*Math.PI, r=Math.cos(lat);
    const n=Math.max(2,Math.round(93*r));
    for(let i=0;i<n;i++){
      const lon=((i+.5)/n-.5)*Math.PI;
      const x=r*Math.sin(lon),y=Math.sin(lat),z=r*Math.cos(lon);
      const xx=x*.97-y*.243,yy=y*.97+x*.243;
      let rock=1;
      for(const [a,b,radius] of spots){
        const d=Math.hypot(xx-a,yy-b)/radius+.058*Math.sin(x*54)*Math.cos(y*37);
        if(d<1)rock=Math.min(rock,.54+.24*d);
        else if(d<1.17&&radius<.115)rock=1.24;
      }
      surface.push([180+91*xx,97+91*yy,x,z,rock*(.92+.08*Math.cos(x*94+y*71))]);
    }
  }
  const palette=['#af552c','#df6026','#fa7e30','#ff9e43','#ffb958','#ffcb78','#ffdc93','#ffe5af','#fff0cb','#fff7de'];
  art.moon=(c,t,s,prev,data,prior)=>{
    for(const [x,y] of sky)dot(c,x,y,1.17,'#354044');
    const to=Math.acos(2*data.fraction-1);
    const from=!prior?Math.PI-.27:Math.acos(2*prior.fraction-1);
    const a=from+(to-from)*easeInOut(t,1.95);
    const lx=Math.sin(a),lz=Math.cos(a);
    for(const [u,v,x,z,rock] of surface){
      const light=x*lx+z*lz;
      if(light<=0){
        dot(c,u,v,.41+.31*z,z<.20?'#536369':'#3e4b50');
      }else{
        const strength=Math.pow(light,.48)*rock;
        const index=Math.min(9,Math.floor(10.6*strength));
        dot(c,u,v,Math.min(1.36,(.51+.71*Math.sqrt(z))*(.86+.33*strength)),palette[index]);
      }
    }
  };
})();
