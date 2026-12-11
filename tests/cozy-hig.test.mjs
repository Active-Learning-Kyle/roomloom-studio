import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('the approved design is compiled into the actual private editor, not a static mockup',()=>{
 const html=read('docs/cozy-model-preview/index.html'),css=read('docs/cozy-model-preview/welcome-detail26-r18-unified.css')
 assert.match(html,/data-design="hig"/)
 for(const id of ['enterHome','cozyTutorialEntry','liveProgress','higEntryLead','higEntryStatus','walkNav','inspector','draftBar'])assert.equal(html.match(new RegExp('id="'+id+'"','g')).length,1)
 assert.match(css,/cozy-hig|Detail 25/)
 assert.match(read('src/cozy-hig.css'),/#tutorialNext|tutorialNav/)
 assert.match(css,/#careBirthHint/)
 assert.match(html,/style-detail26-r18-unified\.css\?v=18\.5-detail26-r18-unified/)
})
test('all settings actions remain reachable and closing the settings modal uses a labelled action',()=>{
 const build=read('tools/build-cozy-preview.mjs'),app=read('src/app.js')
 for(const label of ['遊戲體驗','操作與個人化','方案與資料','快速操作'])assert.ok(build.includes(label))
 assert.match(build,/list\.filter\(b=>!reserved\.has\(b\)\)/)
 assert.match(app,/setAttribute\('aria-label',title==='设置'/)
 assert.match(build,/entrance:introPreference\(\)/)
 assert.match(read('src/cozy-welcome.js'),/instant:!entrance/)
 assert.match(read('tools/cozy-showcase-adapter.mjs'),/if\(instant\)clock=duration/)
})
test('private HIG update retains stable local plan, habitat, music and data format keys',()=>{
 assert.match(read('tools/build-cozy-preview.mjs'),/cozy\.detailPreview5\./)
 assert.match(read('src/app.js'),/const prefix = 'roomloom\.v1\.'/)
 assert.match(read('src/hamster-care.js'),/cozy\.habitat\.care\.v1/)
 assert.match(read('src/cozy-music.js'),/cozy\.detailPreview5\.music\.v1/)
})
test('opt-in reduced motion keeps the default entrance, respects the device, and persists only user choice',async()=>{
 const {COZY_MOTION_KEY,motionPreference,setMotionPreference}=await import('../src/cozy-motion.js')
 const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
 assert.equal(motionPreference(s),false);assert.equal(m.size,0)
 setMotionPreference(true,s);assert.equal(motionPreference(s),true);assert.equal(m.get(COZY_MOTION_KEY),'1')
 setMotionPreference(false,s);assert.equal(motionPreference(s),false)
 assert.match(read('src/cozy-welcome.js'),/instant:!entrance\|\|reduced/)
})
test('a short portrait stage still chooses the portrait camera by device orientation',async()=>{
 const {buildShowcaseTimeline,poseAngles}=await import('../src/cozy-showcase.js')
 const {sample}=await import('../src/layout.js')
 const doc=sample(JSON.parse(read('docs/home.json')))
 const seq=['bed','closet','living','bath','kitchen'],counts=Object.fromEntries(seq.map(x=>[x,10]))
 const p=buildShowcaseTimeline(doc.rooms,1.05,seq,counts,null,true).whole
 assert.ok(Math.abs(poseAngles(p).azimuth-.60)<.001)
})
test('touch selection allows a slightly longer double gesture without accepting a different object',async()=>{
 const {tapIntent}=await import('../src/gesture-intent.js')
 const prev=tapIntent(null,'table','',10,10,100).next
 assert.equal(tapIntent(prev,'table','',11,10,720,680).intent,'edit')
 assert.equal(tapIntent(prev,'rug','',11,10,720,680).intent,'interact')
 assert.equal(tapIntent(prev,'table','',11,10,720).intent,'interact')
})

test('both welcome entry text labels are centered independently of their icons',()=>{
 const css=read('src/cozy-hig.css'),rule=css.match(/html\[data-design=hig\] body\.cozyWelcome #enterHome\{([^}]+)\}/)?.[1]
 assert.ok(rule);assert.match(rule,/justify-content:center/);assert.match(rule,/padding-inline:42px/);assert.doesNotMatch(rule,/flex-start/)
 assert.match(css,/#cozyTutorialEntry\{[^}]*grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\)/);assert.match(css,/#cozyTutorialEntry span\{grid-column:2;justify-self:center/);assert.match(read('src/cozy-detail-progress.css'),/#enterHome svg\{position:absolute;right:15px/)
})
