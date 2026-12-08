// Pipe the resulting JSON into the agent or tooling of your choice.
import {readFileSync} from 'node:fs';
const stories=JSON.parse(readFileSync(new URL('../stories.json',import.meta.url)));
const charts=JSON.parse(readFileSync(new URL('../charts.json',import.meta.url)));
const args=process.argv.slice(2);
const fields=['id','style','story','group','cadence','binding'];
if(args.includes('--help')){
  console.log('node scripts/find.mjs [--charts] [--id ID] [--style 3D|Flat] [--story Paths|Counts|Places|Scenes] [--group TOPIC] [--cadence "On change"|Once|Loop|Still] [--binding data|study] [--full]');
  process.exit(0);
}
const full=args.includes('--charts')||args.includes('--full')||args.includes('--id');
let results=args.includes('--charts')?charts:args.includes('--id')?[...stories,...charts]:stories;
while(args.length){
  const flag=args.shift();
  if(flag==='--full'||flag==='--charts')continue;
  const key=flag.slice(2),value=args.shift();
  if(!flag.startsWith('--')||!fields.includes(key)||!value)throw new Error('Unknown or incomplete filter. Try --help');
  results=results.filter(c=>c[key].toLowerCase()===value.toLowerCase());
}
console.log(JSON.stringify(full?results:results.map(({id,question,style,story,cadence,binding,source})=>
  ({id,question,style,story,cadence,binding,source})),null,2));
