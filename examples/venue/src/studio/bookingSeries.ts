import { readBookingPace } from '../../../../dist/booking-pace.js';
import type { Dashboard } from '../fixture';

// Validate the raw ledger before the first addition, including in Daily mode
// and before long seasons are grouped. JavaScript would add null as zero.
export function bookingSeries(data: Pick<Dashboard,'daily'>) {
  const {daily}=data;
  if(Array.isArray(daily)&&daily.length===0)return {status:'empty',series:[]} as const;
  try {
    readBookingPace({unit:'tickets',data:daily});
  } catch(error) {
    if(!(error instanceof TypeError||error instanceof RangeError))throw error;
    return {status:'incomplete',series:[]} as const;
  }
  let total=0;
  const series=daily.map(day=>({...day,total:total+=day.count}));
  return {status:'ready',series} as const;
}
