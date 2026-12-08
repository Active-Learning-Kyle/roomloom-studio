import {build} from 'esbuild'
await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',outfile:'../docs/cozy-room-demo/app.js',target:'es2020',legalComments:'inline'})
