import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BRAND_BILINGUAL,productName,productTitle,displayRelease } from '../src/brand.js'
import { MUSIC_ASSET_VERSION } from '../src/cozy-music.js'
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')
test('one approved bilingual product identity and a truthful version label',()=>{
 assert.equal(BRAND_BILINGUAL,'窩居 · Cozy Room')
 assert.equal(productName('zh'),'窩居')
 assert.equal(productName('en'),'Cozy Room')
 assert.equal(productTitle('zh'),'窩居 · Cozy Room')
 assert.equal(productTitle('en'),'Cozy Room')
 assert.equal(displayRelease('18.5-detail26-r18'),'V18.5 · Detail 26.18')
 assert.equal(displayRelease('1.21.0'),'V1.21.0')
})
test('public page metadata and generated release assets use the canonical brand and version',()=>{
 for(const page of ['docs/index.html','docs/latest/index.html','docs/cozy-model-preview/index.html','docs/cozy-preview/index.html','docs/opening-build/index.html','docs/opening-c/index.html','docs/ui-preview.html']){
  const html=read(page)
  assert.doesNotMatch(html,/Roomloom/)
  assert.match(html,/<title>[^<]*Cozy Room/)
 }
 const home=read('docs/cozy-model-preview/index.html')
 assert.match(home,/name="roomloom-release" content="18\.5-detail26-r18-unified"/)
 assert.match(home,/name="apple-mobile-web-app-title" content="Cozy Room"/)
 assert.match(home,/editor-detail26-r18-unified\.js\?v=18\.5-detail26-r18-unified/)
 assert.equal(MUSIC_ASSET_VERSION,'18.5-detail26-r18-unified')
 assert.match(read('docs/cozy-model-preview/sw.js'),/VERSION="18\.5-detail26-r18-unified"/)
})
test('new exported filenames use the public brand while old data formats remain accepted',()=>{
 const app=read('src/app.js')
 assert.match(app,/format: 'roomloom', version: 1/)
 assert.match(app,/b\.format !== 'roomloom'/)
 assert.match(app,/\.cozy-room\.json/)
 assert.match(app,/const prefix = 'roomloom\.v1\.'/)
 assert.match(read('src/cozy-storage.js'),/cozy\.preview\.v1\./)
})

test('the music bootstrap runs in the loading HTML before the model and editor scripts',()=>{
 const html=read('docs/cozy-model-preview/index.html')
 const boot=html.indexOf('<script data-cozy-music-bootstrap>')
 assert.ok(boot>html.indexOf('id="cozyWelcome"'))
 assert.ok(boot<html.indexOf('src="boot-detail26-r18-unified.js?v=18.5-detail26-r18-unified"'))
 assert.ok(boot<html.indexOf('src="editor-detail26-r18-unified.js?v=18.5-detail26-r18-unified"'))
 const script=read('src/cozy-music.js')
 assert.match(script,/if\(window\.cozyMusicRuntime\)/)
 assert.match(script,/Piano Theme/);assert.match(script,/cozy-room-piano-slow-loop/)
})
