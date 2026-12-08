{
  const night=$('#study-night'),slot=$('#study-slot');
  const rows=()=>fixtures.filter(s=>(!night.value||s.night===Number(night.value))&&(!slot.value||s.slot===Number(slot.value)));
  const selection=()=>night.value+'/'+slot.value;
  const bookmarks=new Map();
  const viewName=()=>slot.value?slot.selectedOptions[0].text:night.selectedOptions[0].text;
  const bookmark=$('[data-action="bookmark"]');
  const copy=$('[data-action="copy"]'),download=$('[data-action="download"]');
  const timers=new Map();
  function feedback(button,text,temporary=false){
    clearTimeout(timers.get(button));
    button.textContent=text;
    if(temporary)timers.set(button,setTimeout(()=>reset(button),2200));
  }
  function reset(button){
    feedback(button,button===copy?'Copy summary':'Export CSV');
  }
  function reflect(){
    const kept=bookmarks.has(selection());
    bookmark.setAttribute('aria-pressed',String(kept));
    bookmark.textContent=kept?'Saved':'Save view';
    const count=rows().length;
    $('#filter-scope').textContent=viewName()+' · '+count+(count===1?' show':' shows');
    for(const [key,link] of bookmarks)link.setAttribute('aria-current',String(key===selection()));
  }
  reflect();
  bookmark.onclick=()=>{
    const key=selection();
    if(bookmarks.has(key)){
      bookmarks.get(key).remove();
      bookmarks.delete(key);
    }else{
      const link=document.createElement('button');
      link.type='button';
      link.className='cp-button cp-compact';
      link.append(viewName());
      link.onclick=()=>{
        const [day,performance]=key.split('/');
        night.value=day;
        night.dispatchEvent(new Event('change',{bubbles:true}));
        slot.value=performance;
        slot.dispatchEvent(new Event('change',{bubbles:true}));
      };
      $('#saved-views').append(link);
      bookmarks.set(key,link);
    }
    $('#saved-views').hidden=!bookmarks.size;
    reflect();
  };
  copy.onclick=async()=>{
    if(copy.hasAttribute('aria-busy'))return;
    const key=selection();
    const scope=viewName();
    const summary=scope+' · '+$('.filter-report strong').textContent+' · '+$('.filter-report span').textContent;
    copy.setAttribute('aria-busy','true');
    feedback(copy,'Copying…');
    const ok=await copyValue(summary,'Summary copied');
    copy.removeAttribute('aria-busy');
    if(key===selection()&&ok)feedback(copy,'Copied',true);
    else reset(copy);
  };
  download.onclick=()=>{
    try{
      const selected=rows();
      exportShows(selected);
      feedback(download,'CSV ready',true);
      notice('CSV prepared for '+selected.length+(selected.length===1?' show':' shows'));
    }catch{
      feedback(download,'Try again',true);
      notice('Could not prepare the CSV. Try again.');
    }
  };
  for(const select of [night,slot])select.addEventListener('change',()=>{
    reflect();
    if(!copy.hasAttribute('aria-busy'))reset(copy);
    reset(download);
  });
  for(const [size,role,names] of [[16,'Table',['sort','ascending','next']],[18,'Action',['bookmark','copy','download']],[20,'Navigation',['overview','bookings','audience','shows']]]){
    const group=document.createElement('div');
    group.innerHTML='<span class="cp-caption">'+role+' · '+size+' px</span>';
    for(const name of names){
      const button=document.createElement('button');
      button.type='button';
      button.className='cp-button cp-ghost cp-icon';
      button.title='Copy '+name+' icon, '+size+' px';
      button.setAttribute('aria-label',button.title);
      button.innerHTML=icon(name,size);
      button.onclick=()=>copyValue(icon(name,size),'Icon SVG copied');
      group.append(button);
    }
    $('#glyphs').append(group);
  }
}
