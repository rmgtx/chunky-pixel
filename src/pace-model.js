// Booking Pace uses consecutive local calendar dates. UTC day arithmetic
// keeps the ordinal distance independent of the browser's time zone and DST.
function prepareBookingPace(options,previousCutoff){
  if(!options||typeof options!=='object'||Array.isArray(options))
    throw new TypeError('Booking Pace requires an options object with unit and data');
  for(const key of Object.keys(options)){
    if(!['unit','data','cutoff','max','onChange'].includes(key))
      throw new TypeError('Unknown Booking Pace option "'+key+'". Use unit, data, cutoff, max or onChange');
  }
  const {unit,data,cutoff,max,onChange}=options;
  if(typeof unit!=='string'||!unit.trim())throw new TypeError('unit must be a nonempty string');
  if(!Array.isArray(data)||!data.length)throw new TypeError('data must contain at least one daily {date, count} row');
  if(onChange!==undefined&&typeof onChange!=='function')throw new TypeError('onChange must be a function');

  let previousDay,total=0;
  const rows=[];
  for(const [i,row] of data.entries()){
    const key='data['+i+']';
    if(!row||typeof row!=='object'||Array.isArray(row))throw new TypeError(key+' must be a {date, count} row');
    const {date,count}=row;
    if(typeof date!=='string'||!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date))
      throw new TypeError(key+'.date must use YYYY-MM-DD');
    const day=Date.parse(date);
    if(!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==date)
      throw new RangeError(key+'.date is not a real calendar date');
    if(i&&day<=previousDay)throw new RangeError(key+'.date must follow the preceding date in ascending order, without duplicates');
    if(i&&day-previousDay!==86400000)
      throw new RangeError(key+'.date leaves a gap. Include every day and use 0 only for a verified zero');
    if(!Number.isSafeInteger(count)||count<0)
      throw new RangeError(key+'.count must be a nonnegative safe integer. Missing counts cannot be treated as zero');
    if(count>Number.MAX_SAFE_INTEGER-total)throw new RangeError(key+'.count makes the running total exceed Number.MAX_SAFE_INTEGER');
    total+=count;
    rows.push(Object.freeze({date,count,total}));
    previousDay=day;
  }
  if(max!==undefined&&(!Number.isSafeInteger(max)||max<=0||max<total))
    throw new RangeError('max must be a positive safe integer at least as large as the total ('+total+')');
  const scale=10**(String(total).length-1);
  const ceiling=Math.min(Number.MAX_SAFE_INTEGER,Math.max(1,total,Math.ceil(total/scale)*scale));
  const includes=date=>typeof date==='string'&&rows.some(row=>row.date===date);
  if(cutoff!==undefined&&!includes(cutoff))throw new RangeError('cutoff must match a YYYY-MM-DD date in data');
  const fallback=includes(previousCutoff)?previousCutoff:rows[Math.max(0,rows.length-8)].date;
  return Object.freeze({unit:unit.trim(),data:Object.freeze(rows),max:max??ceiling,cutoff:cutoff??fallback,onChange});
}

function bookingPaceReading(model,date=model.cutoff){
  const {data,unit}=model;
  const i=typeof date==='string'?(Date.parse(date)-Date.parse(data[0].date))/86400000:-1;
  const row=data[i];
  if(!row||row.date!==date)throw new RangeError('cutoff must match a YYYY-MM-DD date in data');
  const total=data.at(-1).total;
  return Object.freeze({date,count:row.count,through:row.total,later:total-row.total,total,unit});
}

function readBookingPace(options){
  return bookingPaceReading(prepareBookingPace(options));
}
