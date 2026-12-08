'use client';
import Picker from './Picker';
import { ChevronRight } from 'lucide-react';
import { segmentRef } from './segments';

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { mountBookingPace, type BookingPaceHandle } from '../../../../dist/booking-pace.js';
import { drawTickets } from '../../../../src/art/ticketArt.js';
import { usePixelLoop } from './usePixelLoop';
import type { Dashboard } from '../fixture';
import type { HistoryPoint } from '../fixture';
import type { Performance } from '../model';
import { bookingSeries } from './bookingSeries';
import { calendarDay, num, pct, plural, showDay, signed, stamp } from '../format';

type Props = { data: Dashboard; list: Performance[]; history?: HistoryPoint[]; open: (id: string) => void };
type Point = { date: string; count: number; total: number; from: string };
const rangeName = (p: Point) => p.date === p.from ? showDay(p.date) : calendarDay(p.from) + ' – ' + calendarDay(p.date);

function useChartWidth(ref:RefObject<HTMLDivElement|null>, enabled:boolean) {
  const [width,setWidth] = useState(950);
  useLayoutEffect(() => {
    if (!enabled) return;
    const element = ref.current;
    if (!element) return;
    const resize = () => {
      const next = element.clientWidth;
      if (next) setWidth(next);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  },[ref,enabled]);
  return width;
}

// Every dated bead is anchored to its exact ordinate. Smaller beads only join
// adjacent readings. The peach contours are light around the path, not a fill.
type Bead={x:number;y:number;r:number;layer:number;pos:number};
function trace(points:Point[],cumulative:boolean,width:number){
  const values=points.map(p=>cumulative?p.total:p.count);
  const maximum=Math.max(1,...values);
  const unit=10**Math.max(0,Math.floor(Math.log10(maximum))-1);
  const top=Math.ceil(maximum/unit)*unit;
  const compact=width<500, margin=compact?32:47, right=12, inset=13;
  const height=compact?189:width<760?218:255;
  const span=Math.max(1,width-margin-right),rise=height-inset*2;
  const step=span/Math.max(1,points.length-1);
  const x=(i:number)=>margin+(points.length>1?i*step:span/2);
  const y=(v:number)=>height-inset-rise*v/top;
  const primary=Math.min(4.85,step*.397);
  const beads:Bead[]=[], marks=values.map((v,i)=>({x:x(i),y:y(v)}));
  // Avoid doubled pixels around tight bends, even in the first day's steep drop.
  const buckets=new Map<number,Bead[]>();
  function place(px:number,py:number,r:number,layer:number){
    if(py+r>height-inset+1+primary||py-r<inset-6||px-r<margin-7||px+r>width-2)return;
    const key=Math.floor(px/13)+Math.floor(py/13)*10000;
    for(const dx of [-1,0,1])for(const dy of [-10000,0,10000]){
      const occupied=buckets.get(key+dx+dy);
      if(occupied?.some(b=>(b.x-px)**2+(b.y-py)**2<(b.r+r+.76)**2))return;
    }
    const bead={x:px,y:py,r,layer,pos:(px-margin)/span};
    beads.push(bead);
    const bucket=buckets.get(key);
    if(bucket)bucket.push(bead);else buckets.set(key,[bead]);
  }
  marks.forEach(m=>place(m.x,m.y,primary,0));
  const pitch=compact?7.3:10.4;
  const samples:{x:number;y:number}[]=[];
  marks.forEach((m,i)=>{
    samples.push(m);
    const to=marks[i+1];
    if(!to)return;
    const dx=to.x-m.x,dy=to.y-m.y,len=Math.hypot(dx,dy);
    const steps=Math.max(1,Math.round(len/pitch));
    for(let k=1;k<steps;k++){
      const a=m.x+dx*k/steps,b=m.y+dy*k/steps;
      const connector=Math.min(3.75,primary*.81,len/steps*.391,len/steps-primary-.8);
      if(connector>.8)place(a,b,connector,1);
      samples.push({x:a,y:b});
    }
  });
  for(let layer=2;layer<=(cumulative?6:3);layer++){
    const row=layer-1, strength=(cumulative?[0,3.54,3.05,2.45,1.8,1.16]:[0,2.22,1.32])[row];
    for(const p of samples){
      const amount=Math.min(1,(height-inset-p.y)/55);
      if(amount<=0)continue;
      const yy=p.y+pitch*row;
      const r=Math.min(strength,primary*.82)*(.65+.35*amount);
      place(p.x,yy,r,layer);
    }
  }
  const grid=[top,Math.floor(top/2),0].filter((n,i,a)=>a.indexOf(n)===i);
  return {top,margin,height,marks,beads,grid,y,step,span};
}
const beadColors=[
 ['#f75a24','#ff6827','#ff7727','#ff8a22','#ff9a20','#ffac25','#ffbd37'],
 ['#fc6c29','#ff7927','#ff892c','#ff9c2a','#ffad2c','#ffbc39','#ffcc55'],
 ['#ffad78','#ffa362','#ff994f','#ff903a','#ff8531','#ff7828','#ff6a22'],
 ['#ffcfac','#ffc899','#ffbc83','#ffaf69','#ffa351','#ff963a','#ff8929'],
 ['#ffddc3','#ffd9b6','#ffd1a1','#ffc689','#ffbb71','#ffaf56','#ffa440'],
 ['#ffe7d2','#ffe2c6','#ffdab3','#ffd3a2','#ffcd8f','#ffc47c','#ffb966'],
 ['#ffecdc','#ffe6ce','#ffdfc1','#ffdcb4','#ffd8a5','#ffd398','#ffca86']
];
function lightTrace(beads:Bead[]){
  let root:SVGSVGElement|undefined;
  let nodes:SVGCircleElement[]=[];
  const levels=new Int8Array(beads.length).fill(-1);
  return (svg:SVGSVGElement,seconds:number)=>{
    if(svg!==root){
      root=svg;nodes=Array.from(svg.querySelectorAll<SVGCircleElement>('.bk-trail circle'));levels.fill(-1);
    }
    const head=seconds<0?-1:((seconds+1.21)%7.2)/7.2*1.46-.18;
    for(let i=0;i<beads.length;i++){
      const b=beads[i],lag=head-b.pos-b.layer*.016;
      const ramp=lag<0 ? 1+lag/.062 : 1-lag/.205;
      const level=ramp<=0 ? 0 : Math.round(6*ramp*ramp*(3-2*ramp));
      if(level===levels[i])continue;
      levels[i]=level;
      nodes[i].setAttribute('fill',beadColors[b.layer][level]);
      if(b.layer>=2)nodes[i].setAttribute('r',(b.r*(1-.04*level)).toFixed(2));
    }
  };
}
function DayTrace({path, points, width, selected, pinned}: {
  path:ReturnType<typeof trace>; points:Point[]; width:number; selected:number; pinned:number|null;
}) {
  const {marks,margin,height,grid,y,beads,step}=path;
  const paint=useMemo(()=>lightTrace(beads),[beads]);
  const field=usePixelLoop<SVGSVGElement>(paint,24);
  const trail=useMemo(()=><g className="bk-trail">{beads.map((b,i)=>
    <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={beadColors[b.layer][0]}/>)}</g>,[beads]);
  const n=points.length,at=marks[selected];
  const labels=Math.max(2,Math.min(7,Math.floor((width-margin)/73),n));
  const ticks=[...new Set(Array.from({length:labels},(_,i)=>Math.round(i*(n-1)/(labels-1))))];
  const anchor=pinned===null?null:marks[pinned];
  return <>
    <svg ref={field} aria-hidden="true" viewBox={'0 0 '+width+' '+height} width="100%" height={height}>
      {grid.map(v=><g key={v}>
        <path d={'M'+margin+' '+y(v)+'H'+(width-12)} stroke="#deded7" strokeWidth="1.6" strokeLinecap="round" strokeDasharray=".1 5.5"/>
        <text x="0" y={y(v)} dy=".35em" className="bk-scale">{v>=1000 ? (v/1000)+'k':num(v)}</text>
      </g>)}
      {trail}
      {anchor&&pinned!==selected&&<circle cx={anchor.x} cy={anchor.y} r="5" fill="white" stroke="var(--ink)" strokeWidth="2"/>}
      <path stroke="#413e3a" strokeWidth="1.25" strokeDasharray="1 4" strokeLinecap="round" d={'M'+at.x+' '+at.y+'V'+y(0)}/>
      <circle className="bk-point" cx={at.x} cy={at.y} r={Math.min(6.7,step*.64)} fill="var(--ink)" stroke="white" strokeWidth="2"/>
    </svg>
    <div className="bk-axis" aria-hidden="true">{ticks.map((i,j)=><span key={i}
      style={{left:100*marks[i].x/width+'%',transform:'translateX('+(j===ticks.length-1&&j!==0?-74:-50)+'%)'}}>
      {calendarDay(points[i].date)}
    </span>)}</div>
  </>;
}

function DayField({ref, points, selected, pinned, cumulative, onSelect, onPreview}: {
  ref:RefObject<HTMLDivElement|null>;
  points: Point[]; selected: number; pinned: number|null; cumulative: boolean;
  onSelect: (i: number | null) => void; onPreview: (i: number | null) => void;
}) {
  const n=points.length, current=points[selected];
  // Grouped periods and single-day counts have a different meaning from daily running totals.
  const shared=cumulative&&points.every(p=>p.date===p.from);
  const later=shared?', '+num(points[n-1].total-current.total)+' more through '+calendarDay(points[n-1].date):'';
  const width=useChartWidth(ref,!shared);
  const path=useMemo(()=>shared?null:trace(points,cumulative,width),[shared,points,cumulative,width]);
  const host=useRef<HTMLDivElement>(null);
  const pace=useRef<BookingPaceHandle|null>(null);
  // React owns the slider and selection. Retain the renderer while the pointer moves.
  useLayoutEffect(()=>()=>{
    pace.current?.destroy();
    pace.current=null;
  },[points,shared]);
  useLayoutEffect(()=>{
    if(!shared||!host.current)return;
    if(pace.current)pace.current.setCutoff(current.date);
    else pace.current=mountBookingPace(host.current,{unit:'tickets',data:points,cutoff:current.date});
  },[points,shared,current.date]);
  function pointAt(event:PointerEvent<HTMLDivElement>) {
    if(!path){
      const date=pace.current?.dateAt(event.clientX);
      const index=points.findIndex(p=>p.date===date);
      return index===-1?selected:index;
    }
    const {margin,step}=path;
    const box=event.currentTarget.getBoundingClientRect();
    const i=Math.round(((event.clientX-box.left)*width/box.width-margin)/step);
    return Math.max(0,Math.min(i,n-1));
  }
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const i=({ArrowLeft:selected-1,ArrowRight:selected+1,ArrowDown:selected-1,ArrowUp:selected+1,Home:0,End:n-1,PageUp:selected+7,PageDown:selected-7} as Record<string,number>)[event.key];
    if(i!==undefined){event.preventDefault();onSelect(Math.max(0,Math.min(i,n-1)));}
  }
  return <div className={shared?'bk-grid bk-running':'bk-grid'} ref={ref} role="slider" aria-label="Tickets by date of booking" tabIndex={0}
    aria-valuemin={1} aria-valuemax={n} aria-valuenow={selected+1}
    aria-valuetext={rangeName(current)+', '+num(current.count)+' tickets booked, '+num(current.total)+' to date'+(pinned===selected?', pinned':'')+later}
    aria-describedby="booking-inspection"
    onPointerMove={e=>{if(e.isPrimary&&(e.pointerType==='mouse'||e.buttons))onPreview(pointAt(e));}}
    onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.currentTarget.setPointerCapture(e.pointerId);
      onPreview(pointAt(e));
    }}
    onPointerUp={e=>{
      if(!e.isPrimary||e.button!==0||!e.currentTarget.hasPointerCapture(e.pointerId))return;
      const point=pointAt(e);
      onSelect(point===pinned?null:point);
    }}
    onPointerLeave={()=>onPreview(null)} onPointerCancel={()=>onPreview(null)}
    onKeyDown={move} onBlur={()=>onPreview(null)}>
    {path?<DayTrace path={path} points={points} width={width} selected={selected} pinned={pinned}/>
      :<div className="bk-pace" ref={host} inert aria-hidden="true"/>}
  </div>;
}

function Timeline({data}:{data:Dashboard}) {
  const {status,series} = useMemo(()=>bookingSeries(data),[data]);
  const [cumulative,setCumulative]=useState(true);
  const fieldRef=useRef<HTMLDivElement>(null);
  const [pinned,setPinned]=useState<number|null>(null);
  const [preview,setPreview]=useState<number|null>(null);
  function select(index:number|null){setPreview(null);setPinned(index)}
  function clearDate(){
    select(null);
    fieldRef.current?.focus({preventScroll:true});
  }
  // Preserve the daily ledger for long seasons while coarsening the plot to legible periods.
  const period = Math.ceil(series.length/48) || 1;
  const points = useMemo(()=>series.reduce<Point[]>((out,p,i)=>{
    if(i%period===0) out.push({...p,from:p.date});
    else { const range=out[out.length-1]; range.date=p.date; range.count+=p.count; range.total=p.total; }
    return out;
  },[]),[period,series]);
  if (status==='incomplete') return <section className="surface bk-empty">
    <h2>Booking pace unavailable</h2>
    <p>Some booking dates or counts are missing or invalid. Check the daily export before comparing totals.</p>
  </section>;
  if (!points.length) return <section className="surface bk-empty"><h2>Booking pace</h2><p>Daily counts will appear after the first sync with booking dates.</p></section>;
  const peak=points.reduce((j,p,i)=>p.count>points[j].count?i:j,0);
  const index=Math.min(points.length-1,preview??pinned??(cumulative?points.length-1:peak));
  const at=points[index];
  const busiest = points[peak];
  return <section className="surface bk-timeline" aria-label="Booking pace">
    <header className="bk-title">
      <h2>Booking pace</h2>
      <div className="bk-switch cp-segments" ref={segmentRef} role="group" aria-label="Booking measure">
        <button type="button" aria-pressed={cumulative} onClick={()=>setCumulative(true)}>Running total</button>
        <button type="button" aria-pressed={!cumulative} onClick={()=>setCumulative(false)}>{period===1?'Daily':period+' days'}</button>
      </div>
    </header>
    <div className="bk-read">
      <div className="bk-number">{num(cumulative?at.total:at.count)}</div>
      <div className="bk-when"><b>{rangeName(at)}</b><span>{cumulative?num(at.count)+' booked '+(period===1?'that day':'in period'):num(at.total)+' booked to date'}</span></div>
      <button type="button" className="bk-share" onClick={()=>{setCumulative(false);select(peak);}}>
        <span>Peak {period===1?'day':'period'}</span> <b>{period===1?calendarDay(busiest.date):rangeName(busiest)} · {num(busiest.count)}</b>
      </button>
    </div>
    <div onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();clearDate();}}}>
    <DayField ref={fieldRef} points={points} selected={index} pinned={pinned} cumulative={cumulative} onSelect={select} onPreview={setPreview}/>
    <div className="bk-inspection">
      <span id="booking-inspection">{preview!==null&&preview!==pinned?'Preview · '+rangeName(at)+(pinned!==null?' · Pinned '+calendarDay(points[pinned].date):''):pinned!==null?'Pinned · '+rangeName(at):'Select a date or use arrow keys to pin.'}</span>
      {pinned!==null&&<button className="cp-button cp-ghost cp-compact" onClick={clearDate}>Clear date</button>}
    </div>
    </div>
    <div className="bk-tail">
      <p>Valid tickets by original booking date. Cancellations reduce the count for that date. Through {stamp(data.updatedAt)}.</p>
      <details>
        <summary>Daily counts</summary>
        <div className="bk-ledger" tabIndex={0}><table><thead><tr><th>Date</th><th>Booked</th><th>Total</th></tr></thead>
          <tbody>{series.map(p=><tr key={p.date}><th>{showDay(p.date)}</th><td>{num(p.count)}</td><td>{num(p.total)}</td></tr>)}</tbody>
        </table></div>
      </details>
    </div>
  </section>;
}

function TicketOrder({size}:{size:number}){
  const ref=usePixelLoop<HTMLCanvasElement>((el,t)=>{
    const ctx=el.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(2.5,0,0,2.5,0,0);
    ctx.clearRect(0,0,360,194);
    drawTickets(ctx,t,size);
  },20);
  return <canvas ref={ref} className="bk-stubs" width="900" height="485" aria-hidden="true"/>;
}
function GroupSize({data}:{data:Dashboard}) {
  const groups=data.party;
  const common=groups.reduce((a,p)=>p.count>a.count?p:a,{label:'',count:0});
  const total=groups.reduce((s,p)=>s+p.count,0);
  const [chosen,choose]=useState<string|null>(null);
  const at=groups.find(g=>g.label===chosen)??common;
  return <section className="surface bk-parties">
    <header className="bk-title"><h2>Tickets per order</h2><span>{plural(total,'order')}</span></header>
    {!total?<p className="bk-muted">Group sizes are unavailable for these orders.</p>:<>
      <div className="bk-party-view">
        <TicketOrder key={at.label} size={Number(at.label)}/>
        <div className="bk-summary"><strong>{plural(Number(at.label),'ticket')}</strong><span>{plural(at.count,'order')} · {pct(at.count,total,1)}</span></div>
      </div>
      <div className="bk-groups cp-segments" ref={segmentRef} role="group" aria-label="Tickets per order">
        {groups.map(g=><button key={g.label} type="button" aria-pressed={at===g} aria-label={plural(Number(g.label),'ticket')+', '+plural(g.count,'order')}
          onClick={()=>choose(g.label)} onFocus={()=>choose(g.label)} onPointerEnter={e=>{if(e.pointerType==='mouse')choose(g.label);}}>{g.label}</button>)}
      </div>
      <p className="bk-muted">Most common group size · {plural(Number(common.label),'ticket')}</p>
    </>}
  </section>;
}

function Changes({list,history,open}:Omit<Props,'data'>) {
  const [date,setDate]=useState('all');
  const [since,compare]=useState('');
  const dates=[...new Set(list.map(p=>p.date))];
  const scope=date==='all'?list:list.filter(s=>s.date===date);
  const updates=useMemo(()=>{
    const ids=new Set(list.flatMap(p=>p.ids));
    return (history??[]).flatMap(p=>{
      const saved=new Map(p.shows.map(s=>[s.id,s.issued]));
      if (![...ids].every(id=>saved.has(id)))return [];
      return [{time:p.updatedAt,saved}];
    });
  },[history,list]);
  const latest=updates[updates.length-1];
  const prior=updates.slice(0,-1);
  const start=prior.find(x=>x.time===since)??prior[0];
  const rows=scope.map(p=>{
    const count=(point:typeof latest)=>p.ids.reduce((s,id)=>s+(point.saved.get(id)??0),0);
    return {p,issued:start?count(latest):p.issued,change:start?count(latest)-count(start):null};
  }).sort((a,b)=>start?Math.abs(b.change!)-Math.abs(a.change!)||b.issued-a.issued:b.issued-a.issued);
  const [all,expand]=useState(false);
  return <section className="surface bk-changes">
    <header className="bk-title"><h2>{start?'Reservation changes':'Most reserved'}</h2>
      <Picker className="cp-select cp-compact" data-icon="calendar" value={date} aria-label="Performance night" onChange={e=>{setDate(e.target.value);expand(false);}}>
        <option value="all">All nights</option>{dates.map(d=><option value={d} key={d}>{showDay(d)}</option>)}
      </Picker>
    </header>
    {start?<div className="bk-since">Since <Picker className="cp-select cp-compact" data-icon="clock" aria-label="Compare reservations since" value={start.time} onChange={e=>compare(e.target.value)}>{prior.map(p=><option key={p.time} value={p.time}>{stamp(p.time)}</option>)}</Picker></div>
      :<p className="bk-muted">Valid reservations by performance, including every booking date.</p>}
    <div className="bk-lines">{rows.slice(0,all?rows.length:5).map(({p,issued,change})=>
      <button key={p.id} type="button" onClick={()=>open(p.id)}>
        <span>{showDay(p.date)} <b>{p.time}</b></span>
        <b>{num(issued)}</b>{change!==null&&<span className="bk-delta">{signed(change)}</span>}
        <ChevronRight aria-hidden="true"/>
      </button>)}</div>
    {rows.length>5&&<button className="bk-expand" type="button" aria-expanded={all} onClick={()=>expand(!all)}>{all?'Show top five':'All '+rows.length+' performances'}</button>}
    {start&&<p className="bk-muted">Net change through {stamp(latest.time)}, across all booking dates.</p>}
  </section>;
}

export default function Bookings({data,list,history,open}:Props) {
  return <div className="bk-page"><Timeline data={data}/><div className="bk-pair"><GroupSize data={data}/><Changes list={list} history={history} open={open}/></div></div>;
}
