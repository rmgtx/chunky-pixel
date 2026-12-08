// The offline build inlines mountBookingPace and readBookingPace.
// In a module import both from chunky-pixel/booking-pace and load chunky-pixel/styles.css.
// One renderer, three fictional sources. Each row is a daily increment.
const byId=id=>document.getElementById('pace-'+id);
const daysFrom=(start,counts)=>counts.map((count,i)=>({
  date:new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10),count
}));
const samples=[
  {unit:'trail visits',cutoff:'2026-06-21',data:daysFrom('2026-06-01',[
    41,49,54,53,82,174,156, 52,61,38,67,104,231,208,
    65,72,85,77,126,284,249, 96,103,89,112,178,346,308
  ])},
  {unit:'parcels shipped',cutoff:'2026-11-30',data:daysFrom('2026-10-01',
    Array.from({length:90},(_,i)=>[342,388,504,617,729,863,432][i%7]+(i*73)%245+(i>53&&i<79?890:0)))},
  {unit:'books donated',cutoff:'2026-03-05',data:daysFrom('2026-03-02',[12,0,17,6,0,41,23])}
];
const fmt=n=>n.toLocaleString('en-US');
const dateFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const longFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const dateLabel=date=>dateFormat.format(Date.parse(date));
const fullDate=date=>longFormat.format(Date.parse(date));
const choices=[...byId('datasets').children];
const rows=byId('rows'),scroll=rows.closest('.pace-scroll');
const dialog=byId('editor'),input=byId('json'),status=byId('status');
let chart,source,selected;
for(let i=0;i<25;i++){
  const x=i%5,y=Math.floor(i/5);
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
  dot.setAttribute('cx',3.5+x*7);dot.setAttribute('cy',3.5+y*7);
  dot.setAttribute('r',Math.abs(x-2)+Math.abs(y-2)<3?3.08:1.38);
  dot.setAttribute('fill',i===12?'var(--cp-color-ink)':'var(--cp-color-accent)');
  byId('mark').append(dot);
}
function highlight(reading,center=false){
  byId('day').textContent=displayDate(reading.date);
  byId('count').textContent=fmt(reading.count)+' that day';
  if(selected){
    selected.removeAttribute('data-cutoff');
    selected.button.removeAttribute('aria-current');
    selected.button.tabIndex=-1;
  }
  selected=rows.querySelector('[data-date="'+reading.date+'"]');
  selected.toggleAttribute('data-cutoff',true);
  selected.button.setAttribute('aria-current','date');
  selected.button.tabIndex=0;
  revealSelection(center);
}
function revealSelection(center=false){
  // Keep the highlighted row visible without scrolling the whole page.
  const box=scroll.getBoundingClientRect(),rect=selected.getBoundingClientRect();
  const top=box.top+scroll.querySelector('thead').offsetHeight;
  if(center&&rect.height){
    const preceding=Math.floor((box.bottom-top-rect.height)/(2*rect.height));
    scroll.scrollTop+=rect.top-top-Math.max(0,preceding)*rect.height;
  }else if(rect.top<top)scroll.scrollTop+=rect.top-top;
  else if(rect.bottom>box.bottom)scroll.scrollTop+=rect.bottom-box.bottom;
}
function displayDate(date){
  return source.data[0].date.slice(0,4)===source.data.at(-1).date.slice(0,4)?dateLabel(date):fullDate(date);
}
function fillTable(data){
  const fragment=document.createDocumentFragment();
  let total=0;
  for(const {date,count} of data){
    const row=document.createElement('tr'),head=document.createElement('th');
    const button=document.createElement('button');
    row.dataset.date=date;
    head.scope='row';button.textContent=displayDate(date);
    button.setAttribute('aria-label',fullDate(date));button.tabIndex=-1;
    head.append(button);row.append(head);row.button=button;
    row.insertCell().textContent=fmt(count);
    row.insertCell().textContent=fmt(total+=count);
    fragment.append(row);
  }
  selected=null;rows.replaceChildren(fragment);
}
function use(index){
  const options=samples[index];
  if(chart)chart.update({...options,onChange:highlight});
  else chart=mountBookingPace(byId('chart'),{...options,onChange:highlight});
  source=options;
  const reading=chart.read();
  const first=options.data[0].date,last=options.data.at(-1).date;
  byId('span').textContent=first===last?fullDate(last):displayDate(first)+' – '+fullDate(last);
  byId('total').textContent=fmt(reading.total);
  byId('unit').textContent=reading.unit;
  byId('days').textContent=options.data.length===1?'1 day':fmt(options.data.length)+' days';
  choices.forEach((button,i)=>{
    button.hidden=!samples[i];
    button.tabIndex=index===i?0:-1;
    button.setAttribute('aria-pressed',String(index===i));
  });
  fillTable(options.data);
  highlight(reading,true);
}
choices.forEach((button,i)=>button.onclick=()=>{if(source!==samples[i])use(i)});
rows.onclick=event=>{
  const row=event.target.closest('tr');
  if(row)chart.setCutoff(row.dataset.date);
};
rows.onkeydown=event=>{
  if(event.altKey||event.metaKey||event.ctrlKey)return;
  const row=event.target.closest('tr');
  if(!row)return;
  const target={ArrowUp:row.previousElementSibling,ArrowDown:row.nextElementSibling,
    Home:rows.firstElementChild,End:rows.lastElementChild}[event.key];
  if(target===undefined)return;
  event.preventDefault();
  if(target){chart.setCutoff(target.dataset.date);target.button.focus({preventScroll:true})}
};
function clearStatus(){
  input.removeAttribute('aria-invalid');status.textContent='';
}
byId('input').onclick=()=>{
  clearStatus();
  input.value=JSON.stringify({...source,cutoff:chart.read().date},null,2);
  dialog.showModal();input.scrollTop=0;
};
input.oninput=clearStatus;
byId('copy').onclick=async()=>{
  const text=input.value;
  try{
    await navigator.clipboard.writeText(text);
    if(input.value===text&&dialog.open)status.textContent='JSON copied.';
  }catch{
    input.focus();input.select();
    status.textContent='The JSON is selected. Copy it with your keyboard.';
  }
};
byId('apply').onclick=()=>{
  try{
    const options=JSON.parse(input.value);
    readBookingPace(options);
    samples[3]=options;
    use(3);
    dialog.close();
  }catch(error){
    status.textContent=error instanceof SyntaxError?'Check the JSON syntax and try again.':error.message;
    input.setAttribute('aria-invalid','true');input.focus();
  }
};
use(0);
new ResizeObserver(()=>revealSelection()).observe(scroll);
