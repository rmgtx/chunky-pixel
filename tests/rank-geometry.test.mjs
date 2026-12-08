import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const tokens=JSON.parse(read('tokens/resolved.json'));
const {rankPaths,paintRankTrack}=runInNewContext(
  [read('src/rank-paths.js'),read('src/ranked-comparison.js'), '({rankPaths,paintRankTrack})'].join('\n'),{tokens}
);
const trace=tokens['chart.inactive'],orange=tokens['chart.accent'];

// Record the circles that actually reach the canvas, before antialiasing.
function surface(width,height){
  let marks,point;
  const ctx={
    globalAlpha:1,setTransform(){},beginPath(){},
    clearRect(){marks=[]},
    arc(x,y,r,from,to){
      assert.ok(from===0&&to===Math.PI*2&&r>0);
      point={x,y,r};
    },
    fill(){marks.push({...point,color:this.fillStyle,alpha:this.globalAlpha})}
  };
  const canvas={clientWidth:width,clientHeight:height,getContext:()=>ctx,
    ownerDocument:{defaultView:{devicePixelRatio:2}}};
  return paint=>{
    paint(canvas);
    assert.equal(canvas.width,width*2);
    assert.equal(canvas.height,height*2);
    // The selected origin has a hollow center. Its cutout is not a second dot.
    const dots=marks.filter(m=>m.color!==tokens['night.paper']).sort((a,b)=>a.x-b.x||a.y-b.y);
    for(const [i,a] of dots.entries()){
      assert.ok(a.x>=a.r&&a.x<=width-a.r&&a.y>=a.r&&a.y<=height-a.r,'whole circles inside plot');
      assert.ok(a.alpha>0&&a.alpha<=1,'valid opacity');
      for(let j=i+1;j<dots.length&&dots[j].x-a.x<=a.r+8;j++){
        const b=dots[j];
        assert.ok(Math.hypot(a.x-b.x,a.y-b.y)-a.r-b.r>.5,'adjacent dots need breathing room');
      }
    }
    return dots;
  };
}
const centers=dots=>dots.map(({x,y})=>[x,y]);
const phases=[0,.14,.32,.48,.7,.87,1];

test('volume and growth keep occupied and empty positions aligned throughout motion',()=>{
  for(const width of [96,173,420])for(const view of ['volume','growth']){
    const render=surface(width,44);
    const frame=(row,t)=>render(c=>paintRankTrack(c,row,view,100,t));
    const row={prior:40,current:70,growth:75};
    const frames=phases.map(t=>frame(row,t));
    const end=frames.at(-1);
    assert.notDeepEqual(frames[0],frames[3]);
    assert.notDeepEqual(frames[3],end);
    assert.deepEqual(frame(row,1),end);
    const xs=[...new Set(end.map(m=>m.x))],ys=new Set(end.map(m=>m.y));
    assert.equal(ys.size,view==='volume'?4:3);
    assert.equal(end.length,xs.length*ys.size);
    for(let i=2;i<xs.length;i++)assert.ok(Math.abs(xs[i]-2*xs[i-1]+xs[i-2])<1e-6);
    for(const dots of frames)assert.deepEqual(centers(dots),centers(end));
    const down=frame({prior:70,current:40,growth:-75},1);
    assert.deepEqual(centers(down),centers(end));
    assert.ok(end.some(m=>m.color===trace)&&end.some(m=>m.color===orange));
    if(view==='volume'){
      const extras=dots=>dots.filter(m=>m.color===orange);
      assert.ok(extras(end).every(m=>m.y>22)&&extras(down).every(m=>m.y<22));
      assert.equal(extras(down).length,extras(end).length);
      assert.ok(frame({prior:0,current:0},1).every(m=>m.color===trace));
      assert.equal(frame({prior:null,current:0},1).length,end.length/2);
    }else{
      const side=dots=>dots.filter(m=>m.x!==width/2&&m.color!==trace);
      assert.ok(side(end).every(m=>m.x>width/2)&&side(down).every(m=>m.x<width/2));
      assert.equal(side(end).length,side(down).length);
      assert.equal(side(frame({growth:0},1)).length,0);
      assert.equal(frame({growth:null},1).length,0);
    }
  }
});

test('rank paths retain both endpoints and light the actual crossing, including on narrow plots',()=>{
  for(const width of [96,110,450]){
    const render=surface(width,264);
    const rows=[6,2,3,4,5,1].map((priorRank,i)=>({id:i,priorRank,currentRank:i+1}));
    const reading={rows};
    const frame=(t,id=0)=>render(c=>rankPaths(c,reading,t,id));
    const frames=phases.map(t=>frame(t)),end=frames.at(-1);
    assert.notDeepEqual(frames[0],frames[3]);
    assert.notDeepEqual(frames[3],end);
    assert.ok(frames[3].some(m=>m.color===tokens['chart.highlight']&&Math.abs(m.x-width/2)<10));
    assert.ok(end.every(m=>m.color!==tokens['chart.highlight']));
    for(const dots of frames)assert.deepEqual(centers(dots),centers(end));
    for(const row of rows){
      const hot=frame(1,row.id).filter(m=>m.color===orange);
      assert.equal(hot[0].y,(row.priorRank-.5)*44);
      assert.equal(hot.at(-1).y,(row.currentRank-.5)*44);
      assert.ok(hot[0].x<=10&&hot.at(-1).x>=width-10);
    }
    assert.deepEqual(frame(1),end);
  }
});

test('tied labels occupy adjacent slots and a missing endpoint draws no route',()=>{
  const render=surface(125,176);
  const rows=[[1,1],[1,1],[null,3],[3,null]].map(([priorRank,currentRank],id)=>({id,priorRank,currentRank}));
  for(const row of rows){
    const dots=render(c=>rankPaths(c,{rows},1,row.id));
    const hot=dots.filter(m=>m.color===orange);
    if(row.id>=2)assert.equal(hot.length,0);
    else assert.deepEqual([...new Set(hot.map(m=>m.y))],[(row.id+.5)*44]);
    assert.ok(dots.every(m=>m.y<88||m.color===tokens['night.grid']));
  }
});
