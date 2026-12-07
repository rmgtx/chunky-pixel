'use client';
import Picker from './Picker';

import { useId, useMemo, useState, type CSSProperties } from 'react';
import { usePixelLoop } from './usePixelLoop';
import type { Dashboard } from '../fixture';
import type { HistoryPoint } from '../fixture';
import { selectAudience, type Dimension } from '../model';
import { arrivalProfile, performanceName, responsesFor, type Performance } from '../model';
import { Timing } from './ArrivalStory';
import { num, pct, plural, showDayLong, signed, stamp } from '../format';

type Props = { data:Dashboard; list:Performance[]; show:Performance; open:(id:string)=>void; history?:HistoryPoint[] };
type Cohort = { name:string; count:number; color:string };
const amber='#ffd178', orange='#ff763b', slate='#617078';

function Arrow({next=false}:{next?:boolean}) {
  return <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={next?'m7 4 6 6-6 6':'m13 4-6 6 6 6'}/>
  </svg>;
}

// Each concentric arc gets seats in proportion to its length. Round cumulative
// boundaries once, then spread the remainders symmetrically across seven aisles.
function arrange(count:number) {
  if(!count) return [];
  const rows=Math.max(1, Math.round(Math.sqrt(count/2.62)));
  const pitch=225/rows;
  const radii=Array.from({length:rows},(_,i)=>164+pitch*(i+.5));
  const sum=radii.reduce((a,b)=>a+b,0);
  const order=[3,2,4,1,5,0,6];
  let running=0,seat=0;
  const angles=2.25, gap=.053, arc=(angles-6*gap)/7;
  return radii.map((r,ring)=>{
    running+=r;
    const size=Math.round(running/sum*count)-seat;
    const section=Math.floor(size/7), extra=size%7;
    const dotRadius=Math.min(9.6,pitch*.395,r*arc/Math.ceil(size/7)*.402);
    return Array.from({length:7},(_,block)=>{
      const n=section+Number(order.indexOf(block)<extra);
      const a=-angles/2+block*(arc+gap);
      return Array.from({length:n},(_,j)=>{
        const angle=a+arc*(j+.5)/n;
        return {i:seat++,x:+(416+1.14*r*Math.sin(angle)).toFixed(2),y:+(r*Math.cos(angle)-4).toFixed(2),radius:+dotRadius.toFixed(2),depth:(ring+.5)/rows,across:angle/angles+.5};
      });
    }).flat();
  });
}

// A passing highlight changes the size and shade of a ticket, never its
// position, group or opacity. Reserve a dark seam even at the brightest crest.
const levels = 12;
const shades = new Map<string,string[]>(([
  [orange, ['#c74e20',orange,'#ffbc85']],
  [amber, ['#d89847',amber,'#fff5c8']],
  [slate, ['#414f56',slate,'#91adb7']],
] as const).map(([key,stops])=>{
  const [low,base,high]=stops.map(hex=>parseInt(hex.slice(1),16));
  const palette=Array.from({length:2*levels+1},(_,i)=>{
    const to=i<levels?low:high, mix=Math.abs(i-levels)/levels;
    const channels=[16,8,0].map(bit=>Math.round(((base>>bit)&255)*(1-mix)+((to>>bit)&255)*mix));
    return 'rgb('+channels.join(',')+')';
  });
  return [key,palette] as const;
}));
// Smooth finite envelope. Outside the two moving bands, no seat writes occur.
function pulse(distance:number, halfWidth:number) {
  if (Math.abs(distance)>=halfWidth) return 0;
  const x=distance/halfWidth;
  return (1-x*x)**2;
}

function theatreLights(seats:ReturnType<typeof arrange>) {
  const phases=seats.flatMap(row=>{
    if(!row.length) return [];
    // All dots in a tier have the same radius, so one size table serves the row.
    const sizes=Array.from({length:2*levels+1},(_,i)=>{
      const scale=1+(i-levels)/levels*(i<levels ? .32 : .17);
      return String(+(row[0].radius*scale).toFixed(2));
    });
    return row.map(({depth,across})=>{
      const edge=Math.abs(across-.5)*2;
      return {
        outward: .78+depth*1.86+edge*edge*.54,
        sweep: 3.85+across*2.62+.46*Math.sin(3.9*depth-.6),
        inward: 7.26+(1-edge)*.75+(1-depth)*.94,
        sizes
      };
    });
  });
  let current:SVGSVGElement|undefined;
  let lamps:{node:SVGCircleElement; palette:string[]; previous:number}[]=[];
  let stars:{node:SVGCircleElement; radius:number; opacity:number; phase:number}[]=[];
  let beacon:SVGGElement|null=null, halo:SVGCircleElement|null=null;
  return (el:SVGSVGElement,seconds:number)=>{
    if(el!==current){
      current=el;
      lamps=Array.from(el.querySelectorAll<SVGCircleElement>('.pv-arc circle'),node=>({
        node,palette:shades.get(node.getAttribute('fill')!)!,previous:-99
      }));
      stars=Array.from(el.querySelectorAll<SVGCircleElement>('.pv-spark'),(node,i)=>({
        node,radius:Number(node.getAttribute('data-size')),opacity:Number(node.getAttribute('opacity')),phase:((i*37)%59)/59
      }));
      beacon=el.querySelector('.pv-beacon');
      halo=el.querySelector('.pv-halo');
    }
    const still=seconds<0, t=seconds%9.6;
    // A flash at the star flows out in rings. A second ripple travels
    // across the seven sections, then folds back in toward the stage.
    for(let i=0;i<lamps.length;i++){
      const lamp=lamps[i], pos=phases[i];
      const a=t-pos.outward, b=t-pos.sweep, c=t-pos.inward;
      const light=still?0:
        pulse(a,.34) - .75*pulse(a+.36,.25) + .43*pulse(a-.55,.23)
        + .94*pulse(b,.36) - .74*pulse(b-.39,.27)
        + .74*pulse(c,.29) - .56*pulse(c+.35,.29);
      const level=Math.max(0,Math.min(2*levels,Math.round(light*levels)+levels));
      if(level===lamp.previous) continue;
      lamp.previous=level;
      lamp.node.setAttribute('r',pos.sizes[level]);
      // Keep the original fill attribute intact for data updates and resets.
      lamp.node.style.fill=level===levels?'':lamp.palette[level];
    }
    const phase=t*(2*Math.PI/9.6);
    const flare=still?0:pulse(t-.53,.52)+.57*pulse(t-5.24,.69);
    const breath=still?0:Math.sin(phase*3);
    beacon?.setAttribute('transform','scale('+(1+.097*flare+.027*breath)+')');
    halo?.setAttribute('opacity',still?'1':String(.69+.23*flare+.08*breath));
    halo?.setAttribute('r',String(115+30*flare+6*breath));
    for(const {node,radius,opacity,phase:offset} of stars){
      const wink=still?0:pulse((t/4.8+offset)%1-.5,.12);
      node.setAttribute('r',String(radius*(1+1.27*wink)));
      node.style.opacity=wink?String(opacity+(1-opacity)*wink):'';
    }
  };
}

function Sky() {
  const id=useId();
  return <g aria-hidden="true">
    <defs>
      <radialGradient id={id}><stop stopColor="#ffd691" stopOpacity=".44"/><stop offset=".25" stopColor="#ffb45b" stopOpacity=".13"/><stop offset="1" stopColor="#ffa941" stopOpacity="0"/></radialGradient>
    </defs>
    {Array.from({length:59},(_,i)=>{
      const x=28+((i*313+71)%773), y=14+((i*i*11+i*47+17)%106);
      if(Math.abs(x-416)<53 || Math.hypot((x-416)/1.14,y+4)>151 && y>57) return null;
      const radius=i%6===0?2.1:i%3===0?1.55:1.1;
      return <circle className="pv-spark" key={i} cx={x} cy={y} r={radius} data-size={radius} fill={i%2?'#f2bf7d':'#fff1d9'} opacity={.27+.13*(i%5)}/>;
    })}
    <g transform="translate(416 67)">
      <circle className="pv-halo" r="115" fill={'url(#'+id+')'}/>
      <g className="pv-beacon">
        <path fill="#fdb657" d="M-29 -28 -4 -10 0 -47 4 -10 29 -28 11 -4 43 0 11 4 29 28 4 11 0 70 -4 11 -29 28 -11 4 -43 0 -11 -4Z"/>
        <path fill="#fff2ce" d="M0 -51 5 -6 46 0 5 5 0 76 -5 5 -46 0 -5 -6Z"/>
        <path fill="#fff" d="M-23 -22 0 -5 23 -22 6 0 23 22 0 5 -23 22 -6 0Z"/>
        <circle r="6" fill="white"/>
      </g>
    </g>
  </g>;
}

function House({show}:{show:Performance}) {
  const [chosen,setChosen]=useState<number|null>(null);
  const seats=useMemo(()=>arrange(show.eligible),[show.eligible]);
  const timing=arrivalProfile([show]);
  const known=show.arrived!==null;
  const groups:Cohort[]=known ? [
    ...(timing && timing.total===show.arrived
      ? [{name:'Before showtime',count:timing.before,color:orange},{name:'At or after start',count:timing.total-timing.before,color:amber}]
      : [{name:'Checked in',count:show.arrived!,color:orange}]),
    {name:'Unscanned',count:show.eligible-show.arrived!,color:slate},
  ] : [{name:'Reserved',count:show.eligible,color:slate}];
  const active=known && chosen!==null ? groups[chosen] : null;
  let end=0;
  const ends=groups.map(g=>end+=g.count);
  const number=active?.count??show.arrived;
  // Reload the shade cache when fresh scans change group boundaries.
  const paletteKey=ends.join(',');
  const paint=useMemo(()=>theatreLights(seats),[seats,paletteKey]);
  const stage=usePixelLoop<SVGSVGElement>(paint,30);
  return <section className="pv-house" aria-label="Attendance by arrival time">
    <figure>
      <svg ref={stage} className="pv-seats" viewBox="0 0 832 401" role="img" aria-label={plural(show.eligible,'ticket')+'. '+groups.map(g=>g.name+' '+num(g.count)).join(', ')+'.'}>
        <Sky/>
        {seats.map((row,i)=><g key={i} className="pv-arc" style={{'--arc':i} as CSSProperties}>
          {row.map(s=>{
            const k=ends.findIndex(n=>s.i<n);
            return <circle key={s.i} cx={s.x} cy={s.y} r={s.radius} fill={groups[k].color} opacity={!active||chosen===k?1:.14}/>;
          })}
        </g>)}
      </svg>
      <figcaption>One dot per reserved ticket · Illustrative seating</figcaption>
    </figure>
    <div className="pv-read">
      <div className="pv-display" aria-live="polite" aria-atomic="true">
        <span>{active?.name??(show.phase==='Live'?'Checked in so far':'Checked in')}</span>
        <strong key={chosen??'all'}>{number===null?'—':num(number)}</strong>
        <span>{number===null?'Waiting for verified first scans':pct(number,show.eligible,1)+' of '+plural(show.eligible,'ticket')}</span>
      </div>
      <div className="pv-groups" role="group" aria-label="Highlight tickets by arrival time">
        {groups.map((g,i)=><button type="button" key={g.name} disabled={!known} aria-pressed={chosen===i} onClick={()=>setChosen(chosen===i?null:i)}>
          <i style={{background:g.color}}/>{g.name}<b>{num(g.count)}</b>
        </button>)}
      </div>
      {active && <button className="pv-clear" onClick={()=>setChosen(null)}>Show all tickets</button>}
    </div>
  </section>;
}

function Reservations({show,data,history}:Pick<Props,'show'|'data'|'history'>) {
  const summary=responsesFor(data,[show]);
  const observations=(history??[]).flatMap(point=>{
    const allocations=show.ids.map(id=>point.shows.find(s=>s.id===id));
    if(allocations.some(s=>!s)||!Number.isFinite(Date.parse(point.updatedAt)))return [];
    return [{time:point.updatedAt,count:allocations.reduce((sum,s)=>sum+s!.issued,0)}];
  }).sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
  return <section className="surface pv-book">
    <h2>Reservations</h2>
    <div className="pv-lead"><strong>{num(show.issued)}</strong><span>tickets{summary?<><br/>{plural(summary.orders,'order')}</>:null}</span></div>
    <dl>
      <div><dt>Configured seats</dt><dd>{num(show.capacity)}</dd></div>
      <div><dt>{show.open<0?'Above capacity':'Open seats'}</dt><dd>{num(Math.abs(show.open))}</dd></div>
      {show.allocations.length>1 && show.allocations.map(a=><div key={a.id}><dt>{a.vip?'VIP':'General admission'}</dt><dd>{num(a.issued)}</dd></div>)}
      {summary && summary.orders>0 ? <div><dt>Tickets per order</dt><dd>{(show.issued/summary.orders).toFixed(1)}</dd></div>:null}
    </dl>
    {observations.length>1?<details><summary>Booking history · {plural(observations.length,'update')}</summary>
      <div className="pv-log" tabIndex={0} role="region" aria-label="Reserved tickets at each saved update">
        <table><thead><tr><th>Saved</th><th>Tickets</th><th>Change</th></tr></thead>
          <tbody>{observations.map((o,i)=><tr key={o.time}><td>{stamp(o.time)}</td><td>{num(o.count)}</td><td>{i?signed(o.count-observations[i-1].count):'—'}</td></tr>).reverse()}</tbody>
        </table>
      </div></details>:<small>{show.issued>show.capacity?'Reservations include tickets issued above the seat count.':'Current valid tickets at the last update.'}</small>}
  </section>;
}

const questions:Partial<Record<Dimension,string>>={referrals:'Discovery',cities:'Cities',membership:'Affiliation',affiliation:'Connection'};
function Buyers({show,data}:Pick<Props,'show'|'data'>) {
  const [question,pick]=useState<Dimension>('referrals');
  const [expanded,toggle]=useState(false);
  const metric=data.audience && selectAudience(data.audience,show.ids,show.arrived===null?[]:show.ids,question).orders;
  const choices=Object.entries(metric?.counts??{}).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  return <section className="surface pv-buyers">
    <header><h2>Audience</h2><Picker className="cp-select cp-compact" aria-label="Buyer response" value={question} onChange={e=>{pick(e.target.value as Dimension); toggle(false);}}>
      {Object.entries(questions).map(([id,title])=><option key={id} value={id}>{title}</option>)}
    </Picker></header>
    {!metric?.total ? <p>Buyer answers are unavailable for this show.</p>:<>
      <p>{plural(metric.total,'order')} · {question==='referrals'?'How they heard about us':'Buyer responses'}</p>
      <dl>{choices.slice(0,expanded?undefined:5).map(([label,n])=><div key={label}><dt>{label}</dt><dd>{num(n)} <span>{pct(n,metric.total)}</span></dd></div>)}</dl>
      {choices.length>5 && <button type="button" aria-expanded={expanded} onClick={()=>toggle(!expanded)}>{expanded?'Show fewer':'View all '+choices.length}</button>}
      {metric.multiple>0 && <small>Some buyers selected more than one answer.</small>}
    </>}
  </section>;
}

export default function PerformanceView({data,list,show,open,history}:Props) {
  const index=list.findIndex(p=>p.id===show.id);
  const prev=list[index-1],next=list[index+1];
  return <div className="pv-page">
    <div className="pv-heading">
      <h1 aria-live="polite" aria-atomic="true">{showDayLong(show.date)} <span>· {show.time}</span></h1>
      <div className="pv-step">
        <Picker className="cp-select" data-icon="calendar" aria-label="Performance" value={show.id} onChange={e=>open(e.target.value)}>
          {list.map(p=><option key={p.id} value={p.id} data-meta={p.arrived===null?p.phase:num(p.arrived)+" in"}>{performanceName(p)}</option>)}
        </Picker>
        <button className="cp-button cp-icon" type="button" aria-label="Previous performance" disabled={!prev} onClick={()=>prev&&open(prev.id)}><Arrow/></button>
        <button className="cp-button cp-icon" type="button" aria-label="Next performance" disabled={!next} onClick={()=>next&&open(next.id)}><Arrow next/></button>
      </div>
    </div>
    <House key={show.id} show={show}/>
    <div className="pv-details">
      <Reservations key={'r'+show.id} data={data} history={history} show={show}/>
      <Timing key={'t'+show.id} show={show}/>
      <Buyers data={data} show={show}/>
    </div>
  </div>;
}
