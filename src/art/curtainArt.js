// Same 360 × 194 stage in the gallery and in Arrivals. The drapes occupy
// their own rows, so no curtain position can hide even one audience mark.
export function drawCurtain(ctx, t, share) {
  function dot(x,y,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI); ctx.fill();
  }
  function ease(x) {
    x=Math.max(0,Math.min(1,x));
    return x*x*(3-2*x);
  }
  const beat=t<0?4:(t+.76)%7.6;
  const open=ease(beat/2.15)-ease((beat-5.85)/1.75);
  const light=ease((beat-.9)/1.45)-ease((beat-5.22)/1.05);
  const velvet=['#e64a19','#ff6b25','#ff8c35','#f65b1c','#bd3215','#8d291b'];
  for (let v=0;v<11;v++) for (let i=-17;i<=17;i++) {
    const x=180+i*10.1, y=6+10*v, a=Math.abs(i);
    const edge=open*(4.1+8.6*Math.sin(Math.min(1,v/8)*Math.PI/2)-Math.max(0,v-7)*.93);
    const hem=1.8+1.25*Math.cos((a-4)*Math.PI/8)-1.7*open;
    if (a>=edge || v<hem) {
      // The pleats travel out with the fabric as it gathers at the wings.
      const fold=Math.floor(a-edge+6+v*.065)%6;
      const trim=v===10 || (a-edge<1 && a>=edge);
      dot(x,y,4.3,trim?'#ffad49':velvet[fold]);
    } else {
      const d=Math.abs(v-5)+a;
      const ray=(i===0&&d<=4)||(v===5&&a<=3)||d<=2;
      if (ray) {
        const focus=ease(light*1.65-d*.16);
        dot(x,y,(4.45-.42*d)*(.6+.4*focus),focus>.55?'#fff3bd':'#ffb23f');
      } else {
        const cone=Math.abs(a-(10-v*.95))<.55+v*.19;
        dot(x,y,cone?1.2+light*1.28:1.18,cone&&light>.3?'#af8050':'#40494b');
      }
    }
  }
  // Twenty seats per row. A center aisle and shallow curve read as a house.
  const early=share==null?null:Math.round(100*share);
  for (let j=0;j<5;j++) for (let i=0;i<20;i++) {
    const u=i-9.5, x=180+u*(13.45+j*.77)+Math.sign(u)*5;
    const y=138+j*12.25-16*(u/9.5)**2;
    const inside=early!=null && j*20+i<early;
    dot(x,y,5.05,inside?'#ff7935':early==null?'#364146':'#6a7b80');
  }
}
