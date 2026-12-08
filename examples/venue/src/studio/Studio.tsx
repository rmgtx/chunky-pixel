'use client';
import Picker from './Picker';
import {Activity,useEffect,useLayoutEffect,useState,useRef} from 'react';
import {ArrowLeft,ChartNoAxesCombined,ChevronRight,CircleHelp,Download,LayoutGrid,ScanLine,Tickets,UsersRound} from 'lucide-react';
import {showDayLong,num,stamp,calendarDay} from '../format';
import type {Dashboard} from '../fixture';
import {Mark} from './Mural';
import {Report,Arrivals,Lineup,daysOf} from './Report';
import Bookings from './Bookings';
import Audience from './Audience';
import PerformanceView from './Performance';

const nav=[
 ['overview','Overview',LayoutGrid],['bookings','Bookings',ChartNoAxesCombined],['audience','Audience',UsersRound],['shows','Shows',Tickets],['check-ins','Arrivals',ScanLine]
] as const;
const glossary=[
 ['Tickets and seats','Every number here comes from a fictional festival with twelve performances. Reservations count all tickets in each order. Each order belongs to one performance.'],
 ['Check-ins','Every arriving ticket counts once. In this example each group arrives together or stays home. Repeat entries would be separate.'],
 ['Turnout','Turnout divides check-ins by eligible tickets. Each full grid represents 100% turnout. One dot represents two percentage points, rounded to the nearest whole dot. The preview fan shows the same share. Choose a performance to see one dot per ticket. Seat positions are illustrative.'],
 ['Booking dates','Booking pace groups tickets by their booking day in Central time. Saved updates show how many tickets had been reserved at each point.'],
 ['Audience','Each buyer gives one answer per question. Ticket and arrival views apply that answer to the whole order. Unknown answers stay in the denominator. A language request covers one ticket in the group.'],
 ['Arrivals','Read the arch from earlier arrivals on the left to later arrivals on the right. Orange dots show the selected interval’s rounded share. Use the interval selector for exact counts. Each audience dot below the curtain represents one percentage point. Orange shows the share scanned before the scheduled start. Times are relative to the scheduled start. “Start” covers the first 15 minutes. “Early” includes first scans more than 45 minutes before the show, and “Late” starts 30 minutes after it.']
];
const label=(s:string)=>s==='guide'?'Data guide':nav.find(n=>n[0]===s)?.[1]??'Overview';
type Route={section:string;show:string;night:string};
function read():Route{
 const url=new URL(location.href),hash=url.hash.slice(1);
 const section=nav.some(n=>n[0]===hash)?hash:hash==='guide'?'guide':'overview';
 return {section,show:url.searchParams.get('show')??'',night:url.searchParams.get('night')??''};
}
export default function Studio({data}:{data:Dashboard}){
 const [route,setRoute]=useState<Route>(read);
 const rail=useRef<HTMLElement>(null),clicked=useRef<HTMLElement|null>(null);
 const origin=useRef<{section:string;trigger:HTMLElement|null;top:number;railTop:number;expanded:string}|null>(null);
 const returning=useRef(false);
 const [expanded,expand]=useState(''),content=useRef<HTMLElement>(null);
 const list=data.shows;
 const days=daysOf(list),chosen=list.find(p=>p.id===route.show||p.ids.includes(route.show));
 const {section}=route,scoped=['overview','shows','check-ins'].includes(section);
 const night=days.includes(route.night)&&scoped?route.night:'';
 const subset=night?list.filter(p=>p.date===night):list;
 useEffect(()=>{
   const previous=history.scrollRestoration;
   history.scrollRestoration='manual';
   const load=()=>{
     const next=read();
     next.show=window.history.state?.show??next.show;
     next.night=window.history.state?.night??next.night;
     const source=origin.current;
     returning.current=!!source&&!next.show&&next.section===source.section;
     if(returning.current&&source)expand(source.expanded);
     setRoute(next);
   };load();
   window.addEventListener('hashchange',load);window.addEventListener('popstate',load);
   return ()=>{history.scrollRestoration=previous;window.removeEventListener('hashchange',load);window.removeEventListener('popstate',load)};
 },[]);
 const pageTitle=(chosen?showDayLong(chosen.date)+' · '+chosen.time:label(section))+' · Ticket Desk · Fictional data';
 useEffect(()=>{document.title=pageTitle},[pageTitle]);
 // Returning from a performance restores the listing, even after stepping to another show.
 const detail=!!chosen;
 useLayoutEffect(()=>{
   const source=returning.current&&origin.current;
   returning.current=false;
   if(source){
     if(rail.current)rail.current.scrollTop=source.railTop;
     const trigger=source.trigger;
     (trigger?.getClientRects().length?trigger:content.current)?.focus({preventScroll:true});
     window.scrollTo(0,source.top);
   }else{
     content.current?.focus({preventScroll:true});
     window.scrollTo(0,0);
   }
 },[section,detail]);
 function go(next:string,show='',day=route.night,replace=false){
   returning.current=false;
   const fromList=!!show&&(!chosen||!!history.state?.fromList);
   window.history[replace?'replaceState':'pushState']({show,night:day,fromList},'','#'+next);
   setRoute({section:next,show,night:day});
 }
 function open(id:string){
   if(!chosen)origin.current={section,trigger:clicked.current,top:window.scrollY,railTop:rail.current?.scrollTop??0,expanded};
   go(section,id,route.night,!!chosen);
 }
 function back(){
   if(history.state?.fromList)history.back();
   else go(section,'',route.night,true);
 }
 const stats={data,list:subset,open},common={data,list,history:data.history,open};
 const csv='data:text/csv;charset=utf-8,'+encodeURIComponent([
   ['Day','Date','Time','Type','Issued','Capacity','Remaining','Snapshot'],
   ...data.shows.map(s=>[s.day,s.date,s.time,'GA',s.issued,s.capacity,Math.max(0,s.capacity-s.issued),data.updatedAt])
 ].map(row=>row.join(',')).join('\r\n'));
 const year=days[0]?.slice(0,4)??'';
 const dates=days.length?calendarDay(days[0])+' – '+calendarDay(days[days.length-1])+', '+year:'No scheduled shows';
 return <div className="td-root" onClickCapture={e=>{
  // Safari can activate a button by pointer without moving document.activeElement.
  clicked.current=(e.target as Element).closest<HTMLElement>('button,a');
 }} onClick={e=>{
  const a=(e.target as Element).closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();const target=a.getAttribute('href')!.slice(1);go(target,'',target==='audience'||target==='bookings'?'':route.night);if(target===section)window.scrollTo(0,0);
 }}>
   <aside className="td-rail" ref={rail}>
    <a href="#overview" className="td-brand"><Mark/><span>Ticket Desk<small>Winter Festival · Fictional data</small></span></a>
    <nav aria-label="Ticket Desk">{nav.map(([id,text,Icon])=><a key={id} href={'#'+id} aria-current={chosen?(id==='shows'?'location':undefined):section===id?'page':undefined}><Icon/>{text}</a>)}</nav>
    <div className="td-dates"><h2>Show nights</h2>
     {days.map(d=>{const shows=list.filter(p=>p.date===d);return <div key={d}>
       <button aria-controls={'slots-'+d} aria-expanded={expanded===d} onClick={()=>expand(expanded===d?'':d)}><span>{shows[0].day}, {calendarDay(d)}</span><ChevronRight/></button>
       <div className="td-slots" id={'slots-'+d} hidden={expanded!==d}>{shows.map(p=><button key={p.id} aria-current={chosen?.id===p.id?'page':undefined} onClick={()=>open(p.id)}>{p.time}<small>{p.arrived==null?p.phase:num(p.arrived)+' in'}</small></button>)}</div>
     </div>})}
    </div>
    <div className="td-tools">
     <a href="#guide" aria-label="Data guide" aria-current={!chosen&&section==='guide'?'page':undefined}><CircleHelp/><span>Data guide</span></a>
     <div className="td-source"><div><b>Fictional data</b><small>{stamp(data.updatedAt)}</small></div></div>
    </div>
   </aside>
   <main className="td-main" ref={content} tabIndex={-1}>
    <Activity mode={chosen?'hidden':'visible'}>
     <div className="td-view" key={section}>
      <header className="td-title">
       <div><h1>{section==='overview'?(night?'Night overview':'Season overview'):section==='guide'?'Data guide':label(section)}</h1></div>
       <div className="td-actions">
        {scoped&&<Picker className="cp-select" data-icon="calendar" data-placeholder={dates} aria-label="Show night" value={night} onChange={e=>go(section,'',e.target.value,true)}><option value="" data-meta={list.length+" shows"}>All nights</option>{days.map(d=><option key={d} value={d} data-meta={list.filter(p=>p.date===d).length+" shows"}>{showDayLong(d)}</option>)}</Picker>}
        {section!=='guide'&&<a className="cp-button cp-primary" download="fictional-reservations.csv" href={csv} aria-label="Export all reservations as CSV" title="Export all reservations as CSV"><Download aria-hidden="true"/><span className="td-export-long">Export all nights</span><span className="td-export-short">All nights</span></a>}
       </div>
      </header>
      {section==='overview'?<Report key={night} {...stats}/>:section==='shows'?<Lineup {...stats}/>:section==='bookings'?<Bookings {...common}/>:section==='audience'?<Audience {...common}/>:section==='check-ins'?<Arrivals key={night} {...stats}/>:<div className="surface td-guide">{glossary.map(([title,para])=><section key={title}><h2>{title}</h2><p>{para}</p></section>)}<section><h2>Source</h2><p>Fictional data · {stamp(data.updatedAt)}</p></section></div>}
     </div>
    </Activity>
    {chosen&&<div className="td-view">
     <button className="td-back cp-button cp-ghost cp-compact" onClick={back}><ArrowLeft/>Back to {label(section).toLowerCase()}</button>
     <PerformanceView {...common} show={chosen}/>
    </div>}
    <footer className="td-footer"><span>Winter Festival · Fictional data · {year}</span><span>All times Central</span></footer>
   </main>
 </div>
}
