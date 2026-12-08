'use client';
import { segmentRef } from './segments';
import {useState,type CSSProperties} from 'react';
import {ArrowUpRight,ArrowRight,ChevronRight,ArrowDownWideNarrow} from 'lucide-react';
import {calendarDay,num,pct,plural,showDayLong} from '../format';
import {responsesFor,performanceName, type Performance} from '../model';
import type {Dashboard} from '../fixture';
import {WindowChart} from './ArrivalStory';
import {arrivalWindows,arrivalNote} from './arrivalWindows';
import {ShowtimeMap,CurtainUp,ShowFan} from './ReportStories';
import {Mural} from './Mural';

export type Scope={data:Dashboard;list:Performance[];open:(id:string)=>void};
export const daysOf=(list:Performance[])=>[...new Set(list.map(p=>p.date))];
const total=(list:Performance[],key:'issued'|'arrived'|'eligible')=>list.reduce((s,p)=>s+(p[key]??0),0);
const read=(n:number|null)=>n==null?'—':num(n);
const times=['Early','−45','−30','−15','Start','+15','Late'];
const labels=['over 45 min early','30–45 min early','15–30 min early','last 15 min before start','first 15 min after start','15–30 min after start','30+ min after start'];
export function Report({data,list,open}:Scope){
 // A verified headcount can still be known while its interval breakdown is pending.
 const valid=list.filter(p=>Number.isSafeInteger(p.arrived)&&p.arrived>=0),att=total(valid,'arrived'),issued=total(list,'issued'),eligible=total(valid,'eligible');
 const orders=responsesFor(data,list)?.orders??(list.length===new Set(data.shows.map(s=>s.date+s.time)).size?data.orders:null);
 const best=att>0?valid.slice().sort((a,b)=>b.arrived-a.arrived)[0]:null;
 return <div className="td-flow">
   <section className="td-hero surface">
     <div className="td-feature">
       <h2>Checked in</h2>
       <strong key={att} style={valid.length?undefined:{animation:'none'}}>{valid.length?num(att):'—'}</strong>
       <p>{valid.length?<>{eligible>0?<><b>{pct(att,eligible,1)}</b> of {num(eligible)} eligible tickets</>:'No eligible tickets'}
         {valid.length<list.length&&<span>{valid.length} of {list.length} shows reporting</span>}</>:'No verified scans yet'}</p>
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
function NightTable({list,open,sort,change}:{list:Performance[];open:Scope['open'];sort:boolean;change:(sort:boolean)=>void}){
 return <section className="surface td-lineup">
   <div className="td-card-head"><h2>Performances</h2><button className="td-sort cp-button cp-compact" aria-label={sort?'Most check-ins first. Sort by showtime':'Showtime order. Sort by most check-ins'} onClick={()=>change(!sort)}><ArrowDownWideNarrow/>{sort?'Most check-ins':'Showtime'}</button></div>
   <div className="td-list-row td-list-head"><span>Show</span><span>Reserved</span><span>Checked in</span><span>Turnout</span><span/></div>
   {(sort?list.slice().sort((a,b)=>(b.arrived??-1)-(a.arrived??-1)):list).map(p=><button className="td-list-row" key={p.id} onClick={()=>open(p.id)}
     aria-label={[performanceName(p),num(p.issued)+' reserved',p.arrived==null?'Check-ins unavailable':num(p.arrived)+' checked in',p.arrived==null?'Turnout unavailable':pct(p.arrived,p.eligible,1)+' turnout'].join(', ')}>
      <span><b>{p.time}</b> {p.day}, {calendarDay(p.date)}</span><span>{num(p.issued)}</span><span>{read(p.arrived)}</span><span>{p.arrived==null?'—':pct(p.arrived,p.eligible,1)}</span><ChevronRight/>
   </button>)}
 </section>
}
export function Lineup({list,open}:Scope){
 const [mode,setMode]=useState<'program'|'table'>('program');
 const [sort,change]=useState(false);
 return <div className="td-flow">
 <div className="td-mode"><span>{plural(list.length,'performance')} · Central time</span><div className="cp-segments" ref={segmentRef} role="group" aria-label="Show layout">{(['program','table'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==='program'?'Program':'Compare'}</button>)}</div></div>
 {mode==='table'?<NightTable list={list} open={open} sort={sort} change={change}/>:daysOf(list).map(d=>{
 const shows=list.filter(p=>p.date===d);
 return <section className="surface td-program" key={d}><div className="td-card-head"><h2>{showDayLong(d)}</h2><span>{num(total(shows,'issued'))} reserved</span></div>
 <div className="td-tickets" style={{'--shows':shows.length} as CSSProperties}>{shows.map(p=><button key={p.id} onClick={()=>open(p.id)}>
  <span>{p.time} <ArrowUpRight/></span>
  <ShowFan show={p}/><b>{p.arrived!==null?pct(p.arrived,p.eligible,1)+' turnout':p.phase}</b>
  <small>{read(p.arrived)} of {num(p.eligible)} checked in</small>
 </button>)}</div></section>})}</div>
}
type ScanCell={id:string;column:number};
export function Arrivals({list,open}:Scope){
 const timing=arrivalWindows(list);
 const scans=list.map(p=>arrivalWindows([p]));
 const max=Math.max(1,...scans.flatMap(row=>row.bins??[]));
 const [pin,setPin]=useState<ScanCell|null>(null);
 const [preview,inspect]=useState<ScanCell|null>(null);
 const clear=()=>{setPin(null);inspect(null)};
 const active=preview??pin;
 const index=list.findIndex(p=>p.id===active?.id);
 function describe(i:number,j:number){
   const row=scans[i];
   return performanceName(list[i])+' · '+num(row.bins![j])+' of '+num(row.total!)+' first scans · '+labels[j];
 }
 return <div className="td-flow">
 <div className="td-arr-summary"><CurtainUp before={timing.before??0} all={timing.total??0} note={arrivalNote(timing)}/>
 <WindowChart key={String(list[0]?.date)+list.length} list={list} full/></div>
 <section className="surface td-matrix" onKeyDown={e=>{if(e.key==='Escape')clear()}}>
   <div className="td-card-head"><h2>When each audience arrived</h2>
     <button className="cp-button cp-compact" disabled={!pin} onClick={e=>{
       e.currentTarget.closest('section')?.querySelector<HTMLButtonElement>('.td-heat [aria-pressed=true]')?.focus({preventScroll:true});
       clear();
     }}>Clear selection</button>
   </div>
   <p aria-live="polite">{active&&scans[index]?.bins?describe(index,active.column):'Minutes from showtime · Larger dots mean more first scans. Select a dot to keep its count.'}</p>
   <div className="td-heat"><div><span>Show</span>{times.map(t=><span key={t}>{t}</span>)}<span>Total</span></div>
   {list.map((p,i)=><div key={p.id} className={list[i-1]?.date!==p.date?'td-divide':''}>
     <button onClick={()=>open(p.id)}>{p.day} {p.time}<ArrowRight/></button>
     {times.map((t,j)=>{
       const n=scans[i].bins?.[j];
       if(n==null)return <span key={t} title={arrivalNote(scans[i])}>—</span>;
       const cell={id:p.id,column:j},selected=pin?.id===p.id&&pin.column===j;
       return <button key={t} aria-pressed={selected} aria-label={describe(i,j)}
         onPointerEnter={e=>{if(e.pointerType!=='touch')inspect(cell)}} onPointerLeave={()=>inspect(null)}
         onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))inspect(cell)}} onBlur={()=>inspect(null)}
         onClick={()=>{inspect(null);setPin(selected?null:cell)}}
         onKeyDown={e=>{
           if(e.altKey||e.metaKey||e.ctrlKey)return;
           const col={ArrowLeft:j-1,ArrowRight:j+1,Home:0,End:times.length-1}[e.key];
           if(col===undefined)return;
           e.preventDefault();
           e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')[Math.min(times.length-1,Math.max(0,col))]?.focus();
         }}>
         <i style={{width:n?Math.max(4,Math.sqrt(n/max)*29):3,background:n?'var(--orange)':'var(--line)'}}/>
       </button>;
     })}
     <strong>{read(p.arrived)}</strong>
   </div>)}</div>
 </section></div>
}
