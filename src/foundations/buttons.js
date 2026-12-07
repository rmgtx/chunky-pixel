// These are independent, reversible studies. Application code must resolve a save
// before reflecting its success. All ink is inside the same 192 × 56 artboard.
{
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const smooth=n=>{const t=clamp(n);return t*t*(3-2*t)};
  const stamp=['......#','.....##','....##.','#..##..','####...','.##....','.......'];
  const ribbon=['.#####.','.#...#.','.#...#.','.#...#.','.#.#.#.','.##.##.','.#...#.'];
  const paper=tokens['color.paper'],accent=tokens['color.accent'],dark=tokens['color.ink'];
  const pref=matchMedia('(prefers-reduced-motion: reduce)');
  function mount(button){
    const mode=button.dataset.pixel,art=svg('svg',{'aria-hidden':true,viewBox:'0 0 192 56'});
    button.prepend(art);
    const label=button.querySelector('span');
    function dot(x,y,fill){
      const el=svg('circle',{cx:x,cy:y,fill});
      art.append(el);
      return (r,opacity=1,dx=0,dy=0)=>{
        el.setAttribute('r',r.toFixed(2));
        el.setAttribute('opacity',clamp(opacity).toFixed(2));
        el.setAttribute('cx',(x+dx).toFixed(2));
        el.setAttribute('cy',(y+dy).toFixed(2));
      };
    }
    const draw=[];
    if(mode==='bookmark'){
      for(let y=0;y<7;y++)for(let x=0;x<7;x++){
        const outline=ribbon[y][x]==='#',inside=x>0&&x<6&&y<6-Math.min(1,2-Math.abs(x-3));
        const tick=stamp[y][x]==='#';
        const base=dot(23+x*4.55,14.35+y*4.55,accent);
        const done=dot(23+x*4.55,14.35+y*4.55,tokens['chart.highlight']);
        draw.push(({hover,press,saved})=>{
          const fill=inside?smooth(hover*2-y/6):0;
          const morph=smooth(saved*2-x/6);
          const dy=press*(3-y)*.48;
          base(mix(outline?1.95:.62,1.98,fill),mix(outline?1:.28,1,fill)*(1-morph),0,dy);
          done(tick?1.97:.66,morph*(tick?1:.24),0,dy);
        });
      }
    }else if(mode==='magnet'){
      // One whole column moves with its neighbors. Neither bank crosses the label.
      for(const side of [-1,1])for(let y=-2;y<=2;y++)for(let x=0;x<4;x++){
        const point=dot(96+side*(83-x*8),28+8*y,accent);
        const fixed=dot(96+side*(83-x*8),28+8*y,dark);
        draw.push(({hover,press,saved,px,py})=>{
          const proximity=1-Math.abs(px-side)/2;
          const distance=Math.abs(y-py*1.8);
          const pull=hover*(.55+.45*proximity);
          const hot=Math.exp(-.52*distance**2)*pull;
          const edge=x===0||((Math.abs(y)===2)&&x<3);
          const rest=Math.max(.24,1-.28*x-.14*Math.abs(y));
          const light=mix(mix(rest,.25+.75*hot,hover),edge?1:.18,saved);
          const shift=-side*(pull*3+hot*3+press*3)*(1-saved);
          const r=.45+2.97*light;
          point(r,light*(1-saved),shift);
          fixed(r,saved*light,shift);
        });
      }
    }else{
      // The perforation stays legible while the plus is punched into a check.
      for(let row=0;row<7;row++){
        const seam=dot(134,7+row*7,dark);
        draw.push(({hover,press,saved})=>seam(1.37+.46*press,.52+.35*saved,-hover*3*(1-saved)));
      }
      for(let y=0;y<7;y++)for(let x=0;x<7;x++){
        const plus=(x===3&&y>=1&&y<=5)||(y===3&&x>=1&&x<=5);
        const tick=stamp[y][x]==='#';
        const a=dot(148.5+x*4.55,14.35+y*4.55,dark);
        const b=dot(148.5+x*4.55,14.35+y*4.55,paper);
        draw.push(({hover,press,saved})=>{
          const advance=smooth(hover*1.65-(6-x)*.1);
          const punched=smooth(saved*2.2-.18*x);
          const shift=-4*hover*(1-saved)+press*(3-x)*.36;
          const dy=press*(3-y)*.38;
          const ring=(Math.abs(x-3)+Math.abs(y-3)===3)?advance:0;
          a(plus?1.98:mix(.9,1.83,ring),mix(plus?1:.29,.75,ring)*(1-punched),shift,dy);
          b(tick?2:.8,(tick?1:.42)*punched,shift,dy);
        });
      }
    }
    const values={hover:0,press:0,saved:0,px:0,py:0};
    const transitions=new Map();
    let frame=0,over=false,focus=false;
    function render(){for(const paint of draw)paint(values)}
    function tick(now){
      frame=0;
      for(const [k,{from,to,start,duration}] of transitions){
        const t=clamp((now-start)/duration);
        values[k]=mix(from,to,k==='saved'||k==='hover'?smooth(t):1-(1-t)**3);
        if(t>=1)transitions.delete(k);
      }
      render();
      if(transitions.size)frame=requestAnimationFrame(tick);
    }
    function set(k,to,duration){
      if(pref.matches){
        values[k]=k==='saved'?to:0;
        render();return;
      }
      if((transitions.get(k)?.to??values[k])===to)return;
      transitions.set(k,{from:values[k],to,start:performance.now(),duration});
      if(!frame)frame=requestAnimationFrame(tick);
    }
    function aim(e){
      if(mode!=='magnet'||pref.matches)return;
      const r=button.getBoundingClientRect();
      set('px',2*clamp((e.clientX-r.left)/r.width)-1,115);
      set('py',2*clamp((e.clientY-r.top)/r.height)-1,115);
    }
    const hover=()=>set('hover',Number(over||focus),over||focus?460:220);
    const down=()=>set('press',1,90);
    const up=()=>set('press',0,185);
    button.onpointerenter=e=>{over=true;aim(e);hover()};
    button.onpointermove=aim;
    button.onpointerdown=down;
    button.onpointerup=up;
    button.onpointerleave=button.onpointercancel=()=>{over=false;up();hover()};
    button.onfocus=()=>{focus=button.matches(':focus-visible');if(!over){set('px',0,90);set('py',0,90)}hover()};
    button.onblur=()=>{focus=false;up();hover()};
    button.onkeydown=e=>{if([' ','Enter'].includes(e.key)){if(e.repeat)e.preventDefault();else down()}};
    button.onkeyup=up;
    button.onclick=()=>{
      const saved=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(saved));
      label.textContent=saved?'Saved':'Save view';
      set('saved',Number(saved),saved?520:315);
    };
    pref.addEventListener('change',()=>{
      cancelAnimationFrame(frame);frame=0;transitions.clear();
      Object.assign(values,{hover:0,press:0,saved:Number(button.getAttribute('aria-pressed')==='true'),px:0,py:0});
      render();
    });
    render();
  }
  document.querySelectorAll('[data-pixel]').forEach(mount);
}
