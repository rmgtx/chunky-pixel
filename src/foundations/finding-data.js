// The Ticket Desk sample covers four nights at each showtime. Simulate an
// unavailable scan report before computing any totals, rates or comparisons.
function findingReport(shows,time,coverage='complete'){
  if(!['complete','partial','pending','conflict'].includes(coverage))throw new RangeError('Unknown reporting scenario');
  if(!['5 PM','6 PM','7 PM'].includes(time))throw new RangeError('Unknown showtime');
  const nights=['Thu','Fri','Sat','Sun'];
  const selected=shows.filter(show=>show.time===time);
  if(selected.length!==nights.length||!nights.every(day=>selected.some(show=>show.day===day)))
    throw new RangeError('Expected one show per night at '+time);

  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const rows=nights.map(day=>{
    const show=selected.find(s=>s.day===day);
    const {id,eligible}=show;
    if(!count(eligible))throw new RangeError('Invalid eligible count for '+day);
    // Only the explicit conflict scenario carries contradictory raw scans
    // into the explanation. Keep that count out of every derived finding.
    if(coverage==='conflict'&&day==='Thu')
      return {id,day,arrived:eligible+2,eligible,rate:null,final:null,share:null};
    const hidden=coverage==='pending'||(coverage==='partial'&&day==='Sat');
    const arrived=hidden?null:show.arrived??null;
    const final=arrived===null?null:show.intervals?.[3]??null;
    if(arrived!==null&&(!count(arrived)||arrived>eligible))throw new RangeError('Invalid check-ins for '+day);
    if(final!==null&&(!count(final)||final>arrived))throw new RangeError('Invalid final 15 minutes for '+day);
    if(arrived!==null&&final!==null){
      if(show.intervals.length!==7||!show.intervals.every(count)||show.intervals.reduce((a,b)=>a+b,0)!==arrived)
        throw new RangeError('Invalid scan breakdown for '+day);
    }
    const rate=arrived!==null&&eligible>0?100*arrived/eligible:null;
    const share=final!==null&&arrived>0?100*final/arrived:null;
    return {id,day,arrived,eligible,rate,final,share};
  });

  const reported=rows.filter(row=>row.arrived!==null&&row.final!==null).length;
  const complete=reported===rows.length;
  const eligible=rows.reduce((sum,row)=>sum+row.eligible,0);
  const arrived=complete?rows.reduce((sum,row)=>sum+row.arrived,0):null;
  const rate=complete&&eligible>0?100*arrived/eligible:null;
  // Compare unrounded ratios. A measured zero can lead a comparison, but
  // a show with no eligible tickets has no turnout rate.
  function best(field){
    if(!complete)return null;
    return rows.reduce((winner,row)=>row[field]!==null&&(!winner||row[field]>winner[field])?row:winner,null);
  }
  return {time,coverage:coverage==='conflict'?'conflict':complete?'complete':reported?'partial':'pending',rows,
    leader:best('rate'),busiest:best('arrived'),rush:best('final'),reported,arrived,eligible,rate};
}
