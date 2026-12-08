import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {read,tokens} from '../scripts/art.mjs';

test('Peak output uses one filled lattice, including the peak and the unused positions',()=>{
  const {ridge,readings}=new Script(read('src/art/shapes.js')+'\n;({ridge,readings})')
    .runInNewContext({tokens,landRows:[],storyExtras:{}});
  function frame(sample,t){
    const dots=[];
    const context={
      beginPath(){},
      arc(x,y,r){dots.push({x,y,r})},
      fill(){dots.at(-1).color=this.fillStyle}
    };
    ridge(context,t,sample);
    return dots;
  }
  for(const [sample,values] of readings.entries()){
    const still=frame(sample,-1);
    assert.deepEqual(frame(sample,2.25),still);
    assert.notDeepEqual(frame(sample,.8),still);
    for(const t of [-1,0,.5,1,1.6,1.82]){
      const dots=frame(sample,t),columns=new Map();
      for(const {x,y,r,color} of dots){
        const col=(x-18)/9,row=(187-y)/9;
        assert.ok(Number.isInteger(col)&&col>=0&&col<=36);
        assert.ok(Number.isInteger(row)&&row>=1&&row<=20);
        assert.ok(r>0&&2*r<9,'even the widest animated dots must clear each other');
        if(!columns.has(col))columns.set(col,new Map());
        const cells=columns.get(col);
        assert.ok(!cells.has(row),'one draw per position');
        cells.set(row,color);
      }
      assert.equal(columns.size,37);
      for(const [col,cells] of columns){
        assert.equal(cells.size,20);
        let height=0;
        for(let row=1;row<=20;row++){
          if(cells.get(row)===tokens['chart.grid'])continue;
          assert.equal(row,++height,'no gaps beneath the edge');
        }
        if(col%3===0)assert.equal(height,2*values[col/3],'measured heights stay exact');
      }
      const peak=values.indexOf(Math.max(...values));
      const black=dots.filter(dot=>dot.color===tokens['chart.ink']);
      assert.equal(black.length,1);
      assert.equal(black[0].x,18+27*peak);
      assert.equal(black[0].y,187-18*values[peak]);
    }
  }
});

test('Solar keeps all 24 measurements and clears only connectors near the selected hour',()=>{
  const source=read('examples/solar/index.html');
  const sample=source.slice(source.indexOf('const sites=['),source.indexOf('const total=sites.reduce'));
  const plot=source.slice(source.indexOf('let trail=[]'),source.indexOf('// Coastlines sampled'));
  const node=()=>({setAttribute(name,value){this[name]=value},replaceChildren(){}});
  const {sites,select}=new Script(sample+'\n'+plot+`
    let active=0,inspect=null;
    ({sites,select(site,hour){
      if(active!==site||!hours.length){active=site;curve(sites[site].hours)}
      inspect=hour;
      chart();
      return {hours,trail,cursor};
    }})
  `).runInNewContext({
    $:node,mark:(_,x,y)=>({node:node(),x,y}),paint(){},
    smooth:v=>v*v*(3-2*v),lit:v=>v,fmt:String,ink:tokens['chart.ink']
  });
  assert.equal(sites.length,3);
  for(const [site,record] of sites.entries()){
    const hidden=new Set(),restored=new Set();
    for(let h=0;h<24;h++){
      const {hours,trail,cursor}=select(site,h);
      assert.equal(hours.length,24);
      assert.equal(cursor.node.cx,12+24*h);
      assert.equal(cursor.node.cy,144-13*record.hours[h]);
      const outer=cursor.node.r+cursor.node['stroke-width']/2;
      for(const dot of trail){
        const distance=Math.hypot(dot.x-cursor.node.cx,dot.y-cursor.node.cy);
        if(dot.node.visibility==='hidden'){
          assert.ok(distance<outer+4.2,'preserve distant connectors');
          hidden.add(dot);
        }else{
          assert.ok(distance>outer+3.37,'clear the largest animated connector');
          if(hidden.has(dot))restored.add(dot);
        }
      }
    }
    assert.ok(restored.size>0,'moving the cursor restores covered connectors');
  }
});
