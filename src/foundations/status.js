(() => {
  const root=document.getElementById('sync-demo');
  const part=name=>root.querySelector('#sync-'+name);
  const run=part('run'),response=part('response'),result=part('result');
  const icons={
    idle:['00100','00100','10101','01110','00100'],
    pending:['00100','00100','00100','10001','11111'],
    updated:['00000','00001','00010','10100','01000'],
    unchanged:['00000','11111','00000','11111','00000'],
    failure:['00100','00100','00100','00000','00100']
  };
  const dots=Array.from({length:25},(_,index)=>{
    const dot=document.createElement('i');
    dot.style.setProperty('--delay',Math.floor(index/5)*65+'ms');
    root.querySelector('.sync-dots').append(dot);
    return dot;
  });
  function show(state){
    root.dataset.state=state;
    const busy=state==='pending';
    run.setAttribute('aria-busy',String(busy));
    run.setAttribute('aria-disabled',String(busy));
    run.lastElementChild.textContent=busy?'Checking…':state==='failure'?'Retry':'Refresh';
    dots.forEach((dot,i)=>{
      dot.classList.toggle('filled',icons[state][Math.floor(i/5)][i%5]==='1');
      // Rows feed into the fixed tray while a simulated request is in flight.
      dot.classList.toggle('incoming',busy&&i<15&&i%5===2);
    });
  }
  let count=248;
  const clock=new Date(part('time').dateTime);
  const displayTime=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Chicago'});
  show('idle');
  run.addEventListener('click',()=>{
    if(root.dataset.state==='pending')return;
    const outcome=response.value;
    show('pending');
    result.textContent='Checking the order feed…';
    setTimeout(()=>{
      clock.setTime(clock.getTime()+60000);
      show(outcome);
      if(outcome==='updated'){
        count+=3;
        part('count').textContent=count.toLocaleString('en-US');
        part('time').dateTime=clock.toISOString();
        part('time').textContent=displayTime.format(clock)+' CT';
        result.textContent='3 new orders. '+part('count').textContent+' orders in total.';
      }else if(outcome==='unchanged'){
        result.textContent='Already up to date. No new orders.';
      }else{
        result.textContent='Connection failed. Showing the last saved count. Retry to reconnect.';
        // A retry demonstrates recovery without making a network request.
        if(response.value==='failure'){
          response.value='updated';
          response.dispatchEvent(new Event('change',{bubbles:true}));
        }
      }
    },840);
  });
})();
