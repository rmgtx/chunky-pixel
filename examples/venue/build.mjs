import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const bundle = await build({
  entryPoints:['src/main.tsx'], bundle:true, write:false, platform:'browser',
  minify:true, jsx:'automatic', define:{'process.env.NODE_ENV':'"production"'},
  legalComments:'none'
});
const js=bundle.outputFiles[0].text.replaceAll('</script','<\\/script');
const tokens=await readFile('../../tokens/chunky.css','utf8');
const segments=await readFile('../../src/segments.js','utf8');
const ui=await readFile('../../src/ui.css','utf8')+await readFile('../../src/pace.css','utf8');
const picker=(await Promise.all(['lucide','icons','picker'].map(name=>readFile('../../src/'+name+'.js','utf8')))).join('\n');
const pickerCSS=await readFile('../../src/picker.css','utf8');
const sheets=['studio','bookings','audience','performance','arrival-story'];
const css=(await Promise.all(sheets.map(name=>readFile('src/studio/'+name+'.css','utf8')))).join('\n');
const notices=(await Promise.all(['react','react-dom','scheduler','lucide-react'].map(async name=>
  name+'\n'+(await readFile('node_modules/'+name+'/LICENSE','utf8')).trim()))).join('\n\n');
const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'">
<title>Ticket Desk · Fictional data</title><style>${tokens}
${css}
${ui}
${pickerCSS}</style>
</head><body><div id="root"></div><script>(()=>{
${segments}
${picker}
${js}
})();</script>
<!-- Third-party notices
${notices}
-->
</body></html>
`;
for (const [file,content] of [['index.html',html],['THIRD-PARTY.txt',notices+'\n']]) {
  if(process.argv.includes('--check')) {
    if(await readFile(file,'utf8')!==content) throw new Error('Rebuild '+file+' with npm run build');
  }else await writeFile(file,content);
}
