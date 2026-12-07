import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {readStory,stories} from '../dist/index.js';

test('every gallery entry documents a question, a constraint and a working source',()=>{
  assert.deepEqual(stories,JSON.parse(readFileSync('stories.json','utf8')));
  assert.equal(new Set(stories.map(c=>c.id)).size,stories.length);
  for(const c of stories){
    assert.match(c.id,/^[a-z][a-z0-9-]*$/);
    assert.ok(existsSync(c.source),c.source);
    assert.ok(['data','study'].includes(c.binding));
    assert.ok(['3D','Flat'].includes(c.style));
    assert.ok(['Scenes','Counts','Paths','Places'].includes(c.story));
    assert.ok(['Loop','Once','On change','Still'].includes(c.cadence));
    for(const k of ['title','form','meaning','needs','limit','question','action'])assert.ok(c[k].trim(),c.id+' '+k);
    assert.equal(c.samples.length,3);
    assert.ok(c.samples[c.start]);
    for(const sample of c.samples){
      assert.ok(sample.label&&sample.value&&sample.detail);
      if(c.binding==='data') {
        assert.deepEqual(readStory(c.id,sample.data),{title:c.title,value:sample.value,detail:sample.detail});
      } else {
        assert.equal(sample.data,undefined);
        assert.throws(()=>readStory(c.id,{}),/study/);
      }
    }
  }
});
test('a measured zero, full house and surplus stay distinct',()=>{
  assert.deepEqual(readStory('arch',{earlier:310,count:427,total:1000}),
    {title:'Final 15 minutes',value:'42.7%',detail:'427 of 1,000 first scans'});
  assert.equal(readStory('curtain',{before:0,total:121}).value,'0%');
  assert.equal(readStory('arch',{earlier:0,count:121,total:121}).value,'100%');
  assert.equal(readStory('target',{value:105,goal:80}).value,'131.3%');
  assert.equal(readStory('theatre',{scanned:120}).value,'100%');
  assert.equal(readStory('storage',{used:60}).detail,'0 open');
  assert.equal(readStory('moon',{fraction:.5}).detail,'first quarter');
  assert.equal(readStory('turbine',{rpm:20}).detail,'3 s per turn');
});
test('bad data fails closed, including overlapping arrival intervals',()=>{
  for(const [id,data] of [
    ['arch',{earlier:57,count:44,total:100}],['curtain',{before:1,total:0}],
    ['theatre',{scanned:121}],['party',{size:9,orders:2,total:200}],
    ['turbine',{rpm:NaN}],['moon',{fraction:2}],['storage',{used:3.5}],
    ['target',{goal:0,value:81}],['sun',{time:'25:30',location:'Lisbon'}],
    ['swell',{seconds:0}],['chat',{referred:1,total:2,visitors:2}],['unknown',{}]
  ])assert.throws(()=>readStory(id,data),undefined,id);
});
