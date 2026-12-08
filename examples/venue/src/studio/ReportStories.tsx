'use client';
import {useState,type CSSProperties} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {drawCurtain} from '../../../../src/art/curtainArt.js';
import {usePixelLoop} from './usePixelLoop';
import {num,pct} from '../format';
import {performanceName,minutesOf,type Performance} from '../model';

const cluster=Array.from({length:49},(_,i)=>({x:i%7-3,y:Math.floor(i/7)-3})).filter(p=>Math.hypot(p.x,p.y)<3.5)
 .sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y)||Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x));
export function ShowtimeMap({list,open}:{list:Performance[];open:(id:string)=>void}){
 const [inspect,focus]=useState<string>();
 const dates=[...new Set(list.map(p=>p.date))],hours=[...new Set(list.map(p=>p.time))].sort((a,b)=>minutesOf(a)-minutesOf(b));
 const largest=Math.max(0,...list.map(p=>p.arrived??0));
 const featured=list.find(p=>p.id===inspect)??list.find(p=>p.arrived===largest);
 return <section className="surface td-shows-graph">
  <div className="td-card-head"><h2>Turnout by show</h2><a className="cp-button cp-icon cp-compact" href="#shows" aria-label="Compare all shows"><ArrowUpRight/></a></div>
  <p className="sm-read">{featured?.arrived!=null?<><strong>{num(featured.arrived)}</strong><span>{inspect||largest===0?'Checked in':'Most check-ins'} · {featured.day}, {featured.time}<br/>{featured.eligible?pct(featured.arrived,featured.eligible,1)+' of '+num(featured.eligible)+' tickets':'No eligible tickets'}</span></>:'Waiting for verified attendance'}</p>
  <div className={'sm-grid'+(dates.length===1?' sm-single':'')} style={{'--times':hours.length} as CSSProperties} onPointerLeave={()=>focus(undefined)} onBlur={()=>focus(undefined)}>
    <span/>{hours.map(h=><span key={h}>{h}</span>)}
    {dates.map(date=><div key={date} className="sm-night">
     <span>{list.find(p=>p.date===date)?.day} {Number(date.slice(-2))}</span>
     {hours.map(h=>{
       const p=list.find(p=>p.date===date&&p.time===h);
       if(!p)return <span key={h} aria-label="No show" className="sm-none">·</span>;
       const size=!p.arrived?0:Math.max(1,Math.round(cluster.length*p.arrived/largest));
       return <button key={h} type="button" onClick={()=>open(p.id)} onFocus={()=>focus(p.id)} onPointerEnter={()=>focus(p.id)}
        aria-label={performanceName(p)+', '+(p.arrived==null?'check-ins unknown':num(p.arrived)+' checked in')+' of '+num(p.issued)+' reserved. Open details.'}
        className={p===featured?'sm-current':''}>
        <svg aria-hidden="true" viewBox="0 0 70 70">
         {cluster.slice(0,size).map(({x,y},i)=><circle key={i} cx={35+x*10} cy={35+y*10} r="4.04"/>)}
        </svg><b>{p.arrived==null?'—':num(p.arrived)}</b></button>
     })}
    </div>)}
  </div>
  <div className="td-graph-foot">Larger clusters mean more check-ins.<span>Choose a show</span></div>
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
 const value=show.arrived==null||!show.eligible?0:Math.round(80*show.arrived/show.eligible);
 return <svg viewBox="0 0 160 68" aria-hidden="true">{fan.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="3.35" fill={i<value?'var(--orange)':'#d8d8d2'} style={{'--wait':p.row*66+'ms'} as CSSProperties}/>)}</svg>
}
