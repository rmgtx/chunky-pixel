import assert from 'node:assert/strict';
import {fixture} from './src/fixture.ts';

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
