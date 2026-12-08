// Four calendar columns stay in place across three periods. Weeks 9–11
// mirror the original Weekly activity study in src/art/shapes.js.
(()=>{
  const root=$('#week-grid'),get=selector=>root.querySelector(selector);
  const weeks=[
    [42,49,39,54,62,70,37],[50,43,61,58,56,68,35],
    [43,49,46,54,65,75,47],[35,41,50,59,63,86,48],
    [40,46,52,55,71,68,41],[45,62,69,58,58,71,35],
    [43,54,56,65,67,74,50],[54,54,62,72,76,80,60],
    [55,72,45,53,47,68,22],[71,51,83,64,50,46,44],
    [43,56,64,82,75,64,56],[57,61,65,73,79,92,66]
  ];
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const date=i=>new Date(Date.UTC(2025,8,22+i));
  const stamp=i=>date(i).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
  const span=w=>stamp(w*7)+'–'+(date(w*7).getUTCMonth()===date(w*7+6).getUTCMonth()?date(w*7+6).getUTCDate():stamp(w*7+6));
  const sum=w=>weeks[w].reduce((a,b)=>a+b,0);
  const canvas=get('#week-visits'),ctx=canvas.getContext('2d');
  let period=2,slot=2,frame=0,start=null,inView=false,entered=false;
  const active=()=>period*4+slot;
  const table=get('#week-table'),head=table.tHead.rows[0],body=table.tBodies[0];
  const headers=Array.from({length:4},(_,k)=>{
    const th=document.createElement('th');
    th.scope='col';
    const button=document.createElement('button');
    button.type='button';
    button.onclick=()=>select(k);
    button.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const next={ArrowLeft:(k+3)%4,ArrowRight:(k+1)%4,Home:0,End:3}[e.key];
      if(next===undefined)return;
      e.preventDefault();select(next);headers[next].focus();
    };
    th.append(button);head.append(th);
    return button;
  });
  const cells=[];
  for(const [d,name] of days.entries()){
    const tr=body.insertRow();
    tr.innerHTML='<th scope="row">'+name+'</th>';
    for(let k=0;k<4;k++){
      const td=tr.insertCell();
      td.innerHTML='<span><i aria-hidden="true"></i><b></b></span>';
      td.onclick=()=>select(k);
      cells.push({d,k,td,mark:td.querySelector('i'),value:td.querySelector('b')});
    }
    const tag=document.createElement('span');tag.textContent=name;get('.week-days').append(tag);
  }
  const bars=Array.from({length:700},(_,i)=>({d:Math.floor(i/100),j:i%100}));
  function select(k){
    if(k===slot)return;
    slot=k;update();
  }
  wire(get('#week-period'),k=>{
    if(period===k)return;
    period=k;update();
  });
  function reading(){
    const w=active(),values=weeks[w],peak=values.indexOf(Math.max(...values));
    const delta=w?sum(w)-sum(w-1):0;
    get('#week-total').textContent=sum(w);
    get('#week-dates').textContent='visits · '+span(w);
    get('#week-change').textContent=w?(delta?Math.abs(delta)+(delta>0?' more':' fewer')+' than the week before':'Same as the week before'):'First week in this period';
    get('#week-peak').textContent=days[peak]+' led with '+values[peak];
    for(const [d,tag] of [...get('.week-days').children].entries())tag.toggleAttribute('data-on',d===peak);
    headers.forEach((button,k)=>{
      const index=period*4+k,selected=k===slot;
      button.textContent=stamp(index*7);
      button.dataset.week=index+1;
      button.setAttribute('aria-label','Week '+(index+1)+', '+span(index)+', '+sum(index)+' visits');
      button.setAttribute('aria-pressed',selected);
      button.parentElement.toggleAttribute('data-on',selected);
      button.tabIndex=selected?0:-1;
    });
    for(const cell of cells){
      const n=weeks[period*4+cell.k][cell.d];
      cell.td.toggleAttribute('data-on',slot===cell.k);
      cell.value.textContent=n;
      cell.from=cell.now??n;cell.to=n;
      cell.mark.style.background=slot===cell.k?orange:ink;
    }
    for(const mark of bars){
      mark.from=mark.now??(mark.j<values[mark.d] ? .42 : 0);
      mark.to=Number(mark.j<values[mark.d]);
      mark.ink=mark.d===peak;
    }
    return values;
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=t=>t*t*(3-2*t);
  // Re-target from what was actually drawn. Common visits hold their seats
  // as disappearing rows recede from the top and additions stack from below.
  function update(){
    const counts=days.map((_,d)=>bars.slice(d*100,d*100+100).filter(m=>m.now>=.5).length);
    const values=reading();
    for(const mark of bars){
      const {d,j,from,to}=mark;
      const added=to>from;
      const amount=Math.max(1,Math.abs(values[d]-counts[d])-1);
      const rank=clamp((added?j-counts[d]:counts[d]-1-j)/amount);
      mark.delay=64*d+rank*(added?690:495);
    }
    start=null;
    if(!inView||motionPref.matches)finish();
    else wake();
  }
  function draw(ms){
    for(const cell of cells){
      const t=smooth(clamp((ms-cell.d*57-cell.k*42)/438));
      const value=cell.from+(cell.to-cell.from)*t;
      if(value!==cell.now)cell.mark.style.transform='scale('+Math.sqrt(value/100)+')';
      cell.now=value;
    }
    const width=canvas.width,height=canvas.height;
    const pitch=Math.min(width/7/5.6,height/20);
    ctx.clearRect(0,0,width,height);
    for(const mark of bars){
      const {d,j,from,to,delay}=mark;
      const u=clamp((ms-delay)/440),moving=from!==to;
      const strength=from+(to-from)*smooth(u);
      mark.now=strength;
      const crest=moving?Math.sin(Math.PI*u):0;
      const x=(d+.5)*width/7+(j%5-2)*pitch;
      const y=height-(Math.floor(j/5)+.5)*pitch;
      const r=pitch*(.158+.254*strength+.097*crest);
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fillStyle=mark.ink?ink:orange;
      if(strength<1){
        ctx.fillStyle=tokens['color.border'];ctx.fill();
        if(!strength)continue;
        ctx.fillStyle=mark.ink?ink:orange;
      }
      ctx.globalAlpha=strength;ctx.fill();ctx.globalAlpha=1;
    }
  }
  function finish(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;start=null;
    draw(1600);
  }
  function wake(){
    if(frame||document.hidden||!inView||motionPref.matches)return;
    frame=requestAnimationFrame(now=>{
      frame=0;start??=now;
      if(now-start>=1600){finish();return}
      draw(now-start);wake();
    });
  }
  const resize=new ResizeObserver(()=>{
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const scale=Math.min(window.devicePixelRatio||1,3);
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    draw(frame?(start==null?0:Math.max(0,performance.now()-start)):1600);
  });
  resize.observe(canvas);
  update();
  const observer=new IntersectionObserver(entries=>{
    inView=entries[0].intersectionRatio>=.4;
    if(!inView){if(frame)finish();return}
    if(!entered){
      entered=true;
      if(!motionPref.matches){
        for(const mark of bars)mark.now=mark.to*.42;
        update();
      }
    }
  },{threshold:[0,.4]});
  observer.observe(canvas);
  motionPref.addEventListener('change',()=>{if(motionPref.matches)finish()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()});
})();
