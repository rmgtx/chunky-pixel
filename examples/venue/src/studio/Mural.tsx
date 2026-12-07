import { memo } from 'react';
import { usePixelLoop } from './usePixelLoop';

// A 76 × 29 mosaic. Each mark belongs to one layer of the illustration.
// The gaps are paper, including the window lights and the sky between fronds.
const W=76,H=29;
const brick=(x:number,y:number)=>((x*101+y*193+x*y*37)%29)/29;
const palms = new Set<string>();
function branch(x:number,y:number,dx:number,dy:number,h:number){
  for(let n=0;n<=40;n++){
    const u=n/40;
    palms.add(Math.round(x+dx*u)+','+Math.round(y+dy*u-h*4*u*(1-u)));
  }
}
for(const [x,y,s] of [[65,13,1],[71,16,.68],[22,21,.54]]){
  branch(x,y,2,16,0);
  if(s===1)branch(x+1,y,2,16,0);
  for(const dir of [-1,1])for(const [span,drop,rise] of [[7,2,3],[5,-3,1.5],[4,4,1.8],[2,-5,1]])
    branch(x,y,span*s*dir,drop*s,rise*s);
}
const rooftops=[
  [9,27,7,0],[15,25,5,0],[21,26,6,0],[25,23,6,0],[29,20,7,3],[35,22,5,0],[38,18,5,0],
  [42,21,5,0],[46,17,11,5],[56,20,4,0],[59,18,4,0],[62,24,6,0],[68,23,5,0],[72,20,4,0]
];
function color(x:number,y:number):[string,number,string]|undefined{
  const q=brick(x,y), dx=x-39,dy=y-14,d=Math.hypot(dx,dy);
  const star=Math.abs(x-52)+Math.abs(y-5);
  if(palms.has(x+','+y))return ['#58261d',4.45,'palm'];
  if((x===52&&y<=10)||(y===5&&Math.abs(x-52)<=4)||star<3||(Math.abs(x-52)===2&&Math.abs(y-5)===2))
    return ['#ff591b',star<2?4.65:star<4?3.7:2.55,'star'];
  if((x===40&&y>=14&&y<18)||(x===51&&y===11)||(x===38||x===42)&&y===17)return ['#9e3420',3.8,'roof'];
  if(y>=27-Math.floor((x-17)*.07)&&x>=17&&x<=74&&!(Math.abs(x-51)<3&&y>=23)){
    if(x%9===0&&y===26)return ['#ffc373',3.9,'lamp'];
    return [q<.25?'#88321d':'#69291d',4.4,'wall'];
  }
  for(const [left,top,width,dome] of rooftops){
    if(x<left||x>=left+width)continue;
    if(y<top&&(!dome||Math.hypot(x-left-dome,y-top)>dome+.15))continue;
    if(left===46&&y>=22&&Math.abs(x-51)<=2&&Math.hypot(x-51,Math.min(y-24,0))<=2.5)return ['#ffd899',4.15,'lamp'];
    if(y===top+2&&(x-left)%3===1)return ['#ffe4a5',3.8,'lamp'];
    const tint=x<28?'#ff9950':x<38?'#f65517':x<46?'#d54318':left===46?(y<top?'#f34b12':'#b93314'):'#963219';
    return [q<.15?'#ec551f':tint,4.3,'roof'];
  }
  if(y>=22+2.3*Math.sin(x/5.4)-.115*(x-21)&&x>=8)
    return [x<18?'#ffd5ad':q>.3?'#ff8742':'#ff9d51',x<14?3.15:4.22,'hill'];
  if(d<10.55)return [dy>1?'#ff6c22':dy>-4?'#ff852c':'#ffa03b',4.37,'sun'];
  if(star<7)return ['#ffd393',Math.max(1,4-star*.38),'sky'];
  if(x<2||y<1||x===75||q<.07)return;
  if((x===21&&y===9)||(x===61&&y===5)||(x===12&&y===19)||(x===29&&y===3)||(x===72&&y===4))return ['#ff6a20',3.25,'star'];
  const radius=Math.min(3.75, Math.max(0,(x-4)*.12),Math.max(0,4.8-(d-10)*.15),(y+1)*.47);
  if(radius<.86)return;
  return [d<14?'#ffd291':d<19?'#ffdfa9':'#ffdfc4',radius,'sky'];
}
const groups=new Map<string,string>();
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const mark=color(x,y);if(!mark)continue;
  const [ink,r,part]=mark, key=[ink,(Math.round(r*4)/4),part].join('/');
  groups.set(key,(groups.get(key)??'')+'M'+(x*10+5)+' '+(y*10+5)+'h.01');
}
// Every cell has a fixed center. Celestial bodies move through the lattice
// by changing a mark's color and radius, never by sliding a layer of dots.
const tau=2*Math.PI;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const u=clamp(v);return u*u*(3-2*u)};
function blend(a:number,b:number,t:number){
  const k=clamp(t),j=1-k;
  return (Math.round((a>>16)*j+(b>>16)*k)<<16)|
    (Math.round(((a>>8)&255)*j+((b>>8)&255)*k)<<8)|
     Math.round((a&255)*j+(b&255)*k);
}
const tower:Record<string,number>={palm:0x302536,wall:0x40283b,hill:0xb36765,roof:0x723e48,lamp:0xffb53c};
const stars=[[12,17],[17,10],[22,7],[27,13],[30,4],[36,8],[43,3],[45,12],[62,5],[69,2],[73,8],[32,16]];
const cells=Array.from({length:W*H},(_,i)=>{
 const x=i%W,y=Math.floor(i/W),mark=color(x,y);
 const part=mark?.[2]??'sky',front=part in tower,seed=brick(x,y),base=mark?parseInt(mark[0].slice(1),16):0;
 const shade=part==='roof'?blend(tower.roof,0xaa5145,(74-x)/60+seed*.14):tower[part];
 const sx=x-52,sy=y-5,dist=Math.hypot(sx,sy);
 const onAxis=sx===0||sy===0,diag=Math.abs(sx)===Math.abs(sy);
 const rank=stars.findIndex(([a,b])=>a===x&&b===y);
 const quiet=smooth((x-5)/18)*smooth((y+1)/5);
 const dusk=blend(0x454561,0xff9751,smooth((y-2)/20));
 const dawn=blend(0xffdfc4,0xffb45a,smooth((y-5)/18));
 const glow=part==='lamp'&&Math.abs(x-51)<3&&y>=22;
 return {x,y,part,front,base,r:mark?.[1]??0,shade,dist,seed,onAxis,diag,rank,quiet,dusk,dawn,glow};
});
const colors=new Map<number,string>();
function swatch(n:number) {
 let value=colors.get(n);
 if(!value){
   value='#'+n.toString(16).padStart(6,'0');
   if(colors.size>16000)colors.clear();
   colors.set(n,value);
 }
 return value;
}
function paint(canvas:HTMLCanvasElement,seconds:number) {
 if(seconds<0){canvas.removeAttribute('data-lit');return}
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const t=seconds%19.2,phase=t*tau/19.2;
 // One continuous orbit. The return journey is below the roofs.
 const orbit=phase-.36*Math.sin(phase);
 const sunX=38.5+9*Math.sin(orbit),sunY=24-10.45*Math.cos(orbit);
 const night=smooth((sunY-17)/9),gold=Math.sin(night*Math.PI);
 const starBeat=(1+Math.cos(phase*5-.85))/2;
 const flash=Math.pow(starBeat,4);
 const streak=(t-8.35)/1.56;
 const shimmer=(t*40/19.2)%10;
 ctx.setTransform(2,0,0,2,0,0);
 ctx.clearRect(0,0,760,290);
 for(const c of cells){
   const {x,y,dist,seed}=c;
   let r=c.r,ink=c.base;
   if(c.front){
     const dark=smooth((sunY-16-(x-38)*.058)/10);
     ink=blend(c.base,c.shade,dark);
     if(c.part==='lamp'){
       const lit=smooth((night-.06-(x%13)*.04)/.32);
       const flicker=Math.sin(phase*7+(c.glow?1:x*14)+y*.35);
       ink=blend(ink,0xffee9d,lit*(.56+.37*flicker));
       r=3.45+lit*(.87+.27*flicker);
     }else{
       // A low wave of light tracks across the terraces just before
       // sundown, followed by the much smaller pulse from the star.
       const wave=(x-15)*.048+(28-y)*.064;
       const lit=Math.pow(.5+.5*Math.cos(phase*2-wave*2.5),12);
       const offset=Math.abs((dist*.35+1)%10-shimmer);
       const pulse=Math.max(0,1-Math.min(offset,10-offset)/1.05);
       if(c.part==='palm'){
         const sway=.5+.5*Math.sin(phase*5+x*.7-y*.27);
         if(y<19)r-=.74*sway;
       }else{
         r=Math.min(4.62,r-.3+.41*lit+.18*pulse);
         ink=blend(ink,0xffac53,lit*.24+night*pulse*.12);
       }
     }
   }else{
     const d=Math.hypot(x-sunX,y-sunY);
     const solar=smooth((11.05-d)/1.22);
     const aura=smooth((20-d)/10);
     const ripple=Math.pow(.5+.5*Math.cos(d*1.14-phase*5),4)*smooth((24-d)/8)*(1-night);
     const scatter=.5+.5*Math.cos(phase*3+x*.29+y*.35);
     r=c.quiet*(1.18+seed*.46+scatter*.38+night*1.91)+aura*(1-night)*1.5+ripple*.95;
     ink=blend(blend(c.dawn,0xffa361,gold*.43),c.dusk,night);
     ink=blend(ink,0xffad35,ripple*.72);
     if(solar>0){
       const dy=y-sunY;
       const sun=blend(0xffac35,0xfc490f,smooth((dy+11)/17)+gold*.24);
       r+=(4.39-r)*solar;
       ink=blend(ink,sun,solar);
     }
     // A stepped falling star crosses the twilight sky in twelve beats.
     if(streak>0&&streak<1){
       const head=13+Math.floor(33*streak);
       const tail=head-x;
       if(tail>=0&&tail<8&&y===2+Math.floor((x-13)*.34)){
         const lift=smooth((1-streak)*5)*smooth(streak*8)*(1-tail/8);
         r+=(4.64-r)*lift;
         ink=blend(ink,0xffbd56,lift);
       }
     }
     if(c.rank>=0){
       const twinkle=Math.pow(.5+.5*Math.sin(phase*(3+c.rank%4)+c.rank*2.7),3);
       r=2+2.55*twinkle;
       ink=blend(ink,blend(0xf95617,0xffcd71,night),.4+.6*twinkle);
     }
     if(dist<12){
       const ray=c.onAxis?1:c.diag ? .63 : 0;
       const reach=3.75+flash*2.75+night*1.2+(x===52&&y>5?1.8:0);
       const body=clamp(2.55-dist);
       const tip=smooth((reach*ray-dist+1.2)/1.8)*ray;
       const light=Math.max(body,tip);
       const ring=Math.pow(.5+.5*Math.cos(dist*1.26-phase*5+1.2),5)*smooth((12-dist)/6);
       if(d>10.8){
         ink=blend(ink,0xffb549,ring*(.28+.36*night));
         r+=(4.25-r)*ring*.64;
       }
       if(light>0){
         r+=(4.57-r)*light;
         ink=blend(ink,blend(0xff5414,0xffdb6c,night*(.72+flash*.28)),light);
       }
     }
   }
   if(r<.57)continue;
   ctx.beginPath();
   ctx.arc(x*10+5,y*10+5,Math.min(4.64,r),0,tau);
   ctx.fillStyle=swatch(ink);
   ctx.fill();
 }
 if(!canvas.hasAttribute('data-lit'))canvas.setAttribute('data-lit','');
}
export const Mural=memo(function Mural(){
 const canvas=usePixelLoop<HTMLCanvasElement>(paint,24);
 return <div className="td-mural" aria-hidden="true">
   <canvas ref={canvas} width="1520" height="580"/>
   <svg viewBox="0 0 760 290" fill="none" strokeLinecap="round">
    {[...groups].map(([k,d])=>{const [ink,r]=k.split('/');return <path key={k} d={d} stroke={ink} strokeWidth={+r*2}/>})}
   </svg>
 </div>
});
export function Mark(){return <svg className="td-mark" viewBox="0 0 45 45" aria-hidden="true">{Array.from({length:81},(_,i)=>{
 const x=i%9-4,y=Math.floor(i/9)-4;
 if(x*y!==0&&Math.abs(x)+Math.abs(y)>3&&!(Math.abs(x)===2&&Math.abs(y)===2))return null;
 return <circle key={i} cx={22.5+5*x} cy={22.5+5*y} r={Math.max(Math.abs(x),Math.abs(y))>=4?1.55:2.2} fill="currentColor"/>
})}</svg>}
