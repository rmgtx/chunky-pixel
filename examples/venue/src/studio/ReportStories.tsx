'use client';
import {useState,type CSSProperties} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {drawCurtain} from '../../../../src/art/curtainArt.js';
import {usePixelLoop} from './usePixelLoop';
import {num,pct} from '../format';
import {performanceName,minutesOf,type Performance} from '../model';

// The whole field always represents the show's eligible tickets. Filtering
// nights never changes the scale, and a measured zero keeps its empty field.
const turnout=(p:Performance)=>p.arrived==null||p.eligible<=0?null:p.arrived/p.eligible;
function TurnoutField({rate}:{rate:number}){
 const count=Math.round(50*rate);
 return <svg aria-hidden="true" viewBox="0 0 100 50">
   {Array.from({length:50},(_,i)=><circle key={i} cx={5+10*Math.floor(i/5)} cy={45-10*(i%5)}
     r={i<count?4.25:2.45} fill={i<count?'currentColor':'#d7d8d3'}/>)}
 </svg>;
}
export function ShowtimeMap({list,open}:{list:Performance[];open:(id:string)=>void}){
 const [inspect,focus]=useState<string>();
 const dates=[...new Set(list.map(p=>p.date))],hours=[...new Set(list.map(p=>p.time))].sort((a,b)=>minutesOf(a)-minutesOf(b));
 const ranked=list.filter(p=>turnout(p)!=null).sort((a,b)=>turnout(b)!-turnout(a)!);
 const featured=list.find(p=>p.id===inspect)??ranked[0];
 const leader=featured===ranked[0]&&ranked.length>1&&turnout(ranked[0])!==turnout(ranked[1]);
 return <section className="surface td-shows-graph">
  <div className="td-card-head"><h2>Turnout by show</h2><a className="cp-button cp-icon cp-compact" href="#shows" aria-label="Compare all shows"><ArrowUpRight/></a></div>
  <p className="sm-read">{featured&&turnout(featured)!=null?<><strong>{pct(featured.arrived!,featured.eligible,1)}</strong>
    <span>{leader&&<>Highest<span className="sm-label"> turnout</span> · </>}<span className="sm-time">{featured.day} {Number(featured.date.slice(-2))}, {featured.time}</span><br/>
    {num(featured.arrived!)} of {num(featured.eligible)} <span className="sm-label">eligible </span>tickets scanned</span></>:featured?.eligible===0?'No eligible tickets':'Waiting for verified attendance'}</p>
  <div className={'sm-grid'+(dates.length===1?' sm-single':'')} style={{'--times':hours.length} as CSSProperties} onPointerLeave={()=>focus(undefined)} onBlur={()=>focus(undefined)}>
    <span/>{hours.map(h=><span key={h}>{h}</span>)}
    {dates.map(date=><div key={date} className="sm-night">
     <span>{list.find(p=>p.date===date)?.day} {Number(date.slice(-2))}</span>
     {hours.map(h=>{
       const p=list.find(p=>p.date===date&&p.time===h);
       if(!p)return <span key={h} aria-label="No show" className="sm-none">·</span>;
       const rate=turnout(p);
       const percent=rate==null?'—':pct(p.arrived!,p.eligible,1);
       const detail=rate==null?(p.eligible?'Check-ins unknown':'No eligible tickets'):
         percent+' turnout, '+num(p.arrived!)+' of '+num(p.eligible)+' eligible tickets scanned';
       return <button key={h} type="button" onClick={()=>open(p.id)} onFocus={()=>focus(p.id)} onPointerEnter={()=>focus(p.id)}
         aria-label={performanceName(p)+', '+detail+'. Open details.'} className={p===featured?'sm-current':''}>
         {rate!=null&&<TurnoutField rate={rate}/>}<b>{percent}</b>
       </button>
     })}
    </div>)}
  </div>
  <div className="td-graph-foot">Full grid = 100% turnout · 2 percentage points per dot<span>Open a show</span></div>
 </section>
}
export function CurtainUp({before,all,note}:{before:number;all:number;note:string}){
 const ref=usePixelLoop<HTMLCanvasElement>((el,t)=>{
  const ctx=el.getContext('2d');
  if(!ctx)return;
  ctx.setTransform(2.5,0,0,2.5,0,0);
  ctx.clearRect(0,0,360,194);
  drawCurtain(ctx,t,all?before/all:null);
 },20);
 return <section className="surface td-early sm-stage">
 <h2>Before showtime</h2>
 <canvas ref={ref} width="900" height="485" aria-hidden="true"/>
 <div><strong>{all?pct(before,all,1):'—'}</strong><p>{all?num(before)+' of '+num(all)+' timed first scans. ':''}{note}</p></div>
 </section>
}
const fan=[9,13,17,20,21].flatMap((n,row)=>Array.from({length:n},(_,i)=>{
 const angle=(i/(n-1)-.5)*1.94,r=36+row*10;
 return {x:80+Math.sin(angle)*r,y:Math.cos(angle)*r-14,row};
}));
export function ShowFan({show}:{show:Performance}){
 if(show.arrived==null||!show.eligible)return null;
 const value=Math.round(fan.length*show.arrived/show.eligible);
 return <svg viewBox="0 0 160 68" aria-hidden="true">{fan.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="3.35" fill={i<value?'var(--orange)':'#d8d8d2'} style={{'--wait':p.row*66+'ms'} as CSSProperties}/>)}</svg>
}
