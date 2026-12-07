function exportShows(rows){
    const csv=['Date,Time (Central),Reserved,Checked in,Turnout',
      ...rows.map(s=>['2025-12-'+(s.night+12),s.time,s.reserved,s.scans,(100*s.rate).toFixed(1)+'%'].join(','))
    ].join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='fictional-performances-'+(rows.length===6?'all':'dec-'+(rows[0].night+12)+(rows.length===1?'-'+rows[0].time.replace(' ','') : ''))+'.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
}
(() => {
  const root=document.querySelector('#dashboard');
  const get=id=>root.querySelector('#desk-'+id);
  const nights=['Fri, Dec 12','Sat, Dec 13'];
  const shows=fixtures;
  const percent=ratio=>(ratio*100).toFixed(1)+'%';
  const rowLabel=show=>nights[show.night]+' · '+show.time;
  let key='slot',direction=1;
  const sorted=()=>shows.filter(show=>get('date').value==='all'||show.night===Number(get('date').value))
    .sort((a,b)=>direction*(a[key]-b[key])||a.slot-b.slot);
  const dot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--cp-'+color+')"/>';
  function band(rate){
    let dots='';
    for(let i=0;i<100;i++){
      const filled=i<Math.round(rate*100);
      dots+=dot(3.5+7*Math.floor(i/4),3.5+7*(i%4),filled?3:1.8,filled?'chart-accent':'chart-inactive');
    }
    return '<svg viewBox="0 0 175 28" aria-hidden="true">'+dots+'</svg>';
  }
  function render(){
    const rows=sorted();
    const sum=field=>rows.reduce((n,show)=>n+show[field],0);
    get('total').textContent=rows.length+' shows · '+sum('scans')+' of '+sum('reserved')+' checked in';
    get('export').querySelector('span').textContent='Export '+rows.length+' shows';
    get('export').setAttribute('aria-label','Export CSV for '+rows.length+' shows');
    get('rows').innerHTML=rows.map(show=>
      '<tr data-slot="'+show.slot+'"><td><button class="desk-show" aria-haspopup="dialog" aria-label="Show details for '+rowLabel(show)+'"><strong>'+show.time+'</strong><span class="cp-caption">'+nights[show.night]+'</span></button></td>'+
      '<td class="desk-reserved">'+show.reserved+'</td><td class="desk-scans" data-of="'+show.reserved+'">'+show.scans+'</td>'+
      '<td><div class="desk-rate">'+band(show.rate)+'<strong>'+percent(show.rate)+'</strong>'+icon('next',16)+'</div></td></tr>'
    ).join('');
    for(const button of root.querySelectorAll('[data-order]')){
      const th=button.parentElement;
      if(button.dataset.order===key)th.setAttribute('aria-sort',direction===1?'ascending':'descending');
      else th.removeAttribute('aria-sort');
      button.querySelector('svg')?.remove();
      button.insertAdjacentHTML('beforeend',icon(th.getAttribute('aria-sort')||'sort',16));
    }
  }
  get('date').onchange=render;
  for(const button of root.querySelectorAll('[data-order]')){
    button.onclick=()=>{
      const next=button.dataset.order;
      direction=key===next?-direction:next==='slot'?1:-1;
      key=next;
      render();
    };
  }
  function inspect(show){
    const groups=[
      ['Checked in',show.scans,'chart-accent'],
      ['Reserved, absent',show.reserved-show.scans,'chart-ink'],
      ['Unreserved',120-show.reserved,'chart-inactive']
    ];
    get('performance').textContent=rowLabel(show);
    get('pct').textContent=percent(show.rate);
    get('caption').textContent=show.scans+' of '+show.reserved+' checked in';
    get('counts').innerHTML=groups.map(([name,n,color])=>
      '<div><dt style="--seat:var(--cp-'+color+')">'+name+'</dt><dd>'+n+'</dd></div>'
    ).join('');
    // Six arcs, with 10 + 14 + 18 + 22 + 26 + 30 visible seats.
    let dots='',seat=0;
    for(let level=0;level<6;level++){
      const count=10+4*level,r=44+18*level;
      for(let n=0;n<count;n++,seat++){
        const angle=(n/(count-1)-.5)*2.36;
        const color=groups[seat<show.scans?0:seat<show.reserved?1:2][2];
        dots+=dot(150+r*Math.sin(angle),144-r*Math.cos(angle),seat<show.reserved?4.4:2.8,color);
      }
    }
    get('seating').innerHTML=dots;
    get('detail').showModal();
  }
  get('rows').onclick=event=>{
    const row=event.target.closest('tr');
    if(!row)return;
    row.querySelector('button').focus({preventScroll:true});
    inspect(shows[Number(row.dataset.slot)]);
  };
  get('export').onclick=()=>{
    const rows=sorted();
    exportShows(rows);
    get('export-status').textContent='CSV prepared for '+rows.length+' shows.';
  };
  render();
})();
