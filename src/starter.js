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
const picker = document.querySelector('#show');
const title = () => {
  document.title = picker.selectedOptions[0].textContent + ' · Chunky Pixel starter';
};
title();
for (const [slot, data] of Object.entries(showMetrics(performances[picker.selectedIndex]))) {
  cards[slot] = mountStory(document.getElementById(slot), ids[slot], {data});
}
picker.onchange = event => {
  title();
  for (const [slot, data] of Object.entries(showMetrics(performances[event.target.selectedIndex]))) {
    cards[slot].update({data});
  }
};
