// The application owns the operation, label and accessible state. The field
// acknowledges its result without guessing from a click or running a timer.
const actionShapes={
  bookmark:['.#####.','.#+++#.','.#+++#.','.#+++#.','.#+#+#.','.##.##.','.#...#.'],
  copy:['#####..','#...#..','#.#####','#.#+++#','###+++#','..#+++#','..#####'],
  download:['...#...','...#...','.#+#+#.','..###..','...#...','#+++++#','#######']
};
const actionCheck=['......#','.....##','....##.','#..##..','####...','.##....','.......'];
function mountPixelAction(button,kind){
  if(!Object.hasOwn(actionShapes,kind))throw new RangeError('Unknown pixel action');
  if(button.querySelector('.cp-pixel-mark'))throw new Error('Pixel action already mounted');
  const field=document.createElementNS('http://www.w3.org/2000/svg','svg');
  field.setAttribute('viewBox','0 0 32 32');
  field.setAttribute('class','cp-pixel-mark');
  field.setAttribute('aria-hidden','true');
  field.setAttribute('focusable','false');
  actionShapes[kind].forEach((line,y)=>[...line].forEach((cell,x)=>{
    const dot=document.createElementNS(field.namespaceURI,'circle');
    dot.setAttribute('cx',String(2.35+x*4.55));
    dot.setAttribute('cy',String(2.35+y*4.55));
    dot.setAttribute('r','1.95');
    if(cell==='#')dot.classList.add('cp-line');
    if(cell==='+')dot.classList.add('cp-fill');
    if(actionCheck[y][x]==='#')dot.classList.add('cp-tick');
    dot.style.setProperty('--intent',(kind==='copy'?x:y)*27+'ms');
    dot.style.setProperty('--confirm',x*29+'ms');
    field.append(dot);
  }));
  button.prepend(field);
  button.dataset.cpAction='idle';
  return {
    setState(state){
      if(!['idle','pending','success','error'].includes(state))throw new RangeError('Unknown action state');
      if(field.parentNode===button)button.dataset.cpAction=state;
    },
    destroy(){if(field.parentNode===button){field.remove();delete button.dataset.cpAction}}
  };
}
