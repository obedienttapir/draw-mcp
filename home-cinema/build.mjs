// Bundle the planner and its textures into one HTML document for offline use.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { zipSync } from 'three/addons/libs/fflate.module.js';
import { RectAreaLightTexturesLib } from 'three/addons/lights/RectAreaLightTexturesLib.js';

const root = dirname(fileURLToPath(import.meta.url));
const src = p => readFileSync(join(root, 'src', p), 'utf8');
const js = readdirSync(join(root, 'src/js')).filter(f => f.endsWith('.js')).sort()
  .map(f => '// '+f+'\n'+src('js/' + f)).join('\n');

// Avoid shipping the full-size lookup tables twice on mobile.
RectAreaLightTexturesLib.init();
const half = Buffer.concat([RectAreaLightTexturesLib.LTC_HALF_1, RectAreaLightTexturesLib.LTC_HALF_2]
  .map(tex => Buffer.from(tex.image.data.buffer))).toString('base64');
const license = readFileSync(join(root,'node_modules/three/LICENSE'),'utf8');
const {outputFiles} = await build({
  stdin: { contents: js.replace('__HALF_TABLES__',half), resolveDir: root },
  footer: { js:'/*! '+license+' */' },
  bundle: true, write: false, minify: true, format:'iife', platform:'browser',
});
const head = `<title>Basement Planner</title>
<meta name="description" content="Offline 3D basement planner with seven rooms, editable furniture and walk-through views.">
<style>
${src('styles.css')}</style>`;
let html = src('body.html');
for(const shape of ['wide','tall']){
  const preview = readFileSync(join(root,'src/previews',shape+'.webp')).toString('base64');
  html=html.replace('__'+shape.toUpperCase()+'__', preview);
}
// Trim incidental whitespace inside three.js shader source.
const script=outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/^[ \t]+/gm,indent=>indent.replaceAll('\t','  '));
const body = html + '<script type="module">\n' + script + '\n</script>';
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${head}
</head>
<body>
${body}</body></html>`;
writeFileSync(join(root,'index.html'),page);
// A deterministic, one-file fallback for devices that send downloaded HTML to a viewer.
writeFileSync(join(root,'Basement-Planner.zip'),zipSync({'index.html':Buffer.from(page)},
  {level:9,mtime:new Date(2000,0,1)}));
console.log('Offline planner built ('+Buffer.byteLength(page)+' bytes)');
if(process.argv.includes('--fragment')){
  mkdirSync(join(root,'dist'), {recursive:true});
  writeFileSync(join(root,'dist/artifact.html'),head+'\n'+body);
}
