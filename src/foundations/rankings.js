// The build supplies mountRankedComparison and readRankedComparison from
// chunky-pixel/ranked-comparison. Each host uses one of its three views.
(()=>{
  const el=name=>document.getElementById('rk-'+name);
  const pairs=[[0,1],[1,2],[0,2]];
  const weekdays={Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};
  const shows=Object.keys(weekdays).map(day=>venueShows.filter(s=>s.day===day));
  const library=[
    ['West',1480,1525,1570],['North',1150,982,1130],['Central',1024,1300,1475],
    ['East',465,1050,1130],['South',615,582,756],['Hill',0,112,null]
  ];
  const views=['volume','rank','growth'],charts=[];
  const table=el('rows'),editor=el('dialog'),json=el('json');
  let dataset=0,period=0,config,selected='Fri',custom=false;
  function sample(){
    const [a,b]=pairs[period],loans=dataset===2;
    const periods=loans?['Jan','Feb','Mar']:['5 PM','6 PM','7 PM'];
    const key=dataset?'orders':'arrived';
    const data=loans?library.map(([label,...n])=>({id:label,label,prior:n[a],current:n[b]})):
      shows.map(s=>({id:s[0].day,label:weekdays[s[0].day],prior:s[a][key],current:s[b][key]}));
    return {unit:['check-ins','orders','loans'][dataset],priorLabel:periods[a],currentLabel:periods[b],
      max:[600,240,1600][dataset],data};
  }
  const fmt=n=>n===null?'—':n.toLocaleString('en-US');
  const signed=n=>n===null?'—':(n>0?'+':n<0?'−':'')+fmt(Math.abs(n));
  function highlight(row){
    selected=row.id;
    for(const chart of charts)if(chart.read().selected!==selected)chart.select(selected);
    for(const tr of table.rows){
      const active=tr.dataset.key===selected;
      tr.toggleAttribute('data-active',active);
      tr.querySelector('button').setAttribute('aria-pressed',String(active));
    }
    const {priorLabel:a,currentLabel:b,unit}=config;
    const {label,delta,move,prior,current}=row;
    const movement=move===0?'held its rank':(move>0?'rose ':'fell ')+Math.abs(move)+(Math.abs(move)===1?' place':' places');
    el('answer').textContent=delta===null?label+' has incomplete counts. A dash means missing.':
      label+' '+movement+' from '+a+' to '+b+'. '+
      (prior===0?'The earlier count was zero, so growth is undefined.':delta===0?'The count stayed at '+fmt(current)+'.':
        'The count '+(delta>0?'rose':'fell')+' from '+fmt(prior)+' to '+fmt(current)+' '+unit+'.');
  }
  function render(options){
    const reading=readRankedComparison(options);
    config=options;
    selected=options.selected??(reading.rows.some(row=>row.id===selected)?selected:reading.selected);
    const names=custom?['Group',options.priorLabel,options.currentLabel]:
      dataset===2?['Branch',options.priorLabel,options.currentLabel]:['Night',options.priorLabel,options.currentLabel];
    names.forEach((label,i)=>table.closest('table').tHead.rows[0].cells[i].textContent=label);
    table.replaceChildren();
    for(const row of reading.rows){
      const tr=table.insertRow();tr.dataset.key=row.id;
      const th=document.createElement('th'),button=document.createElement('button');
      th.scope='row';button.type='button';button.textContent=row.label;
      th.append(button);tr.append(th);
      tr.onclick=()=>highlight(row);
      for(const text of [fmt(row.prior),fmt(row.current),signed(row.delta),fmt(row.priorRank)+' → '+fmt(row.currentRank)])
        tr.insertCell().textContent=text;
    }
    views.forEach((view,i)=>{
      const settings={...options,view,selected,onChange:row=>{if(selected!==row.id)highlight(row)}};
      if(charts[i])charts[i].update(settings);
      else charts.push(mountRankedComparison(el(view),settings));
    });
    highlight(reading.rows.find(r=>r.id===selected));
    el('source').textContent=custom?'Custom data · '+options.unit:dataset===2?'Library branches · Fictional monthly loans':'JtB Ticket Desk · Dec 11–14 · Fictional shows';
    el('period').hidden=custom;
  }
  function resetSample(){
    custom=false;
    const periods=dataset===2?['Jan','Feb','Mar']:['5','6','7'];
    Array.from(el('period').children).forEach((button,i)=>{
      const [a,b]=pairs[i];
      button.textContent=periods[a]+' → '+periods[b]+(dataset===2?'':' PM');
    });
    render(sample());
  }
  wire(el('dataset'),i=>{
    if(i===dataset&&!custom)return;
    if((i===2)!==(dataset===2)||custom)selected=i===2?'East':'Fri';
    dataset=i;resetSample();
  });
  wire(el('period'),i=>{if(period!==i){period=i;resetSample()}});
  const status=el('status');
  function clear(){status.textContent='';status.removeAttribute('data-error');json.removeAttribute('aria-invalid')}
  json.oninput=clear;
  el('input').onclick=()=>{
    clear();json.value=JSON.stringify({...config,selected},null,2);
    editor.showModal();json.scrollTop=0;
  };
  el('copy').onclick=async()=>{
    clear();
    try{await navigator.clipboard.writeText(json.value);status.textContent='JSON copied.'}
    catch{json.select();status.textContent='JSON selected. Copy it with your keyboard.'}
  };
  el('apply').onclick=()=>{
    let next;
    try{next=JSON.parse(json.value);readRankedComparison(next)}
    catch(e){
      status.textContent=e instanceof SyntaxError?'Check the JSON syntax.':e.message;
      status.setAttribute('data-error','');json.setAttribute('aria-invalid','true');json.focus();return;
    }
    custom=true;render(next);editor.close();
    choose(el('dataset'),-1);el('dataset').firstElementChild.tabIndex=0;
  };
  resetSample();
})();
