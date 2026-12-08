import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Script} from 'node:vm';
import {read} from '../scripts/art.mjs';

const report = new Script(read('src/foundations/benchmark-data.js') + '\nbenchmarkReport').runInNewContext();
const shows = JSON.parse(read('src/foundations/venue-sample.json'));

test('the peer benchmark excludes the selected show and pools eligible tickets at the same hour', () => {
  const reverse = shows.toReversed();
  for (const show of shows) {
    const result = report(reverse, show.id, shows[0].id);
    const peers = shows.filter(peer => peer.time === show.time && peer.day !== show.day);
    assert.deepEqual(Array.from(result.peers, peer => peer.id), peers.map(peer => peer.id));
    const rates = peers.map(peer => 100 * peer.arrived / peer.eligible);
    assert.equal(result.low.rate, Math.min(...rates));
    assert.equal(result.high.rate, Math.max(...rates));
    const arrived = peers.reduce((sum, peer) => sum + peer.arrived, 0);
    const eligible = peers.reduce((sum, peer) => sum + peer.eligible, 0);
    assert.equal(result.reference.arrived, arrived);
    assert.equal(result.reference.eligible, eligible);
    assert.equal(result.reference.rate, 100 * arrived / eligible);
    assert.equal(result.gap, 100 * show.arrived / show.eligible - 100 * arrived / eligible);
  }
  const friday = report(shows, 'night-2-slot-3', 'night-3-slot-3');
  assert.equal(friday.reference.rate, 100 * 1082 / 1731);
  assert.equal(friday.gap.toFixed(1), '10.6');
  assert.equal(friday.low.day, 'Sun');
  assert.equal(friday.high.day, 'Thu');
});

test('a close comparison keeps the exact difference even when both shows occupy 28 of 50 dots', () => {
  const a = report(shows, 'night-3-slot-2', 'night-3-slot-3');
  const b = report(shows, a.other.id, a.selected.id);
  assert.equal(Math.round(a.selected.rate / 2), 28);
  assert.equal(Math.round(a.other.rate / 2), 28);
  assert.equal(a.difference, 100 * 366 / 653 - 100 * 317 / 567);
  assert.equal(a.difference.toFixed(2), '0.14');
  assert.equal(b.difference, -a.difference);
});

test('zero counts, ties and incomplete or invalid records remain distinct', () => {
  const data = shows.map(show => ({...show, arrived: 0}));
  const check = rows => report(rows, shows[0].id, shows[1].id);
  const zero = check(data);
  assert.equal(zero.reference.rate, 0);
  assert.equal(zero.gap, 0);
  assert.equal(zero.difference, 0);
  assert.equal(zero.low.rate, zero.high.rate);
  assert.throws(() => report(data, 'missing', shows[1].id), /Unknown comparison/);
  assert.throws(() => report(data, shows[0].id, 'missing'), /Unknown comparison/);
  assert.throws(() => check(data.slice(0, -3)), /one show per night/);
  const replace = fields => data.map((row, i) => i === 3 ? {...row, ...fields} : row);
  assert.throws(() => check(replace({day: 'Sat'})), /one show per night/);
  assert.throws(() => check(replace({id: shows[0].id})), /unique show ID/);
  assert.throws(() => check(replace({eligible: Number.MAX_SAFE_INTEGER})), /Unsafe peer/);
  for (const fields of [{eligible: 0}, {eligible: null}, {arrived: null}, {arrived: -1},
    {arrived: 0.5}, {arrived: 467}]) {
    assert.throws(() => check(replace(fields)), /Invalid/);
  }
});
