'use client';
import Picker from './Picker';

import {useMemo, useState, type KeyboardEvent, type MouseEvent} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {arrivalProfile, type Performance} from '../model';
import {clock, num, pct, plural} from '../format';
import {usePixelLoop} from './usePixelLoop';
import {arrivalWindows,arrivalNote} from './arrivalWindows';

type Slice = {label:string; count:number; before:boolean};
const periods = ['Over 45 min early', '30–45 min early', '15–30 min early', 'Last 15 min before start',
  'First 15 min after start', '15–30 min after start', '30+ min after start'];

// Lay out a masonry arch, then walk it chronologically from the left spring
// to the right. Each tile has equal weight, including along the straight legs.
const bricks=Array.from({length:6},(_,row)=>{
  const radius=95+row*11;
  const steps=Math.round(Math.PI*radius/11);
  return Array.from({length:steps+7},(_,i)=>{
    const k=i-3,theta=Math.PI*Math.max(0,Math.min(1,k/steps));
    const x=170-radius*Math.cos(theta), y=156-radius*Math.sin(theta)+11*Math.max(0,-k,k-steps);
    const fraction=(i+.5)/(steps+7);
    return {x:+x.toFixed(2),y:+y.toFixed(2),fraction,row};
  });
}).flat().sort((a,b)=>a.fraction-b.fraction||a.row-b.row);
const star = Array.from({length:49},(_,i)=>({x:i%7-3,y:Math.floor(i/7)-3}))
  .filter(({x,y})=>!x||!y||Math.abs(x)+Math.abs(y)<=2);
const selectedInk='#fa5317';
const stone=['#dbdad2','#cbccc3','#b8bcb4','#a3a8a0'];
// Warm the stone, never bleach it into the paper. Each shade stays in
// the same family, so the moving glint cannot read as another selection.
const palettes=new Map([selectedInk,...stone].map(ink=>{
  const base=parseInt(ink.slice(1),16);
  const warm=ink===selectedInk?0xffbc4d:0xffbc7a;
  const shade=ink===selectedInk?0xbb3709:0x84867e;
  const tones=Array.from({length:29},(_,i)=>{
    const f=Math.abs(i-14)/14,to=i>=14?warm:shade;
    return 'rgb('+[16,8,0].map(b=>Math.round((1-f)*((base>>b)&255)+f*((to>>b)&255))).join(',')+')';
  });
  return [ink,tones] as const;
}));
const pulse=(x:number)=>Math.abs(x)>=1?0:(1-x*x)**2;
function archLight(){
  let arch: SVGSVGElement|undefined;
  let dots:SVGCircleElement[]=[],rays:SVGCircleElement[]=[];
  const last=new Int16Array(bricks.length).fill(-1);
  const colors:string[]=[];
  return (el:SVGSVGElement,seconds:number)=>{
    if(arch!==el){
      arch=el;
      dots=Array.from(el.querySelectorAll<SVGCircleElement>('.as-stone'));
      rays=Array.from(el.querySelectorAll<SVGCircleElement>('.as-star'));
      last.fill(-1);
    }
    const t=seconds%7.2,still=seconds<0;
    // The first beam climbs the gate and spills down the far side. The second
    // travels from the keystone to both feet. Neither changes a cell's group.
    for(let i=0;i<dots.length;i++){
      const mark=bricks[i],u=mark.fraction;
      const pass=t-(.48+u*3.12+mark.row*.058);
      const echo=t-(4.63+Math.abs(u-.5)*3.42+mark.row*.074);
      const light=still?0:pulse(pass/.39)-.65*pulse((pass-.38)/.31)+.82*pulse(echo/.32)-.62*pulse((echo+.3)/.26);
      const step=Math.round(14*light)+14;
      const ink=dots[i].getAttribute('fill')!;
      if(last[i]===step&&colors[i]===ink)continue;
      last[i]=step;
      colors[i]=ink;
      const a=(step-14)/14;
      dots[i].setAttribute('r',(4.32+(a>0 ? .65 : 1.72)*a).toFixed(2));
      dots[i].style.fill=a?palettes.get(ink)![step]:'';
    }
    for(let i=0;i<rays.length;i++){
      const d=Math.abs(star[i].x)+Math.abs(star[i].y);
      const energy=still?0:pulse((t-2.19-d*.085)/.35)+pulse((t-4.22-d*.095)/.47);
      rays[i].setAttribute('r',(2.92-.42*d+energy*(.32+.32*d)).toFixed(2));
    }
  };
}

function Gateway({bins,wide=false}:{bins:Slice[];wide?:boolean}){
  const total=bins.reduce((a,b)=>a+b.count,0);
  const peak=bins.reduce((best,b,i)=>b.count>bins[best].count?i:best,0);
  const [pinned,setPinned]=useState<number|null>(null);
  const [hover,setHover]=useState<number|null>(null);
  const index=Math.min(hover??pinned??peak,bins.length-1),chosen=bins[index];
  const paint=useMemo(archLight,[]);
  const ref=usePixelLoop<SVGSVGElement>(paint,24);
  const assignment=useMemo(()=>{
    let count=0;
    const cells:number[]=[];
    for(let i=0;i<bins.length;i++){
      count+=bins[i].count;
      const boundary=Math.round(bricks.length*count/total);
      while(cells.length<boundary)cells.push(i);
    }
    return cells;
  },[bins,total]);
  function pick(i:number|null){setHover(null);setPinned(i)}
  function inspect(event:MouseEvent<SVGSVGElement>,commit:boolean){
    const box=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-box.left)*340/box.width,y=(event.clientY-box.top)*196/box.height;
    let nearest=-1,dist=18*18;
    for(let i=0;i<bricks.length;i++){
      const point=bricks[i],distance=(point.x-x)**2+(point.y-y)**2;
      if(distance<dist){dist=distance;nearest=i}
    }
    if(nearest<0){if(!commit)setHover(null);return}
    if(commit)pick(assignment[nearest]);else setHover(assignment[nearest]);
  }
  function move(e:KeyboardEvent<SVGSVGElement>){
    const to=({Home:0,End:bins.length-1,ArrowRight:index+1,ArrowLeft:index-1,ArrowDown:index-1,ArrowUp:index+1} as Record<string,number>)[e.key];
    if(to===undefined)return;
    e.preventDefault();pick(Math.max(0,Math.min(bins.length-1,to)));
  }
  return <div className={'as-body'+(wide?' as-full':'')} onKeyDown={e=>{
    if(e.key==='Escape'&&!e.defaultPrevented){
      e.preventDefault();
      if((e.target as Element).closest('.as-clear'))ref.current?.focus();
      pick(null);
    }
  }}>
    <div className="as-instrument">
      <svg ref={ref} className="as-arch" viewBox="0 0 340 196" role="slider" tabIndex={0}
         aria-label="First scans in time order" aria-valuemin={1} aria-valuenow={index+1} aria-valuemax={bins.length}
         aria-valuetext={chosen.label+', '+plural(chosen.count,'first scan')+', '+pct(chosen.count,total,1)+' of arrivals'}
         onPointerMove={e=>{if(e.pointerType==='mouse')inspect(e,false)}} onPointerLeave={()=>setHover(null)}
         onClick={e=>inspect(e,true)} onKeyDown={move}>
        {bricks.map(({x,y},i)=>{
          const k=assignment[i],bin=bins[k];
          return <circle key={i} className="as-stone" cx={x} cy={y} r="4.32"
            fill={k===index?selectedInk:bin.before?stone[k%2]:stone[2+k%2]}/>;
        })}
        {star.map(({x,y},i)=><circle key={i} className="as-star" cx={170+x*6.9} cy={91+y*6.9}
          r={2.92-.42*(Math.abs(x)+Math.abs(y))} fill="var(--orange)"/>)}
        <text x="170" y="153" textAnchor="middle" className="as-number">{num(chosen.count)}</text>
        <text x="170" y="177" textAnchor="middle" className="as-percent">{pct(chosen.count,total,1)} of arrivals</text>
      </svg>
      <div className="as-labels">
        <span>Earlier</span>
        {pinned!==null?<button type="button" className="as-clear" onClick={()=>{pick(null);ref.current?.focus({preventScroll:true})}}>Clear selection</button>
          :<span>{index===peak?'Peak interval':'Preview'}</span>}
        <span>Later</span>
      </div>
      <div className="as-pick">
        <Picker className="cp-select" data-icon="clock" aria-label="Arrival interval" value={index} onChange={e=>pick(Number(e.target.value))}>
          {bins.map((b,i)=><option key={i} value={i} data-meta={num(b.count)+(i===peak?' · Peak':'')}>{b.label}</option>)}
        </Picker>
      </div>
    </div>
    {wide&&<div className="as-list" onPointerLeave={()=>setHover(null)}>
      {bins.map((b,i)=><button key={i} type="button" aria-pressed={pinned===i} data-current={index===i}
         aria-label={b.label+', '+plural(b.count,'first scan')} onClick={()=>pick(pinned===i?null:i)}
         onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(i)}} onFocus={()=>setHover(i)} onBlur={()=>setHover(null)}>
        <span>{b.label}</span><strong>{num(b.count)}</strong>
      </button>)}
    </div>}
  </div>;
}

export function WindowChart({list,full=false}:{list:Performance[];full?:boolean}){
  const coverage=useMemo(()=>arrivalWindows(list),[list]);
  const note=arrivalNote(coverage);
  const bins=coverage.bins?.map((count,i)=>({label:periods[i],count,before:i<4}));
  return <section className="surface as-card">
    <div className="td-card-head"><h2>Arrival times</h2>{!full&&<a className="cp-button cp-icon cp-compact" href="#check-ins" aria-label="See all arrivals"><ArrowUpRight/></a>}</div>
    {bins&&coverage.total!==0&&<Gateway bins={bins} wide={full}/>}
    {note&&<p className="td-muted">{note}</p>}
  </section>;
}

export function Timing({show}:{show:Performance}){
  const coverage=arrivalWindows([show]);
  if(!coverage.total)return <section className="surface as-card as-detail">
    <h2>Arrivals</h2><p className="td-muted">{arrivalNote(coverage)}</p>
  </section>;
  const timing=arrivalProfile([show]);
  const bins=timing.bins.map(b=>{
    const minute=Number(b.key),from=show.start!==null&&Number.isFinite(minute)?show.start+minute*60000:null;
    const label=from!==null?clock(from)+' – '+clock(from+900000):b.title;
    return {label,count:b.value,before:minute<0||b.key==='early'};
  });
  return <section className="surface as-card as-detail">
    <h2>Arrivals</h2>
    <Gateway bins={bins}/>
    <small>{plural(timing.reentries,'re-entry','re-entries')} excluded{show.latestArrival!==null?' · Last arrival window starts at '+clock(show.latestArrival*1000):''}</small>
  </section>;
}
