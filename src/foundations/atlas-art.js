// A map uses position. The two composition studies repartition the same
// 200 equal-weight marks, five visits apiece. Selection only changes ink.
function atlasArt(type,ctx,t,index){
  const tau=2*Math.PI;
  const accent=tokens['color.accent'],ink=tokens['color.ink'],trace=tokens['chart.grid'];
  const names=['Search','Referrals','Direct'],shares=[50,30,20];
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{const u=clamp(n);return u*u*(3-2*u)};
  function dot(x,y,r,color){
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function label(text,x,y,align,selected){
    ctx.fillStyle=selected?ink:'#60635e';
    ctx.font=(selected?'600':'500')+' 16px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);
  }
  function line(points,color,weight){
    ctx.strokeStyle=color;ctx.lineWidth=weight;
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);ctx.stroke();
  }
  // The warm edge reads just the chosen sector or block. Neither its
  // boundary nor the amount of ink allocated to each category moves.
  function paint(group,order){
    if(group!==index)return ['#303532','#697473','#aeb8b3'][group];
    const edge=1-clamp(Math.abs(t*1.48-.24-order)/.24);
    return edge>.72?'#ffbd58':edge>.3?'#ff8738':accent;
  }
  function map(){
    // Same Natural Earth contours as the projected globe. Sample neighboring
    // coastline points once onto an equirectangular lattice, excluding Antarctica.
    const pitch=6.42;
    const locations=[['Lisbon',38.72,-9.14],['Austin',30.27,-97.74],['Kyoto',35.01,135.77]]
      .map(([name,lat,lon])=>({name,x:200+lon*61*pitch/360,y:43+(82-lat)*pitch/6}));
    const selected=locations[index];
    if(!atlasArt.coast){
      atlasArt.coast=Array.from({length:61*25},(_,i)=>{
        const col=i%61,row=Math.floor(i/61);
        const lat=82-row*6,lon=(col-30)*360/61;
        let coverage=0;
        for(let v=-1;v<=1;v++){
          const band=landRows[56+Math.round(lat*114/180)+v];
          const offset=Math.round((lon+180)*band.length/360);
          for(let j=-1;j<=1;j++)if(band[(offset+j+band.length)%band.length]==='1')coverage++;
        }
        return [200+(col-30)*pitch,43+row*pitch,coverage>=4];
      });
    }
    for(const [x,y,land] of atlasArt.coast){
      if(locations.some(p=>Math.hypot(p.x-x,p.y-y)<10||y<p.y&&Math.abs(p.x-x)<3.6))continue;
      dot(x,y,land?2.71:1.03,land?'#77817d':trace);
    }
    for(const [i,p] of locations.entries()){
      const active=i===index;
      label(p.name,p.x,13,'center',active);
      line([[p.x,27],[p.x,p.y]],'#ccd0cc',1.3);
      if(active){
        const length=ease(t/.72)*(p.y-27);
        line([[p.x,27],[p.x,27+length]],accent,2);
      }
      dot(p.x,p.y,active?7.3:5.5,active?accent:ink);
      dot(p.x,p.y,2.1,'#fff');
    }
    // Trace a city name down to the site's actual position. Marker sizes
    // distinguish focus only. Exact output lives in the adjacent label.
    if(t<.72)dot(selected.x,27+ease(t/.72)*(selected.y-27),3.3,accent);
  }
  function pie(){
    // Every concentric row has the same angular boundaries. Cumulative
    // rounding ensures exactly 100, 60 and 40 dots across the eight rows.
    const boundary=[0,.5,.8,1],rings=[6,11,17,22,28,33,39,44];
    const cx=200,cy=104;
    for(let x=8;x<400;x+=12)for(let y=8;y<208;y+=12){
      if(Math.hypot(x-cx,y-cy)>99&&(x>104&&x<296||y<20||y>180))dot(x,y,1.4,trace);
    }
    let prior=0;
    for(const [row,total] of rings.entries()){
      const r=12+row*10.9;
      const cuts=boundary.map(f=>Math.round((prior+total)*f)-Math.round(prior*f));
      for(let group=0;group<3;group++){
        const count=cuts[group+1]-cuts[group],angle=boundary[group]*tau;
        const span=shares[group]*tau/100;
        for(let i=0;i<count;i++){
          const portion=(i+.5)/count,a=angle+portion*span;
          dot(cx+r*Math.sin(a),cy-r*Math.cos(a),4.56,paint(group,portion));
        }
      }
      prior+=total;
    }
    const leaders=[[[296,104],[311,104]],[[121,160],[55,160]],[[142,28],[55,28]]];
    const labels=[[321,94],[55,124],[55,45]];
    for(let i=0;i<3;i++){
      const [x,y]=labels[i],active=i===index;
      line(leaders[i],active?accent:'#b6bbb7',1.6);
      label(names[i],x,y,i?'center':'left',active);
      label(shares[i]+'%',x,y+19,i?'center':'left',active);
    }
  }
  function treemap(){
    // A single fixed pitch gives both rectangle area and population the
    // same ratio. The gutters stay outside the three allocated rectangles.
    for(const x of [7,22,37,363,378,393])for(let y=36;y<180;y+=15)dot(x,y,1.85,trace);
    const blocks=[[53,36,10],[212,33,6],[212,129,4]];
    for(const [i,[x,y,height]] of blocks.entries()){
      for(let v=0;v<height;v++)for(let u=0;u<10;u++){
        dot(x+u*15,y+v*15,6.27,paint(i,(u+v)/(8+height)));
      }
      label(names[i]+' · '+shares[i]+'%',x-5,i===2?196:12,'left',i===index);
    }
  }
  ctx.save();
  if(type==='map')map();
  else if(type==='pie')pie();
  else if(type==='treemap')treemap();
  ctx.restore();
}
