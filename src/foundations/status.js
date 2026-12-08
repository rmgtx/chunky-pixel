(() => {
  const root=document.getElementById('sync-demo');
  const part=name=>root.querySelector('#sync-'+name);
  const run=part('run'),response=part('response'),result=part('result');
  function show(state){
    root.dataset.state=state;
    const busy=state==='pending';
    run.setAttribute('aria-busy',String(busy));
    run.setAttribute('aria-disabled',String(busy));
    run.textContent=busy?'Checking…':state==='failure'?'Retry':'Refresh';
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
