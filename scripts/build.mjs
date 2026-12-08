import {Script} from 'node:vm';
import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {root,read,assemble,catalog as cards,tokens as t,styles as css,page,controls} from './art.mjs';
import assert from 'node:assert/strict';
const check=process.argv.includes('--check');
function emit(file,body){
  const destination=resolve(root,file);
  if(check) assert.ok(read(file)===body,file+' is stale. Run npm run build.');
  else {mkdirSync(dirname(destination),{recursive:true});writeFileSync(destination,body)}
}
const js=assemble(cards);
const pace=[read('src/pace-model.js'),read('src/booking-pace.js')].join('\n');
const paceJs='const tokens='+JSON.stringify(t)+';\n'+pace;
const paceTypes=read('src/pace-types.d.ts');
const paceCss=read('src/pace.css');
emit('dist/booking-pace.js',paceJs+'\nexport { mountBookingPace, readBookingPace };\n');
emit('dist/booking-pace.d.ts',paceTypes);
emit('examples/pace/index.html',page([paceJs,controls].join('\n'),
  read('src/pace-starter.html'),read('src/pace-starter.js'),paceCss));
const iconNames=new Script(read('src/lucide.js')+'\nObject.keys(iconPaths)').runInNewContext();
emit('dist/chunky.css',css+paceCss);
emit('dist/index.js',js+'\n'+pace+'\nexport { catalog as stories, mountStory, readStory, trackSelection, enhancePicker, icon, mountBookingPace, readBookingPace };\n');
emit('examples/gallery/index.html',page(js,read('src/gallery/shell.html'),read('src/gallery/gallery.js')));
emit('examples/starter/index.html',page(js,read('src/starter.html'),read('src/starter.js')));
const lab=file=>read('src/foundations/'+file);
const parts=['pickers','buttons','dashboard','inspection','status','states','compare','charts','grids','grid-difference','grid-calendar'];
let foundationShell=lab('shell.html');
for(const part of parts)foundationShell=foundationShell.replace('<!-- '+part+' -->',()=>lab(part+'.html'));
const labCss=['style','buttons','dashboard','inspection','status','states','compare','charts','grids','grid-difference','grid-calendar'].map(name=>lab(name+'.css')).join('\n');
const demos=[
  'const venueShows='+JSON.stringify(JSON.parse(lab('venue-sample.json')))+';',
  read('src/art/land.js'),lab('atlas-art.js'),pace,lab('arrival-heat.js'),
  ...['demo',...parts].map(name=>lab(name+'.js'))
].join('\n');
emit('examples/foundations/index.html',page(
  ['const tokens='+JSON.stringify(t)+';',controls].join('\n'),
  foundationShell.replace('/* LOCAL */',()=>labCss),demos,paceCss));
const data=cards.filter(c=>c.binding==='data');
const fields=c=>Object.entries(c.samples[0].data).map(([name,x])=>JSON.stringify(name)+': '+typeof x).join('; ');
emit('dist/index.d.ts',`// Generated from stories.json and src/pace-types.d.ts
${paceTypes}
export type StoryId = ${cards.map(c=>JSON.stringify(c.id)).join(' | ')};
export interface Inputs {
${data.map(c=>'  '+JSON.stringify(c.id)+': { '+fields(c)+' };').join('\n')}
}
export type Sample = 0 | 1 | 2;
export type Options<K extends StoryId> = {sample?: Sample; data?: never} | (K extends keyof Inputs ? {data: Inputs[K]; sample?: never} : never);
export interface Reading {title: string; value: string; detail: string}
export interface Story {
  id: StoryId; group: string; title: string; form: string; question: string;
  meaning: string; needs: string; limit: string; start: Sample; dark: boolean;
  style: '3D'|'Flat'; story: 'Counts'|'Places'|'Scenes'|'Paths'; cadence: 'Loop'|'Once'|'On change'|'Still';
  action: string; source: string; binding: 'data'|'study';
  samples: ReadonlyArray<{label: string; value: string; detail: string; data?: Inputs[keyof Inputs]}>;
}
export type IconName = ${iconNames.map(k=>JSON.stringify(k)).join(' | ')};
export function icon(name: IconName, size?: 16|18|20): string;
export function enhancePicker(select: HTMLSelectElement): () => void;
export function trackSelection(group: HTMLElement): () => void;
export const stories: readonly Story[];
export function readStory<K extends keyof Inputs>(id: K, data: Inputs[K]): Reading;
export function mountStory<K extends StoryId>(host: HTMLElement, id: K, options?: Options<K>): {
  update(options: Options<K>): void; destroy(): void;
};
`);
console.log((check?'Verified ':'Built ')+cards.length+' stories and '+data.length+' data bindings plus Booking Pace.');

// The compact agent-facing design brief is a projection of the DTCG source.
const lines=['---','version: alpha','name: Chunky Pixel','description: Dashboard stories in whole dots and projected 3D.','colors:'];
for(const key of ['page','paper','ink','sub','line','accent','focus'])lines.push('  '+key+': "'+t['color.'+key]+'"');
for(const key of ['paper','ink','sub'])lines.push('  night-'+key+': "'+t['night.'+key]+'"');
lines.push('typography:');
for(const name of ['heading','title','section','label','body','control','reading','caption']){
  lines.push('  '+name+':','    fontFamily: '+JSON.stringify(t['type.family'].split(',')[0].replaceAll('"','')),
    '    fontSize: '+t['type.'+name],'    fontWeight: '+t['type.'+(['body','caption'].includes(name)?'regular':'medium')]);
}
lines.push('rounded:','  card: '+t['card.radius'],'  control: '+t['control.radius'],'  dialog: '+t['dialog.radius'],
  'spacing:','  gutter: '+t['layout.gap'],'  inset: '+t['card.inset'],'  pitch: '+t['chart.pitch'],'motion:');
for(const name of ['press','feedback','hover','select','dialog','exit'])lines.push('  '+name+':','    duration: '+t['motion.'+name],'    timingFunction: "'+t['motion.ease']+'"');
lines.push('components:', '  primary-button:', '    backgroundColor: "{colors.ink}"', '    textColor: "{colors.paper}"', '    rounded: "{rounded.control}"', '    padding: "'+t['space.8']+' '+t['control.inset']+'"', '  story-card:', '    backgroundColor: "{colors.paper}"', '    textColor: "{colors.ink}"',
  '    rounded: "{rounded.card}"','    padding: "{spacing.inset}"','---','');
emit('DESIGN.md',lines.join('\n')+'\n'+read('src/design.md'));
