import {test} from 'node:test';
import assert from 'node:assert/strict';
import {icon} from '../dist/index.js';

test('Lucide utility icons retain their native geometry and reject arbitrary markup',()=>{
  for(const size of [16,18,20]){
    const svg=icon('download',size);
    assert.ok(svg.includes('width="'+size+'" height="'+size+'"'));
    assert.match(svg,/viewBox="0 0 24 24"/);
    assert.match(svg,/aria-hidden="true"/);
    assert.match(svg,/stroke-width="2"/);
    assert.match(svg,/<path /);
  }
  for(const name of ['toString','__proto__','<script>'])assert.throws(()=>icon(name),RangeError);
  assert.throws(()=>icon('copy',12),RangeError);
});
