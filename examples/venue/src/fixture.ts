/** No imported event files. All totals come from this seeded model of a fictional festival. */
export type Dimension = 'referrals' | 'cities' | 'affiliation' | 'membership';
export type Measure = 'orders' | 'tickets' | 'arrivals';
export type Response = Record<Dimension, string> & {
  showId: string;
  booked: number;
  tickets: number;
  arrivals: number;
  spanish: boolean;
  asl: boolean;
};
export type HistoryPoint = {updatedAt: string; shows: {id: string; issued: number}[]};
export type Performance = {
  id: string; ids: string[]; date: string; day: string; time: string;
  start: number; phase: 'Complete' | 'Live'; capacity: number; issued: number;
  eligible: number; open: number; arrived: number; latestArrival: number | null;
  allocations: {id: string; issued: number; vip: boolean}[];
  intervals: {start: number; arrivals: number; reentries: number}[];
};
export type Dashboard = ReturnType<typeof fixture>;

const sources = ['Word of mouth', 'Word of mouth', 'Word of mouth', 'Community Calendar',
  'Online search', 'Social media', 'Festival newsletter', 'Yard signs', 'Flyer', 'Unknown'];
const towns = ['Lantern Hill', 'Lantern Hill', 'Pine Mill', 'Cedar Fork', 'Juniper Vale',
  'Pine Mill', 'Lantern Hill', 'Salt Creek', 'Other', 'Unknown'];
const affiliations = ['Arts club', 'Community choir', 'Volunteer', 'Youth orchestra',
  'First visit', 'Returning guest', 'Returning guest', 'First visit', 'Unknown'];
const groupSizes = [1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 6, 6, 7, 8];
const base = Date.UTC(2025, 10, 13, 18);
const dayMs = 86400000;

export function fixture() {
  let seed = 43872;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const sample = <T>(options: T[]) => options[Math.floor(random() * options.length)];
  const shows: Performance[] = [];
  const audience: Response[] = [];
  const party = Array.from({length: 8}, (_, i) => ({label: String(i+1), count: 0}));
  const daily = Array.from({length: 32}, (_, i) => ({
    date: new Date(base + i * dayMs).toISOString().slice(0, 10), count: 0
  }));
  for(let d = 0; d < 4; d++) for(let h = 0; h < 3; h++) {
    const date = daily[d+28].date;
    const id = 'night-' + (d+1) + '-slot-' + (h+1);
    const start = Date.parse(date + 'T' + (17+h) + ':00:00-06:00');
    const intervals = Array.from({length: 7}, (_, j) => ({
      start: start/1000 + (j-4)*900, arrivals: 0, reentries: 0
    }));
    let issued = 0, arrived = 0;
    const orders = 116 + Math.floor(64 * random()) + (h===1 ? 42 : 0);
    const turnout = .56 + .31 * random();
    for(let k = 0; k < orders; k++) {
      const tickets = sample(groupSizes);
      const booked = Math.floor((d+29) * (random()<.24 ? random()**3 : Math.sqrt(random())));
      daily[booked].count += tickets;
      party[tickets-1].count++;
      issued += tickets;
      const arrivals = random() < turnout ? tickets : 0;
      if (arrivals) {
        const q = random();
        const bin = q<.04 ? 0 : q<.11 ? 1 : q<.34 ? 2 : q<.76 ? 3 : q<.91 ? 4 : q<.97 ? 5 : 6;
        intervals[bin].arrivals += arrivals;
        arrived += arrivals;
      }
      const affiliation = sample(affiliations);
      const membership = affiliation==='Unknown' ? 'Unknown' :
        ['First visit','Returning guest'].includes(affiliation) ? 'Visitor' : 'Community member';
      audience.push({showId:id, tickets, arrivals, booked, referrals:sample(sources),
        cities:sample(towns), affiliation, membership, spanish:random()<.08, asl:random()<.025});
    }
    const capacity = 960;
    shows.push({id, ids:[id], date, day:['Thu','Fri','Sat','Sun'][d], time:(h+5)+' PM',
      start, phase:'Complete', capacity, issued, eligible:issued, open:capacity-issued, arrived,
      allocations:[{id,issued,vip:false}], intervals,
      latestArrival:intervals.filter(b=>b.arrivals>0).at(-1)?.start ?? null});
  }
  const history: HistoryPoint[] = [6,13,20,27,32].map(day=>({
    updatedAt:new Date(base + day*dayMs).toISOString(),
    shows:shows.map(show=>({id:show.id, issued:audience.reduce((n,o)=>
      n+(o.showId===show.id && o.booked<day ? o.tickets : 0),0)}))
  }));
  return {shows, party, daily, audience, orders:audience.length, history, updatedAt:history.at(-1)!.updatedAt};
}
