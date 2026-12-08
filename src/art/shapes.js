const O=tokens['chart.accent'], I=tokens['chart.ink'], Q=tokens['chart.inactive'],
  F=tokens['chart.grid'], G=tokens['chart.highlight'], tau=2*Math.PI;
const pulse=(p,n=6)=>Math.pow(.5+.5*Math.cos(p),n);
function dot(c,x,y,r,k){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=k;c.fill()}
function grid(fn){
 const pitch=parseFloat(tokens['chart.pitch']);
 for(let j=0;j<19;j++)for(let i=0;i<36;i++)fn(i*pitch+5,j*pitch+7,i,j);
}
function backdrop(c,skip=()=>false){grid((x,y)=>{if(!skip(x,y))dot(c,x,y,parseFloat(tokens['chart.trace-radius']),F)})}
function sun(c,t,s){
 const phase=t*tau/seconds('sunrise'),ox=189+61*Math.sin(phase+s*.6),oy=118-46*Math.cos(phase+s*.6);
 grid((x,y,i,j)=>{
  const d=Math.hypot(x-ox,y-oy),wave=pulse(d*.39-phase*5);
  const hill=150-44*Math.exp(-((x-88)**2)/4850)-21*Math.exp(-((x-297)**2)/2400);
  const land=y>hill,ring=Math.max(0,1-Math.abs(d-79)/20);
  let r=1.35+wave*ring*1.75,ink=ring>.1&&wave>.43?'#ffb592':F;
  if(d<60){ink=y>oy+14?'#f95219':y<oy-14?'#ff8531':'#ff6a1e';r=4.23+.31*wave}
  if(land){r=4.12;ink=j===18?O:(x>ox-70&&x<ox+70?'#ffc59d':Q)}
  dot(c,x,y,r,ink);
 })
}
const seats=Array.from({length:8},(_,r)=>Array.from({length:8+r*2},(_,i)=>{
 const a=(i/((8+r*2)-1)-.5)*2.08;
 const R=63+r*12.5;
 return [180+R*Math.sin(a)*1.15,19+R*Math.cos(a),r,i];
})).flat();
function theatre(c,t,s,prev,data){
 const total=data.scanned;
 for(let i=0;i<seats.length;i++){
  const [x,y,r]=seats[i],shine=t>=0&&i<total?Math.max(0,1-Math.abs(t-.23-i/total*1.65)/.24):0;
  dot(c,x,y,4.3+shine*.91,i<total?(shine>.5?'#ffc775':'#ff7133'):(shine>.5?'#929d9d':'#566369'));
 }
 for(let i=0;i<25;i++){
  const x=13+(i*139)%334,y=10+(i*31)%40;
  if(Math.abs(x-180)>33&&Math.abs(x-180)<124&&y>35)continue;
  if(Math.abs(x-180)>30)dot(c,x,y,1.12+pulse(i)*1.2,'#e6ae6b')
 }
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(!i||!j||Math.abs(i)+Math.abs(j)<3)
 dot(c,180+i*8,37+j*8,3.5-.54*(Math.abs(i)+Math.abs(j)),'#ffe4a7');
}
const land=landRows.flatMap((row,i)=>{const a=(i-56)*Math.PI/114;return Array.from(row,(v,j)=>{let b=j*tau/row.length-Math.PI;return [Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b),+v]})});
function globe(c,t,s,prev){
 backdrop(c,(x,y)=>Math.hypot(x-180,y-97)<100);
 const [lat,lon]=[[38.72,-9.14],[30.27,-97.74],[35.01,135.77]][s].map(v=>v*tau/360);
 const from=prev==null?lon-.14-.88:[-9.14,-97.74,135.77][prev]*tau/360-.14;
 const delta=((lon-.14-from+tau*1.5)%tau)-Math.PI;
 const a=from+delta*easeInOut(t,1.55),ca=Math.cos(a),sa=Math.sin(a),ck=Math.cos(.27),sk=Math.sin(.27);
 function project(x,y,z){const b=z*ca+x*sa;return [180+93*(x*ca-z*sa),97-93*(y*ck-b*sk),y*sk+b*ck]}
 for(const [x,y,z,v] of land){
  const [u,w,d]=project(x,y,z);if(d<.1)continue;
  c.globalAlpha=d*.75+.25;
  dot(c,u,w,v?.48+.61*d:.25+.27*d,v?'#333733':'#bbc0b8');
 }
 c.globalAlpha=1;
 const [x,y,depth]=project(Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon));
 if(depth>.06) {dot(c,x,y,6.2,'#fff');dot(c,x,y,4.5,O)}
}
function easeInOut(t,length){
 const v=t<0?1:Math.min(1,t/length);
 return v*v*(3-2*v);
}
const readings=[[1,2,4,6,7,9,8,6,7,6,5,2,1],[1,1,3,4,5,4,6,8,7,5,4,3,1],[1,2,3,5,4,6,3,2,3,4,3,2,1]];
// Three columns per hour and two rows per kWh put all 13 observations on
// exact grid centers. The intermediate columns connect the readings.
const ridgeFields=readings.map(values=>{
 const peak=3*values.indexOf(Math.max(...values));
 const heights=Array.from({length:3*(values.length-1)+1},(_,x)=>{
  const i=Math.min(values.length-2,Math.floor(x/3)),f=x/3-i;
  return Math.round(2*(values[i]+f*(values[i+1]-values[i])));
 });
 return {heights,peak};
});
function ridge(c,t,s){
 const {heights,peak}=ridgeFields[s],head=peak*easeInOut(t,1.6);
 const light=t<0?0:1-easeInOut(Math.max(0,t-1.6),.42);
 const pitch=9,base=187,origin=(360-(heights.length-1)*pitch)/2;
 heights.forEach((height,x)=>{
  // Keep the orange path continuous on steep steps. Recolor a filled
  // position on the higher side instead of adding an off-grid connector.
  const neighbor=Math.min(heights[x-1]??height,heights[x+1]??height);
  const edge=Math.min(height,neighbor+1);
  for(let row=1;row<=20;row++){
   const depth=height-row;
   const wave=x>peak?0:light*Math.max(0,1-Math.abs(x-head+depth*.28)/4);
   let r=1.25,color=F;
   if(row===height&&x===peak){r=4.12;color=I}
   else if(row<=height&&row>=edge){r=3.83+.25*wave;color=wave>.52?G:O}
   else if(row<edge){
    r=Math.max(2.45,3.68-.17*depth)+.27*wave;
    color=depth<=2?'#ffac76':depth<=5?tokens['chart.echo']:'#ffddc6';
   }
   dot(c,origin+x*pitch,base-row*pitch,r,color);
  }
 });
}
function target(c,t,s,prev,data,prior){
 const pct=completion(data),old=prior?completion(prior):pct;
 backdrop(c,(x,y)=>{let d=Math.hypot(x-180,y-98);return d<95});
 for(let i=0;i<100;i++){
  const a=(Math.floor(i/2)+.8)*tau/50.7,r=i%2?80:68;
  const q=pct===old?0:(i+.5-old)/(pct-old),age=t-q*.38;
  const h=q>0&&q<1&&age>=0&&age<.24?Math.sin(Math.PI*age/.24)**2:0;
  dot(c,180+Math.sin(a)*r,98-Math.cos(a)*r,(i%2?4.18:3.74)+h*.48,i>=pct?(h>.4?'#b1b4ac':Q):i===pct-1?I:h>.3?G:O);
 }
 c.save();c.textAlign='center';c.fillStyle=I;c.font='500 36px "Helvetica Neue",Arial,sans-serif';
 const remaining=Number(Math.abs(data.goal-data.value).toFixed(3)).toLocaleString('en-US');
 c.font='500 '+Math.min(36,Math.floor(160/remaining.length))+'px "Helvetica Neue",Arial,sans-serif';
 c.fillText(remaining,180,98);c.fillStyle='#60645c';c.font='500 14px "Helvetica Neue",Arial,sans-serif';
 c.fillText(data.value>data.goal?'kWh over':'kWh left',180,119);c.restore();

}
const activity=Array.from({length:7*12},(_,i)=>((i*67+Math.floor(i/7)*13+Math.floor(i/11)*37)%101));
const sessions=[[55,72,45,53,47,68,22],[71,51,83,64,50,46,44],[43,56,64,82,75,64,56]];
function calendar(c,t,s){

 for(let i=0;i<84;i++){
  const x=Math.floor(i/7),y=i%7,isHere=x===s+8;
  const n=sessions[x-8]?.[y]??activity[i],amp=isHere&&t>=0&&Math.abs(t-y*.054-.12)<.115;
  dot(c,42+x*25,23+y*24.5,2.3+.071*n,isHere?(amp?'#a83c14':I):n>65?O:n>32?'#ffab71':'#dedfd9');
 }
}
function wind(c,t,s){
 const speeds=[12,23,9,6,12,17,8,13],f=[1,5,7][s];
 for(let dir=0;dir<8;dir++){
  const angle=tau*dir/8;
  for(let row=0;row<8;row++){
   const rad=19+row*10.05,n=1+Math.floor(row*.77);
   if(dir%4===0&&row>5)continue;
   for(let j=0;j<n;j++){
    const a=angle+(j-(n-1)*.5)*9.65/rad,u=dir!==f||t<0?0:Math.max(0,1-Math.abs(row-(Math.round(speeds[dir]/3)+1-9*(t%4.4)/1.9))/1.6);
    const active=row<Math.round(speeds[dir]/3);
    dot(c,180+rad*Math.sin(a),97-rad*Math.cos(a),active?4.04+u*.49:1.37,active?dir===f?(u>.4?'#7b4636':I):O:F)
   }
  }
 }
 dot(c,180,97,5.5,I);
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='500 15px "Helvetica Neue",Arial,sans-serif';
 c.fillStyle='#62655f';
 for(const [letter,x,y] of [['N',180,12],['E',286,97],['S',180,182],['W',74,97]]){
   c.fillText(letter,x,y);
 }
 c.restore();
}
function route(c,t,s){
 const dest=[[34,137],[110,47],[231,143],[322,48]];
 const paths=[];
 for(let i=0;i<3;i++){
  const [a,b]=dest[i],[d,e]=dest[i+1];
  for(let j=0;j<120;j++){const p=j/120, x=a+(d-a)*p,y=b+(e-b)*(.5-.5*Math.cos(p*Math.PI));paths.push([x,y,i,p])}
 }
 grid((x,y)=>{
  let near=Infinity,which=0,u=0;
  for(const [a,b,i,p] of paths){const q=(x-a)**2+(y-b)**2;if(q<near){near=q;which=i;u=p}}
  if(dest.some(([a,b])=>Math.hypot(x-a,y-b)<15))return;
  const lift=t<0||which!==s?0:Math.max(0,1-Math.abs(u-((t%4.8)-.48)/2.15)/.21);
  dot(c,x,y,near<70?3.7+.8*lift:1.26,near<70?which===s?(lift>.5?G:O):'#9c9e98':F);
 });
 dest.forEach(([x,y],i)=>{dot(c,x,y,10.3,i===s+1?O:I);dot(c,x,y,4.35,'#fff')});
}
function chat(c,t,s){
 const phase=t*tau/seconds('conversation');
 grid((x,y,i,j)=>{
  const a=Math.hypot(Math.max(0,Math.abs(i-14)-6),Math.max(0,Math.abs(j-6)-1.5));
  const b=Math.hypot(Math.max(0,Math.abs(i-23)-5),Math.max(0,Math.abs(j-11)-1.5));
  let k=F,r=1.34;
  if(a<5.3||(i>=8&&i<=21-j&&j>=10&&j<=14)){k=O;r=4.25;
   for(let q=0;q<3;q++)if(Math.hypot(i-(10+4*q),j-6+Math.round(1.4*pulse(phase-q*1.35,5)))<1.15)r=0;
  }else if(a>6.4&&(b<4.8||(i>=j+11&&i<=29&&j>=14))){
   k=I;r=4.19;
   if((j===10||j===13)&&i>22&&i<26+(s+1)*.7+Math.sin(phase))r=0;
  }
  if(r)dot(c,x,y,r,k)
 })
}
function warning(c,t,s){
 const failures=[3,1,5][s],bad=[4,15,21,30,35];
 for(let j=0;j<5;j++)for(let i=0;i<8;i++){
   const n=i+j*8,x=47+i*38,y=23+j*37,urgent=bad.slice(0,failures).includes(n);
   const flash=urgent&&t>=0&&t<.62?Math.sin(Math.PI*t/.62)**2:0;
   for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
     if(urgent?Math.abs(u)!==Math.abs(v):Math.abs(u)+Math.abs(v)>1)continue;
     dot(c,x+u*7.8,y+v*7.8,urgent?3.5+.26*flash:2.95,urgent?flash>.68?G:O:'#667779')
   }
 }
}
const art={sun,globe,ridge,calendar,theatre,wind,target,chat,warning,route,...storyExtras};
const archRows=Array.from({length:6},(_,i)=>{
 const r=93+11*i,n=Math.round(Math.PI*r/11);
 return Array.from({length:n+7},(_,j)=>{
  const a=Math.max(0,Math.min(1,(j-3)/n))*Math.PI;
  return [180-r*Math.cos(a),154-r*Math.sin(a)+11*Math.max(0,3-j,j-n-3),(j+.5)/(n+7)];
 })
}).flat().sort((a,b)=>a[2]-b[2]);
art.arch=(c,t,s,prev,{earlier:start,count,total})=>{
 const a=Math.round(start*archRows.length/total),b=Math.round((start+count)*archRows.length/total);
 archRows.forEach(([x,y,u],i)=>{
  const wave=pulse(t*tau/seconds('arch')-u*6,14),active=i>=a&&i<b;
  dot(c,x,y,4.18+.58*wave,active?wave>.55?'#ff9a29':O:i<a?'#deded8':'#a9aaa2');
 });
 for(let x=-4;x<=4;x++)for(let y=-5;y<=5;y++)if(!x||!y||Math.abs(x)+Math.abs(y)<3){
   const d=Math.hypot(x,y);dot(c,180+x*8.3,127+y*8.3,3.66-d*.43+.42*Math.sin(t*tau/3-d),O)
 }
};
art.curtain=(c,t,s,prev,data)=>drawCurtain(c,t,data.before/data.total);
art.party=(c,t,s,prev,data)=>drawTickets(c,t,data.size);
