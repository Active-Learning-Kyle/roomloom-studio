import { build } from 'esbuild'
import { mkdir,copyFile,readFile } from 'node:fs/promises'
await mkdir('docs/opening-c',{recursive:true})
await copyFile('src/opening-c-preview.html','docs/opening-c/index.html')
await copyFile('src/opening-c-preview.css','docs/opening-c/preview.css')
// Only this design preview lengthens the opening hold and flight. The production
// module and existing deployed studio bundle remain unchanged.
await build({entryPoints:['src/opening-c-preview.js'],bundle:true,minify:true,format:'iife',
 outfile:'docs/opening-c/preview.js',target:'es2020',legalComments:'inline',
 plugins:[{name:'opening-c-pacing',setup(build){
  build.onLoad({filter:/[/\\]intro-camera\.js$/},async args=>{
   let source=await readFile(args.path,'utf8')
   const pacing=[['INTRO_DURATION = 3200','INTRO_DURATION = 4500'],['if (p <= .58)','if (p <= .65)'],['smooth((p-.20)/.38)','smooth((p-.36)/.29)'],['smooth((p-.58)/.42)','smooth((p-.65)/.35)']]
   for(const [from,to] of pacing){if(!source.includes(from))throw Error('Opening camera pacing changed: '+from);source=source.replace(from,to)}
   return {contents:source,loader:'js'}
  })
 }}]})
