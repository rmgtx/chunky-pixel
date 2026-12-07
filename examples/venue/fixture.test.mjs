import assert from 'node:assert/strict';
import {fixture} from './src/fixture.ts';
import {arrivalNote,arrivalWindows} from './src/studio/arrivalWindows.ts';

const d=fixture();
assert.deepEqual(d,fixture(),'The sample must be reproducible');
assert.equal(d.shows.length,12);
const sum=(rows,field)=>rows.reduce((total,item)=>total+item[field],0);
assert.equal(sum(d.daily,'count'),sum(d.shows,'issued'));
assert.equal(sum(d.party,'count'),d.orders);
assert.equal(d.party.reduce((n,item)=>n+Number(item.label)*item.count,0),sum(d.shows,'issued'));
for(const s of d.shows) {
  const responses=d.audience.filter(o=>o.showId===s.id);
  assert.equal(sum(responses,'tickets'),s.eligible);
  assert.equal(sum(responses,'arrivals'),s.arrived);
  assert.equal(sum(s.intervals,'arrivals'),s.arrived);
  assert.ok(s.arrived<=s.eligible && s.open>=0);
  const saved=d.history.map(point=>point.shows.find(row=>row.id===s.id).issued);
  assert.equal(saved.at(-1),s.issued);
  assert.deepEqual(saved,[...saved].sort((a,b)=>a-b));
}
console.log('Fictional venue totals reconcile across all 12 shows.');

const complete=arrivalWindows(d.shows);
assert.equal(complete.total,sum(d.shows,'arrived'));
assert.equal(complete.verified,d.shows.length);
assert.equal(arrivalNote(complete),'');
const zero={start:0,arrived:0,intervals:[]};
const absent={...zero,arrived:null};
const measured={...zero,arrived:5,intervals:[{start:-900,arrivals:2},{start:0,arrivals:3}]};
assert.deepEqual(arrivalWindows([zero]).bins,[0,0,0,0,0,0,0]);
assert.match(arrivalNote(arrivalWindows([zero])),/0 first scans/);
assert.equal(arrivalWindows([absent]).bins,null);
assert.equal(arrivalWindows([{...zero,arrived:1}]).missing,1);
assert.equal(arrivalWindows([{...measured,start:null}]).total,null);
const mixed=arrivalWindows([zero,measured,absent,{...measured,arrived:4},{...measured,arrived:6}]);
assert.deepEqual(mixed,{count:5,verified:2,missing:1,inconsistent:2,
  total:5,before:2,bins:[0,0,0,2,3,0,0]});
assert.match(arrivalNote(mixed),/2 of 5 shows/);
assert.equal(arrivalWindows([{...measured,intervals:[{start:0,arrivals:-1},{start:1,arrivals:6}]}]).inconsistent,1);
console.log('Arrival windows distinguish zero, missing and conflicting scan counts.');
