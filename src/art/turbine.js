// The marked blade is a revolution counter. Every part of the rotor is sampled
// in its own plane before the nacelle yaw and the camera projection are applied.
(() => {
  const turn = Math.PI * 2;
  const yaw = -.56, pitch = .215;
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const focal = 405, hub = 15.8, nose = 15, ground = -78;
  const toWorld = (x,y,z) => [cy*x+sy*z, hub+y, cy*z-sy*x];
  function project(x,y,z) {
    const depth = y*sp+z*cp, scale = focal/(focal-depth);
    return [184+x*scale, 96-(y*cp-z*sp)*scale, scale, depth];
  }
  const inks = ['#171c1e','#242826','#343a37','#4d544f','#707871','#969c95','#b9beb7','#d1d5cf'];
  const warm = ['#cd3514','#ec4415','#f95b1d','#ff7127','#ff893f','#ffad67'];
  function mark(ctx,x,y,r,k) {
    ctx.beginPath();ctx.arc(x,y,r,0,turn);ctx.fillStyle=k;ctx.fill();
  }
  const land = [], tower = [], motor = [], dots = [];
  for(let j=0;j<19;j++)for(let i=0;i<36;i++){
    const x=i*10+5,y=j*10+7;
    if(y<131) dots.push([x,y,1.12,'#e8e9e5']);
  }
  // A shallow, rolling field of dots recedes toward the far edge of the site.
  for(let j=-21;j<=6;j++) for(let i=-55;i<=55;i++) {
    const x=i*5.5, z=j*9;
    const hills = Math.min(1,(x/98)**2+(z/190)**2) *
      (9+6.5*Math.sin(.03*x+.008*z)+3.6*Math.cos(.035*z+.008*x));
    const [u,v,k] = project(x,ground+hills,z);
    if(u<5||u>355||v<5||v>189)continue;
    const shade=Math.round((Math.sin(.033*x+.008*z)*.5+.5)*2);
    land.push([u,v,k*(1.05+(j+21)*.014),['#d7dbd6','#e2e4df','#eaeae6'][shade],x,z]);
  }
  // A tapered cylinder with its lit side facing the same direction as the hub.
  for(let row=0;row<36;row++){
    const h=row/35, radius=9.9-4.65*h;
    const half=Math.round(radius*Math.PI/3.14);
    for(let i=0;i<=half;i++) {
      const a=Math.PI*(i/half-.5);
      const [u,v,k]=project(radius*Math.sin(a),ground+(hub-ground)*h,radius*Math.cos(a));
      const light=.5+.5*Math.cos(a+.9);
      tower.push([u,v,k*(1.22-light*.4),inks[Math.round(6*light**2)]]);
    }
  }
  for(let j=-10;j<=6;j++) {
    const z=j*2.25, radius=8.8-.72*Math.max(0,-j-6)**1.35;
    for(let i=0;i<=13;i++) {
      const a=-.34+Math.PI*i/13;
      const [u,v,k]=project(...toWorld(radius*Math.cos(a),radius*Math.sin(a),z));
      const light=.5+.5*Math.sin(a-.66);
      motor.push([u,v,k*(1.02-.37*light),j===-8?warm[2]:inks[Math.round(6*light)]]);
    }
  }
  // The nacelle's domed spinner faces the viewer at an angle.
  const spinner=[];
  for(let j=0;j<=7;j++) {
    const a=j*Math.PI/14, radius=9.6*Math.cos(a);
    const n=Math.max(1,Math.round(radius*turn/2.56));
    for(let i=0;i<n;i++){
      const b=i*turn/n, x=radius*Math.cos(b), y=radius*Math.sin(b),z=9.6*Math.sin(a);
      if(sy*x*-1+sp*y+cy*z<0)continue;
      const [u,v,k]=project(...toWorld(x,y,nose+z));
      const light=Math.max(0,(y*.75+z*.62-x*.27)/9.6);
      spinner.push([u,v,k*(1.19-.25*light),inks[Math.round(6*light)]]);
    }
  }
  const blade=[];
  // Airfoil sections are wider at the shoulder and twist toward the tip.
  for(let i=0;i<31;i++){
    const p=i/30,r=8+p*64;
    const chord=6+8.8*Math.min(1,p/.19)-12.6*p**1.48;
    const n=Math.max(1,Math.round(chord/2.26));
    const twist=.39-.29*p;
    for(let j=0;j<n;j++) {
      const f=(j+.5)/n, cross=(f-.5)*chord;
      const tangent=(p**3)*4.2+cross*Math.cos(twist);
      const z=nose+1.1+cross*Math.sin(twist)+1.4*Math.sin(f*Math.PI);
      blade.push([r,tangent,z,f]);
    }
  }
  function group(ctx,points) {for(const [x,y,r,c] of points)mark(ctx,x,y,r,c)}
  // Only the rotor moves. Rasterize the stationary field and tower once at
  // the display resolution so the surrounding gallery can keep its cadence.
  let plate;
  function landscape() {
    plate=document.createElement('canvas');
    plate.width=900;plate.height=485;
    const ctx=plate.getContext('2d');
    ctx.scale(2.5,2.5);
    group(ctx,dots);
    for(const [u,v,r,ink,x,z] of land) {
      const shade=x>=0&&x<79&&Math.abs(z+x*.22)<9-x*.055;
      mark(ctx,u,v,r,shade?'#adb3a9':ink);
    }
    group(ctx,tower);
    group(ctx,motor);
  }
  art.turbine=(ctx,t,s,prev,data)=>{
    const rpm=data.rpm;
    const angle=-.32+(t<0?0:t)*turn*rpm/60;
    if(!plate)landscape();
    ctx.drawImage(plate,0,0,360,194);
    // Each blade traces the same orbit with exactly one third of a turn offset.
    const faces=[];
    for(let j=0;j<3;j++) {
      const a=angle+turn*j/3, sin=Math.sin(a), cos=Math.cos(a);
      for(const [r,cross,z,f] of blade) {
        const [u,v,k]=project(...toWorld(r*sin+cross*cos,r*cos-cross*sin,z));
        const light=.48+.34*(f-.5)+.21*Math.cos(a+.5);
        const ink=j===0?warm[Math.round(5*light)]:inks[Math.floor(4*light)];
        mark(ctx,u,v,k*1.65,'#fff');
        faces.push([u,v,k*(.852+.085*(1-f)),ink]);
      }
    }
    group(ctx,faces);
    // Knock out the far-side blade roots under the near surface of the spinner.
    const [x,y,k]=project(...toWorld(0,0,nose));
    mark(ctx,x,y,9.85*k,'#fff');
    group(ctx,spinner);
  };
})();
