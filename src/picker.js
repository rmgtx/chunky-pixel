// A select-only combobox. The original select owns values, events and form data.
// Enhance flat single-select lists. Dispose before removing a host control.
let pickerId=0;
function enhancePicker(select){
  if(select.multiple||select.size>1||select.querySelector('optgroup'))return ()=>{};
  const id='cp-options-'+(++pickerId),originallyHidden=select.hidden;
  const make=(tag,cls,text)=>{
    const el=document.createElement(tag);el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  };
  const originalName=select.labels?.[0]?.firstChild?.textContent.trim();
  const name=()=>select.getAttribute('aria-label')||originalName||'Selection';
  const trigger=make('button','cp-button cp-picker');
  trigger.type='button';
  trigger.classList.toggle('cp-compact',select.classList.contains('cp-compact'));
  trigger.setAttribute('role','combobox');
  trigger.setAttribute('aria-haspopup','listbox');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls',id);
  const pattern={
    calendar:['.#...#.','#######','#.....#','#######','#.....#','#.##..#','#######'],
    clock:['..###..','.#...#.','#..#..#','#..##.#','#.....#','.#...#.','..###..'],
    check:['......#','.....##','....##.','#..##..','####...','.##....'],
    down:['#...#','.#.#.','..#..']
  };
  function glyph(kind){
    const grid=pattern[kind],widget=make('span','cp-matrix cp-'+kind);
    widget.setAttribute('aria-hidden','true');
    for(const row of grid)for(const p of row)widget.append(make('i',p==='#'?'on':''));
    return widget;
  }
  const label=make('span','cp-picker-text');
  const labels=Array.from(select.labels||[]).filter(el=>el.htmlFor);
  trigger.id=id+'-button';
  for(const l of labels)l.htmlFor=trigger.id;
  if(['calendar','clock'].includes(select.dataset.icon))trigger.append(glyph(select.dataset.icon));
  trigger.append(label,glyph('down'));
  const panel=make('div','cp-options');
  panel.id=id;panel.setAttribute('role','listbox');panel.hidden=true;
  const nativeLayer=typeof panel.showPopover==='function';
  if(nativeLayer)panel.setAttribute('popover','manual');
  select.after(trigger);
  select.hidden=true;
  (select.closest('dialog')||document.body).append(panel);
  let active=-1,rows=[],open=false,query='',lastKey=0,session;
  const usable=i=>rows[i]&&!rows[i].hidden&&!select.options[i]?.disabled;
  function sync(){
    const chosen=select.selectedOptions[0];
    label.textContent=(chosen?.value===''&&select.dataset.placeholder)||chosen?.label||select.dataset.placeholder||'Choose';
    trigger.setAttribute('aria-label',name()+', '+label.textContent);
    trigger.disabled=select.disabled||!select.options.length;
    panel.setAttribute('aria-label',name());
    if(open)close();
  }
  function populate(){
    rows=Array.from(select.options,(o,i)=>{
      const row=make('div','cp-option');
      row.id=id+'-'+i;row.dataset.index=i;row.setAttribute('role','option');
      row.setAttribute('aria-selected',String(i===select.selectedIndex));
      if(o.disabled)row.setAttribute('aria-disabled','true');
      row.hidden=o.hidden;
      row.append(glyph('check'),make('span','cp-option-main',o.label));
      if(o.dataset.meta)row.append(make('span','cp-option-meta',o.dataset.meta));
      return row;
    });
    panel.replaceChildren(...rows);
  }
  function mark(i,reveal=true){
    if(!usable(i))return;
    rows[active]?.removeAttribute('data-active');
    active=i;rows[i].setAttribute('data-active','');
    trigger.setAttribute('aria-activedescendant',rows[i].id);
    if(reveal){
      const r=rows[i];
      if(r.offsetTop<panel.scrollTop+6)panel.scrollTop=r.offsetTop-6;
      else if(r.offsetTop+r.offsetHeight>panel.scrollTop+panel.clientHeight-6)
        panel.scrollTop=r.offsetTop+r.offsetHeight-panel.clientHeight+6;
    }
  }
  function move(dir,from=active){
    for(let i=from+dir;i>=0&&i<rows.length;i+=dir)if(usable(i)){mark(i);break}
  }
  function position(){
    if(!open)return;
    const r=trigger.getBoundingClientRect(),w=document.documentElement.clientWidth,h=window.innerHeight;
    if(!r.width||r.bottom<=0||r.top>=h){close();return}
    const below=h-r.bottom-16,above=r.top-16;
    const up=below<Math.min(300,panel.scrollHeight)&&above>below;
    panel.dataset.side=up?'up':'down';
    const width=Math.min(w-20,Math.max(r.width,panel.querySelector('.cp-option-meta')?296:230));
    panel.style.width=width+'px';
    panel.style.left=Math.max(10,Math.min(r.left,w-10-width))+'px';
    // Keep a whole number of standard rows in view when a long menu scrolls.
    const room=Math.max(60,Math.min(360,up?above:below));
    panel.style.maxHeight=(room>=150?Math.floor((room-12)/46)*46+12:room)+'px';
    panel.style.top=up?'auto':(r.bottom+6)+'px';
    panel.style.bottom=up?(h-r.top+6)+'px':'auto';
  }
  function close(){
    if(!open)return;
    session.abort();open=false;query='';active=-1;
    trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-activedescendant');
    if(nativeLayer&&panel.matches(':popover-open'))panel.hidePopover();
    panel.hidden=true;
  }
  function show(){
    if(open||trigger.disabled)return;
    populate();open=true;session=new AbortController();
    trigger.setAttribute('aria-expanded','true');panel.hidden=false;
    if(nativeLayer)panel.showPopover();
    position();
    if(usable(select.selectedIndex))mark(select.selectedIndex);
    else move(1,-1);
    const options={signal:session.signal,capture:true};
    const outside=e=>{if(!trigger.contains(e.target)&&!panel.contains(e.target))close()};
    document.addEventListener('pointerdown',outside,options);
    document.addEventListener('focusin',outside,options);
    document.addEventListener('scroll',e=>{if(e.target!==panel)position()},options);
    window.addEventListener('resize',position,options);
  }
  function commit(i){
    if(!usable(i))return;
    close();trigger.focus({preventScroll:true});
    if(i===select.selectedIndex)return;
    select.selectedIndex=i;
    sync();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const cells=trigger.querySelectorAll('.cp-matrix:not(.cp-down) i.on');
      for(const [index,cell] of cells.entries()){
        cell.animate([{color:'var(--cp-color-accent)',scale:1.13},{color:'currentColor',scale:1}],
          {duration:240,delay:index*8,easing:'ease-out'});
      }
      label.animate([{opacity:.42,translate:'0 2px'},{opacity:1,translate:'0 0'}],{duration:160,easing:'ease-out'});
    }
    select.dispatchEvent(new Event('input',{bubbles:true}));
    select.dispatchEvent(new Event('change',{bubbles:true}));
  }
  trigger.onclick=()=>{trigger.focus({preventScroll:true});if(open)close();else show()};
  trigger.onkeydown=e=>{
    if(e.key==='Tab'){close();return}
    if(e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'){
      if(open){e.preventDefault();e.stopPropagation();close()}
      return;
    }
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(!e.repeat){if(open)commit(active);else show()}
      return;
    }
    if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
      e.preventDefault();
      const wasOpen=open;
      show();
      if(e.key==='Home')move(1,-1);
      else if(e.key==='End')move(-1,rows.length);
      else if(wasOpen)move(e.key==='ArrowDown'?1:-1);
      return;
    }
    if(e.key.length!==1||e.altKey||e.isComposing)return;
    e.preventDefault();show();
    const now=performance.now(),letter=e.key.toLocaleLowerCase();
    query=now-lastKey>750||query===letter?letter:query+letter;
    lastKey=now;
    for(let j=0;j<rows.length;j++){
      const i=(active+j+Number(query.length===1)+rows.length)%rows.length;
      if(usable(i)&&select.options[i].label.toLocaleLowerCase().startsWith(query)){mark(i);break}
    }
  };
  panel.onpointermove=e=>{
    const row=e.target.closest('.cp-option');
    if(row&&e.pointerType==='mouse'&&+row.dataset.index!==active)mark(+row.dataset.index,false);
  };
  panel.onmousedown=e=>e.preventDefault();
  panel.onclick=e=>{const row=e.target.closest('.cp-option');if(row)commit(+row.dataset.index)};
  const updates=new MutationObserver(sync);
  updates.observe(select,{subtree:true,childList:true,characterData:true,attributes:true,
    attributeFilter:['selected','disabled','label','value','aria-label','data-placeholder','data-meta']});
  const reset=()=>queueMicrotask(sync),form=select.form;
  form?.addEventListener('reset',reset);
  select.addEventListener('change',sync);select.addEventListener('cp-sync',sync);
  sync();
  return ()=>{
    close();updates.disconnect();
    select.removeEventListener('change',sync);select.removeEventListener('cp-sync',sync);
    form?.removeEventListener('reset',reset);
    for(const l of labels)l.htmlFor=select.id;
    trigger.remove();panel.remove();select.hidden=originallyHidden;
  };
}
