// Optional sliding surface for a single-choice group. Native buttons own interaction.
function trackSelection(group) {
  const active=':scope > button:is([aria-pressed="true"],[aria-selected="true"])';
  let current;
  function navigate(event) {
    if(event.defaultPrevented||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
    const buttons=[...group.querySelectorAll(':scope > button:enabled:not([aria-disabled=true],[hidden])')].filter(b=>b.offsetWidth);
    const i=buttons.indexOf(event.target);
    if(i<0)return;
    const dir=getComputedStyle(group).direction==='rtl'?-1:1;
    const next={ArrowRight:i+dir,ArrowLeft:i-dir,Home:0,End:buttons.length-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    const target=buttons[(next+buttons.length)%buttons.length];
    target.focus();
    if(target!==event.target)target.click();
  }
  group.addEventListener('keydown',navigate);
  function place(animate) {
    const selected=group.querySelectorAll(active);
    const next=selected[0];
    if(selected.length!==1||!next.offsetWidth){
      group.removeAttribute('data-cp-track');
      current=null;
      return;
    }
    const move=animate&&current&&next!==current&&current.offsetTop===next.offsetTop;
    group.dataset.cpTrack=move?'move':'still';
    current=next;
    for(const [key,n] of Object.entries({x:next.offsetLeft,y:next.offsetTop,w:next.offsetWidth,h:next.offsetHeight}))
      group.style.setProperty('--cp-'+key,n+'px');
  }
  const sizes=new ResizeObserver(()=>place(false));
  function measure(){
    sizes.disconnect();sizes.observe(group);
    for(const child of group.children)sizes.observe(child);
    place(false);
  }
  const changes=new MutationObserver(list=>{
    if(list.some(m=>m.type==='childList'))measure();
    else place(true);
  });
  changes.observe(group,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','aria-selected']});
  measure();
  return ()=>{
    group.removeEventListener('keydown',navigate);
    changes.disconnect();sizes.disconnect();
    group.removeAttribute('data-cp-track');
    for(const key of ['x','y','w','h'])group.style.removeProperty('--cp-'+key);
  };
}
