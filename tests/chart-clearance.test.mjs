import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {read,tokens} from '../scripts/art.mjs';

const source=read('src/foundations/charts.js');
const venueShows=JSON.parse(read('src/foundations/venue-sample.json'));
// Exercise the production render function up to the start of DOM wiring.
const draw=new Script(source.slice(0,source.indexOf('  const detail='))+`
  return (type,index,t,ctx)=>{
    sources.shows.index=index;
    render({type,source:'shows',ctx,night:type==='bubble'},t);
  };
})();
`).runInNewContext({venueShows,tokens,ink:tokens['chart.ink'],orange:tokens['chart.accent']});

function envelope(type,index){
  const positions=new Map();
  const ctx={
    setTransform(){},clearRect(){},beginPath(){},fill(){},fillText(){},
    arc(x,y,r){
      const key=x+','+y;
      // A scatter point has concentric paint layers. Reserve its outer halo.
      if(!positions.has(key)||r>positions.get(key).r)positions.set(key,{x,y,r});
    }
  };
  for(const t of [0,.15,.22,.23,.31,.5,.65,.8,.94,1])draw(type,index,t,ctx);
  return [...positions.values()];
}

function checkClearance(dots){
  for(let i=0;i<dots.length;i++)for(let j=0;j<i;j++){
    const a=dots[i],b=dots[j];
    const minimum=a.r+b.r+.45;
    assert.ok((a.x-b.x)**2+(a.y-b.y)**2>minimum**2,'allow space for the full animated radius');
  }
}

test('scatter guides clear every show and do not touch the trace grid',()=>{
  for(let index=0;index<3;index++){
    const dots=envelope('scatter',index);
    assert.equal(dots.filter(m=>m.r>4).length,venueShows.length);
    assert.ok(dots.filter(m=>m.r===1.35).length>15,'retain the reading guides');
    assert.ok(dots.filter(m=>m.r===1.45).length>250,'retain the unused grid');
    checkClearance(dots);
  }
});

test('order bubbles retain the full order samples and breathing room during the pulse',()=>{
  for(const [index,time] of ['5 PM','6 PM','7 PM'].entries()){
    const dots=envelope('bubble',index);
    const expected=venueShows.filter(s=>s.time===time).reduce((n,s)=>n+Math.round(s.orders/4),0);
    assert.equal(dots.filter(m=>m.r>3).length,expected);
    assert.ok(dots.some(m=>m.r>3.5),'sample the expanded dots');
    checkClearance(dots);
  }
});
