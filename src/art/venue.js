// Section occupancy. Coordinates are measured from the center of the stage.
// The stage and floor use finer marks than the rows of assignable seats.
(() => {
  const pos = [0,-1.055,1.055], filled = [132,111,93];
  const banks = pos.map((theta,k)=>{
    const seats=[];
    for(let row=0;row<12;row++){
      const radius=59+row*8.22, count=row+7;
      for(let seat=0;seat<count;seat++){
        const a=theta+(.5-(seat+.5)/count)*.968;
        seats.push({x:radius*Math.sin(a),z:-radius*Math.cos(a),y:4+row*5.25,row,
          score:((seats.length*71+(k+1)*23)%151)/151+row*.031});
      }
    }
    seats.sort((a,b)=>a.score-b.score).forEach((p,i)=>p.taken=i<filled[k]);
    // Precompute a small neighborhood. Perspective can compress the tangential
    // spacing at the ends of a row, so size each mark to its nearest neighbor.
    for(const a of seats)a.near=seats.filter(b=>a!==b&&Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)<15);
    return seats;
  });
  const smooth=q=>q<0?0:q>=1?1:q*q*(3-2*q);
  const stage=[];
  for(let row=0;row<4;row++){
    const r=36+row*3.4, n=Math.round(2*Math.PI*r/4);
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n;
      if(row>0&&Math.cos(a)<-.1)continue;
      stage.push([r*Math.sin(a),r*Math.cos(a),5.5-row*2,row]);
    }
  }
  const support=[];
  for(let k=0;k<3;k++){
    for(let j=0;j<=40;j++){
      const a=pos[k]+(j/40-.5)*1.015;
      for(let h=0;h<=11;h++)support.push([154*Math.sin(a),-154*Math.cos(a),h*5.5,j%8===0,a]);
    }
  }
  art.venue=(c,t,s,previous)=>{
    const goal=-.38*pos[s], from=previous==null?-.43:-.38*pos[previous];
    const u=t<0?1:smooth(t/1.22);
    const yaw=from+(goal-from)*u;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),pitch=.636, cs=Math.cos(pitch),sn=Math.sin(pitch);
    function project(x,z,height){
      const d=z*cy+x*sy,k=1.04*590/(590-d*cs-height*sn);
      return [180+k*(x*cy-z*sy),145+k*(d*sn-height*cs),k];
    }
    function mark(x,y,r,color,hollow=false) {
      if(x-r<0||x+r>360||y-r<0||y+r>194)return;
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      if(hollow){c.strokeStyle=color;c.lineWidth=.77;c.stroke()}
      else {c.fillStyle=color;c.fill()}
    }
    c.save();
    for(let i=-21;i<=21;i++)for(let j=-19;j<=7;j++){
      const [x,y,f]=project(i*11,j*11,-3);
      mark(x,y,.99*f,'#313d41');
    }
    for(const [x,z,y,post,angle] of support){
      const fade=smooth((Math.abs(angle+yaw)-1.3)/.27);
      if(!fade)continue;
      c.globalAlpha=fade*.84;
      const [a,b,f]=project(x,z,y);
      mark(a,b,(post?1.22:.75)*f,post?'#485356':'#354246');
    }
    c.globalAlpha=1;
    for(let k=0;k<3;k++){
      const focus=k===s;
      for(const p of banks[k])p.at=project(p.x,p.z,p.y);
      for(const p of banks[k]){
        const [x,y,f]=p.at;
        let gap=6.72*f;
        for (const n of p.near){
          const [a,b]=n.at;
          gap=Math.min(gap,Math.sqrt((a-x)**2+(b-y)**2));
        }
        const radius=gap*.415;
        const light=focus&&t>=0?Math.max(0,1-Math.abs(t-.88-p.row*.088)/.23):0;
        const color=focus?(light>.58?'#ffe3a0':light>.12?'#ffac47':p.row<5?'#ff8039':'#ff6328'):(p.row<4?'#b2bab7':'#839195');
        mark(x,y,p.taken?radius:radius*.63,p.taken?color:focus?'#bb7955':'#647377',!p.taken);
      }
    }
    for(const side of [-1,1]){
      const fade=smooth((side*yaw+.30)/.28);
      if(!fade)continue;
      c.globalAlpha=fade*.86;
      const theta=1.58*side;
      for(let j=0;j<26;j++){
        const r=61+j*3.66, h=j*2.28;
        for(let i=0;i<h;i+=4.5){
          const [x,y,f]=project(r*Math.sin(theta),-r*Math.cos(theta),i);
          mark(x,y,f*(j%4===0?1.05:.72),j%4===0?'#576467':'#3b484d');
        }
      }
    }
    c.globalAlpha=1;
    for(const [x,z,y,row] of stage){
      const [a,b,f]=project(x,z,y);
      mark(a,b,(row?1.39:1.68)*f,['#ffdda0','#dfa26a','#a9724c','#745344'][row]);
    }
    for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
      const d=Math.abs(i)+Math.abs(j);
      if(i&&j&&d>3)continue;
      const [x,y,f]=project(i*5.1,j*5.1,5.5);
      const light=t<0?0:Math.max(0,1-Math.abs(t-.53-d*.036)/.22);
      mark(x,y,(1.72-d*.12+.21*light)*f,light>.35?'#fffdf5':'#fff0be');
    }
    c.restore();
  };
})();
