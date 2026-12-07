import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileTokens} from '../scripts/tokens.mjs';

const source = JSON.parse(readFileSync(new URL('../tokens/chunky.tokens.json',import.meta.url),'utf8'));
const token = ($type, $value) => ({$description:'Test token', $type, $value});

test('CSS preserves aliases, flat JSON resolves them, and output is deterministic', () => {
  const output = compileTokens(source);
  const css = output['chunky.css'];
  const flat = JSON.parse(output['resolved.json']);
  assert.match(css, /--cp-chart-accent: var\(--cp-color-accent\);/);
  assert.equal(flat['chart.accent'],flat['palette.persimmon']);
  assert.equal(flat['chart.width'],'360px');
  assert.equal(flat['chart.height'],'194px');
  assert.equal(flat['type.family'],'"Helvetica Neue", Helvetica, Arial, sans-serif');
  assert.equal(flat['card.shadow'],'0px 2px 4px 0px #221c0e04, 0px 8px 20px -16px #24240d20');
  assert.deepEqual(compileTokens(Object.fromEntries(Object.entries(source).reverse())),output);
  for (const [name,body] of Object.entries(output)) {
    assert.equal(readFileSync(new URL('../tokens/' + name,import.meta.url),'utf8'),body);
  }
});

test('aliases require an existing same-type target and an acyclic graph', () => {
  const alias = name => token('color','{' + name + '}');
  assert.throws(() => compileTokens({a:alias('b')}), /unknown alias/);
  assert.throws(() => compileTokens({a:alias('b'), b:token('number',1)}), /type mismatch/);
  assert.throws(() => compileTokens({a:alias('b'), b:alias('a')}), /cyclic/);
  assert.throws(() => compileTokens({'a-b':alias('a.b'),a:{b:alias('a-b')}}), /ambiguous CSS/);
});

test('invalid values fail before serialization', () => {
  for (const [type,value] of [
    ['color',{colorSpace:'srgb',components:[1,0,2]}],
    ['color',{colorSpace:'srgb',components:[1,0,0],hex:'#000000'}],
    ['dimension',{value:12,unit:'percent'}],
    ['duration',{value:-1,unit:'s'}],
    ['cubicBezier',[2,0,1,0]],
    ['fontWeight',1001],
    ['fontFamily','Helvetica; color: red'],
    ['shadow',[]],
    ['unknown','oops']
  ]) assert.throws(() => compileTokens({bad:token(type,value)}), /bad —/);
});

test('primary and secondary copy retain 4.5:1 against the matching surface', () => {
  const flat = JSON.parse(compileTokens(source)['resolved.json']);
  function luminance(path) {
    const rgb = flat[path].slice(1).match(/../g).map(v => parseInt(v,16)/255);
    const linear = rgb.map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
    return linear[0]*.2126 + linear[1]*.7152 + linear[2]*.0722;
  }
  for (const prefix of ['color','night','solar','desk']) {
    const bg = luminance(prefix + '.paper');
    for (const key of ['ink','sub']) {
      const fg = luminance(prefix + '.' + key);
      assert.ok((Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05) >= 4.5,prefix + '.' + key);
    }
  }
});

test('control labels, status text and field edges keep their contrast',()=>{
  const colors=JSON.parse(compileTokens(source)['resolved.json']);
  function level(name){
    const [r,g,b]=colors['color.'+name].slice(1).match(/../g).map(pair=>parseInt(pair,16)/255)
      .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b+.05;
  }
  for(const [bg,fg,min] of [['on-action','action',4.5],['on-action','action-hover',4.5],
    ['track','muted-ink',4.5],['paper','invalid',4.5],['paper','positive',4.5],
    ['paper','input-edge',3],['page','focus',3]]){
    assert.ok(level(bg)/level(fg)>=min,fg+' on '+bg);
  }
});
