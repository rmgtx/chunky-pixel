// All three readings come from the same partition of verified first scans.
const performances = [
  {earlier: 36, final15: 42, later: 22},
  {earlier: 29, final15: 40, later: 11}
];
function showMetrics({earlier, final15, later}) {
  const total = earlier + final15 + later;
  return {
    seats: {scanned: total},
    doors: {earlier, count: final15, total},
    early: {before: earlier + final15, total}
  };
}
const ids = {seats: 'theatre', doors: 'arch', early: 'curtain'};
const cards = {};
for (const [slot, data] of Object.entries(showMetrics(performances[0]))) {
  cards[slot] = mountStory(document.getElementById(slot), ids[slot], {data});
}
document.querySelector('#show').onchange = event => {
  for (const [slot, data] of Object.entries(showMetrics(performances[event.target.selectedIndex]))) {
    cards[slot].update({data});
  }
};
