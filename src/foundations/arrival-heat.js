// Match equal volumes across the four nights before resolving the lead.
// Fixed positions and exact labels keep the full comparison visible throughout.
function drawArrivalHeat(ctx,t,index,venueShows){
  const times=[...new Set(venueShows.map(s=>s.time))];
  const nights=[...new Set(venueShows.map(s=>s.day))];
  const cells=venueShows.map(s=>({
    day:s.day,column:times.indexOf(s.time),value:s.intervals[3],units:Math.round(s.intervals[3]/20)
  }));
  const [peak,second]=cells.filter(c=>c.column===index).sort((a,b)=>b.value-a.value);
  const ink=tokens['chart.ink'],sub=tokens['color.sub'];
  const colors=['#ffb37f','#ff894e','#f75a24','#bc360b'];
  const pitch=11.2;
  const column=k=>99+119*k;
  function dot(x,y,r,color){
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function label(text,x,y,color,size,align='center',bold=false){
    ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font=(bold?'600 ':'500 ')+size+'px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(text,x,y);
  }
  ctx.save();
  ctx.fillStyle=tokens['color.tint'];ctx.beginPath();
  ctx.roundRect(column(index)-55,0,110,179,13);ctx.fill();
  times.forEach((hour,k)=>label(hour,column(k),13,k===index?ink:sub,15,'center',k===index));
  // The last beat spans just the excess. A one-dot margin gets enough
  // time to register, while larger margins resolve in consecutive steps.
  const split=.76-.035*Math.max(0,peak.units-second.units-1);
  for(const [row,day] of nights.entries()){
    const y=44+row*38;
    label(day,1,y,day===peak.day?ink:sub,15,'left',day===peak.day);
    for(const cell of cells){
      if(cell.day!==day)continue;
      const {column:k,value,units}=cell,x=column(k);
      const color=colors[Number(value>=150)+Number(value>=200)+Number(value>=250)];
      for(let j=0;j<15;j++){
        const cx=x-42+Math.floor(j/3)*pitch,cy=y+(1-j%3)*pitch;
        if(j>=units){
          dot(cx,cy,1.96,k===index?'#dcc7b9':tokens['color.border']);
          continue;
        }
        const lead=cell===peak&&j>=second.units;
        const start=lead?split+(j-second.units)*(.84-split)/Math.max(1,units-second.units-1):
          j*(split-.15)/Math.max(1,second.units-1);
        const u=k===index?Math.max(0,Math.min(1,(t-start)/.16)):1;
        // Emphasize one matched quantity on each night simultaneously.
        // The smaller resting dots are always distinct from vacant sites.
        const rise=1-(1-u)**3;
        const lift=Math.sin(Math.PI*u);
        ctx.globalAlpha=.55+.45*rise;
        dot(cx,cy+.74*(1-rise),3.6+1.08*rise+.64*lift,lead?ink:color);
        ctx.globalAlpha=1;
      }
      label(value,x+46,y,ink,cell===peak?18:15,'right',cell===peak);
    }
  }
  const gap=peak.value-second.value;
  for(let k=0;k<colors.length;k++)dot(6+k*11,195,4.6,colors[k]);
  label('1 dot ≈ 20 arrivals',50,195,sub,14,'left');
  const margin=gap?'+'+gap+' over '+second.day:'Tied for first';
  label(margin,397,195,ink,14,'right',true);
  dot(385-ctx.measureText(margin).width,195,4.65,ink);
  ctx.restore();
}
