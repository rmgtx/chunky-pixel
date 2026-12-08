import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Script} from 'node:vm';
import {read} from '../scripts/art.mjs';

const report=new Script(read('src/foundations/finding-data.js')+'\nfindingReport').runInNewContext();
const shows=JSON.parse(read('src/foundations/venue-sample.json'));

test('findings reconcile to the four shows, with separate leaders for turnout, volume and late arrivals',()=>{
  for(const [time,arrived,eligible,leader,busy,final] of [
    ['5 PM',1664,2279,'Sat','Sat',274],
    ['6 PM',1721,2891,'Thu','Thu',256],
    ['7 PM',1504,2308,'Thu','Fri',204]
  ]){
    const r=report(shows,time);
    assert.equal(r.coverage,'complete');
    assert.equal(r.reported,4);
    assert.equal(r.arrived,arrived);
    assert.equal(r.eligible,eligible);
    assert.equal(r.rate,100*arrived/eligible);
    assert.equal(r.leader,r.rows.find(row=>row.day===leader));
    assert.equal(r.busiest,r.rows.find(row=>row.day===busy));
    assert.equal(r.rush.final,final);
    assert.equal(r.rush.share,100*final/r.rush.arrived);
    assert.ok(r.rows.includes(r.rush));
  }
  const six=report(shows,'6 PM');
  assert.ok(six.rush.share<six.rows[1].share,'the highest late count can have a smaller late share');
  const seven=report(shows,'7 PM');
  assert.equal(seven.busiest.arrived-seven.leader.arrived,33);
  assert.equal(seven.leader.rate.toFixed(1),'81.7');
});

test('coverage changes keep the eligible population, mask missing scans and suppress incomplete conclusions',()=>{
  const original=structuredClone(shows);
  for(const coverage of ['partial','pending']){
    const r=report(shows,'7 PM',coverage);
    assert.equal(r.coverage,coverage);
    assert.equal(r.reported,coverage==='partial'?3:0);
    assert.equal(r.eligible,2308);
    for(const key of ['leader','busiest','rush','arrived','rate'])assert.equal(r[key],null);
    for(const row of r.rows){
      assert.equal(row.eligible,shows.find(s=>s.id===row.id).eligible);
      for(const field of ['arrived','rate','final','share']){
        assert.equal(row[field]===null,coverage==='pending'||row.day==='Sat');
      }
    }
  }
  assert.deepEqual(shows,original);
  assert.equal(report(shows,'7 PM').reported,4);
});

test('findings distinguish zero check-ins, zero denominators and missing upstream observations',()=>{
  const data=structuredClone(shows);
  data[0].arrived=0;data[0].intervals.fill(0);
  let r=report(data,'5 PM');
  assert.equal(r.reported,4);
  assert.equal(r.rows[0].rate,0);
  assert.equal(r.rows[0].final,0);
  assert.equal(r.rows[0].share,null);
  data[0].eligible=0;
  assert.equal(report(data,'5 PM').rows[0].rate,null);
  data[0].arrived=null;
  r=report(data,'5 PM');
  assert.equal(r.reported,3);
  assert.equal(r.arrived,null);
  assert.equal(r.leader,null);
  assert.equal(r.rows[0].final,null);
  data[0].arrived=0;data[0].intervals[3]=null;
  assert.equal(report(data,'5 PM').rush,null);
});

test('the top turnout uses full precision even when the displayed rates tie',()=>{
  const data=structuredClone(shows);
  Object.assign(data[0],{eligible:10000,arrived:9001});
  Object.assign(data[3],{eligible:10000,arrived:9002});
  for(const i of [0,3])data[i].intervals=[data[i].arrived,0,0,0,0,0,0];
  const r=report(data.reverse(),'5 PM');
  assert.equal(r.rows[0].rate.toFixed(1),r.rows[1].rate.toFixed(1));
  assert.equal(r.leader.day,'Fri');
  assert.deepEqual(Array.from(r.rows,row=>row.day),['Thu','Fri','Sat','Sun']);
});

test('invalid sample selections and contradictory data fail before a finding is issued',()=>{
  assert.throws(()=>report(shows,'8 PM'),/showtime/);
  assert.throws(()=>report(shows,'5 PM','ready'),/scenario/);
  assert.throws(()=>report(shows.slice(1),'5 PM'),/one show per night/);
  for(const fields of [{eligible:null},{arrived:-1},{arrived:537},{arrived:431},{arrived:0},{intervals:[0,0,0,434]}]){
    assert.throws(()=>report([{...shows[0],...fields},...shows.slice(1)],'5 PM'),/Invalid/);
  }
});

test('a simulated scan conflict exposes the raw discrepancy and withholds derived findings',()=>{
  for(const [time,raw] of [['5 PM',538],['6 PM',747],['7 PM',478]]){
    const full=report(shows,time),r=report(shows,time,'conflict');
    const row=r.rows[0];
    assert.equal(r.coverage,'conflict');
    assert.equal(r.reported,3);
    assert.equal(row.day,'Thu');
    assert.equal(row.arrived,raw);
    assert.equal(row.arrived-row.eligible,2);
    for(const field of ['rate','final','share'])assert.equal(row[field],null);
    for(const key of ['leader','busiest','rush','arrived','rate'])assert.equal(r[key],null);
    assert.equal(r.eligible,full.eligible);
    assert.deepEqual(r.rows.slice(1),full.rows.slice(1));
    assert.deepEqual(report(shows,time),full);
  }
});
