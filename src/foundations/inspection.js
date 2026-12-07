(() => {
  const root=document.querySelector('#gate-study');
  const part=name=>root.querySelector('#gate-'+name);
  const track=part('windows');
  const legend=[...root.querySelectorAll('.gate-legend button')];
  // Independent gate snapshots. A null entry means no report for that window.
  const bins=[[0,0],[9,7],[24,18],[14,null],[null,null]];
  const starts=['6:20','6:30','6:40','6:50','7:00','7:10'];
  const range=i=>starts[i]+'–'+starts[i+1]+' PM';
  const names=['East gate','West gate'];
  let pinned=null,preview=null,gate=null;

  function read(index,filter){
    const rows=index===null?bins:[bins[index]];
    const entries=rows.flatMap(row=>filter===null?row:[row[filter]]);
    const reported=entries.filter(n=>n!==null);
    const total=reported.reduce((sum,n)=>sum+n,0);
    const partial=reported.length>0&&reported.length<entries.length;
    const label=reported.length?total+(partial?'+':''):'—';
    const coverage=entries.length===1?(reported.length?'Reported':'Not reported'):reported.length+' of '+entries.length+' gate reports';
    const spoken=reported.length?(partial?'at least ':'')+total+' first scans':'no report';
    return {label,coverage,spoken,partial,missing:!reported.length};
  }
  const windows=bins.map(([east,west],i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.tabIndex=i===0?0:-1;
    // The order never changes when a legend is selected. Vacant cells stay small.
    let marks='';
    for(let j=0;j<49;j++){
      const group=j<(east??0)?0:j<(east??0)+(west??0)?1:null;
      const x=5+10*(j%7),y=65-10*Math.floor(j/7);
      marks+='<circle cx="'+x+'" cy="'+y+'" '+(group===null?'r="1.4"':'r="4.2" class="gate-'+group+'"')+'/>';
    }
    button.innerHTML='<strong></strong><svg aria-hidden="true" viewBox="0 0 70 70">'+marks+'</svg><span class="cp-caption">'+starts[i]+'</span>';
    track.append(button);
    return button;
  });

  function render(){
    const index=preview??pinned;
    const scope=gate===null?'Both gates':names[gate];
    const result=read(index,gate);
    const time=index===null?'All windows':range(index);
    root.dataset.gate=gate??'all';
    part('time').textContent=(index===null?'':index===pinned?'Pinned · ':'Preview · ')+time;
    part('value').textContent=result.label;
    part('unit').textContent=result.missing?'No report':result.partial?'known scans':'first scans';
    part('coverage').textContent=scope+' · '+result.coverage;
    part('clear').disabled=pinned===null&&gate===null;
    windows.forEach((button,i)=>{
      const value=read(i,gate);
      button.setAttribute('aria-label',range(i)+', '+scope+', '+value.spoken+', '+value.coverage);
      button.setAttribute('aria-pressed',String(i===pinned));
      button.toggleAttribute('data-preview',i===preview&&i!==pinned);
      button.querySelector('strong').textContent=value.label;
    });
    legend.forEach((button,i)=>{
      const value=read(index,i);
      button.setAttribute('aria-pressed',String(gate===i));
      button.setAttribute('aria-label',names[i]+', '+time+', '+value.spoken);
      button.querySelector('strong').textContent=value.label;
    });
  }
  const rove=i=>windows.forEach((b,j)=>b.tabIndex=i===j?0:-1);
  function clear(){
    // Keep focus in the chart when the clear button becomes disabled.
    if(document.activeElement===part('clear'))windows[pinned??0].focus({preventScroll:true});
    preview=pinned=gate=null;
    render();
  }
  windows.forEach((button,i)=>{
    button.onpointerenter=e=>{if(e.pointerType==='mouse'){preview=i;render()}};
    button.onpointerleave=button.onpointercancel=()=>{if(preview===i){preview=null;render()}};
    button.onfocus=()=>{rove(i);if(button.matches(':focus-visible')){preview=i;render()}};
    button.onblur=()=>{if(preview===i){preview=null;render()}};
    button.onclick=()=>{
      rove(i);
      pinned=pinned===i?null:i;
      preview=null;
      render();
    };
    button.onkeydown=e=>{
      const next={Home:0,End:windows.length-1,ArrowRight:i+1,ArrowLeft:i-1}[e.key];
      if(next===undefined||e.metaKey||e.altKey||e.ctrlKey)return;
      e.preventDefault();
      windows[Math.min(windows.length-1,Math.max(next,0))].focus();
    };
  });
  legend.forEach((button,i)=>button.onclick=()=>{gate=gate===i?null:i;preview=null;render()});
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();clear()}
  });
  part('clear').onclick=clear;
  render();
})();
