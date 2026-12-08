import {build} from 'esbuild'
await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',outfile:'../docs/cozy-room-demo/app-detail26-r2.js',target:'es2020',legalComments:'inline'})
