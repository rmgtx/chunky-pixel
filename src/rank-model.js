// One reader for the chart, exact summaries and server-side validation.
// Rank the observed counts in each period independently. A missing count
// never competes for last place. A measured zero does.
function readRankedComparison(options){
  if(!options||typeof options!=='object'||Array.isArray(options))
    throw new TypeError('Ranked comparison requires an options object');
  for(const key of Object.keys(options)){
    if(!['unit','priorLabel','currentLabel','data','view','selected','max','onChange'].includes(key))
      throw new TypeError('Unknown ranked comparison option "'+key+'"');
  }
  const {unit,priorLabel,currentLabel,data,view='volume',selected,max,onChange}=options;
  function requireText(value,key){
    if(typeof value!=='string'||!value.trim())throw new TypeError(key+' must be a nonempty string');
  }
  requireText(unit,'unit');
  requireText(priorLabel,'priorLabel');
  requireText(currentLabel,'currentLabel');
  if(!['volume','growth','rank'].includes(view))throw new TypeError('view must be volume, growth or rank');
  if(onChange!==undefined&&typeof onChange!=='function')throw new TypeError('onChange must be a function');
  if(!Array.isArray(data)||!data.length)throw new TypeError('data must contain at least one {id, label, prior, current} row');

  const ids=new Set(),rows=[];
  let peak=0;
  for(const [i,item] of data.entries()){
    const key='data['+i+']';
    if(!item||typeof item!=='object'||Array.isArray(item))throw new TypeError(key+' must be a row');
    const {id,label,prior,current}=item;
    requireText(id,key+'.id');
    requireText(label,key+'.label');
    if(ids.has(id))throw new RangeError(key+'.id is a duplicate. Each row needs a unique id');
    ids.add(id);
    for(const field of ['prior','current']){
      const value=item[field];
      if(value===null)continue;
      if(!Number.isSafeInteger(value)||value<0)
        throw new RangeError(key+'.'+field+' must be a nonnegative safe integer or null for missing data');
      peak=Math.max(peak,value);
    }
    const delta=prior===null||current===null?null:current-prior;
    const growth=delta===null||prior===0?null:
      Math.abs(delta)<=Number.MAX_SAFE_INTEGER/100?delta*100/prior:delta/prior*100;
    rows.push({id,label:label.trim(),prior,current,delta,growth,priorRank:null,currentRank:null,move:null});
  }
  if(selected!==undefined&&!ids.has(selected))throw new RangeError('selected must match a row id');
  if(max!==undefined&&(!Number.isSafeInteger(max)||max<=0||max<peak))
    throw new RangeError('max must be a positive safe integer covering both periods (largest count '+peak+')');

  for(const field of ['prior','current']){
    const ranked=rows.filter(row=>row[field]!==null).sort((a,b)=>b[field]-a[field]);
    let rank=0;
    ranked.forEach((row,i)=>{
      if(!i||row[field]!==ranked[i-1][field])rank=i+1;
      row[field+'Rank']=rank;
    });
  }
  for(const row of rows){
    if(row.priorRank!==null&&row.currentRank!==null)row.move=row.priorRank-row.currentRank;
    Object.freeze(row);
  }
  // Sort true ties in source order. Near the safe-integer limit distinct
  // fractions can round to the same percentage, so compare exact products.
  const field=view==='growth'?'growth':'current';
  rows.sort((a,b)=>{
    if(a[field]===null||b[field]===null)return Number(a[field]===null)-Number(b[field]===null);
    if(field==='current')return b.current-a.current;
    const left=BigInt(a.current)*BigInt(b.prior),right=BigInt(b.current)*BigInt(a.prior);
    return left===right?0:left>right?-1:1;
  });
  return Object.freeze({
    unit:unit.trim(),priorLabel:priorLabel.trim(),currentLabel:currentLabel.trim(),
    view,max:max??Math.max(1,peak),selected:selected??rows[0].id,rows:Object.freeze(rows)
  });
}
