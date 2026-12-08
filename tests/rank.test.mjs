import test from 'node:test';
import assert from 'node:assert/strict';
import {readRankedComparison} from '../dist/index.js';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';

test('the ranked comparison catalog resolves both package entries and its visual rules',()=>{
  const [chart]=JSON.parse(execFileSync(process.execPath,['scripts/find.mjs','--id','ranked-comparison']));
  for(const file of ['guide','source','model','types','adapter','example','alignment'])assert.ok(existsSync(chart[file]),file);
  assert.deepEqual(readRankedComparison(chart.options),chart.expected);
  execFileSync(process.execPath,['--input-type=module','--eval',`
    import assert from 'node:assert/strict';
    import charts from 'chunky-pixel/charts' with {type:'json'};
    const chart=charts.find(c=>c.id==='ranked-comparison');
    const api=await import(chart.module);
    assert.deepEqual(Object.keys(api).sort(),[...chart.exports].sort());
    assert.deepEqual(api.readRankedComparison(chart.options),chart.expected);
  `]);
});

const row=(id,prior,current)=>({id,label:'Route '+id,prior,current});
const options={unit:'riders',priorLabel:'March',currentLabel:'April',
  data:[row('A',100,120),row('B',80,120),row('C',200,100),row('D',20,50)]};

test('competition ranks keep tied rows in source order and preserve both period scales',()=>{
  const result=readRankedComparison(options);
  assert.equal(result.view,'volume');
  assert.equal(result.selected,'A');
  assert.equal(result.max,200);
  assert.deepEqual(result.rows.map(r=>[r.id,r.priorRank,r.currentRank,r.move,r.delta,r.growth]),[
    ['A',2,1,1,20,20],['B',3,1,2,40,50],['C',1,3,-2,-100,-50],['D',4,4,0,30,150]
  ]);
  const rank=readRankedComparison({...options,view:'rank',selected:'C',max:300});
  assert.equal(rank.selected,'C');
  assert.equal(rank.max,300);
  assert.deepEqual(rank.rows,result.rows);
  const growth=readRankedComparison({...options,view:'growth'});
  assert.equal(growth.selected,'D');
  assert.deepEqual(growth.rows.map(r=>r.id),['D','B','A','C']);
  assert.equal(growth.rows[0].currentRank,4);
});

test('verified zero, missing data and a zero growth baseline stay distinct',()=>{
  const data=[row('A',null,4),row('B',0,0),row('C',5,null),row('D',5,0),row('E',null,null),row('F',0,7)];
  const result=readRankedComparison({...options,data,view:'growth'});
  assert.deepEqual(result.rows.map(r=>[r.id,r.priorRank,r.currentRank,r.move,r.delta,r.growth]),[
    ['D',1,3,-2,-5,-100],['A',null,2,null,null,null],['B',3,3,0,0,null],
    ['C',1,null,null,null,null],['E',null,null,null,null,null],['F',3,1,2,7,null]
  ]);
  assert.deepEqual(readRankedComparison({...options,data}).rows.map(r=>r.id),['F','A','B','D','C','E']);
  for(const count of [0,null]){
    const only=readRankedComparison({...options,data:[row('X',count,count)]});
    assert.equal(only.max,1);
    assert.equal(only.rows[0].currentRank,count===null?null:1);
  }
});

test('growth order uses exact fractions even when percentages round to the same number',()=>{
  const n=Number.MAX_SAFE_INTEGER;
  const data=[row('lower',n,1),row('higher',n-1,1),row('tie 1',6,7),row('tie 2',12,14)];
  const {rows}=readRankedComparison({...options,data,view:'growth'});
  assert.deepEqual(rows.map(r=>r.id),['tie 1','tie 2','higher','lower']);
  assert.equal(rows[2].growth,rows[3].growth);
});

test('the reader produces an independent frozen snapshot without callbacks or DOM access',()=>{
  const data=[row('__proto__',100,20),row('constructor',9,10)];
  const reading=readRankedComparison({...options,data,onChange:()=>assert.fail('reader notified a listener')});
  assert.ok([reading,reading.rows,...reading.rows].every(Object.isFrozen));
  data[0].current=9;
  data.pop();
  assert.equal(reading.rows.length,2);
  assert.equal(reading.rows[0].current,20);
  assert.equal(reading.selected,'__proto__');
});

test('invalid IDs, ambiguous counts and clipped ceilings are rejected before rendering',()=>{
  const first=options.data[0];
  assert.throws(()=>readRankedComparison(),/options/);
  for(const [change,reason] of [
    [{unit:' '},/unit/],[{priorLabel:false},/priorLabel/],[{currentLabel:''},/currentLabel/],
    [{data:[]},/data/],[{data:new Array(1)},/data\[0\]/],[{data:[first,first]},/duplicate/],
    [{data:[{...first,label:' '}]},/label/],[{data:[{...first,id:42}]},/id/],
    [{view:'delta'},/view/],[{views:'rank'},/views/],[{selected:'missing'},/selected/],
    [{selected:null},/selected/],[{onChange:1},/onChange/],
    ...[null,0,-1,199,200.5,NaN,Infinity,'300',Number.MAX_SAFE_INTEGER+1].map(max=>[{max},/max/])
  ])assert.throws(()=>readRankedComparison({...options,...change}),reason);
  for(const field of ['prior','current'])for(const value of [undefined,'0',false,-1,1.1,NaN,Infinity,Number.MAX_SAFE_INTEGER+1]){
    assert.throws(()=>readRankedComparison({...options,data:[{...first,[field]:value}]}),new RegExp(field));
  }
});
