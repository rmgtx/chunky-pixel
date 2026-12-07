{
  const night=$('#study-night'),slot=$('#study-slot');
  const rows=()=>fixtures.filter(s=>(!night.value||s.night===Number(night.value))&&(!slot.value||s.slot===Number(slot.value)));
  const selection=()=>night.value+'/'+slot.value;
  const bookmarks=new Map();
  const viewName=()=>slot.value?slot.selectedOptions[0].text:night.selectedOptions[0].text;
  const bind=kind=>{
    const button=$('[data-pixel="'+kind+'"]');
    const mark=mountPixelAction(button,kind);
    const label=button.querySelector('span'),original=label.textContent;
    let timeout;
    return {button,show(state,text=original,reset=false){
      clearTimeout(timeout);
      mark.setState(state);
      label.textContent=text;
      if(reset)timeout=setTimeout(()=>this.show('idle'),2200);
    }};
  };
  const bookmark=bind('bookmark'),copy=bind('copy'),download=bind('download');
  function reflect(){
    const kept=bookmarks.has(selection());
    bookmark.button.setAttribute('aria-pressed',String(kept));
    bookmark.show(kept?'success':'idle',kept?'Saved':'Save view');
  }
  bookmark.button.onclick=()=>{
    const key=selection();
    if(bookmarks.has(key)){
      bookmarks.get(key).remove();
      bookmarks.delete(key);
    }else{
      const link=document.createElement('button');
      link.type='button';
      link.className='cp-button cp-compact';
      link.innerHTML=icon('bookmark',16);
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
  copy.button.onclick=async()=>{
    if(copy.button.hasAttribute('aria-busy'))return;
    const key=selection();
    const scope=viewName();
    const summary=scope+' · '+$('.filter-report strong').textContent+' · '+$('.filter-report span').textContent;
    copy.button.setAttribute('aria-busy','true');
    copy.show('pending','Copying…');
    const ok=await copyValue(summary,'Summary copied');
    copy.button.removeAttribute('aria-busy');
    if(key!==selection())copy.show('idle');
    else if(ok)copy.show('success','Copied',true);
    else copy.show('error','Copy summary');
  };
  download.button.onclick=()=>{
    try{
      const selected=rows();
      exportShows(selected);
      download.show('success','CSV ready',true);
      notice('CSV prepared for '+selected.length+(selected.length===1?' show':' shows'));
    }catch{
      download.show('error','Try again',true);
      notice('Could not prepare the CSV. Try again.');
    }
  };
  for(const select of [night,slot])select.addEventListener('change',()=>{
    reflect();
    if(!copy.button.hasAttribute('aria-busy'))copy.show('idle');
    download.show('idle');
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
