import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {stories} from '../dist/index.js';
import charts from '../charts.json' with {type:'json'};

test('chart discovery returns a usable example and keeps story IDs separate',()=>{
  const find=(...args)=>JSON.parse(execFileSync(process.execPath,['scripts/find.mjs',...args]));
  const [chart]=find('--id','booking-pace');
  assert.deepEqual(find('--charts'),charts);
  assert.deepEqual(chart,charts.find(c=>c.id==='booking-pace'));
  assert.ok(!stories.some(c=>c.id===chart.id));
  assert.ok(!find('--binding','data').some(c=>c.id===chart.id));
  for(const key of ['source','model','types','guide','example','adapter'])assert.ok(existsSync(chart[key]),key);
  // tests/ is a separate npm project. Resolve self-imports from the package root.
  execFileSync(process.execPath,['--input-type=module','--eval',`
    import assert from 'node:assert/strict';
    import {readBookingPace} from 'chunky-pixel';
    import charts from 'chunky-pixel/charts' with {type:'json'};
    const chart=charts.find(c=>c.id==='booking-pace');
    const focused=await import(chart.module);
    assert.deepEqual(Object.keys(focused).sort(),[...chart.exports].sort());
    assert.deepEqual(focused.readBookingPace(chart.options),chart.expected);
    assert.deepEqual(readBookingPace(chart.options),chart.expected);
    assert.ok(import.meta.resolve(chart.stylesheet).endsWith('/dist/chunky.css'));
  `]);
});
