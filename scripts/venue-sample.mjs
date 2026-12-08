// Refresh the compact, anonymous comparison sample from the offline Ticket Desk.
// The core build reads the checked-in snapshot and needs no React dependencies.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fixture} from '../examples/venue/src/fixture.ts';
const {shows,audience,daily}=fixture();
const sample=shows.map(({id,day,date,time,arrived,eligible,issued,capacity,intervals})=>{
  const orders=audience.filter(o=>o.showId===id);
  const bookings=daily.map((_,day)=>orders.reduce((n,o)=>n+(o.booked===day?o.tickets:0),0));
  return {id,day,date,time,arrived,eligible,issued,capacity,orders:orders.length,
    intervals:intervals.map(b=>b.arrivals),bookings};
});
const data=JSON.stringify(sample,null,2)+'\n';
const file=new URL('../src/foundations/venue-sample.json',import.meta.url);
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),data,'Regenerate the venue sample.');
else writeFileSync(file,data);
