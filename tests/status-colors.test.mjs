import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileTokens} from '../scripts/tokens.mjs';

const source=JSON.parse(readFileSync(new URL('../tokens/chunky.tokens.json',import.meta.url),'utf8'));
const output=compileTokens(source);
const colors=JSON.parse(output['resolved.json']);
const roles=['neutral','positive','caution','urgent','unknown'];

function luminance(path){
  const hex=colors[path];
  assert.match(hex,/^#[0-9a-f]{6}$/,path+' must be an opaque sRGB color');
  const [r,g,b]=hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255)
    .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}

test('status labels retain 4.5:1 on their own tints and plain surfaces in both themes',()=>{
  for(const role of roles){
    const path='status.'+role+'.';
    for(const [name,backgrounds] of [
      ['ink',[path+'tint','color.paper','color.page']],
      ['night-ink',[path+'night-tint','night.paper']]
    ]){
      const fg=luminance(path+name);
      for(const backdrop of backgrounds){
        const bg=luminance(backdrop);
        const ratio=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
        assert.ok(ratio>=4.5,path+name+' on '+backdrop+' measured '+ratio.toFixed(2)+':1');
      }
    }
  }
});

test('each status publishes a complete CSS pair and keeps persimmon for the selection',()=>{
  for(const role of roles){
    for(const suffix of ['ink','tint','night-ink','night-tint']){
      const name='status.'+role+'.'+suffix;
      assert.ok(output['chunky.css'].includes('--cp-'+name.replaceAll('.','-')+': '),name);
      assert.notEqual(colors[name],colors['color.accent'],name);
    }
  }
});
