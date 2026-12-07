'use client';
import { segmentRef } from './segments';
import {useState,type CSSProperties} from 'react';
import {ArrowUpRight,ArrowRight,ChevronRight,ArrowDownWideNarrow} from 'lucide-react';
import {calendarDay,num,pct,plural,showDayLong} from '../format';
import {responsesFor,performanceName, type Performance} from '../model';
import type {Dashboard} from '../fixture';
import {WindowChart} from './ArrivalStory';
import {ShowtimeMap,CurtainUp,ShowFan} from './ReportStories';
import {Mural} from './Mural';

export type Scope={data:Dashboard;list:Performance[];open:(id:string)=>void};
export const daysOf=(list:Performance[])=>[...new Set(list.map(p=>p.date))];
const total=(list:Performance[],key:'issued'|'arrived'|'eligible')=>list.reduce((s,p)=>s+(p[key]??0),0);
const read=(n:number|null)=>n==null?'—':num(n);
const times=['Early','−45','−30','−15','Start','+15','Late'];
const labels=['over 45 min early','30–45 min early','15–30 min early','last 15 min before start','first 15 min after start','15–30 min after start','30+ min after start'];
function windows(list:Performance[]){
 const bins=times.map(()=>0);let count=0;
 for(const p of list){
  if(p.arrived===null||p.start===null)continue;
  count+=p.arrived;
  for(const b of p.intervals)bins[Math.max(0,Math.min(6,Math.floor((b.start*1000-p.start)/900000)+4))]+=b.arrivals;
 }
 return count&&bins.reduce((x,y)=>x+y,0)===count?bins:null;
}
export function Report({data,list,open}:Scope){
 const valid=list.filter(p=>p.arrived!==null),att=total(valid,'arrived'),issued=total(list,'issued'),eligible=total(valid,'eligible');
 const orders=responsesFor(data,list)?.orders??(list.length===new Set(data.shows.map(s=>s.date+s.time)).size?data.orders:null);
 const best=valid.slice().sort((a,b)=>(b.arrived??0)-(a.arrived??0))[0];
 return <div className="td-flow">
   <section className="td-hero surface">
     <div className="td-feature">
       <h2>Checked in</h2>
       <strong key={att}>{valid.length?num(att):'—'}</strong>
       <p>{valid.length?<><b>{pct(att,eligible,1)}</b> of {num(eligible)} eligible tickets</>:'No verified scans yet'}</p>
     </div>
     <Mural/>
     <div className="td-ribbon">
       <a href="#bookings"><span>Tickets reserved</span><b>{num(issued)}</b><ArrowUpRight/></a>
       <a href="#audience"><span>Orders</span><b>{read(orders)}</b><ArrowUpRight/></a>
       <a href="#shows"><span>Performances</span><b>{num(list.length)}</b><ArrowUpRight/></a>
       {best&&<button onClick={()=>open(best.id)}><span>Most check-ins</span><b>{best.day} · {best.time}</b><ArrowUpRight/></button>}
     </div>
   </section>
   <div className="td-pair"><ShowtimeMap list={list} open={open}/><WindowChart key={String(list[0]?.date)+list.length} list={list}/></div>

 </div>
}
function NightTable({list,open}:{list:Performance[];open:Scope['open']}){
 const [sort,change]=useState(false);
 return <section className="surface td-lineup">
   <div className="td-card-head"><h2>Performances</h2><button className="td-sort cp-button cp-compact" aria-label={sort?'Sort by showtime':'Sort by most check-ins'} onClick={()=>change(!sort)}><ArrowDownWideNarrow/>{sort?'Most check-ins':'Showtime'}</button></div>
   <div className="td-list-row td-list-head"><span>Show</span><span>Reserved</span><span>Checked in</span><span>Turnout</span><span/></div>
   {(sort?list.slice().sort((a,b)=>(b.arrived??-1)-(a.arrived??-1)):list).map(p=><button className="td-list-row" key={p.id} onClick={()=>open(p.id)}>
      <span><b>{p.time}</b> {p.day}, {calendarDay(p.date)}</span><span>{num(p.issued)}</span><span>{read(p.arrived)}</span><span>{p.arrived==null?'—':pct(p.arrived,p.eligible,1)}</span><ChevronRight/>
   </button>)}
 </section>
}
export function Lineup({list,open}:Scope){
 const [mode,setMode]=useState<'program'|'table'>('program');
 return <div className="td-flow">
 <div className="td-mode"><span>{plural(list.length,'performance')} · Central time</span><div className="cp-segments" ref={segmentRef} role="group" aria-label="Show layout">{(['program','table'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==='program'?'Program':'Compare'}</button>)}</div></div>
 {mode==='table'?<NightTable list={list} open={open}/>:daysOf(list).map(d=>{
 const shows=list.filter(p=>p.date===d);
 return <section className="surface td-program" key={d}><div className="td-card-head"><h2>{showDayLong(d)}</h2><span>{num(total(shows,'issued'))} reserved</span></div>
 <div className="td-tickets" style={{'--shows':shows.length} as CSSProperties}>{shows.map(p=><button key={p.id} onClick={()=>open(p.id)}>
  <span>{p.time} <ArrowUpRight/></span>
  <ShowFan show={p}/><b>{p.arrived!==null?pct(p.arrived,p.eligible,1):p.phase}</b>
  <small>{read(p.arrived)} of {num(p.eligible)} checked in</small>
 </button>)}</div></section>})}</div>
}
export function Arrivals({list,open}:Scope){
 const b=windows(list), all=b?.reduce((a,n)=>a+n,0)??0,before=b?.slice(0,4).reduce((a,n)=>a+n,0)??0;
 const scans=list.map(p=>windows([p])),max=Math.max(1,...scans.flatMap(row=>row??[]));
 const [cell,choose]=useState<[number,number]|null>(null);
 return <div className="td-flow">
 <div className="td-arr-summary"><CurtainUp before={before} all={all}/>
 <WindowChart key={String(list[0]?.date)+list.length} list={list} full/></div>
 <section className="surface td-matrix">
   <h2>When each audience arrived</h2>
   <p>{cell&&scans[cell[0]]?performanceName(list[cell[0]])+' · '+num(scans[cell[0]]![cell[1]])+' first scans · '+labels[cell[1]]:'Larger dots mean more first scans. Select a show to see its audience.'}</p>
   <div className="td-heat"><div><span>Show</span>{times.map(t=><span key={t}>{t}</span>)}<span>Total</span></div>
   {list.map((p,i)=><div key={p.id} className={list[i-1]?.date!==p.date?'td-divide':''}>
     <button onClick={()=>open(p.id)}>{p.day} {p.time}<ArrowRight/></button>
     {times.map((t,j)=>{const n=scans[i]?.[j];return n==null?<span key={t}>—</span>:<button key={t} onPointerEnter={()=>choose([i,j])} onFocus={()=>choose([i,j])} onClick={()=>choose([i,j])} aria-label={performanceName(p)+', '+num(n)+' scans '+labels[j]}><i style={{width:n?Math.max(4,Math.sqrt(n/max)*29):3,background:n?'var(--orange)':'var(--line)'}}/></button>})}
     <strong>{read(p.arrived)}</strong>
   </div>)}</div>
 </section></div>
}
