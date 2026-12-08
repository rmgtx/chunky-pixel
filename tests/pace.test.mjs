import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {readBookingPace} from '../dist/index.js';

const daily=(start,counts)=>counts.map((count,i)=>({
  date:new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10),count
}));
const seed={unit:'parcels',data:daily('2024-02-28',[1700,0,2501])};

test('Booking Pace splits a running total at the inclusive end of a day without a DOM',()=>{
  let notified=false;
  const reading=readBookingPace({...seed,cutoff:'2024-02-29',onChange:()=>{notified=true}});
  assert.deepEqual(reading,{date:'2024-02-29',count:0,through:1700,later:2501,total:4201,unit:'parcels'});
  assert.equal(notified,false);
  assert.ok(Object.isFrozen(reading));
  assert.equal(readBookingPace({...seed,cutoff:'2024-03-01',max:4201}).later,0);
  assert.equal(readBookingPace(seed).date,'2024-02-28');
  assert.deepEqual(readBookingPace({unit:'visits',data:daily('2025-01-01',[0])}),
    {date:'2025-01-01',count:0,through:0,later:0,total:0,unit:'visits'});
});

test('the default reserves the final seven calendar days even across a year boundary',()=>{
  const data=daily('2025-12-28',[1,2,3,4,5,6,7,8,9]);
  assert.deepEqual(readBookingPace({data,unit:'signups'}),
    {date:'2025-12-29',count:2,through:3,later:42,total:45,unit:'signups'});
  const long=daily('2025-01-01',Array(365).fill(1));
  assert.equal(readBookingPace({unit:'deployments',data:long,cutoff:'2025-11-02'}).through,306);
});

test('invalid dates, absent days and missing values cannot silently change a reading',()=>{
  const first=seed.data[0];
  for(const [change,reason] of [
    [{unit:'  '},/unit/],[{cutOff:first.date},/cutOff/],[{onChange:true},/onChange/],
    [{data:[]},/data/],[{data:new Array(1)},/data\[0\]/],[{data:null},/data/],
    [{data:[first,first]},/duplicate/],[{data:[seed.data[1],first]},/ascending/],
    [{data:[first,seed.data[2]]},/gap/],[{cutoff:null},/cutoff/],
    [{cutoff:'2024-02-27'},/cutoff/],[{cutoff:'2024-02-28T00:00:00Z'},/cutoff/],
    ...['2025-02-29','2024-02-31','2024-13-01','2024-1-11','0000-01-01',123].map(date=>
      [{data:[{date,count:1}]},/date/]),
    ...[null,undefined,'1',NaN,Infinity,-1,1.5,Number.MAX_SAFE_INTEGER+1].map(count=>
      [{data:[{...first,count}]},/count/]),
    ...[0,-1,4200,1.5,Infinity,'5000',null].map(max=>[{max},/max/])
  ])assert.throws(()=>readBookingPace({...seed,...change}),reason);
  assert.throws(()=>readBookingPace(),/options/);
  const data=daily('2025-12-31',[Number.MAX_SAFE_INTEGER,1]);
  assert.throws(()=>readBookingPace({data,unit:'events'}),/running total/);
});

// Inspect the internal frozen snapshot once, without expanding the public API.
test('updates copy rows, preserve a valid date and derive a safe ceiling',()=>{
  const source=readFileSync(new URL('../src/pace-model.js',import.meta.url),'utf8');
  const prepare=new Script(source+'\nprepareBookingPace').runInNewContext();
  const data=daily('2025-03-08',[0,3,4200]);
  const snapshot=prepare({data,unit:'crates'},data[1].date);
  assert.equal(snapshot.cutoff,'2025-03-09');
  assert.equal(snapshot.max,5000);
  assert.equal(prepare({data,unit:'crates',cutoff:data[2].date},data[1].date).cutoff,data[2].date);
  assert.equal(prepare({data,unit:'crates'},'2024-01-01').cutoff,data[0].date);
  assert.ok([snapshot,snapshot.data,...snapshot.data].every(Object.isFrozen));
  data[1].count=40;data.pop();
  assert.equal(snapshot.data[1].count,3);
  assert.equal(snapshot.data[2].total,4203);
  for(const n of [0,1,9,10,2999,3000,3001,Number.MAX_SAFE_INTEGER]){
    const {max}=prepare({data:daily('2026-01-01',[n]),unit:'units'});
    assert.ok(Number.isSafeInteger(max)&&max>0&&max>=n);
  }
});
