import { showDay } from './format';
import type { Response, Dashboard, Performance, Dimension, Measure } from './fixture';
export type { Performance, Dimension, Measure } from './fixture';

export function minutesOf(time: string) {
  const [clock, period] = time.split(' ');
  const [hour, minute = 0] = clock.split(':').map(Number);
  return ((hour % 12) + (period === 'PM' ? 12 : 0)) * 60 + minute;
}

export const performanceName = (p: Performance) => showDay(p.date) + ' · ' + p.time;

export function bookingSeries(data: Dashboard) {
  let total = 0;
  return data.daily.map(day=>({...day, total:total+=day.count}));
}

export function selectAudience(all: Response[], ids: string[], reporting: string[], key: Dimension) {
  const selected = all.filter(o=>ids.includes(o.showId));
  function metric(measure: Measure) {
    const counts: Record<string, number> = {};
    let total = 0;
    for(const o of selected) {
      if(measure==='arrivals' && !reporting.includes(o.showId))continue;
      const n = measure==='orders' ? 1 : o[measure];
      counts[o[key]] = (counts[o[key]]??0) + n;
      total += n;
    }
    return {counts, total, multiple:0};
  }
  return {orders:metric('orders'), tickets:metric('tickets'), arrivals:metric('arrivals'),
    categories:[...new Set(all.map(o=>o[key]))], direct:false};
}

export function audienceShowtimeColumn(all: Response[], show: Performance, key: Dimension, measure: Measure) {
  const {ids} = show;
  return {metric:selectAudience(all,ids,ids,key)[measure], direct:false};
}

export function responsesFor(data: Dashboard, list: Performance[]) {
  const ids = new Set(list.map(show=>show.id));
  const orders = data.audience.filter(o=>ids.has(o.showId));
  const eligibleTickets = orders.reduce((n,o)=>n+o.tickets,0);
  // In the synthetic model, a buyer who requests help also books one ticket
  // for the person who needs it. Each order attends together or stays home.
  function language(key:'spanish'|'asl') {
    const selected = orders.filter(o=>o[key]);
    return {requests:selected.length, unknown:0,
      tickets:selected.reduce((n,o)=>n+o.tickets,0),
      arrivals:selected.reduce((n,o)=>n+o.arrivals,0),
      ticketResponses:{known:eligibleTickets, requests:selected.length,
        arrivals:selected.filter(o=>o.arrivals>0).length}};
  }
  return {orders:orders.length,eligibleTickets,languages:{spanish:language('spanish'),asl:language('asl')}};
}

export function arrivalProfile(list: Performance[]) {
  const slots = new Map<number,number>();
  let total=0,before=0,reentries=0;
  for (const p of list) for(const b of p.intervals) {
    const offset = (b.start*1000-p.start)/60000;
    slots.set(offset,(slots.get(offset)??0)+b.arrivals);
    total+=b.arrivals;
    if(offset<0)before+=b.arrivals;
    reentries+=b.reentries;
  }
  const bins=[...slots].sort(([a],[b])=>a-b).map(([minute,value])=>({
    key:String(minute), value, title:minute+' min'
  }));
  return {bins,total,before,reentries};
}
