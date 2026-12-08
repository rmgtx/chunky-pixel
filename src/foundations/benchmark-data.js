// Each show's reference pools the other three nights at the same hour.
// The second show is an independent head-to-head comparison.
function benchmarkReport(shows, selectedId, otherId) {
  const nights = ['Thu', 'Fri', 'Sat', 'Sun'];
  const byId = new Map();
  for (const {id, day, time, arrived, eligible} of shows) {
    if (typeof id !== 'string' || !id.trim() || byId.has(id)) {
      throw new RangeError('Expected a unique show ID');
    }
    if (!nights.includes(day) || !['5 PM', '6 PM', '7 PM'].includes(time)) {
      throw new RangeError('Unknown show slot for ' + id);
    }
    if (!Number.isSafeInteger(eligible) || eligible <= 0) {
      throw new RangeError('Invalid eligible ticket count for ' + id);
    }
    if (!Number.isSafeInteger(arrived) || arrived < 0 || arrived > eligible) {
      throw new RangeError('Invalid check-in count for ' + id);
    }
    byId.set(id, {id, day, time, arrived, eligible, rate: 100 * arrived / eligible});
  }

  const selected = byId.get(selectedId);
  const other = byId.get(otherId);
  if (!selected || !other) throw new RangeError('Unknown comparison show ID');

  const hour = [...byId.values()].filter(show => show.time === selected.time);
  const byNight = new Map(hour.map(show => [show.day, show]));
  if (hour.length !== nights.length || byNight.size !== nights.length) {
    throw new RangeError('Expected one show per night at ' + selected.time);
  }
  const peers = nights.filter(day => day !== selected.day).map(day => byNight.get(day));
  const arrived = peers.reduce((sum, show) => sum + show.arrived, 0);
  const eligible = peers.reduce((sum, show) => sum + show.eligible, 0);
  if (!Number.isSafeInteger(eligible)) throw new RangeError('Unsafe peer ticket total');

  const reference = {arrived, eligible, rate: 100 * arrived / eligible};
  const low = peers.reduce((a, b) => b.rate < a.rate ? b : a);
  const high = peers.reduce((a, b) => b.rate > a.rate ? b : a);
  const gap = selected.rate - reference.rate;
  const difference = selected.rate - other.rate;
  return {selected, peers, reference, low, high, gap, other, difference};
}
