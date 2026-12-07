'use client';
import Picker from './Picker';
import { segmentRef } from './segments';

import { ArrowUpRight } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { audienceShowtimeColumn, selectAudience, type Dimension, type Measure } from '../model';
import type { Dashboard } from '../fixture';
import { num, pct, plural } from '../format';
import { usePixelLoop } from './usePixelLoop';
import { performanceName, responsesFor, type Performance } from '../model';

type Topic = Dimension | 'language';
type AudienceProps = { data: Dashboard; list: Performance[]; open: (id:string) => void };
const topics = [['referrals','Discovery'],['cities','Hometowns'],['affiliation','Affiliation'],['language','Language']] as const;
const units = { orders:'Orders', tickets:'Tickets', arrivals:'Check-ins' };
const questions = {referrals:'How did they hear?', cities:'Where do they live?', affiliation:'Community affiliation', membership:'Affiliation groups'};
const count = (value?: number|null) => value == null ? '—' : num(value);

// Hand-drawn on a 37 × 19 grid. Every mark has its own center and radius.
// These illustrations identify the selected subject. Only the chart below encodes quantity.
const inks=['var(--cp-desk-grid)','var(--orange)','var(--ink)','#ffc3a6','#ffab45','#ff7840','#4a4d46','#ffdaa4'];
const radii=[1.42,4.3,4.3,4.1,4.35,4.35,4.3,3.7];
const levels=[2,4,7,4,1,4,6,8,4,2,4,3,1];
const tau=Math.PI*2;
function motif(topic:Topic, name:string, x:number, y:number, frame=-1) {
  const animated=frame>=0, phase=frame/60;
  // Lift the negative-space letters by exactly one grid row, left to right.
  const bounce=(i:number)=>animated&&((frame+30-i*3)%30)<5?1:0;

  const box=(a:number,b:number,w:number,h:number,r=0) => Math.hypot(Math.max(a+r-x,0,x-a-w+1+r),Math.max(b+r-y,0,y-b-h+1+r)) <= r;
  const circle=(a:number,b:number,r:number) => Math.hypot(x-a,y-b)<=r;
  const star=(a:number,b:number,s:number)=> Math.abs(x-a)+Math.abs(y-b)<=s && (x===a||y===b||s>2);
  if (name==='Unknown'||name==='Other') {
    if(box(8,3,21,12,4)||box(12,14,2,3)||box(14,14,2,2)) return [14,18,22].some((a,i)=>circle(a,9-bounce(i),1.1))?0:1;
    return 0;
  }
  if(topic==='cities') {
    // A single lift and landing sends a pair of ripples across the ground.
    const step=frame%30, lift=animated&&step>=2&&step<10?1:0;
    const d=Math.hypot(x-18,y+lift-7);
    if(d<3.1)return 0;
    if(d<=6.6 || (y+lift>=8 && Math.abs(x-18)<(17-y-lift)*.72))return 1;
    const dist=Math.hypot(x-18,(y-14)*3.65);
    const wave=animated?Math.max(0,Math.sin((step-10)/18*Math.PI)):0;
    if(Math.abs(dist-12.8-wave*2.6)<1.2)return 2;
    if(Math.abs(dist-7.5-wave*2.9)<1.5)return step>=10&&step<16?4:3;
    return 0;
  }
  if(topic==='affiliation'||topic==='membership'){
    const d=Math.hypot(x-18,y-13);
    const angle=Math.atan2(y-13,x-18);
    const ray=Math.cos(2*tau*phase-3*angle);
    if (y<13 && d<=5.7) return animated && Math.cos(tau*phase*2+d*.75)>.42?5:1;
    if (y<12 && d>=7.3 && d<=(animated?10.6+1.65*ray:11.4) && Math.abs(Math.sin(10*angle))<.53) return animated&&ray>.54?4:1;
    if (box(4,14,29,1)||box(10,16,17,1))return animated&&Math.cos(x*.46-tau*phase*2)>.68?6:2;
    return 0;
  }
  if (topic==='language') {
    if(x<6||x>30||x%2)return 0;
    const i=(x-6)/2;
    const voice=Math.sin(phase*tau*3-i*.85)*1.75+Math.cos(phase*tau*5-i*.46)*1.15;
    const height=animated?Math.max(1,Math.min(8,Math.round(.73*levels[i]+1.1+voice))):levels[i];
    return Math.abs(y-9)<=height ? (x===20?2:voice>1.65&&animated?5:1) : 0;
  }
  if (name==='Festival newsletter') {
    const light=frame%30;
    if (star(18,2,animated&&light>=2&&light<=8?2:1))return 2;
    if(animated&&((light>=4&&light<=11&&star(9,6,light===8?2:1))||(light>=9&&light<=16&&star(27,4,light===13?2:1))))return 4;
    if(animated&&light>=8&&light<=24&&box(17,12,3,5,1))return light<12||light>21?7:4;
    if (box(17,4,3,8)||y>=6 && y<=16 && Math.abs(x-18)<=(y-6)*1.5 && Math.abs(x-18)<=8) return box(17,12,3,5,1)&&y<=15 || y===16&&Math.abs(x-18)<2?0:1;
    if (box(6,13,25,4))return 3;
    return 0;
  }
  if (name==='Social media') {
    const beat=frame%30, pulse=animated&&((beat>=4&&beat<7)||(beat>=9&&beat<12))?1:0;
    if(circle(14,6,4.6+.72*pulse)||circle(22,6,4.6+.72*pulse)||y>=8 && y<=16+pulse&&Math.abs(x-18)<=16+pulse-y)return pulse?5:1;
    return star(31,6,2-pulse)||star(5,11,1+pulse)?2:0;
  }
  if (name==='Online search') {
    const d=Math.hypot(x-16,y-7);
    const gleam=(frame%30)-6;
    if (d>=4.4 && d<=6.8)return animated&&Math.abs(x+y-gleam-11)<=1?4:1;
    if (animated&&d<4.4&&Math.abs(x+y-gleam-11)<=1)return 7;
    return x>=20 && x<=27 && y>=11 && Math.abs(y-x+9)<=1 ? 2:0;
  }
  if(name==='Yard signs'||name==='Flyer'||name==='Community Calendar'){
    const sign=name==='Yard signs', date=name==='Community Calendar';
    if(date && (x===13||x===23) && y>=1 && y<=4)return 2;
    if(box(9,3,19,sign?10:13,2)) {
      if(date) return y>6 && y%3===2 && x%3===0 ? (animated&&Math.floor(frame/3)===((y-8)/3)*7+(x-9)/3?2:0):1;
      const pen=animated?Math.min(18,frame%30,(30-frame%30)*3):18;
      return box(13,6,Math.min(11,pen),1)||box(13,9,Math.max(0,pen-11),1)?0:1;
    }
    return (sign && box(17,13,3,5))||(!sign&&box(11,5,19,13,2))?2:0;
  }
  // A second voice sits just behind the three-dot speech bubble.
  if (box(3,1,20,12,5) || y>=11 && y<=15 && x>=7 && x<=22-y)
    return [9,13,17].some((a,i)=>circle(a,7-bounce(i),1.15)) ? 0 : 1;
  if (box(2,0,22,14,6) || y>=11 && y<=16 && x>=6 && x<=23-y) return 0;
  if (box(16,5,18,11,5) || y>=15 && y<=18 && x<=29 && x>=11+y) {
    const typed=animated?Math.min(10,Math.max(0,frame%30-10),(30-frame%30)*2):10;
    return box(25,9,Math.min(5,typed),1)||box(23,12,Math.max(0,typed-5),1)?0:2;
  }
  return 0;
}
function Illustration({topic,name}:{topic:Topic;name:string}) {
  // Cache the sixty cels for this subject on demand. A frame writes only the
  // dots whose color or radius changed, without rerendering the audience data.
  const paint=useMemo(()=>{
    const frames=new Map<number,Uint8Array>();
    let last:Uint8Array|undefined;
    return (svg:SVGSVGElement,seconds:number)=>{
      const frame=seconds<0?-1:Math.floor(seconds*12)%60;
      let marks=frames.get(frame);
      if(!marks){
        marks=Uint8Array.from({length:703},(_,i)=>motif(topic,name,i%37,Math.floor(i/37),frame));
        frames.set(frame,marks);
      }
      if(marks===last)return;
      for(let i=0;i<marks.length;i++){
        const v=marks[i];
        if(v===last?.[i])continue;
        const dot=svg.children[i];
        dot.setAttribute('fill',inks[v]);
        dot.setAttribute('r',String(radii[v]));
      }
      last=marks;
    };
  },[topic,name]);
  const canvas=usePixelLoop<SVGSVGElement>(paint,12);
  return <svg ref={canvas} className="au-picture" viewBox="0 0 370 190" aria-hidden="true">
    {Array.from({length:37*19},(_,i)=>{
      const x=i%37,y=Math.floor(i/37),v=motif(topic,name,x,y);
      return <circle key={i} cx={5+10*x} cy={5+10*y} r={radii[v]}
        fill={inks[v]}
        style={{'--delay':(x+y)*5+'ms'} as CSSProperties}/>;
    })}
  </svg>;
}

// Dot ranks share one scale per list. Round to an integer number of marks,
// preserving the exact measure beside the glyph even when the count is tiny.
function Rank({value,max}:{value:number;max:number}) {
  return <span className="au-track" aria-hidden="true">{[24,12].map(cols=>{
    const height=cols===24?2:3;
    const amount=value?Math.max(1,Math.round(cols*height*value/Math.max(1,max))):0;
    return <svg key={cols} viewBox={`0 0 ${8*cols} ${8*height}`}>
      {Array.from({length:cols*height},(_,i)=><circle key={i} cx={4+8*Math.floor(i/height)} cy={4+8*(i%height)} r={i<amount?3.28:1.95} fill={i<amount?'currentColor':'#e2e3de'}/>)}
    </svg>;
  })}</span>;
}

function Services({data,rows}:{data:Dashboard;rows:Performance[]}) {
  const answers=responsesFor(data,rows);
  if(!answers)return <div className="surface au-missing">Language requests were not collected for this selection.</div>;
  return <>
    <section className="surface au-feature">
      <div><h2>Interpretation requests</h2>
        <div className="au-requests">{(['spanish','asl'] as const).map(key=>{
          const item=answers.languages[key].ticketResponses;
          return <div key={key}><strong>{count(item.known ? item.requests : null)}</strong>{key==='asl'?'ASL':'Spanish'} requests</div>;
        })}</div>
        <p>Counts use individual ticket requests. Missing answers stay unknown.</p>
      </div>
      <Illustration topic="language" name="Language"/>
    </section>
    <div className="au-columns">
      {(['spanish','asl'] as const).map(key=>{
        const item=answers.languages[key],tickets=item.ticketResponses, buyers=answers.orders-item.unknown;
        return <section className="surface au-card au-services" key={key}>
          <h2>{key==='asl'?'American Sign Language':'Spanish'}</h2>
          <h3>Individual answers</h3>
          <dl>
            <div><dt>Tickets requesting help</dt><dd>{count(tickets.known?tickets.requests:null)}</dd></div>
            <div><dt>Checked in with a request</dt><dd>{count(tickets.known?tickets.arrivals:null)}</dd></div>
            <div><dt>Unknown ticket answers</dt><dd>{num(answers.eligibleTickets-tickets.known)} of {num(answers.eligibleTickets)}</dd></div>
          </dl>
          <h3>Buyer answers</h3>
          <dl>
            <div><dt>Orders requesting help</dt><dd>{count(buyers?item.requests:null)}</dd></div>
            <div><dt>Tickets on these orders</dt><dd>{count(buyers?item.tickets:null)}</dd></div>
            <div><dt>Check-ins on these orders</dt><dd>{count(buyers?item.arrivals:null)}</dd></div>
            <div><dt>Unknown buyer answers</dt><dd>{num(item.unknown)} of {num(answers.orders)}</dd></div>
          </dl>
        </section>;
      })}
    </div>
    <p className="au-note">One buyer can request help for a group. Ticket and buyer counts can overlap. A dash means no usable response or incomplete scan coverage.</p>
  </>;
}

export default function Audience({data,list,open}:AudienceProps) {
  const [topic,setTopic]=useState<Topic>('referrals');
  const [measure,setMeasure]=useState<Measure>('orders');
  const [selected,select]=useState('');
  const [name,choose]=useState('');
  const [grouped,group]=useState(false);
  const show=list.find(p=>p.id===selected);
  const rows=show?[show]:list;
  const question = topic==='language'?'referrals':topic==='affiliation'&&grouped?'membership':topic;
  const a=data.audience;
  const answers=a?selectAudience(a,rows.flatMap(p=>p.ids),rows.filter(p=>p.arrived!==null).flatMap(p=>p.ids),question):null;
  const metric=answers?.[measure];
  const order=measure==='orders',unit=units[measure].toLowerCase();
  const matches=answers && answers.tickets.total===rows.reduce((n,p)=>n+p.eligible,0) && (measure!=='arrivals'||metric?.total===rows.reduce((n,p)=>n+(p.arrived??0),0));
  const sorted=(answers?.categories??[]).map(label=>({label,value:metric?.counts[label]??0}))
    .sort((u,v)=>Number(u.label==='Unknown')-Number(v.label==='Unknown')||Number(u.label==='Other')-Number(v.label==='Other')||v.value-u.value);
  const current=sorted.find(s=>s.label===name)??sorted.find(s=>s.value>0)??sorted[0];
  const max=Math.max(1,...sorted.map(d=>d.value));
  const days=[...new Set(list.map(p=>p.date))];
  const hours=[...new Set(list.map(p=>p.time))].sort((u,v)=>Number(u.split(' ')[0])%12-Number(v.split(' ')[0])%12);
  const samples=a?list.map(row=>({row,...audienceShowtimeColumn(a,row,question,measure)})):[];
  const showCount=rows.filter(p=>p.arrived!==null).length;
  return <div className="au-root">
    <div className="au-tools">
      <div className="au-switch cp-segments" ref={segmentRef} role="group" aria-label="Audience topic">
        {topics.map(([key,label])=><button key={key} aria-pressed={topic===key} onClick={()=>{setTopic(key);choose('');}}>{label}</button>)}
      </div>
      <div className="au-pick">
        <Picker className="cp-select" data-icon="calendar" aria-label="Audience performance" value={show?.id??''} onChange={e=>select(e.target.value)}>
          <option value="">All performances</option>
          {list.map(p=><option key={p.id} value={p.id} data-meta={p.arrived===null?p.phase:num(p.arrived)+" in"}>{performanceName(p)}</option>)}
        </Picker>
        {show&&<button className="cp-button cp-icon" onClick={()=>open(show.id)} aria-label={'Open '+performanceName(show)}><ArrowUpRight aria-hidden="true"/></button>}
      </div>
    </div>
    {topic==='language' ? <Services data={data} rows={rows}/> : <>
      <section className="surface au-feature">
        <div>
          <div className="au-measure cp-segments" ref={segmentRef} role="group" aria-label="Count audience by">
            {(Object.keys(units) as Measure[]).map(k=><button key={k} aria-pressed={measure===k} onClick={()=>setMeasure(k)}>{units[k]}</button>)}
          </div>
          {current&&metric?.total&&matches ? <div aria-live="polite">
            <h2>{current.label==='Other'&&topic==='cities'?'Other cities':current.label}</h2>
            <div className="au-bignum"><strong>{pct(current.value,metric.total,1)}</strong><span>{num(current.value)} of {num(metric.total)} {unit}</span></div>
            <p>{order?'Buyer answers · Each order counts once':answers.direct?'Individual ticket answers':'Buyer answers applied to tickets'}{measure==='arrivals'?' · '+showCount+' of '+rows.length+' shows reporting':''}</p>
          </div>: <div aria-live="polite"><h2>No {unit} to compare</h2><p>{!answers?'Checkout answers are unavailable.':measure==='arrivals'?'No verified scans with matching audience data.':'No matching audience data for this selection.'}</p></div>}
        </div>
        <Illustration topic={question} name={current?.label??'Unknown'}/>
      </section>
      {a&&current&&<div className="au-columns">
        <section className="surface au-card">
          <header><h2>{questions[question]}</h2>
            {topic==='affiliation'&&<button className="au-text" aria-pressed={grouped} onClick={()=>{group(!grouped);choose('');}}>{grouped?'Show all':'Group answers'}</button>}
          </header>
          {metric?.total&&matches?<><div className="au-rank">
            {sorted.map(row=><button key={row.label} aria-pressed={row.label===current.label} onClick={()=>choose(row.label)}>
              <span>{row.label}</span><Rank value={row.value} max={max}/>
              <span>{num(row.value)}</span><strong>{pct(row.value,metric.total,1)}</strong>
            </button>)}
          </div>
          <p className="au-note">{topic==='cities'?'Other includes smaller communities. ':''}{metric.multiple?plural(metric.multiple,'response')+' with multiple selections. ':''}Shares include unknown answers. Dots compare counts with the largest category.</p></>:<p className="au-note">No responses available. Choose another performance or measure.</p>}
        </section>
        <section className="surface au-card au-compare">
          <header><h2>By performance</h2>{show&&<button className="au-text" onClick={()=>select('')}>Show all</button>}</header>
          <p className="au-note">{current.label} · Share of {unit} at each show</p>
          <div className="au-matrix">
            <table>
              <thead><tr><th scope="col">Time</th>{days.map(d=><th scope="col" key={d}>{list.find(p=>p.date===d)?.day} {Number(d.slice(-2))}</th>)}</tr></thead>
              <tbody>{hours.map(hour=><tr key={hour}><th scope="row">{hour}</th>{days.map(d=>{
                const hit=samples.find(({row})=>row.date===d&&row.time===hour);
                if(!hit)return <td key={d} aria-label="No show"/>;
                const {row,metric:m}=hit, value=m?.counts[current.label]??0;
                const info=performanceName(row)+' · '+(m?.total?num(value)+' of '+num(m.total)+' '+unit+' · '+pct(value,m.total,1):'No verified data');
                const share=m?.total?value/m.total:0;
                return <td key={d}><button title={info} aria-label={info} disabled={!m?.total} aria-pressed={show?.id===row.id} onClick={()=>{choose(current.label);select(show?.id===row.id?'':row.id);}}
                  style={{backgroundColor:m?.total?'rgba(255, 110, 42, '+(.065+Math.min(.68,share*.87))+')':undefined}}>
                  {m?.total?<><b>{pct(value,m.total,1)}</b><small>{num(value)} / {num(m.total)}</small></>:'—'}
                </button></td>;
              })}</tr>)}</tbody>
            </table>
          </div>
          <p className="au-note">Select a show to explore its audience. A dash means the measure is unavailable.</p>
          {show&&<button className="au-text au-go" onClick={()=>open(show.id)}>Open {performanceName(show)} <ArrowUpRight aria-hidden="true"/></button>}
          {!order&&samples.some(s=>s.direct)&&samples.some(s=>!s.direct)&&<p className="au-note">Some shows use ticket answers and others use buyer answers.</p>}
        </section>
      </div>}
    </>}
  </div>;
}
