// Both dashboard studies use the same show data and independently scoped filters.
const fixtures=[[106,75],[119,112],[96,53],[114,92],[120,116],[101,67]]
  .map(([reserved,scans],slot)=>({
    slot,night:Math.floor(slot/3),time:['5 PM','6 PM','7 PM'][slot%3],reserved,scans,rate:scans/reserved
  }));
{
  const date=$('#study-night'),slot=$('#study-slot');
  const visible=()=>fixtures.filter(s=>!date.value||s.night===Number(date.value));
  function tally(){
    const selected=visible().filter(s=>!slot.value||s.slot===Number(slot.value));
    const sum=key=>selected.reduce((total,s)=>total+s[key],0);
    $('.filter-report strong').textContent=(100*sum('scans')/sum('reserved')).toFixed(1)+'%';
    $('.filter-report span').textContent=sum('scans')+' of '+sum('reserved')+' checked in';
  }
  function populate(){
    slot.replaceChildren(new Option('All shows',''));
    slot.options[0].dataset.meta=visible().length+' shows';
    for(const item of visible()){
      const option=new Option(['Fri','Sat'][item.night]+' · '+item.time,item.slot);
      option.dataset.meta=item.scans+' of '+item.reserved;
      slot.add(option);
    }
    tally();
  }
  date.onchange=populate;slot.onchange=tally;populate();
}
