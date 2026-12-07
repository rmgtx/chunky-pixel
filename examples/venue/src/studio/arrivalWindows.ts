import type {Performance} from '../fixture';

type ArrivalSource = {
  start: number | null;
  arrived: number | null;
  intervals: Performance['intervals'];
};

// Reconcile each show separately. Two incorrect rows can otherwise cancel
// out and make a season's totals appear verified.
export function arrivalWindows(list:readonly ArrivalSource[]) {
  const bins=Array<number>(7).fill(0);
  let verified=0, missing=0, inconsistent=0, total=0;
  for(const show of list) {
    const {start,arrived,intervals}=show;
    if(start==null||arrived==null||(!intervals.length&&arrived>0)){
      missing++;
      continue;
    }
    const invalid=intervals.some(b=>!Number.isFinite(b.start)||!Number.isSafeInteger(b.arrivals)||b.arrivals<0);
    if(!Number.isFinite(start)||invalid||intervals.reduce((n,b)=>n+b.arrivals,0)!==arrived){
      inconsistent++;
      continue;
    }
    verified++;
    total+=arrived;
    for(const b of intervals){
      const slot=4+Math.floor((b.start*1000-start)/900000);
      bins[Math.max(0,Math.min(6,slot))]+=b.arrivals;
    }
  }
  return {count:list.length,verified,missing,inconsistent,
    bins:verified?bins:null,total:verified?total:null,
    before:verified?bins.slice(0,4).reduce((a,b)=>a+b,0):null};
}

export function arrivalNote({count,verified,missing,inconsistent,total}:ReturnType<typeof arrivalWindows>) {
  if(!count)return 'No performances in this view.';
  if(missing===count)return 'Waiting for verified scan times.';
  if(inconsistent===count)return 'Arrival intervals disagree with the reported scan totals.';
  const notes=[];
  if(total===0)notes.push('0 first scans.');
  if(verified<count)notes.push('Verified timing for '+verified+' of '+count+' shows.');
  if(missing)notes.push(missing+' awaiting scan times.');
  if(inconsistent)notes.push(inconsistent+(inconsistent===1?' show has':' shows have')+' conflicting scan totals.');
  return notes.join(' ');
}
