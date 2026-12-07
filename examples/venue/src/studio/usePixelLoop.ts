'use client';
import { useEffect, useRef } from 'react';

/** Run a scene only while it is visible. On return, pick up at the last
 * rendered time. A negative timestamp restores the static illustration. */
export function usePixelLoop<T extends Element>(paint:(el:T,seconds:number)=>void, fps=24) {
  const ref=useRef<T>(null);
  const latest=useRef(paint);
  useEffect(()=>{
    latest.current=paint;
    if(ref.current&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)paint(ref.current,-1);
  },[paint]);
  useEffect(()=>{
    const el=ref.current;
    if(!el)return;
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false, frame=0, elapsed=0, start=0, next=0;
    const interval=1000/fps;
    function render(stamp:number){
      if(stamp>=next-.4) {
        latest.current(el!, (elapsed+Math.max(0,stamp-start))/1000);
        next+=interval*Math.max(1,1+Math.floor((stamp-next)/interval));
      }
      frame=requestAnimationFrame(render);
    }
    function sync(){
      const run=visible&&!document.hidden&&!preference.matches;
      if(!run&&frame){
        cancelAnimationFrame(frame);frame=0;
        elapsed+=performance.now()-start;
      }
      if(preference.matches){elapsed=0;latest.current(el!,-1)}
      if(run&&!frame){
        start=next=performance.now();
        frame=requestAnimationFrame(render);
      }
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(el);
    document.addEventListener('visibilitychange',sync);
    preference.addEventListener('change',sync);
    sync();
    return ()=>{
      observer.disconnect();cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange',sync);
      preference.removeEventListener('change',sync);
    };
  },[fps]);
  return ref;
}
