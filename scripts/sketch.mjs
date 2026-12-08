// Keep experiments outside the published catalog until someone chooses a design.
import {mkdirSync, existsSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {assemble,catalog,page,root} from './art.mjs';

const [id,...extra]=process.argv.slice(2);
if(!id||!/^[a-z][a-z0-9-]*$/.test(id)||extra.length)
  throw new Error('Usage: npm run sketch -- new-story-id');
if(catalog.some(card=>card.id===id))throw new Error('Choose a new ID. Existing story: '+id);
if(existsSync(resolve(root,'src/art',id+'.js')))throw new Error('Choose a new ID. Existing renderer file: '+id);
const dir=resolve(root,'.sketches',id);
mkdirSync(dir,{recursive:true});
const path=file=>resolve(dir,file);
function seed(file,text){
  if(!existsSync(path(file)))writeFileSync(path(file),text,{flag:'wx'});
}
seed('story.json',JSON.stringify({
  id,group:'Signals',title:'Your reading',form:'Your subject',question:'What should a reader learn?',
  meaning:'What does one mark mean?',needs:'Which inputs make the answer true?',limit:'When is another view clearer?',
  start:0,dark:false,style:'Flat',story:'Scenes',cadence:'Still',action:'Why does this frame hold?',
  source:'src/art/'+id+'.js',binding:'study',
  samples:['A','B','C'].map(label=>({label,value:'—',detail:'Example '+label}))
},null,2)+'\n');
seed('art.js',`// The host provides the canvas, a visible caption and the animation clock.
// See docs/dot-alignment.md. Make the top of a stack its last filled slot.
// Preserve breathing room around exact points at the largest animated radius.
// Replace this empty field with your own composition. t < 0 is the settled pose.
art["${id}"] = (ctx, t, index, previous, data, prior) => {
  backdrop(ctx);
};
`);
const card=JSON.parse(readFileSync(path('story.json'),'utf8'));
if(card.id!==id||card.source!=='src/art/'+id+'.js')throw new Error('Keep the generated id and source path.');
if(card.binding!=='study')throw new Error('Sketch with fictional samples. Implement real data in src/runtime.js when integrating.');
const js=assemble([card],readFileSync(path('art.js'),'utf8'));
const layout=`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chunky Pixel · Sketch</title>
<style>/* TOKENS */
body{background:var(--cp-color-page);color:var(--cp-color-ink);font:16px/1.5 var(--cp-type-family);margin:0}
main{width:min(1176px,92%);margin:4vh auto}h1{font-size:clamp(28px,4vw,48px);letter-spacing:-.05em;font-weight:500;margin:0}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:var(--cp-layout-gap);margin:24px 0}
p{max-width:68ch;color:var(--cp-color-sub)}button{background:var(--cp-color-paper);color:inherit;font:inherit;cursor:pointer;border:0;border-radius:12px;padding:8px 16px;margin:0 6px 8px 0}
[aria-pressed=true]{background:var(--cp-color-ink);color:var(--cp-color-paper)}
button:focus-visible{outline:3px solid var(--cp-color-focus)}
</style><main><h1></h1><p></p><div role="group" aria-label="Choose a reading"></div>
<section><div></div><div></div><div></div></section><p></p></main><script>/* CONTENT */</script></html>`;
const entry=`
const item=catalog[0],slots=document.querySelectorAll('section div');
document.querySelector('h1').textContent=item.question;
document.querySelector('p').textContent='Left to right or top to bottom — current behavior, settled frame, phone width (280 px maximum).';
document.querySelector('p:last-child').textContent=item.action;
const running=mountStory(slots[0],item.id);
const frame=slots[0].firstElementChild.cloneNode(true);
slots[1].append(frame);
frame.querySelector('canvas').getContext('2d').scale(2.5,2.5);
slots[2].style.maxWidth='280px';
const narrow=mountStory(slots[2],item.id);
let selected=item.start;
function render(index){
  if(selected!==index)for(const handle of [running,narrow])handle.update({sample:index});
  selected=index;
  const figure=slots[1].firstElementChild;
  figure.querySelector('strong').textContent=item.samples[index].value;
  figure.querySelector('small').textContent=item.samples[index].detail;
  paint(figure.querySelector('canvas').getContext('2d'),item,-1,index,null);
  document.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
}
item.samples.forEach(({label},i)=>{
  const button=document.createElement('button');button.textContent=label;
  button.onclick=()=>render(i);document.querySelector('[role=group]').append(button);
});
render(item.start);`;
writeFileSync(path('index.html'),page(js,layout,entry));
console.log('Open .sketches/'+id+'/index.html. Edit art.js and story.json beside it, then repeat this command.');
