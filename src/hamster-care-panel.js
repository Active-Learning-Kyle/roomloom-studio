import {cacheTerrain,cancelTerrain} from './hamster-detailed/soil-cache.js'
import * as T from 'three'
import {CATALOG,MODULES,customLayout,hasFeature,hasTerrace,modulePoint,customTunnel,turnIndex} from './hamster-catalog.js'
import {snackModel} from './hamster-snacks.js'
import {hamsterPortraitModel} from './hamster-sculpt.js'
import {COATS,BREEDS,FURS,VARIETIES,LOOK_GROUPS,appearanceOf,appearanceKey,coatSpec,breedSpec,furSpec} from './hamster-appearance.js'
import {catalogSlots,HABITAT_THEMES,fixedTheme,MAX_BREEDING_RESIDENTS} from './hamster-care.js'
import {buildCatalogSample,buildThemeSample} from './hamster-catalog-models.js'
import {lifeStage,SUPPLIES,MAX_RESIDENTS,SPEEDS,copyLayout,supplyPosition,previewSupply,shortage,remainingCooldown,ADULT_DAY,MONTH_DAYS,snackReason,heldSnackReason,SNACK_COST} from './hamster-care.js'
import {remainingFor} from './hamster-clock.js'
import {lifePairReason,pairAdvice,inviteCoupleReason,reservedPups,pairSessionReason,pairCandidateReason} from './hamster-life.js'
const copy={
 '倉鼠小屋':'Hamster house','照料':'Care','佈置':'Arrange','住客':'Residents','食物':'Food','飲水':'Water','補充飼料':'Refill food','補水':'Refill water','餵一口':'Give a snack','繁衍 +1':'Welcome a baby +1','迎接住客':'Welcome a resident','遊戲日':'Game day','幼年':'Young','成年':'Adult','老年':'Senior','生命紀錄':'Life records','暫無紀錄':'No records yet','時間速度':'Time speed','舒緩':'Relaxed','標準':'Standard','快速':'Fast','僅觀察時累積遊戲時間；離開即暫停。':'Game time runs only here; it pauses when you leave.','食盆':'Food bowl','水瓶':'Water bottle','木質玩具':'Wooden toy','選用品後拖曳模型，或按箭頭移動。':'Select an accessory, then drag it or use the arrows.','管道、跑輪及平台固定，保持通道暢通。':'Tunnels, wheel and terraces stay fixed to keep routes clear.','向左':'Left','向右':'Right','已補充食物':'Food refilled','已加水':'Water refilled','已餵食':'Snack given','已迎接新住客':'New resident welcomed','已移動用品':'Accessory moved','已調整時間速度':'Time speed updated','最多 20 位小住客，現在已滿。':'All 20 resident places are occupied.','需要至少兩位成年住客。':'At least two adult residents are needed.','請等候繁衍冷卻結束。':'Please wait for the cooldown to end.','目前沒有安全空間，稍候再試。':'No safe space right now; try again shortly.','此位置會碰到其他用品或堵住通道。':'This position would collide or block a route.','已到可移動範圍邊緣。':'At the edge of the safe range.','小住客正在此處，稍候再移動。':'A resident is here; wait before moving.','先補充食物吧。':'Refill food first.','只在少於兩位住客時可以迎接成年新住客。':'Welcome an adult only when fewer than two residents remain.','已自動保存':'Saved locally','暫時無法保存':'Unable to save locally','虛擬遊戲，不代表實際飼養方式。':'Fictional game, not real pet-care advice.','選擇餵食對象':'Choose a resident','沒有住客':'No residents','天':'d','灰灰':'Gray','雪球':'Snowball','金豆':'Goldie','奶糖':'Cream','芝麻':'Sesame','灰豆':'Graybean','已到上限':'At capacity','冷卻':'Cooldown','可繁衍':'Ready','成年住客不足':'Need adults'
}
Object.assign(copy,{'尋找合適伴侶':'Find a compatible partner','已開始配對':'Pairing started','正在配對':'Getting to know each other','回小屋築巢':'Nesting in the little house','等待寶寶出生':'Waiting for the baby','自動配對':'Automatic pairing','手動配對':'Manual pairing','已調整配對設定':'Pairing preference updated','雄':'Male','雌':'Female','伴侶':'Partner','沒有伴侶':'No partner','需要異性且非直系／同胞的成年住客。':'A compatible unrelated adult pair is needed.','正在配對或築巢，請稍候。':'Pairing or nesting is already in progress.','輕點倉鼠讓牠轉頭或醒來。':'Tap a hamster to get its attention.','已注意到你':'Noticed you','邀請新住客':'Invite a resident','配對繁衍':'Pair & nest','新寶寶會在安全的地方出生。':'The baby arrives when there is a safe place.'})
Object.assign(copy,{'補給不足，請補充食水。':'Supplies are low — refill food and water.','缺少食水！住客需要照料，健康會逐步下降。':'Supplies empty! Residents need care; health will gradually decline.','正在恢復健康':'Recovering','健康':'Health','布置中暫停生命時間':'Life clock paused while arranging','地面俯視 · 選用品，拖曳或點綠色位置。':'Top-down floor · select an item, drag or tap a green spot.','綠色可放置；紅色代表碰撞或通道被擋。':'Green is valid; red means a collision or blocked route.','確認放置':'Confirm placement','取消':'Cancel','撤銷上次布置':'Undo last move','收納用品':'Store item','從收納取出：點選綠色位置':'From storage: tap a green spot','已收納':'Stored','預覽有效，可確認':'Valid preview — confirm to place','尚未修改位置':'No pending change','預覽無效，請換位置':'Invalid preview — choose another spot','已取消預覽':'Preview cancelled','已撤銷布置':'Move undone','收納中，先放回用品再補給。':'Item in storage — place it before refilling.','配對需要充足食水與健康的成年住客。':'Pairing needs healthy adults and sufficient supplies.','已召喚住客前往食盆':'Resident will head to the shared bowl','遊戲時間':'Active game time','因缺少補給':'Supply shortage','自然離世':'Natural lifespan','固定設施與管道不能移動':'Fixed rides and tunnels cannot be moved','缺食水':'Needs supplies','剩餘成長':'Growth left','餵食排隊中':'Snack requested','收納後不能使用這項補給，請放回地面。':'This supply cannot be used while stored. Place it back on the floor.'})
Object.assign(copy,{'倍率':'Speed','暫停中':'Paused','虛擬天':' game d','此胎':'Litter','已出生':'Arrived','正在迎接幼鼠':'Welcoming pups','較虛弱':'Needs extra care','個體冷卻':'Cooldown','可配對':'Available','待安全位置':'Waiting for a safe spot','每個遊戲日於 1× 約 20 秒；所有生命與食水共用時鐘。':'At 1×, one game day is about 20 seconds. Life and supplies share one clock.','30 虛擬天成年；每胎 1–2 隻，繁衍上限 20；雙親約 30 虛擬天冷卻。':'Adult at 30 game days; 1–2 pups per litter, limited by free places; both parents rest for 30 game days.','幼鼠健康較弱':'Young resident needs care','需救援':'Needs care now','因體弱與缺少補給':'Fragility and supply shortage'})
Object.assign(copy,{
'歡迎來到倉鼠小屋':'Welcome to the hamster house','從這裡開始':'Get started','輕點住客互動，拖動或雙指縮放探索小屋。':'Tap residents to interact; drag or pinch to explore.',
'照料食水、選擇住客餵食；布置可移動用品。':'Care for supplies and give snacks; arrange accessories on the floor.',
'住客頁可看年齡、健康和生命紀錄。':'See ages, health and life records in Residents.',
'時間目前已暫停，準備好再開始。':'Game time is paused until you are ready.','開始後可暫停時間或關閉自動配對。':'After starting, pause time or switch off automatic pairing.','開始觀察':'Start watching','玩法提示':'How to play','已暫停遊戲時間':'Game time paused','已繼續遊戲時間':'Game time resumed','暫停時間':'Pause time','繼續時間':'Resume time','已修復舊佈置的通道，其他用品盡量保留。':'An older layout was adjusted to keep routes clear.',
'前往布置取回':'Retrieve in Arrange','食盆或水瓶已收納，取回後才可使用。':'A supply is stored; retrieve it to use it.',
'已補滿，稍候再補。':'Already full or refilling.','正在補給':'Refilling','取消餵食':'Cancel snack','已取消餵食，沒有扣除食物。':'Snack cancelled; no food used.','餵食已排隊，抵達食盆才扣 5%。':'Snack queued; 5% food is used only on arrival.','暫停中，繼續後會前往食盆。':'Paused — the resident will go to the bowl when resumed.','餵食完成':'Snack given','健康恢復':'Health restored','餵食冷卻':'Snack cooldown','請等候這位住客的餵食冷卻。':'Wait for this resident’s snack cooldown.','目前已有一個餵食請求。':'A snack is already queued.','待食盆有安全位置再試。':'Try again when the bowl is accessible.','餵食未完成，請補給後重試。':'Snack not completed; refill and try again.','額外餵食抵達才扣 5%，食水充足可補少量健康。':'An extra snack costs 5% on arrival and can restore some health with water available.',
'取消本次配對':'Cancel pairing','配對已取消':'Pairing cancelled','本次配對結束':'Litter complete','已出生的幼鼠保留':'Arrived pups stay','沒有安全位置，已結束本次配對':'No safe spot; pairing ended','補給或健康不足，已結束本次配對':'Pairing ended due to care needs','短等待後可重試':'Short wait before retry','先補給，再邀請住客。':'Refill supplies before inviting residents.',
'空小屋：可以邀請新住客':'Empty house — invite a resident','空小屋：先補充食水，再邀請住客。':'Empty house — refill supplies, then invite residents.','等待幼鼠長大':'Waiting for young to grow','先照料健康':'Restore health first','同一家族，需新住客':'Related residents — invite a newcomer','無合適伴侶，可邀請新住客':'No compatible pair — invite a resident','達到繁衍上限，可送養住客騰出名額':'Full — places reopen after farewells','安全位置':'Safe spots','選擇下一個安全位置':'Next safe spot','暫無安全位置，返回觀察讓住客走開。':'No free spot; return to watching and let residents move.','已選安全位置，請確認。':'Safe spot selected; confirm to place.','有住客暫未找到安全位置':'Some residents are awaiting a safe position','已取消未確認的布置':'Unconfirmed placement cancelled','需要不屬於近親且性別相配的健康成年住客。':'Healthy, unrelated adults of opposite sex are needed.','現有住客需要先成長或恢復，或小屋已滿。':'Existing residents need to grow or recover, or the house is full.'})
Object.assign(copy,{
 '選中住客後，直接點地面，牠會依序走到紅色標記。':'Tap a resident or select from the list to see their status, guide play, or hold and watch.','布置時住客暫時休息；按完成佈置，牠們安全返回。':'Residents rest out of the way while you arrange; finish arranging to bring them back safely.','照料食水，或選兩位合適成年住客進行指定配對。':'Care for supplies, or choose two eligible adult residents to pair.','取消預覽':'Cancel preview','個體互動':'Resident interaction','目前選中的小住客':'Selected resident','選一隻小住客':'Choose a resident','輕聲呼喚':'Say hello','輕輕摸摸':'Gentle pet','小住客很放鬆':'Your resident is relaxed','捧起觀察':'Hold & watch','放回小屋':'Return to habitat','正在走向你…':'Coming over…','正在捧起／放回…':'Lifting / returning…','正在手上觀察':'Watching on your palm','取消捧起':'Cancel pickup','請稍等，讓牠休息一下。':'Give them a moment to rest.','先將住客放回小屋。':'Return the resident first.','選擇遊樂設施':'Choose a play area','旋轉花園':'Carousel garden','高架觀景台':'Raised lookout','沙地遊樂區':'Sand play area','引導遊玩':'Guide to play','正在前往遊樂區':'Going to the play area','跑開探索':'Scurrying away','走向手掌':'Walking to the hand','捧起觀察中':'Held in palm','指定配對':'Choose a pair','第一位住客':'First resident','第二位住客':'Second resident','選擇兩位不同住客。':'Choose two distinct residents.','需要一雄一雌。':'Choose one male and one female.','同一家族不可配對。':'Related residents cannot pair.','指定配對就緒':'Selected pair ready','隨機配對':'Random compatible pair','已選取':'Selected','取消選取':'Clear selection','布置時住客暫時休息，回到觀察會安全返回。':'Residents rest out of the way while arranging and return safely afterward.','完成佈置':'Finish arranging','返回觀察':'Return to watching','小住客暫時不在場內':'Residents are temporarily out of the way','設施有通道及坡道，住客會自行前往；也可引導遊玩。':'Residents explore the connected ramps and facilities, or you can guide them.'
})
Object.assign(copy,{'等牠安全走出設施…':'Waiting for a safe exit…','加飼料':'Refill food','加水':'Refill water','籠子':'Enclosure','全部住客共用食水':'Shared food and water','餵零食':'Give treat','跟隨觀察':'Follow resident'})
Object.assign(copy,{'邀請新夫婦':'Invite a couple','再邀請新夫婦':'Invite another couple','選擇兩位新住客':'Choose two new residents','各自挑選外觀，確認後兩位一起入住。':'Choose each look; both move in together after confirmation.','第一位 · 雄':'First · Male','第二位 · 雌':'Second · Female','品種風格':'Appearance family','毛色':'Coat colour','毛型':'Fur length','確認邀請兩位':'Invite both','已邀請兩位新住客':'Two new residents welcomed','已取消邀請，未新增住客':'Invitation cancelled; no residents added','點住客，認識牠，或選再邀請新夫婦。':'Tap a resident, or invite another couple.','幸福度':'Happiness','幸福度未達 70，先補給食水、讓牠們休息或溫柔互動。':'Happiness is below 70. Refill supplies, let them rest or interact gently.','邀請夫婦需要兩個空位（預留幼鼠亦計入容量）。':'A couple needs two free places (reserved pups count toward capacity).','請為兩位住客選好全部外觀。':'Choose all three appearance options for both residents.','自然繁衍':'Natural families','已補滿':'Full','稍候再試':'Try again shortly','零食冷卻中':'Treat cooldown','暫無安全落腳處，請先整理布置或等住客走開。':'No safe space yet. Clear an area or wait for residents to move.','已選取款式，請確認放置。':'Style selected — confirm to place.','預留幼鼠':'Reserved pups','可用名額':'Free places','請先選擇住客。':'Choose a resident first.','尚未發現可配對住客，請邀請新夫婦或等待成長。':'No eligible pair yet. Invite a couple or wait for growth.'})
const reasonCopy={paused:'已暫停遊戲時間',filled:'已補滿，稍候再補。',resident:'沒有住客','snack-pending':'目前已有一個餵食請求。','snack-cooldown':'請等候這位住客的餵食冷卻。',care:'配對需要充足食水與健康的成年住客。',stored:'收納中，先放回用品再補給。',partners:'需要不屬於近親且性別相配的健康成年住客。',nesting:'正在配對或築巢，請稍候。',full:'最多 20 位小住客，現在已滿。',adults:'需要至少兩位成年住客。',cooldown:'請等候繁衍冷卻結束。',space:'目前沒有安全空間，稍候再試。',blocked:'此位置會碰到其他用品或堵住通道。',edge:'已到可移動範圍邊緣。',occupied:'小住客正在此處，稍候再移動。',food:'先補充食物吧。',adopt:'現有住客需要先成長或恢復，或小屋已滿。'}
Object.assign(reasonCopy,{'select-pair':'選擇兩位不同住客。','same-sex':'需要一雄一雌。',family:'同一家族不可配對。','gentle-wait':'請稍等，讓牠休息一下。',holding:'先將住客放回小屋。'})
Object.assign(copy,{'送往新家':'Send to a new home','選擇送養住客':'Choose residents to rehome','確認送養':'Confirm rehoming','取消送養':'Cancel','送養完成':'Rehomed','已送往虛擬新家':'Moved to a virtual new home','已選擇':'Selected','選擇至少一位住客。':'Choose at least one resident.','住客目前在互動或設施中，請稍候再試。':'A resident is busy; try again when they are back on the floor.','繁衍上限已達 20，送養後可恢復。':'Breeding limit reached (20); rehome residents to resume.','這一胎已預留名額，完成後可再邀請。':'Places are reserved for this litter; invite more after it finishes.','固定套裝不可逐件編輯，切換自定義即可。':'Fixed themes cannot be edited; choose Custom to arrange.','輕輕陪伴':'Gentle company','摸摸牠':'Pet gently','地下洞道':'Underground tunnels','乾沙浴':'Dry sand bath','泳池漂浮':'Pool float','跑輪':'Running wheel','旋轉 90°':'Rotate 90°','已切換主題':'Theme changed'})
Object.assign(reasonCopy,{'breeding-full':'繁衍上限已達 20，送養後可恢復。','invite-pending':'這一胎已預留名額，完成後可再邀請。','send-select':'選擇至少一位住客。','send-busy':'住客目前在互動或設施中，請稍候再試。','fixed-theme':'固定套裝不可逐件編輯，切換自定義即可。'})
const activityText={scurry:'跑開探索',pickup:'走向手掌',held:'捧起觀察中',carousel:'旋轉花園',bridge:'高架觀景台',sandpit:'沙地遊樂區',snack:'餵食排隊中',sleep:'睡覺',rest:'休息',eat:'吃東西',drink:'喝水',wheel:'跑輪',tube:'探索管道',play:'追逐玩耍',explore:'探索',courtship:'相互認識',nesting:'築巢',alert:'留意動靜',curious:'好奇',dispute:'小小爭執',terrace:'探索平台',hide:'躲藏'}
Object.assign(copy,{'睡覺':'Sleeping','休息':'Resting','吃東西':'Eating','喝水':'Drinking','跑輪':'Running','探索管道':'Exploring tunnels','追逐玩耍':'Playing chase','探索':'Exploring','相互認識':'Bonding','築巢':'Nesting','留意動靜':'Alert','好奇':'Curious','小小爭執':'Brief squabble','探索平台':'On a terrace','躲藏':'Hiding'})
Object.assign(activityText,{sniff:'嗅聞',wash:'洗臉',groom:'整理毛髮',dig:'刨地',wake:'剛睡醒',guide:'前往標記',collect:'收集食物',carry:'搬運食物',unload:'儲藏食物',steal:'取用存糧',lake:'泳池活動',return:'返回',burrow:'探索地道','supply-exit':'離開補給區'})
Object.assign(copy,{'嗅聞':'Sniffing','洗臉':'Washing','整理毛髮':'Grooming','刨地':'Digging','剛睡醒':'Waking up','前往標記':'Following route','收集食物':'Gathering','搬運食物':'Carrying food','儲藏食物':'Storing food','取用存糧':'Taking food','泳池活動':'At the pool','探索地道':'Exploring tunnels','離開補給區':'Leaving supplies'})
const thumbs=new Map();let thumbRenderer;
// Do not compile a second renderer or read back GPU pixels in an input handler.
// Common portraits and snacks come from the same avatar and camera, baked once.
const portraitAlbum=typeof window==='undefined'?Promise.resolve():fetch('./portraits20.json')
 .then(r=>r.ok?r.json():{}).then(data=>{for(const [key,url] of Object.entries(data))if(/^data:image\/webp;base64,/.test(url))thumbs.set(key,url)}).catch(()=>{})
const portraitJobs=new Map()
let paintingPortrait=false
function schedulePortrait(img,id,style){
 const profile=id==='resident'?appearanceOf(style):null
 const key=id+(profile?appearanceKey(profile):style)
 if(img.dataset.preview===key&&(img.hasAttribute('src')||portraitJobs.has(img)))return
 img.dataset.preview=key;portraitJobs.delete(img)
 if(thumbs.has(key)){img.src=thumbs.get(key);return}
 img.removeAttribute('src')
 portraitJobs.set(img,{id,style:profile||style,key})
 if(!paintingPortrait){paintingPortrait=true;portraitAlbum.then(nextPortrait)}
}
function nextPortrait(){
 if(!portraitJobs.size){paintingPortrait=false;return}
 requestAnimationFrame(()=>setTimeout(async()=>{
   try{
    for(const [img,{key,id,style}] of portraitJobs){
     portraitJobs.delete(img)
     if(!img.isConnected||img.dataset.preview!==key)continue
     if(thumbs.has(key)){img.src=thumbs.get(key);continue}
     const url=await thumbnail(id,style,true)
     if(img.isConnected&&img.dataset.preview===key&&url)img.src=url
     break
    }
   }finally{nextPortrait()}
 },0))
}
// Morph targets are displacements. A union of every possible pose can
// dwarf the animal in a small card. Measure only the visible neutral skin.
function portraitFrame(model,id){
 const box=new T.Box3()
 if(id==='resident'){
  const body=model.getObjectByName('New_awake_anatomical_continuous_target')
  if(body){model.updateWorldMatrix(true,true);return box.setFromObject(body,true)}
 }
 return box.setFromObject(model)
}
function thumbnail(id,style,defer=false){if(id==='theme'&&style==='custom')return './habitat-assets/theme-r36-custom.webp';if((id==='theme'&&['custom','legacy'].includes(style))||(Object.hasOwn(CATALOG,id)&&Number.isInteger(style)))return './habitat-assets/card-'+id+'-'+style+'.png';if(id==='theme'&&fixedTheme(style))return './habitat-assets/'+HABITAT_THEMES.find(theme=>theme.id===style).thumbnail;const profile=id==='resident'?appearanceOf(typeof style==='string'?{color:style}:style):null,key=id+(profile?appearanceKey(profile):style);if(thumbs.has(key))return thumbs.get(key);try{thumbRenderer??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});thumbRenderer.setSize(id==='resident'||id==='theme'?240:140,id==='resident'||id==='theme'?180:105);const scene=new T.Scene();scene.background=new T.Color('#eee5d7');scene.add(new T.HemisphereLight('#fff9ed','#917b67',2.6));let sun=new T.DirectionalLight('#fff1db',2.4);sun.position.set(-1,2,1);scene.add(sun);const model=id==='snack'?snackModel(style,true):id==='resident'?hamsterPortraitModel(profile):id==='theme'?buildThemeSample(style):buildCatalogSample(id,style);scene.add(model);const displayed=id==='resident'?(model.children.find(o=>o.visible&&o.name.startsWith('hamster-pose-'))||model):model,b=portraitFrame(displayed,id),c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3()),r=Math.max(sz.x,sz.y,sz.z)*(id==='resident'?1.73:id==='cage'||id==='theme'?1.90:2.1),cam=new T.PerspectiveCamera(36,140/105,.001,id==='resident'?100:10);cam.position.copy(c).add(new T.Vector3(.8,.69,1.1).normalize().multiplyScalar(r));cam.lookAt(c);thumbRenderer.render(scene,cam);let url=defer?new Promise(resolve=>thumbRenderer.domElement.toBlob(blob=>{
 if(!blob)return resolve('')
 const src=URL.createObjectURL(blob);thumbs.set(key,src);resolve(src)
},'image/webp',.91)):thumbRenderer.domElement.toDataURL('image/png');if(!defer)thumbs.set(key,url);if(id==='resident'){model.traverse(o=>{if(o.isMesh){if(!o.userData.shared&&!o.userData.sharedGeometry)o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose()}});thumbRenderer.renderLists.dispose()}return url}catch{return ''}}
Object.assign(copy,{'觀察':'Watch','互動':'Interact','先放置一間小屋。':'Place a shelter first.','選擇款式，再預覽並確認。':'Choose a style, preview, and confirm.','移除設施':'Remove item','完成動作，繼續':'Action complete, continue','略過指引':'Skip guide','選擇一位住客':'Choose a resident','掘洞':'Burrowing','手上餵一口':'Feed on palm','自由布置':'Free arrangement','加入跑輪，讓住客活動。':'Add a wheel for your residents.','點上方食物及飲水補給。':'Refill food and water above.','點住客，認識牠的互動選項。':'Tap a resident to explore interactions.'})
Object.assign(reasonCopy,{shelter:'先放置一間小屋。',refilling:'正在補給',happiness:'幸福度未達 70，先補給食水、讓牠們休息或溫柔互動。','invite-capacity':'邀請夫婦需要兩個空位（預留幼鼠亦計入容量）。','invite-choice':'請為兩位住客選好全部外觀。',space:'暫無安全落腳處，請先整理布置或等住客走開。'})
activityText.toSleep='前往休息';copy['前往休息']='Finding a resting spot';activityText.guide='前往標記';activityText.climb='攀爬';copy['前往標記']='Following a route';copy['攀爬']='Climbing';copy['吃零食']='Eating a treat';copy['被撫摸']='Being petted';activityText.burrow='掘洞';activityText.tunnel='探索隧道';copy['探索隧道']='Explore tunnel'
Object.assign(copy,{'已取消呼喚':'Call cancelled','牠會在門邊活動，可以捧起觀察。':'They will explore by the door. Pick them up any time.','取消呼喚':'Stop calling','輕輕撫摸':'Pet gently'})
Object.assign(copy,{'選擇配對':'Choose partner','正在準備主題，請稍候。':'Preparing the theme. Please wait.'})
const stageText={young:'幼年',adult:'成年',senior:'老年'}
export function makeHabitatCarePanel(host,{language,read,command,onLayout,onSelect,waitThemeFrame}){
 const tr=s=>language()==='en'?(copy[s]||s):s
 const el=document.createElement('div');el.setAttribute('role','region');el.className='habitatCare';el.hidden=true;el.setAttribute('aria-label','Hamster care')
 el.innerHTML='<div class="careTabs" role="tablist"><button id="careTabCare" data-tab="care" role="tab" aria-controls="carePageCare"></button><button id="careTabLayout" data-tab="layout" role="tab" aria-controls="carePageLayout"></button><button id="careTabResidents" data-tab="residents" role="tab" aria-controls="carePageResidents"></button></div><div class="careMeta"><span id="careDay"></span><label class="careSpeedInline"><span id="careSpeedLabel"></span><select id="careSpeed" aria-label="遊戲時間倍率"><option value="0.5x">0.5×</option><option value="1x">1×</option><option value="2x">2×</option><option value="5x">5×</option><option value="10x">10×</option></select></label><button id="careClockButton" data-act="pause-clock" type="button"></button><span id="careSaved"></span></div><div class="careInside"><section id="careGuide" hidden aria-labelledby="careGuideTitle"><small id="careGuideKicker"></small><h3 id="careGuideTitle"></h3><ol><li id="careGuideObserve"></li><li id="careGuideArrange"></li><li id="careGuideResidents"></li></ol><p id="careGuidePause"></p><p id="careGuideRepair" hidden></p></section><div id="careWarning" role="status" hidden><span id="careWarningText"></span><button data-act="retrieve" hidden></button></div><section id="carePageCare" data-page="care" role="tabpanel" aria-labelledby="careTabCare"><div class="careMeters"><div><label id="careFoodLabel"></label><strong id="careFoodValue"></strong><progress id="careFood" max="100" aria-labelledby="careFoodLabel"></progress></div><div><label id="careWaterLabel"></label><strong id="careWaterValue"></strong><progress id="careWater" max="100" aria-labelledby="careWaterLabel"></progress></div></div><div class="careButtons"><button data-act="fill-food"></button><button data-act="fill-water"></button></div><label id="careFeedLabel" for="careFeedTarget"></label><div class="careFeedRow"><select id="careFeedTarget"></select><button data-act="feed"></button></div><small id="careFeedHint"></small><section id="careIndividual" class="careIndividual" hidden><div class="careIndividualTitle"><i id="careSelectedDot" class="careCoat"></i><b id="careSelectedName"></b><button data-act="clear-selection" class="careClearSelection"></button></div><small id="careSelectedState"></small><div class="careIndividualActions"><button data-act="hello"></button><button data-act="hold"></button></div><div class="carePlayRow"><select id="carePlayStation"></select><button data-act="park"></button></div><small id="careHeldHint" role="status"></small></section><details id="carePairChooser" class="carePairChooser"><summary></summary><div class="carePairRow"><select id="carePairFirst"></select><select id="carePairSecond"></select></div><small id="carePairReason" role="status"></small><button data-act="pair-selected" class="carePrimary"></button></details><button data-act="birth" class="carePrimary"></button><small id="careBirthHint"></small><button data-act="cancel-pair" hidden></button><button data-act="auto-pair" aria-pressed="false"></button><button data-act="adopt" hidden></button></section><section id="carePageLayout" data-page="layout" role="tabpanel" aria-labelledby="careTabLayout" hidden><p id="careArrangeHint"></p><div class="careSupplyChoices"><button data-supply="food"></button><button data-supply="water"></button><button data-supply="toy"></button></div><div class="carePlacementFeedback"><div id="carePlacementStatus" role="status"></div><button data-act="next-slot"></button></div><div class="carePlacementActions"><button data-act="confirm" class="carePrimary"></button><button data-act="cancel"></button><button data-act="store"></button><button data-act="undo-layout"></button></div><small id="careFixedHint"></small><button data-act="finish-layout" class="carePrimary"></button></section><section id="carePageResidents" data-page="residents" role="tabpanel" aria-labelledby="careTabResidents" hidden><div id="careRoster" class="careRoster"></div><p id="careTimeHint"></p><button data-act="replay-guide"></button><details id="careHistory"><summary></summary><div id="careRecords"></div></details></section><small class="careFoot"></small></div><div class="careGuideFooter" hidden><button data-act="start-guide" class="carePrimary"></button></div><output id="careNotice" role="status" aria-live="polite"></output>'
 host.append(el)
 const nav=el.querySelector('.careTabs'),hud=document.createElement('div');hud.className='careQuickHud';hud.hidden=true;nav.hidden=true;host.append(nav,hud)
 const find=s=>el.querySelector(s)||hud.querySelector(s)||nav.querySelector(s)||host.querySelector(s)
 const $=id=>find('#'+id),q=find;
 // Move secondary functions into Residents and keep quick care in the world.
 const meters=q('.careMeters'),fill=q('.careButtons');hud.append(meters,fill,$('careWarning'))
 for(const [i,id] of ['food','water'].entries()){const b=q('[data-act=fill-'+id+']'),m=meters.firstElementChild;const action=document.createElement('small');action.className='quickAction';b.append(m,action)}meters.hidden=true
 const sharedSnack=document.createElement('button');sharedSnack.type='button';sharedSnack.dataset.act='fill-snack';sharedSnack.className='careSharedSnack';const supplyHead=document.createElement('div'),supplyTitle=document.createElement('strong')
 supplyHead.className='careSupplyHead';supplyHead.append(supplyTitle,sharedSnack);hud.prepend(supplyHead)
 const themeLabel=document.createElement('span');themeLabel.className='careThemeLabel';host.append(themeLabel)
 if(typeof ResizeObserver!=='undefined'){
  let height=0
  new ResizeObserver(()=>{
   const next=hud.offsetHeight
   if(!next||height===next)return
   height=next;host.style.setProperty('--supply-height',next+'px')
   host.dispatchEvent(new Event('care-view-change'))
  }).observe(hud)
 }
 const residentsPage=$('carePageResidents'),mainPage=$('carePageCare'),interaction=document.createElement('section');interaction.id='carePageInteract';interaction.className='careResidentInteraction';interaction.hidden=false;residentsPage.insertBefore(interaction,q('#careRoster').nextSibling)
 interaction.append($('careFeedLabel'),q('.careFeedRow'),$('careFeedHint'),$('careIndividual'));for(const n of [$('careFeedLabel'),q('.careFeedRow'),$('careFeedHint')])n.classList.add('careObsoleteFeed');q('[data-act=feed]').disabled=true
 q('.carePlayRow').hidden=true;const tip=document.createElement('p');tip.id='careInteractionTip';interaction.prepend(tip)
 const hand=document.createElement('button');hand.dataset.act='hand-snack';hand.className='carePrimary';hand.hidden=true;q('.careIndividualActions').insertBefore(hand,q('[data-act=hold]'))
 const pairPortraits=document.createElement('div');pairPortraits.className='carePairPortraits';q('.carePairRow').before(pairPortraits);for(let i=0;i<2;i++){const item=document.createElement('div');item.innerHTML='<img alt=""><b></b>';pairPortraits.append(item)}

 for(const node of [$('carePairChooser'),q('[data-act=birth]'),$('careBirthHint'),q('[data-act=cancel-pair]'),q('[data-act=auto-pair]'),q('[data-act=adopt]')])residentsPage.append(node)
 const inviteButton=q('[data-act=adopt]');inviteButton.className='carePrimary careInviteButton'
 const inviteSummary=document.createElement('small');inviteSummary.id='careInviteCapacity';inviteSummary.setAttribute('role','status');$('careRoster').after(inviteButton,inviteSummary)
 const inviteChooser=document.createElement('section');inviteChooser.id='careInviteChooser';inviteChooser.className='careInviteChooser';inviteChooser.hidden=true;inviteChooser.setAttribute('role','region');inviteChooser.setAttribute('aria-labelledby','careInviteTitle')
 inviteChooser.innerHTML='<div class="careInviteHeading"><strong id="careInviteTitle"></strong><small id="careInviteIntro"></small></div><button type="button" data-act="cancel-invite"></button><div class="careInviteCards"></div><p id="careInviteFeedback" role="status" aria-live="polite"></p><button data-act="confirm-invite" class="carePrimary" type="button"></button>'
 residentsPage.prepend(inviteChooser)
 const inviteFooter=document.createElement('div');inviteFooter.className='careInviteFooter';inviteFooter.hidden=true;inviteFooter.append(inviteChooser.querySelector('#careInviteFeedback'),inviteChooser.querySelector('[data-act=cancel-invite]'),inviteChooser.querySelector('[data-act=confirm-invite]'));el.insertBefore(inviteFooter,$('careNotice'))
 const inviteCards=inviteChooser.querySelector('.careInviteCards'),lookGallery=document.createElement('div');lookGallery.className='careLookGallery';lookGallery.id='careLookGallery';lookGallery.hidden=true;inviteCards.before(lookGallery)
 for(let i=0;i<2;i++){
  const card=document.createElement('fieldset');card.className='careInviteCard';card.innerHTML='<legend></legend><div class="invitePortrait"><img alt=""><small></small></div><button type="button" class="inviteBrowse" data-act="browse-looks"></button><div class="inviteChoices"></div>'
  for(const [key,list] of [['breed',BREEDS],['color',COATS],['fur',FURS]]){const label=document.createElement('label'),caption=document.createElement('span'),select=document.createElement('select');select.dataset.inviteField=key;select.dataset.inviteIndex=String(i);label.append(caption,select);card.querySelector('.inviteChoices').append(label)}
  card.querySelector('.inviteBrowse').dataset.inviteIndex=String(i);inviteCards.append(card)
 }
 const advanced=document.createElement('details');advanced.className='careResidentOptions';advanced.innerHTML='<summary></summary>';for(const node of [q('.careMeta'),q('[data-act=birth]'),$('careTimeHint'),q('[data-act=replay-guide]'),$('careHistory')])advanced.append(node);residentsPage.append(advanced)
 const clockDock=document.createElement('div');clockDock.className='habitatClockDock';clockDock.hidden=true;clockDock.append(q('.careSpeedInline'),$('careClockButton'));host.querySelector('.habitatTop').append(clockDock)
 const sendButton=document.createElement('button');sendButton.type='button';sendButton.dataset.act='open-send';sendButton.className='careSendButton';inviteSummary.after(sendButton)
 const capacityHint=document.createElement('p');capacityHint.className='careCapacityHint';sendButton.after(capacityHint)
 const rosterTools=document.createElement('div');rosterTools.className='careRosterTools';const rosterHeading=document.createElement('div')
 rosterHeading.className='careRosterHeading';$('careRoster').before(rosterHeading)
 $('careRoster').after(rosterTools);rosterTools.append(inviteButton,sendButton,inviteSummary)
 const detailBack=document.createElement('button');detailBack.type='button';detailBack.dataset.act='back-roster';detailBack.className='careDetailBack';interaction.prepend(detailBack)
 const switchStrip=document.createElement('div');switchStrip.className='careResidentSwitch';switchStrip.setAttribute('role','group');detailBack.after(switchStrip)
 const pairGrid=document.createElement('div');pairGrid.className='carePairGrid';q('.carePairRow').after(pairGrid);q('.carePairRow').hidden=true
 const pairClose=document.createElement('button');pairClose.type='button';pairClose.dataset.act='close-pair';pairClose.className='carePairClose';const pairFooter=document.createElement('div');pairFooter.className='carePairFooter';pairFooter.hidden=true;pairFooter.append($('carePairReason'),pairClose,q('[data-act=pair-selected]'));el.insertBefore(pairFooter,$('careNotice'))
 interaction.after($('carePairChooser'))
 const layoutTab=q('[data-tab=layout]');q('[data-act=finish-layout]').hidden=true

 const sendPanel=document.createElement('section');sendPanel.className='careSendPanel';sendPanel.hidden=true;sendPanel.innerHTML='<strong></strong><p></p><div class="careSendList"></div><small role="status"></small><div class="careSendActions"><button data-act="cancel-send"></button><button data-act="confirm-send" class="carePrimary"></button></div>';rosterTools.after(sendPanel)
 const themeChooser=document.createElement('details');themeChooser.className='careThemeChooser';themeChooser.innerHTML='<summary><b></b><small></small></summary><div class="careThemeGrid"></div>'; $('carePageLayout').prepend(themeChooser)
 const themeStatus=document.createElement('div')
 themeStatus.className='careThemeStatus';themeStatus.setAttribute('aria-hidden','true')
 themeStatus.innerHTML='<span class="careThemeSpinner" aria-hidden="true"></span><div role="status" aria-live="polite"><strong></strong><small></small></div><button type="button" hidden></button>'
 host.append(themeStatus)
 const themeRetry=themeStatus.querySelector('button')
 themeRetry.onclick=()=>{if(failedTheme)chooseTheme(failedTheme)}
 const rotateButton=document.createElement('button');rotateButton.dataset.act='rotate-item';rotateButton.type='button';q('.carePlacementActions').append(rotateButton)

 const residentTab=q('[data-tab=residents]');residentTab.setAttribute('aria-controls','carePageResidents');$('carePageResidents').setAttribute('aria-labelledby','careTabResidents')
 const topResident=host.querySelector('#habitatResidents');topResident.dataset.tab='residents'
 const buttons=[...nav.querySelectorAll('[data-tab]')],catalog=document.createElement('div');catalog.className='careCatalog';catalog.hidden=true;q('.careSupplyChoices').after(catalog)
 const legacyCage=document.createElement('button');legacyCage.dataset.supply='cage';q('.careSupplyChoices').prepend(legacyCage);const catalogHeader=document.createElement('div');catalogHeader.className='careCatalogHeader';catalogHeader.hidden=true;const categories=document.createElement('div');categories.className='catalogCategories';categories.setAttribute('role','group');catalogHeader.append(q('.careSupplyChoices'),categories);el.insertBefore(catalogHeader,q('.careInside'));const switcher=document.createElement('button');switcher.dataset.act='switch-layout';$('carePageLayout').append(switcher);
 const tutor=document.createElement('div');tutor.className='careTutor';tutor.hidden=true;tutor.innerHTML='<strong></strong><p class="careTutorHint"></p><button data-act="guide-next"></button><button data-act="guide-skip"></button>';el.prepend(tutor)
 const spot=document.createElement('div');spot.className='careTutorialSpot';spot.hidden=true;spot.setAttribute('aria-hidden','true');spot.innerHTML='<span>☟</span>';host.append(spot)
 const guideSkip=document.createElement('button');guideSkip.dataset.act='guide-skip';q('.careGuideFooter').prepend(guideSkip)
 
 let pairGridSig='',switchSig='',detailMode=false;let tab='care',supply='food',visible=false,guideOpen=false,folded=false,staticLang='',rosterSignature='',historySignature='',feedSignature='',noticeTimer=0,draft=null,undo=[],slotCache=null,selectedId='',pairSignature='',categoryStyle=0,catalogSig='',tutorialStep=0,priorCatalogPreview=false,layoutMessage=null,inviteOpen=false,inviteDraft=[],inviteError='',inviteSuccess='',inviteLang='',categorySig='',galleryIndex=null,galleryLang='',galleryObserver=null,sending=false,sendIds=new Set(),sendSig='',themesSig='',themeChanged=false,guideCameraDone=false,guideFollowDone=false,guideCareDone=false,guideViewDone=false
 const feed=$('careFeedTarget'),speed=$('careSpeed'),inside=q('.careInside')
 inside.id='habitatPanelContent'
 const foldBar=document.createElement('button')
 foldBar.type='button';foldBar.className='careFoldBar';foldBar.hidden=true
 foldBar.setAttribute('aria-controls',inside.id);inside.before(foldBar)
 const topStatus=document.createElement('div')
 topStatus.className='habitatStatusStack';topStatus.hidden=true
 topStatus.innerHTML='<span class="habitatSelectedActivity" hidden></span><span class="habitatPairActivity" hidden></span><span class="habitatCommandNote" role="status" hidden></span>'
 host.querySelector('.habitatTop').after(topStatus)
 const selectedActivity=topStatus.querySelector('.habitatSelectedActivity')
 const pairActivity=topStatus.querySelector('.habitatPairActivity')
 const commandNote=topStatus.querySelector('.habitatCommandNote')
 let commandNoteTimer=0
 function updateTopVisibility(){topStatus.hidden=!visible||guideOpen||[selectedActivity,pairActivity,commandNote].every(n=>n.hidden)}
 function updateFold(){
  const allowed=tab==='residents'&&detailMode&&!!selectedId&&!guideOpen&&!tutorialStep&&!read().held
  const collapsed=allowed&&folded
  const open=language()==='en'
  foldBar.hidden=!allowed;foldBar.setAttribute('aria-expanded',String(!collapsed))
  const text=collapsed?(open?'Show controls':'展開操作'):(open?'Hide controls':'收起操作')
  foldBar.setAttribute('aria-label',text);foldBar.title=text
  setText(foldBar,collapsed?'⌃  '+text:'⌄')
  el.dataset.collapsed=String(collapsed);host.dataset.panelCollapsed=String(collapsed);inside.inert=collapsed
 }
 foldBar.onclick=()=>{
  folded=!folded;updateFold();host.dispatchEvent(new Event('care-view-change'))
 }
 function guideNotice(message,ok=true){
  setText(commandNote,message);commandNote.hidden=false;commandNote.dataset.ok=String(ok)
  clearTimeout(commandNoteTimer);updateTopVisibility()
  commandNoteTimer=setTimeout(()=>{commandNote.hidden=true;updateTopVisibility()},2700)
 }
 // Draw portraits only when their actual card is visible. Long rosters and
 // the horizontal resident switcher do not enqueue 30 GPU readbacks at once.
 const lazyPortraits=new WeakMap(),portraitObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){const job=lazyPortraits.get(e.target);portraitObserver.unobserve(e.target);if(job&&e.target.isConnected){lazyPortraits.delete(e.target);schedulePortrait(e.target,job.id,job.style)}}
 },{root:inside,rootMargin:'70px'}):null
 function clearLazyPortraits(root){for(const img of root.querySelectorAll('img')){portraitObserver?.unobserve(img);lazyPortraits.delete(img)}}
 function visiblePortrait(img,id,style){
  if(!portraitObserver){schedulePortrait(img,id,style);return}
  const key=id+(id==='resident'?appearanceKey(appearanceOf(style)):style)
  if(thumbs.has(key)){schedulePortrait(img,id,style);return}
  lazyPortraits.set(img,{id,style});portraitObserver.observe(img)
 }

 const formatName=p=>language()==='en'?String(p.name).replace(/^([^ ]+)/,name=>copy[name]||name):p.name
 const daysLabel=n=>Math.max(0,Math.ceil(n))+tr('虛擬天')
 function setText(node,s){if(node.textContent!==s)node.textContent=s}
 function notice(s,ok=true){
  const n=$('careNotice');clearTimeout(noticeTimer)
  if(tab==='layout'&&!guideOpen){n.hidden=true;layoutMessage={text:s,ok};draftStatus();noticeTimer=setTimeout(()=>{layoutMessage=null;if(visible&&tab==='layout')draftStatus()},2700);return}
  layoutMessage=null;setText(n,tr(s));n.dataset.ok=String(ok);n.hidden=false;noticeTimer=setTimeout(()=>{n.hidden=true},2700)
 }
 function placementMessage(text,ok){const n=$('carePlacementStatus');setText(n,tr(layoutMessage?.text||text));n.dataset.ok=String(layoutMessage?.ok??ok)}
 function sayResult(result,success){if(result.ok){if(success)notice(success)}else notice(reasonCopy[result.reason]||reasonCopy.blocked,false);render(true);return result}
 function run(action,value,success){return sayResult(command(action,value),success)}
 function notifyLayout(){const catalogPreview=customLayout(read().state.layout)||supply==='cage';if(catalogPreview||priorCatalogPreview){command('catalog-draft',catalogPreview&&visible&&tab==='layout'&&draft?.layout&&(!draft.position||Math.abs(draft.position.x)<.30&&Math.abs(draft.position.z)<.20)?draft.layout:null);priorCatalogPreview=catalogPreview}onLayout?.(visible&&!guideOpen&&tab==='layout'?(themeChooser.open?'cage':supply):null,draft)}
 function openInvite(){
  if(read().held){notice('先將住客放回小屋。',false);return}
  const s=read().state,n=s.nextId||1
  sending=false;sendIds.clear();detailMode=false;inviteOpen=true;galleryIndex=null;inviteError='';inviteSuccess='';inviteLang='';inviteDraft=[VARIETIES[(n+2)%VARIETIES.length],VARIETIES[(n+13)%VARIETIES.length]].map(v=>({color:v.defaultColor,breed:v.id,fur:v.defaultFur}))
  $('carePairChooser').open=false;render(true);inside.scrollTop=0;requestAnimationFrame(()=>{host.dispatchEvent(new Event('care-view-change'));inviteChooser.querySelector('select')?.focus({preventScroll:true})})
 }
 function closeInvite(focus=true){inviteOpen=false;galleryIndex=null;galleryObserver?.disconnect();inviteDraft=[];inviteError='';inviteLang='';render(true);requestAnimationFrame(()=>host.dispatchEvent(new Event('care-view-change')));if(focus)inviteButton.focus({preventScroll:true})}
 function renderLookGallery(lang){
  if(galleryLang!==lang||!lookGallery.children.length){galleryLang=lang;lookGallery.replaceChildren();for(const group of LOOK_GROUPS.filter(g=>g.id!=='base')){const label=document.createElement('h4');label.textContent=lang==='en'?group.en:group.zh;const grid=document.createElement('div');grid.className='careLookGrid';for(const v of VARIETIES.filter(v=>v.group===group.id)){const b=document.createElement('button');b.type='button';b.dataset.look=v.id;b.innerHTML='<img alt=""><b></b>';setText(b.querySelector('b'),lang==='en'?v.en:v.zh);b.setAttribute('aria-label',lang==='en'?v.en:v.zh);grid.append(b)}lookGallery.append(label,grid)}}
  galleryObserver?.disconnect();const draw=button=>{const img=button.querySelector('img');if(!img.getAttribute('src')){const a=breedSpec(button.dataset.look);schedulePortrait(img,'resident',{color:a.defaultColor,breed:a.id,fur:a.defaultFur})}}
  // Render only the cards near the visible scroll region. No frame-by-frame
  // screenshot generation and no mass instantiation of animated pets.
  if(typeof IntersectionObserver==='function'){galleryObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){draw(entry.target);galleryObserver?.unobserve(entry.target)}},{root:inside,rootMargin:'120px'});for(const b of lookGallery.querySelectorAll('[data-look]')){b.dataset.selected=String(inviteDraft[galleryIndex]?.breed===b.dataset.look);if(!b.querySelector('img').getAttribute('src'))galleryObserver.observe(b)}}
  else{for(const b of lookGallery.querySelectorAll('[data-look]'))draw(b)}
 }
 function openLookGallery(index){if(!inviteOpen||![0,1].includes(index))return;galleryIndex=index;renderInvite(read().state,language());inside.scrollTop=0;renderLookGallery(language())}
 function closeLookGallery(){galleryIndex=null;galleryObserver?.disconnect();renderInvite(read().state,language());inside.scrollTop=0}
 function pickLook(id){if(galleryIndex===null)return;const look=VARIETIES.find(v=>v.id===id);if(!look)return;inviteDraft[galleryIndex]={color:look.defaultColor,breed:look.id,fur:look.defaultFur};inviteError='';closeLookGallery()}
 function renderInvite(s,lang){
  inviteChooser.hidden=!inviteOpen;inviteFooter.hidden=!inviteOpen;lookGallery.hidden=!inviteOpen||galleryIndex===null;inviteCards.hidden=galleryIndex!==null;inviteFooter.dataset.gallery=String(galleryIndex!==null);q('[data-act=confirm-invite]').hidden=galleryIndex!==null;residentsPage.dataset.inviting=String(inviteOpen)
  const free=Math.max(0,MAX_RESIDENTS-s.residents.length-reservedPups(s));setText(inviteSummary,(lang==='en'?'Free places ':'可用名額 ')+free+'/'+MAX_RESIDENTS+(reservedPups(s)?' · '+tr('預留幼鼠')+' '+reservedPups(s):'')+(inviteSuccess?' · '+tr(inviteSuccess):''))
  setText(inviteButton,tr(s.residents.length?'再邀請新夫婦':'邀請新夫婦'));inviteButton.hidden=false;inviteButton.disabled=!!read().held
  if(!inviteOpen)return
  setText($('careInviteTitle'),galleryIndex===null?tr('選擇兩位新住客'):(lang==='en'?'Choose a look · 27 varieties':'選擇外觀 · 27 款圖鑑'));setText($('careInviteIntro'),lang==='en'?'27 curated looks · customize coat and fur · both move in together':'27 款圖鑑 · 毛色與毛型可自訂 · 兩位一起入住');setText(q('[data-act=cancel-invite]'),galleryIndex===null?tr('取消'):(lang==='en'?'Back to selection':'返回雙人選擇'));setText(q('[data-act=confirm-invite]'),tr('確認邀請兩位'))
  for(const [i,card] of [...inviteCards.children].entries()){
   const a=inviteDraft[i];setText(card.querySelector('.inviteBrowse'),lang==='en'?'Browse 27 looks':'查看 27 款圖鑑');setText(card.querySelector('legend'),tr(i?'第二位 · 雌':'第一位 · 雄'))
   for(const select of card.querySelectorAll('select')){const key=select.dataset.inviteField,list=key==='breed'?BREEDS:key==='color'?COATS:FURS,label=select.parentElement.querySelector('span');setText(label,tr(key==='breed'?'品種風格':key==='color'?'毛色':'毛型'));if(inviteLang!==lang||!select.options.length){if(key==='breed'){select.replaceChildren(...LOOK_GROUPS.map(group=>{const g=document.createElement('optgroup');g.label=lang==='en'?group.en:group.zh;g.append(...BREEDS.filter(v=>v.group===group.id).map(v=>new Option(lang==='en'?v.en:v.zh,v.id)));return g}))}else select.replaceChildren(...list.map(v=>new Option(lang==='en'?v.en:v.zh,v.id)))}if(select.value!==a[key])select.value=a[key]}
   const img=card.querySelector('img'),key=appearanceKey(a);if(img.dataset.appearance!==key){img.dataset.appearance=key;schedulePortrait(img,'resident',a)}
   const info=[breedSpec(a.breed),coatSpec(a.color),furSpec(a.fur)].map(x=>lang==='en'?x.en:x.zh).join(' · ');img.alt=info;setText(card.querySelector('.invitePortrait small'),info)
  }
  inviteLang=lang;const reason=inviteCoupleReason(s),feedback=$('careInviteFeedback');if(galleryIndex!==null){setText(feedback,lang==='en'?'Choose a look to preview it on this resident.':'點選喜歡的款式，即可回到雙人預覽。');feedback.dataset.ok='true';if(galleryLang!==lang)renderLookGallery(lang);return}setText(feedback,inviteError?tr(reasonCopy[inviteError]||reasonCopy.blocked):reason?tr(reasonCopy[reason]||reasonCopy.blocked):tr('可用名額')+' '+free+' · '+tr('確認邀請兩位'));feedback.dataset.ok=String(!reason&&!inviteError);q('[data-act=confirm-invite]').disabled=!!reason
 }
 inviteChooser.addEventListener('change',e=>{const select=e.target.closest('[data-invite-field]');if(!select||!inviteOpen)return;const a=inviteDraft[Number(select.dataset.inviteIndex)],key=select.dataset.inviteField;a[key]=select.value;if(key==='breed'){const look=breedSpec(a.breed);if(look.defaultColor)a.color=look.defaultColor;if(look.defaultFur)a.fur=look.defaultFur}inviteError='';renderInvite(read().state,language())})
 function renderThemes(s,lang){
 const id=s.layout.theme||(customLayout(s.layout)?'custom':'legacy'),fixed=fixedTheme(id),grid=themeChooser.querySelector('.careThemeGrid');setText(themeChooser.querySelector('summary b'),lang==='en'?'Habitat themes':'主題圖鑑');
 setText(themeChooser.querySelector('summary small'),lang==='en'?'Choose a theme to preview':'點選主題預覽');
 const list=[...HABITAT_THEMES,{id:'custom',zh:'自由佈置',en:'Custom Build'}],sig=lang+list.map(x=>x.id).join(',');
 if(themesSig!==sig){themesSig=sig;grid.replaceChildren();for(const t of list){const b=document.createElement('button');b.type='button';b.dataset.theme=t.id;b.innerHTML='<img alt=""><b></b><span class="careThemeBadge" aria-hidden="true"></span>';b.querySelector('b').textContent=lang==='en'?t.en:t.zh;if(t.id==='custom'){const hint=document.createElement('small');hint.textContent=lang==='en'?'Saved separately':'獨立保存自己的配置';b.querySelector('b').append(hint)}grid.append(b)}}
 if(fixed)themeChooser.open=true;
 if(themeChooser.open)for(const b of grid.querySelectorAll('[data-theme]'))if(!b.querySelector('img').getAttribute('src'))b.querySelector('img').src=thumbnail('theme',b.dataset.theme)
 for(const b of grid.querySelectorAll('[data-theme]')){b.dataset.active=String(b.dataset.theme===(themeJob?.previous||id));b.setAttribute('aria-pressed',b.dataset.active)}
 renderThemeStatus()
 $('carePageLayout').dataset.fixed=String(fixed);$('carePageLayout').dataset.themeBrowsing=String(themeChooser.open);catalogHeader.hidden=fixed||themeChooser.open;rotateButton.hidden=fixed||!MODULES.includes(supply)||!!CATALOG[supply]?.fixed;
 if(!fixed&&!themeChooser.open)rotateButton.disabled=!s.layout.catalog?.items[supply]&&!draft?.position;
 setText(rotateButton,tr('旋轉 90°'))
 }
 let themeJob=null,failedTheme=''
 const afterPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 function currentTheme(){const {layout}=read().state;return layout.theme||(customLayout(layout)?'custom':'legacy')}
 function renderThemeStatus(){
  const busy=!!themeJob,failed=!!failedTheme,en=language()==='en'
  if(busy&&!themeChooser.hasAttribute('aria-busy'))themeChooser.setAttribute('aria-busy','true')
  if(!busy)themeChooser.removeAttribute('aria-busy')
  const state=busy?'loading':failed?'failed':'idle'
  if(host.dataset.themeSwitch!==state){
   themeStatus.setAttribute('aria-hidden',String(!(busy||failed)))
   themeStatus.dataset.failed=String(failed)
   host.dataset.themeSwitch=state
  }
  const name=HABITAT_THEMES.find(t=>t.id===(themeJob?.id||failedTheme))
  if(busy||failed){
   setText(themeStatus.querySelector('strong'),busy?(en?'Switching habitat…':'正在切換場景…'):(en?'Could not load the habitat':'場景暫時無法載入'))
   setText(themeStatus.querySelector('small'),name?(en?name.en:name.zh):(en?'Custom Build':'自由佈置'))
   themeRetry.hidden=!failed;setText(themeRetry,en?'Retry':'重試')
  }
  for(const card of themeChooser.querySelectorAll('[data-theme]')){
   const loading=String(busy&&card.dataset.theme===themeJob.id)
   if(card.dataset.loading!==loading)card.dataset.loading=loading
   setText(card.querySelector('.careThemeBadge'),card.dataset.active==='true'?'✓':'')
  }
  if(tab==='layout'){layoutTab.disabled=busy||guideOpen||!!read().held;setText(layoutTab,busy?(en?'Preparing…':'準備中…'):tr('完成佈置'))}
 }
 function stopTheme(){
  if(themeJob){themeJob.controller.abort();cancelTerrain()}
  themeJob=null;failedTheme='';renderThemeStatus()
 }
 async function chooseTheme(id){
  if(themeJob?.id===id)return
  const retry=failedTheme===id
  stopTheme()
  if(read().refilling?.length)return notice('正在補給',false)
  if(id===currentTheme()&&!retry){themeChanged=true;render(true);return}
  const job={id,controller:new AbortController(),previous:currentTheme()}
  themeJob=job;renderThemeStatus()
  try{
   // Keep the last frame displayed and paint the status before building any 3D geometry.
   await Promise.all([afterPaint(),fixedTheme(id)&&id!==job.previous?cacheTerrain(id,{strict:true}):null])
   if(themeJob!==job||!visible||tab!=='layout'||!themeChooser.open)return
   draft=null;undo=[];slotCache=null
   if(id!==job.previous){const result=command('theme',id);if(!result.ok)throw Error(result.reason)}
   themeChanged=true
   if(!fixedTheme(id))onLayout?.(null,null)
   const l=read().state.layout
   supply=fixedTheme(l.theme)?'cage':customLayout(l)?'house':'cage'
   categoryStyle=0;catalogSig='';notifyLayout()
   await waitThemeFrame(job.controller.signal)
   if(themeJob===job){
    themeJob=null;render(true)
   }
  }catch(error){
   if(themeJob!==job)return
   themeJob=null;failedTheme=id;render(true)
  }
 }
 themeChooser.addEventListener('toggle',()=>{if(!themeChooser.open)stopTheme();if(visible&&tab==='layout'){draft=null;slotCache=null;notifyLayout();render(true)}})
 function renderSending(s,lang){
  sendButton.hidden=!!read().held||inviteOpen;sendButton.disabled=!s.residents.length;setText(sendButton,tr('送往新家'))
  capacityHint.hidden=inviteOpen||!!read().held;setText(capacityHint,lang==='en'?'Residents '+s.residents.length+'/30 · breeding '+Math.min(s.residents.length,20)+'/20 · comfortable game size: 6–10 adults, 0–4 pups.':'住客 '+s.residents.length+'/30 · 繁衍 '+Math.min(s.residents.length,20)+'/20 · 虛擬舒適建議：成年 6–10 位、幼鼠 0–4 位。')
  sendPanel.hidden=!sending;residentsPage.dataset.sending=String(sending);if(!sending)return
  const ids=new Set(s.residents.map(p=>p.id));for(const id of sendIds)if(!ids.has(id))sendIds.delete(id)
  const sig=JSON.stringify([lang,s.residents.map(p=>[p.id,p.name,lifeStage(p)])]);if(sig!==sendSig){sendSig=sig;const list=sendPanel.querySelector('.careSendList');list.replaceChildren();for(const p of s.residents){const l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.value=p.id;b.checked=sendIds.has(p.id);const text=document.createElement('span');text.textContent=formatName(p)+' · '+tr(stageText[lifeStage(p)]);l.append(b,text);list.append(l)}}
  setText(sendPanel.querySelector('strong'),tr('選擇送養住客'));setText(sendPanel.querySelector('p'),lang==='en'?'All selected virtual residents will move to new homes. This is not death or real-world release.':'選中的虛擬住客會送往新家並保留紀錄，不是死亡或現實放生。');setText(sendPanel.querySelector('small'),tr('已選擇')+' '+sendIds.size);setText(q('[data-act=cancel-send]'),tr('取消送養'));setText(q('[data-act=confirm-send]'),tr('確認送養'));q('[data-act=confirm-send]').disabled=!sendIds.size
 }
 sendPanel.addEventListener('change',e=>{const b=e.target;if(b.type!=='checkbox')return;if(b.checked)sendIds.add(b.value);else sendIds.delete(b.value);renderSending(read().state,language())})
 function syncPages(){
  $('careGuide').hidden=!guideOpen;q('.careGuideFooter').hidden=!guideOpen;q('.careMeta').hidden=guideOpen;el.dataset.guide=String(guideOpen);host.dataset.careView=guideOpen?'guide':tab;catalogHeader.hidden=guideOpen||tab!=='layout'||fixedTheme(read().state.layout.theme);clockDock.hidden=!visible||guideOpen;el.dataset.view=guideOpen?'guide':tab;hud.hidden=!visible||guideOpen||tab==='layout'||tab==='residents';nav.hidden=!visible||guideOpen
  for(const b of buttons){const yes=b.dataset.tab===tab;if(b===layoutTab)setText(b,yes&&themeJob?(language()==='en'?'Preparing…':'準備中…'):tr(yes?'完成佈置':'佈置'));b.setAttribute('aria-selected',String(yes));b.dataset.active=String(yes);b.disabled=guideOpen||(b===layoutTab&&yes&&!!themeJob);b.tabIndex=yes?0:-1}
  for(const p of el.querySelectorAll('[data-page]'))p.hidden=guideOpen||p.dataset.page!==tab
  q('.careFoot').hidden=guideOpen
 }
 nav.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||guideOpen)return
   const list=buttons.filter(b=>!b.disabled),i=list.indexOf(e.target)
   if(i<0)return
   e.preventDefault()
   const b=list[e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length]
   b.click();b.focus({preventScroll:true})
 })
 function setTab(next,immediate=false){if(next!==tab)stopTheme();if(guideOpen)return;if(next==='layout'&&read().refilling?.length){notice('正在補給');return}if(next!=='care'&&read().held){notice('先將住客放回小屋。',false);return}const cancel=next!==tab&&!!draft;if(next!==tab){folded=false;detailMode=false;sending=false;sendIds.clear();draft=null;slotCache=null;layoutMessage=null;inviteOpen=false;galleryIndex=null;galleryObserver?.disconnect();inviteDraft=[];inviteError='';$('careNotice').hidden=true}tab=next;if(tutorialStep===3&&next==='care')guideCareDone=true;if(tutorialStep===1&&next==='layout')guideViewDone=true;if(next==='layout'&&!read().held){selectedId='';onSelect?.('')}if(next==='layout'&&fixedTheme(read().state.layout.theme))supply='cage';if(next==='layout'&&customLayout(read().state.layout)&&!CATALOG[supply]){supply='house';categoryStyle=0}if(tab!=='care')$('carePairChooser').open=false;syncPages();inside.scrollTop=0;notifyLayout();render(true);if(immediate)host.dispatchEvent(new Event('care-view-change'));else requestAnimationFrame(()=>host.dispatchEvent(new Event('care-view-change')));if(cancel)notice('已取消未確認的布置')}
 function setSupply(id){if(fixedTheme(read().state.layout.theme))id='cage';layoutMessage=null;if(id!==supply){draft=null;slotCache=null}supply=id;const l=read().state.layout;if(id==='cage')categoryStyle=l.cageStyle||0;else if(customLayout(l))categoryStyle=MODULES.includes(id)?l.catalog.items[id]?.style??0:l.catalog[id]??0;catalogSig='';notifyLayout();render(true)}
 function catalogPosition(l=read().state.layout){return MODULES.includes(supply)?modulePoint(l,supply):{x:0,z:0,stored:false}}
 function itemPosition(l=read().state.layout){return supply==='cage'?{x:0,z:0,stored:false}:customLayout(l)?catalogPosition(l):supplyPosition(l,supply)}
 function renderCatalog(s,lang){
  if(fixedTheme(s.layout.theme)||themeChooser.open){catalog.hidden=true;return}const custom=customLayout(s.layout);catalog.hidden=!custom&&supply!=='cage';q('.careSupplyChoices').hidden=custom;categories.hidden=!custom;if(!custom&&supply!=='cage')return;
  categories.hidden=!custom;const cs=JSON.stringify([custom,lang]);if(categorySig!==cs){categorySig=cs;categories.replaceChildren();for(const [id,data] of Object.entries(CATALOG).filter(([id])=>custom||id==='cage')){const b=document.createElement('button');b.dataset.supply=id;b.textContent=lang==='en'?data.en:data.zh;categories.append(b)}}
  for(const b of categories.children){b.dataset.active=String(b.dataset.supply===supply);b.setAttribute('aria-pressed',b.dataset.active)}
  const sig=JSON.stringify([supply,categoryStyle,s.layout.cageStyle,s.layout.catalog,lang]);if(sig===catalogSig)return;catalogSig=sig;catalog.replaceChildren();
  const grid=document.createElement('div');grid.className='catalogStyles';for(let i=0;i<3;i++){const b=document.createElement('button');b.dataset.style=String(i);b.dataset.active=String(i===categoryStyle);const img=document.createElement('img');img.alt='';img.src=thumbnail(supply,i);const name=document.createElement('b');name.textContent=(lang==='en'?CATALOG[supply].english:CATALOG[supply].styles)[i];b.append(img,name);grid.append(b)}catalog.append(grid)
  setText($('careArrangeHint'),tr('選擇款式，再預覽並確認。'))
  setText($('careFixedHint'),lang==='en'?'Food and water are permanent; items must leave a clear route.':'食盆及水壺固定保留；布置必須留出安全通道。')
 }
 function chooseStyle(i){layoutMessage=null;categoryStyle=i;slotCache=null;catalogSig='';const p=itemPosition(),l=read().state.layout;if(MODULES.includes(supply)){let a=command('catalog-preview',{id:supply,style:i,x:p.x,z:p.z});if(!a.ok){const first=slots()[0];if(first)a=command('catalog-preview',{id:supply,style:i,x:first.x,z:first.z})}draft=a}else draft=command('catalog-preview',{id:supply,style:i});notifyLayout();render(true)}
 
 function openGuide(){tutorialStep=0;guideOpen=true;draft=null;slotCache=null;tab='care';syncPages();inside.scrollTop=0;notifyLayout();render(true)}
 function startGuide(){themeChanged=false;guideCameraDone=false;guideFollowDone=false;guideCareDone=false;guideViewDone=false;guideOpen=false;tutorialStep=1;setTab('care')}
 function finishGuide(){tutorialStep=0;guideOpen=false;spot.hidden=true;command('guide-seen',true);setTab('care')}
 function nextGuide(){if(tutorialStep>=6){finishGuide();return}tutorialStep++;if(tutorialStep===2){themeChooser.open=true;render(true)}else render(true)}
 const guideText=[
  ['Choose a little world','點「佈置」，看看不同的故事主題。','Tap Arrange to explore the different storybook worlds.','[data-tab=layout]'],
  ['Choose a theme','選一套主題，也可以點選目前的套裝保留它。','Choose a world, or tap your current one to keep it.','[data-theme]'],
  ['Food and water','點「照料」。食水不足時用上方補給按鈕，已滿則不用再加。','Tap Care. Refill when needed; full supplies need no extra refill.','[data-tab=care]'],
  ['Meet a resident','點「住客」，選一隻倉鼠。沒有住客時可用邀請入口。','Tap Residents and choose a hamster. If empty, use Invite.','[data-tab=residents],#careRoster [data-resident]'],
  ['Guide a resident','選中住客會自動跟隨。點可走的地面，讓牠前往標記。想捧起可點「捧起觀察」。','Selecting a resident starts following. Tap a walkable surface to guide it, or choose Hold to pick it up.','#habitatGesture'],
  ['Look around','拖動轉動鏡頭，或點＋／－縮放。準備好再完成教學。','Drag to orbit or use + / − to zoom. Finish when ready.','#habitatZoomIn']
 ];
 const guideTitles=['挑選小世界','選擇主題','照料食水','認識住客','近距離觀察','自由觀看'];
 function guideTarget(){if(!tutorialStep)return null;let selector=guideText[tutorialStep-1][3];if(tutorialStep===2)selector='[data-theme][data-active=true],[data-theme]';if(tutorialStep===4){selector=tab==='residents'?(read().state.residents.length?'#careRoster [data-resident]':'[data-act=adopt]'):'[data-tab=residents]'}const choices=[...host.querySelectorAll(selector)].filter(n=>!n.hidden&&!n.disabled&&n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0);return choices[0]||null}
 function drawGuide(done){if(!tutorialStep||guideOpen){spot.hidden=true;return}spot.dataset.done=String(!!done);const node=done?tutor.querySelector('[data-act=guide-next]'):guideTarget();if(!node){spot.hidden=true;return}const b=node.getBoundingClientRect(),cx=Math.max(0,b.left),cy=Math.max(0,b.top),w=Math.min(innerWidth,b.right)-cx,h=Math.min(innerHeight,b.bottom)-cy;if(w<10||h<10){spot.hidden=true;return}spot.hidden=false;Object.assign(spot.style,{left:cx-4+'px',top:cy-4+'px',width:w+8+'px',height:h+8+'px'});}
 host.addEventListener('care-guide-camera',()=>{if(tutorialStep===6){guideCameraDone=true;render(true)}})
 window.addEventListener('resize',()=>{if(tutorialStep)render(true)});
 inside?.addEventListener?.('scroll',()=>{if(tutorialStep)render(false)},{passive:true});
 
 function slots(){
  if(!visible||guideOpen||tab!=='layout'||supply==='cage'||themeChooser.open||fixedTheme(read().state.layout.theme))return []
  const l=read().state.layout,k=supply+categoryStyle+JSON.stringify(l);if(slotCache?.key===k)return slotCache.slots
  if(customLayout(l)){const list=catalogSlots(l,supply,categoryStyle).map(([x,z])=>({x,z})).filter(p=>command('catalog-preview',{id:supply,style:categoryStyle,...p}).ok);slotCache={key:k,slots:list};return list}
  const out=[],seen=new Set()
  for(let x=-.205;x<=.205;x+=.01)for(let z=-.116;z<=.11;z+=.01){const r=previewSupply(l,supply,x,z);if(!r.ok)continue;const p=r.position,key=p.x+':'+p.z;if(seen.has(key))continue;seen.add(key);if(command('preview',{id:supply,x:p.x,z:p.z,stored:false}).ok)out.push(p)}
  slotCache={key:k,slots:out};return out
 }
 function alternativeSlots(){const p=itemPosition();return slots().filter(v=>p.stored||Math.abs(v.x-p.x)>.0001||Math.abs(v.z-p.z)>.0001)}
 function draftStatus(){
  if(fixedTheme(read().state.layout.theme)||themeChooser.open)return;const s=read().state,p=itemPosition(s.layout),n=alternativeSlots().length
  if(customLayout(s.layout)||supply==='cage'){const move=MODULES.includes(supply),exists=!!s.layout.catalog?.items[supply];placementMessage(draft?(draft.ok?'預覽有效，可確認':(reasonCopy[draft.reason]||'預覽無效，請換位置')):'選擇款式，再預覽並確認。',!draft||draft.ok);q('[data-act=confirm]').disabled=!draft?.ok;q('[data-act=cancel]').disabled=!draft;q('[data-act=store]').hidden=!move;q('[data-act=store]').disabled=!exists||!!draft;setText(q('[data-act=store]'),tr('移除設施'));q('[data-act=undo-layout]').disabled=!undo.length||!!draft;const next=q('[data-act=next-slot]');next.hidden=!move||CATALOG[supply].fixed;next.disabled=!n;setText(next,tr('安全位置')+' ›');return}q('[data-act=store]').hidden=false;q('[data-act=next-slot]').hidden=false
  placementMessage(draft?(draft.ok?(draft.position?.stored&&supply!=='toy'?'收納後不能使用這項補給，請放回地面。':'預覽有效，可確認'):reasonCopy[draft.reason]||'預覽無效，請換位置'):!n?'暫無安全位置，返回觀察讓住客走開。':p.stored?'從收納取出：點選綠色位置':'尚未修改位置',!draft||draft.ok)
  q('[data-act=confirm]').disabled=!draft?.ok;q('[data-act=cancel]').disabled=!draft;q('[data-act=store]').disabled=supply!=='toy'||p.stored||!!draft?.position?.stored;q('[data-act=undo-layout]').disabled=!undo.length||!!draft
  const next=q('[data-act=next-slot]');setText(next,tr('安全位置')+' ›');next.title=tr('選擇下一個安全位置');next.setAttribute('aria-label',tr('選擇下一個安全位置'));next.disabled=!n
 }
 function propose(x,z,stored=false){layoutMessage=null;if(guideOpen||tab!=='layout'||supply==='cage')return null;const l=read().state.layout,next=customLayout(l)?(MODULES.includes(supply)?command('catalog-preview',{id:supply,style:categoryStyle,x,z,remove:stored,turn:draft?.position?.turn??itemPosition().turn}):null):command('preview',{id:supply,x,z,stored});if(!next)return null;if(next.ok&&JSON.stringify(next.layout)===JSON.stringify(copyLayout(read().state.layout))){draft=null;notifyLayout();draftStatus();return null}if(draft&&JSON.stringify([draft.ok,draft.reason,draft.position])===JSON.stringify([next.ok,next.reason,next.position]))return draft;draft=next;notifyLayout();draftStatus();return draft}
 function nextSlot(){
  const p=draft?.position||itemPosition(),list=alternativeSlots().slice().sort((a,b)=>a.z-b.z||a.x-b.x)
  if(!list.length)return notice('暫無安全位置，返回觀察讓住客走開。',false)
  const idx=list.findIndex(v=>Math.abs(v.x-p.x)<.0001&&Math.abs(v.z-p.z)<.0001),v=list[(idx+1)%list.length];propose(v.x,v.z);notice('已選安全位置，請確認。')
 }
 function commit(){if(!draft?.ok)return;const old=copyLayout(read().state.layout),r=command('layout-replace',draft.layout);if(r.ok){undo.push(old);if(undo.length>12)undo.shift();draft=null;slotCache=null;notifyLayout();notice('已移動用品')}else{draft={...draft,...r};notifyLayout();notice(reasonCopy[r.reason]||reasonCopy.blocked,false)}render(true)}
 function undoLayout(){if(!undo.length||draft)return;const r=command('layout-replace',undo.at(-1));if(r.ok){undo.pop();slotCache=null;notifyLayout();notice('已撤銷布置')}else notice(reasonCopy[r.reason]||reasonCopy.blocked,false);render(true)}
 function selectResident(id,openCare=false){
  const held=read().held;if(held&&held.id!==id)return;const valid=read().state.residents.some(p=>p.id===id),previous=selectedId;selectedId=valid?id:''
  if(previous!==selectedId){folded=false;$('carePairChooser').open=false;$('carePairFirst').value='';$('carePairSecond').value='';pairGridSig=''}
  if(openCare&&tab!=='residents')setTab('residents')
  detailMode=!!selectedId&&(openCare||detailMode||!!held)
  if(selectedId&&[...feed.options].some(o=>o.value===selectedId))feed.value=selectedId
  onSelect?.(selectedId)
  if(openCare&&selectedId&&!held)command('follow',selectedId)
  render(true)
  if(openCare||!selectedId)inside.scrollTop=0
  if(openCare&&selectedId){
   const active=switchStrip.querySelector('[aria-pressed=true]')
   if(active)switchStrip.scrollLeft=active.offsetLeft-switchStrip.offsetLeft-(switchStrip.clientWidth-active.offsetWidth)/2
  }
  host.dispatchEvent(new Event('care-view-change'))
 }
 function selectedStatus(s,activity,held,lang){
  if(held&&held.id!==selectedId){selectedId=held.id;detailMode=true;onSelect?.(selectedId)}const p=s.residents.find(p=>p.id===selectedId);if(!p&&selectedId){selectedId='';detailMode=false;$('carePairChooser').open=false;onSelect?.('')}
  const card=$('careIndividual');card.hidden=!p
  if(p){$('careSelectedDot').className='careCoat '+p.color;setText($('careSelectedName'),formatName(p));setText($('careSelectedState'),tr(p.sex==='male'?'雄':'雌')+' · '+tr(stageText[lifeStage(p)])+' · '+Math.floor(p.age)+tr('虛擬天')+' · '+tr('健康')+' '+Math.round(p.health??100)+'% · '+tr('幸福度')+' '+Math.round(p.happiness??82)+'%')}
  const holding=!!held,own=p&&held?.id===p.id
  selectedActivity.hidden=!p||tab==='layout'

  if(p)setText(selectedActivity,formatName(p)+' · '+(own?tr(held.activity||(held.status==='held'?'正在手上觀察':'正在捧起／放回…')):tr(activityText[activity[p.id]]||'休息')))
  updateTopVisibility();updateFold()
  const hello=q('[data-act=hello]');setText(hello,holding?tr('輕輕撫摸'):lang==='en'?'Choose partner':'選擇配對');hello.setAttribute('aria-pressed',String(!holding&&$('carePairChooser').open))
  residentsPage.dataset.detail=String(detailMode&&!!p||holding)
  setText(detailBack,lang==='en'?'← All residents':'← 返回住客');detailBack.hidden=holding
  const rosterSig=JSON.stringify([lang,s.residents.map(x=>[x.id,x.name,appearanceKey(x)])])
  if((detailMode||holding)&&p&&rosterSig!==switchSig){switchSig=rosterSig;clearLazyPortraits(switchStrip);switchStrip.replaceChildren();for(const x of s.residents){const btn=document.createElement('button');btn.type='button';btn.dataset.switchResident=x.id;btn.innerHTML='<img alt=""><span></span>';btn.querySelector('span').textContent=formatName(x);btn.setAttribute('aria-label',formatName(x));visiblePortrait(btn.querySelector('img'),'resident',x);switchStrip.append(btn)}}
  switchStrip.hidden=holding;for(const btn of switchStrip.children)btn.setAttribute('aria-pressed',String(btn.dataset.switchResident===selectedId))
  residentsPage.dataset.held=String(holding)
  q('[data-act=park]').disabled=holding||!p;q('[data-act=park]').hidden=true;hand.hidden=!(own&&held?.status==='held');hand.disabled=!!heldSnackReason(s,selectedId)||!!held?.busy;setText(hand,tr(heldSnackReason(s,selectedId)==='snack-cooldown'?'零食冷卻中':'餵零食'));q('.carePlayRow').hidden=holding||customLayout(s.layout)&&!hasTerrace(s.layout)&&!hasFeature(s.layout,'sand')&&!customTunnel(s.layout);if(fixedTheme(s.layout.theme)){q('.carePlayRow').hidden=holding;const allowed=[['bridge','高架觀景台'],['wheel','跑輪'],['sandpit','乾沙浴'],['tunnel','地下洞道'],...(s.layout.theme==='lake'?[['lake','泳池漂浮']]:[])],old=$('carePlayStation').value;if([...$('carePlayStation').options].map(o=>o.value).join()!==allowed.map(a=>a[0]).join()){$('carePlayStation').replaceChildren(...allowed.map(([id,l])=>new Option(tr(l),id)));if(allowed.some(a=>a[0]===old))$('carePlayStation').value=old}}else if(customLayout(s.layout)){const allowed=Object.entries({bridge:'高架觀景台',sandpit:'沙地遊樂區',tunnel:'探索隧道'}).filter(([id])=>id==='bridge'?hasTerrace(s.layout):id==='tunnel'?!!customTunnel(s.layout):hasFeature(s.layout,'sand'));const old=$('carePlayStation').value;if([...$('carePlayStation').options].map(o=>o.value).join()!==allowed.map(a=>a[0]).join()){$('carePlayStation').replaceChildren(...allowed.map(([id,l])=>new Option(tr(l),id)));if(allowed.some(a=>a[0]===old))$('carePlayStation').value=old}}tip.hidden=!!p;setText(tip,lang==='en'?'Select a resident, then tap the ground to set a route.':'點選住客會自動跟隨。點地面，可依序加入路線。');hello.disabled=!p||holding&&!(own&&held.status==='held')||!!held?.busy
  const hold=q('[data-act=hold]');hold.disabled=!p||holding&&!own;setText(hold,tr(own?(held.status==='held'?'放回小屋':held.status==='returning'?'正在捧起／放回…':['approach','waking','waiting'].includes(held.status)?'取消捧起':'放回小屋'):'捧起觀察'))
  if(held?.status==='returning'||held?.status==='lifting')hold.disabled=true
  q('[data-act=clear-selection]').disabled=holding
  setText($('careHeldHint'),own?tr(held.status==='held'?'正在手上觀察':held.status==='waiting'?'等牠安全走出設施…':['approach','waking'].includes(held.status)?'正在走向你…':'正在捧起／放回…'):'')
  $('carePlayStation').disabled=holding;q('.carePlayRow').hidden=true
  q('[data-tab=layout]').disabled=holding||!!themeJob;q('[data-tab=residents]').disabled=holding
  const a=$('carePairFirst'),b=$('carePairSecond'),sig=JSON.stringify([lang,s.residents.map(p=>[p.id,p.name,p.sex,lifeStage(p)])])
  if(sig!==pairSignature){
   pairSignature=sig
   for(const [sl,l] of [[a,'第一位住客'],[b,'第二位住客']]){const prior=sl.value;sl.replaceChildren(new Option(tr(l),''),...s.residents.map(p=>new Option(formatName(p)+' '+(p.sex==='male'?'♂':'♀')+' '+tr(stageText[lifeStage(p)]),p.id)));if(s.residents.some(p=>p.id===prior))sl.value=prior}
  }
  if(selectedId&&a.value!==selectedId){a.value=selectedId;b.value=''}
  a.disabled=b.disabled=holding
  for(const [i,select] of [a,b].entries()){const p=s.residents.find(r=>r.id===select.value),card=pairPortraits.children[i],img=card.querySelector('img');if(p){if(img.dataset.coat!==appearanceKey(p)){schedulePortrait(img,'resident',p);img.dataset.coat=appearanceKey(p)}img.hidden=false;setText(card.querySelector('b'),formatName(p)+' '+(p.sex==='male'?'♂':'♀'))}else{img.hidden=true;setText(card.querySelector('b'),tr(i?'第二位住客':'第一位住客'))}}
  const globalReason=!hasFeature(s.layout,'house')?'shelter':pairSessionReason(s)
  const ownStage=p&&lifeStage(p)
  const pairLabel=(reason,stage)=>reason==='adults'&&stage!=='adult'?(lang==='en'?(stage==='young'?'This resident is still growing.':'This resident is a senior.'):(stage==='young'?'這位住客還在成長。':'這位住客已是老年。')):tr(reasonCopy[reason]||reasonCopy.blocked)
  const candidateReason=pairCandidateReason(s,[a.value,b.value])
  const reason=globalReason||candidateReason
  const selectedIneligible=ownStage&&ownStage!=='adult'
  const other=s.residents.find(r=>r.id===b.value)
  const otherStage=other?lifeStage(other):ownStage
  setText($('carePairReason'),selectedIneligible?pairLabel('adults',ownStage):reason?pairLabel(reason,otherStage):tr('指定配對就緒'))
  q('[data-act=pair-selected]').disabled=holding||!!reason||!hasFeature(s.layout,'house')
  q('[data-act=birth]').disabled=holding||q('[data-act=birth]').disabled
  const chooser=$('carePairChooser');chooser.hidden=!p||!detailMode||holding;const pairingUI=tab==='residents'&&chooser.open&&!chooser.hidden&&!inviteOpen&&!sending;pairFooter.hidden=!pairingUI;residentsPage.dataset.pairing=String(pairingUI)
  if(chooser.open&&!chooser.hidden){
   const all=s.residents.filter(x=>x.id!==selectedId).map(x=>({x,reason:pairCandidateReason(s,[selectedId,x.id])}))
   const eligible=all.filter(x=>!x.reason)
   const entries=eligible.length?eligible:all
   const key=JSON.stringify([lang,selectedId,entries.map(({x,reason})=>[x.id,x.name,appearanceKey(x),lifeStage(x),reason])])
   if(pairGridSig!==key){pairGridSig=key;clearLazyPortraits(pairGrid);pairGrid.replaceChildren();for(const {x,reason} of entries){const btn=document.createElement('button');btn.type='button';btn.className='carePairCandidate';btn.dataset.pairResident=x.id;btn.innerHTML='<img alt=""><b></b><small></small>';btn.querySelector('b').textContent=formatName(x)+' '+(x.sex==='male'?'♂':'♀');btn.querySelector('small').textContent=selectedIneligible?'':reason?pairLabel(reason,lifeStage(x)):tr('可配對');btn.disabled=!!reason;btn.title=btn.querySelector('small').textContent;visiblePortrait(btn.querySelector('img'),'resident',x);pairGrid.append(btn)}
    if(!entries.length){const note=document.createElement('p');note.textContent=lang==='en'?'No other residents yet.':'目前沒有其他住客。';pairGrid.append(note)}}
   for(const btn of pairGrid.querySelectorAll('[data-pair-resident]'))btn.setAttribute('aria-pressed',String(btn.dataset.pairResident===b.value))
   setText(pairClose,lang==='en'?'Cancel':'取消')
  }
 }
 function renderStatic(lang){
  if(lang===staticLang)return;staticLang=lang
  el.setAttribute('aria-label',tr('倉鼠小屋'))
  for(const [key,label] of Object.entries({care:'觀察',layout:tab==='layout'?'完成佈置':'佈置',residents:'住客'}))setText(q('[data-tab='+key+']'),tr(label))
  for(const [key,label] of Object.entries({birth:'隨機配對','pair-selected':'指定配對','clear-selection':'取消選取',hello:'選擇配對',hold:'捧起觀察',park:'引導遊玩','finish-layout':'完成佈置',adopt:'邀請新住客','cancel-pair':'取消本次配對',retrieve:'前往布置取回','replay-guide':'玩法提示','start-guide':'開始觀察'}))setText(q('[data-act='+key+']'),tr(label))
  for(const [id,label] of Object.entries({careGuideKicker:'從這裡開始',careGuideTitle:'歡迎來到倉鼠小屋',careGuideObserve:'選中住客後，直接點地面，牠會依序走到紅色標記。',careGuideArrange:'布置時住客暫時休息；按完成佈置，牠們安全返回。',careGuideResidents:'照料食水，或選兩位合適成年住客進行指定配對。',careGuidePause:'時間目前已暫停，準備好再開始。',careGuideRepair:'已修復舊佈置的通道，其他用品盡量保留。',careFoodLabel:'食物',careWaterLabel:'飲水',careFeedLabel:'選一隻小住客',careSpeedLabel:'倍率',careArrangeHint:'地面俯視 · 選用品，拖曳或點綠色位置。'}))setText($(id),tr(label))
  setText(q('#carePairChooser summary'),lang==='en'?'Choose a pair':'選擇配對');setText(q('[data-act=pair-selected]'),lang==='en'?'Confirm pair':'確認配對');setText(advanced.querySelector('summary'),lang==='en'?'More options':'更多選項');setText(legacyCage,lang==='en'?'Enclosure':'籠子');$('carePairFirst').setAttribute('aria-label',tr('第一位住客'));$('carePairSecond').setAttribute('aria-label',tr('第二位住客'));const play=$('carePlayStation'),prior=play.value;play.replaceChildren(...Object.entries({carousel:'旋轉花園',bridge:'高架觀景台',sandpit:'沙地遊樂區'}).map(([id,label])=>new Option(tr(label),id)));if(prior)play.value=prior;play.setAttribute('aria-label',tr('選擇遊樂設施'));setText($('careGuidePause'),tr('時間目前已暫停，準備好再開始。')+' '+tr('開始後可暫停時間或關閉自動配對。'));setText($('careFixedHint'),tr('綠色可放置；紅色代表碰撞或通道被擋。')+' '+tr('固定設施與管道不能移動')+' '+tr('布置時住客暫時休息，回到觀察會安全返回。'))
  for(const [a,l] of Object.entries({confirm:'確認放置',cancel:'取消預覽',store:'收納用品','undo-layout':'撤銷上次布置'}))setText(q('[data-act='+a+']'),tr(l))
  setText($('careTimeHint'),tr('僅觀察時累積遊戲時間；離開即暫停。')+' '+tr('每個遊戲日於 1× 約 20 秒；所有生命與食水共用時鐘。')+' '+tr('30 虛擬天成年；每胎 1–2 隻，繁衍上限 20；雙親約 30 虛擬天冷卻。'))
  setText(q('.careFoot'),tr('虛擬遊戲，不代表實際飼養方式。'));speed.setAttribute('aria-label',tr('倍率'))
 }
 function renderRoster(s,activity,lang,force){
  const sig=JSON.stringify([lang,s.residents.map(p=>[p.id,p.name,p.sex,p.color,p.breed,p.fur,p.bond,Math.round(p.happiness??82),activity[p.id],lifeStage(p),Math.floor(p.age),Math.round(p.health??100),Math.ceil(Math.max(0,ADULT_DAY-p.age)),Math.ceil(remainingFor(p,s.day)),p.frail])])
  if(force||rosterSignature!==sig){
   rosterSignature=sig;const roster=$('careRoster'),scroll=roster.scrollTop
   // Keep the same native buttons through behavior/health/calendar changes.
   // A tap, keyboard focus, or scroll is never invalidated by a background tick.
   const existing=new Map([...roster.querySelectorAll('.careResident')].map(row=>[row.dataset.resident,row]))
   const ids=new Set(s.residents.map(p=>p.id));for(const [id,row] of existing)if(!ids.has(id)){clearLazyPortraits(row);row.remove()}
   const empty=roster.querySelector(':scope > p');if(s.residents.length)empty?.remove()
   else if(!empty){const n=document.createElement('p');n.textContent=tr('空小屋：可以邀請新住客');roster.append(n)}else setText(empty,tr('空小屋：可以邀請新住客'))
   for(const p of s.residents){
    let row=existing.get(p.id)
    if(!row){row=document.createElement('button');row.type='button';row.className='careResident';row.dataset.resident=p.id;row.innerHTML='<img class="careResidentPortrait" alt=""><b></b><span></span><small class="careVitals"></small>';roster.append(row)}
    const selected=String(p.id===selectedId);if(row.dataset.selected!==selected){row.dataset.selected=selected;row.setAttribute('aria-pressed',selected)}const dot=row.querySelector('img'),title=row.querySelector('b'),age=row.querySelector('span'),vit=row.querySelector('small')
    if(dot.dataset.coat!==appearanceKey(p)){dot.dataset.coat=appearanceKey(p);visiblePortrait(dot,'resident',p)}
    setText(title,formatName(p));title.title=formatName(p)
    setText(age,(p.sex==='male'?'♂':'♀')+' · '+tr(stageText[lifeStage(p)])+(activity[p.id]?' · '+tr(activityText[activity[p.id]]||activityText.rest):''))
    setText(vit,tr('健康')+' '+Math.round(p.health??100)+'% · '+tr('幸福度')+' '+Math.round(p.happiness??82)+'%'+((p.health??100)<70?' · '+tr('需救援'):'')+(lifeStage(p)==='young'?' · '+tr('剩餘成長')+' '+daysLabel(ADULT_DAY-p.age):lifeStage(p)==='adult'?((p.health??100)<70?'':remainingFor(p,s.day)>0?' · '+tr('個體冷卻')+' '+daysLabel(remainingFor(p,s.day)):' · '+tr('可配對')):'')+((p.frail&&p.age<ADULT_DAY&&p.health<95)?' · '+tr('較虛弱'):''))
    vit.dataset.low=String((p.health??100)<70)
   }
   roster.scrollTop=scroll
  }
  const hs=JSON.stringify([lang,s.records]);if(force||hs!==historySignature){historySignature=hs;setText(q('#careHistory summary'),tr('生命紀錄')+' ('+s.records.length+')');$('careRecords').replaceChildren(...(s.records.length?s.records.slice().reverse().map(p=>{const r=document.createElement('div');r.textContent=formatName(p)+' · '+p.age+tr('虛擬天')+' · '+tr(stageText[p.stage])+' · '+tr(p.cause==='adopted'?'已送往虛擬新家':p.cause==='shortage'?'因缺少補給':p.cause==='frail'?'因體弱與缺少補給':'自然離世')+' · '+tr('遊戲日')+' '+Number(p.day||0).toFixed(1);return r}):[document.createTextNode(tr('暫無紀錄'))]))}
 }
 function render(force=false){
  if(!visible)return
  const {state:s,saved,activity={},refilling=[]}=read(),lang=language(),held=read().held;renderStatic(lang)
  const en=lang==='en',theme=HABITAT_THEMES.find(t=>t.id===s.layout.theme)
  setText(supplyTitle,en?'Supplies':'小屋補給')
  setText(themeLabel,theme?theme[en?'en':'zh']:en?'Custom Build':'自由佈置')
  themeLabel.hidden=guideOpen||!!tutorialStep||tab!=='care'||!!held
  setText(rosterHeading,(en?'Residents  ·  ':'住客  ·  ')+s.residents.length)
  rosterHeading.hidden=!!held||detailMode||sending||inviteOpen||guideOpen
  $('careGuideRepair').hidden=!s.layoutRepaired
  if(guideOpen){updateFold();updateTopVisibility();host.dataset.tutorial='false';$('careWarning').hidden=true;setText(guideSkip,tr('略過指引'));if(fixedTheme(s.layout.theme)){setText(q('[data-act=start-guide]'),lang==='en'?'Browse themes':'瀏覽主題');setText($('careGuideObserve'),lang==='en'?'Choose a theme or a custom layout; all share essential supplies.':'挑選主題或自定義；食盆與水壺已備好。')}else if(customLayout(s.layout)){setText(q('[data-act=start-guide]'),lang==='en'?'Start arranging':'開始布置');setText($('careGuideTitle'),lang==='en'?'Build your little world':'打造你的小小世界');setText($('careGuideObserve'),lang==='en'?'Food and water are already here. Choose a shelter first.':'食盆與水壺已備好，先選一間小屋。');setText($('careGuideArrange'),lang==='en'?'Choose bedding and play equipment.':'選擇喜歡的墊料及設施。')}return}
  host.dataset.tutorial=String(!!tutorialStep);tutor.hidden=!tutorialStep;const goal=tutorialStep===1?guideViewDone:tutorialStep===2?themeChanged:tutorialStep===3?guideCareDone:tutorialStep===4?!!selectedId||!s.residents.length:tutorialStep===5?guideFollowDone||!s.residents.length:guideCameraDone||!s.residents.length;
  if(tutorialStep){const step=guideText[tutorialStep-1];setText(tutor.querySelector('strong'),tutorialStep+'/6 · '+(lang==='en'?step[0]:guideTitles[tutorialStep-1]));setText(tutor.querySelector('.careTutorHint'),goal?(lang==='en'?'✓ Action complete. Tap Continue when ready.':'✓ 動作完成，準備好後點繼續。'):lang==='en'?step[2]:step[1]);setText(tutor.querySelector('[data-act=guide-next]'),lang==='en'?(tutorialStep===6?'Finish':'Continue'):(tutorialStep===6?'完成教學':'完成動作，繼續'));tutor.querySelector('[data-act=guide-next]').disabled=!goal;setText(tutor.querySelector('[data-act=guide-skip]'),tr('略過指引'));requestAnimationFrame(()=>drawGuide(goal))}else spot.hidden=true

  const paused=s.paused||tab==='layout'||!!held,clock=$('careClockButton')
  setText($('careDay'),tr('遊戲日')+' '+s.day.toFixed(1));setText($('careSaved'),(paused?tr('暫停中')+' · ':'')+tr(saved?'已自動保存':'暫時無法保存'))
  setText(clock,s.paused?'▶':'Ⅱ');clock.title=tr(s.paused?'繼續時間':'暫停時間');clock.setAttribute('aria-label',clock.title);clock.setAttribute('aria-pressed',String(s.paused));clock.disabled=tab==='layout'||!!held
  if(speed.value!==s.speed)speed.value=s.speed;speed.disabled=false
  const warn=$('careWarning'),stored=s.layout.stored?.find(id=>id==='food'||id==='water'),missing=shortage(s),low=s.food<20||s.water<20,recover=!missing&&s.residents.some(p=>(p.health??100)<100)
  warn.hidden=!stored&&!missing&&!low&&!recover;setText($('careWarningText'),tr(stored?'食盆或水瓶已收納，取回後才可使用。':!s.residents.length&&(missing||low)?'空小屋：先補充食水，再邀請住客。':missing?'缺少食水！住客需要照料，健康會逐步下降。':low?'補給不足，請補充食水。':'正在恢復健康'));warn.dataset.urgent=String(missing);q('[data-act=retrieve]').hidden=!stored||tab==='layout'
  for(const id of ['food','water']){
   const busy=refilling.includes(id),b=q('[data-act=fill-'+id+']');b.disabled=tab==='layout'||s.layout.stored?.includes(id)||s[id]>=99.5||busy;setText(b.querySelector('.quickAction'),tr(busy?'正在補給':s[id]>=99.5?'已補滿':s.layout.stored?.includes(id)?'前往布置取回':id==='food'?'加飼料':'加水'))
   const k=id[0].toUpperCase()+id.slice(1),v=s[id]<.05?0:Math.ceil(s[id]);
   const level=v===0?'empty':v<25?'low':'ok'
   if(b.dataset.level!==level)b.dataset.level=level
   if(b.getAttribute('aria-busy')!==String(busy))b.setAttribute('aria-busy',String(busy))
   $('care'+k).value=s[id];setText($('care'+k+'Value'),v+'%')
  }
  sharedSnack.disabled=tab==='layout'||!!held||refilling.includes('food')||s.food>=99.5||s.layout.stored?.includes('food');setText(sharedSnack,lang==='en'?'Share a treat':'分享小零食')
  const birth=lifePairReason(s),advice=pairAdvice(s),pair=s.pairing,a=pair&&s.residents.find(p=>p.id===pair.father),b=pair&&s.residents.find(p=>p.id===pair.mother)
  const adv={empty:'空小屋：可以邀請新住客',growth:'等待幼鼠長大',health:'先照料健康',family:'同一家族，需新住客',partners:'無合適伴侶，可邀請新住客',full:'達到繁衍上限，可送養住客騰出名額',care:'缺食水'}
  let text=pair?(a&&b?formatName(a)+' ♥ '+formatName(b)+' · ':'')+(pair.phase==='courtship'?tr('正在配對'):pair.waitingSince!==null?tr('待安全位置'):pair.delivered>0?tr('正在迎接幼鼠'):tr('回小屋築巢'))+' · '+tr('此胎')+' '+pair.delivered+'/'+pair.planned+(pair.phase==='nesting'&&pair.dueDay>s.day?' · '+daysLabel(pair.dueDay-s.day):''):birth==='cooldown'?tr('冷卻')+' · '+daysLabel(remainingCooldown(s)):birth?tr(adv[advice]||reasonCopy[birth]||'尚未發現可配對住客，請邀請新夫婦或等待成長。'):!hasFeature(s.layout,'house')?tr('先放置一間小屋。'):tr('可繁衍')
  const outcome=s.lastPairOutcome;if(!pair&&outcome&&s.day-outcome.day<=2)text=tr(({complete:'本次配對結束',cancelled:'配對已取消',space:'沒有安全位置，已結束本次配對',care:'補給或健康不足，已結束本次配對'})[outcome.reason])+' · '+tr('已出生')+' '+outcome.delivered+' · '+text
  pairActivity.hidden=!pair||tab==='layout'
  if(pair){const phase=pair.phase==='courtship'?'正在配對':pair.waitingSince!==null?'待安全位置':pair.delivered>0?'正在迎接幼鼠':'回小屋築巢';setText(pairActivity,[a&&formatName(a),b&&formatName(b)].filter(Boolean).join(' ♥ ')+' · '+tr(phase)+(s.paused?' · '+tr('暫停中'):''))}
  $('careBirthHint').hidden=!!pair
  if(s.paused)text=tr('暫停中')+' · '+text;setText($('careBirthHint'),text+' · '+(lang==='en'?'Breeding ':'繁衍 ')+Math.min(s.residents.length,MAX_BREEDING_RESIDENTS)+'/'+MAX_BREEDING_RESIDENTS);q('[data-act=birth]').disabled=!!birth||s.paused||!hasFeature(s.layout,'house');q('[data-act=cancel-pair]').hidden=!pair
  const empty=!s.residents.length;for(const node of [$('careFeedLabel'),q('.careFeedRow'),$('careFeedHint'),q('[data-act=birth]'),q('[data-act=auto-pair]')])node.hidden=empty
  renderInvite(s,lang);renderSending(s,lang)
  const auto=q('[data-act=auto-pair]');auto.setAttribute('aria-pressed',String(s.autoPair));setText(auto,tr('自然繁衍')+' · '+(lang==='en'?(s.autoPair?'On':'Off'):(s.autoPair?'開啟':'關閉')))
  const fs=JSON.stringify([lang,s.residents.map(p=>[p.id,p.name,lifeStage(p)])]),selected=feed.value
  if(fs!==feedSignature){feedSignature=fs;feed.replaceChildren(...s.residents.map(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=formatName(p)+' · '+tr(stageText[lifeStage(p)]);return o}));if(!s.residents.length){const o=document.createElement('option');o.textContent=tr('沒有住客');o.value='';feed.append(o)}if(s.residents.some(p=>p.id===selected))feed.value=selected}
  const pending=s.pendingSnack,feedBtn=q('[data-act=feed]');if(pending)feed.value=pending.id;feed.disabled=!!pending||!s.residents.length||!!held
  const sr=snackReason(s,feed.value),person=s.residents.find(p=>p.id===feed.value),out=s.lastSnackOutcome
  feedBtn.disabled=!!held||!pending&&!!sr;setText(feedBtn,tr(pending?'取消餵食':'餵一口'))
  let feedHint=pending?tr(s.paused?'暫停中，繼續後會前往食盆。':'餵食已排隊，抵達食盆才扣 5%。'):sr==='snack-cooldown'?tr('餵食冷卻')+' · '+daysLabel(person.snackReadyDay-s.day):tr('額外餵食抵達才扣 5%，食水充足可補少量健康。')
  if(!pending&&out&&s.day-out.day<2)feedHint=tr(out.reason==='fed'?'餵食完成':out.reason==='cancelled'?'已取消餵食，沒有扣除食物。':out.reason==='space'?'待食盆有安全位置再試。':'餵食未完成，請補給後重試。')+(out.gain>0?' · '+tr('健康恢復')+' +'+Math.round(out.gain)+'%':'')
  setText($('careFeedHint'),'');feedBtn.disabled=true;selectedStatus(s,activity,held,lang)
  if(tab==='layout'){renderThemes(s,lang);renderCatalog(s,lang);switcher.hidden=true;setText(switcher,lang==='en'?(customLayout(s.layout)?'Restore saved carnival layout':'Keep carnival & start free layout'):(customLayout(s.layout)?'返回已保存的遊樂園布置':'保留遊樂園，開始自由布置'));if(!customLayout(s.layout))for(const [id,data] of Object.entries({...SUPPLIES,cage:{name:'籠子'}})){const b=q('[data-supply='+id+']');setText(b,tr(data.name)+(s.layout.stored?.includes(id)?' · '+tr('已收納'):''));b.dataset.active=String(id===supply);b.setAttribute('aria-pressed',String(id===supply))}draftStatus()}
  if(tab==='residents'&&!held&&!detailMode&&!inviteOpen&&!sending)renderRoster(s,activity,lang,force)
 }
 function finishArrangement(){
  if(themeJob)return
  if(draft){if(!draft.ok){notice(reasonCopy[draft.reason]||'預覽無效，請換位置',false);return}commit();if(draft)return}
  setTab('care')
 }
 function backRoster(){if(read().held)return;folded=false;detailMode=false;$('carePairChooser').open=false;selectResident('');command('stop-follow');render(true);inside.scrollTop=0}
 function click(e){const b=e.target.closest('button');if(!b||b.disabled)return
  if(b.dataset.theme){chooseTheme(b.dataset.theme);return}
  if(b.dataset.look){pickLook(b.dataset.look);return}
  if(b.dataset.resident||b.dataset.switchResident){selectResident(b.dataset.resident||b.dataset.switchResident,true);return}
  if(b.dataset.pairResident){$('carePairSecond').value=b.dataset.pairResident;render(true);return}
  if(b.dataset.tab){if(b.dataset.tab==='layout'&&tab==='layout'){finishArrangement();return}if(b.dataset.tab==='residents'&&tab==='residents'&&!read().held){backRoster();return}if(b.dataset.tab==='care'&&tab!=='care'){selectResident('');command('stop-follow')}setTab(b.dataset.tab);return}
  if(b.dataset.style!==undefined)chooseStyle(Number(b.dataset.style))
  if(b.dataset.supply)setSupply(b.dataset.supply)
  const a=b.dataset.act
  if(a==='open-send'){sending=true;sendIds.clear();if(selectedId)sendIds.add(selectedId);sendSig='';render(true);sendPanel.scrollIntoView({block:'nearest'})}
  if(a==='cancel-send'){sending=false;sendIds.clear();render(true)}
  if(a==='confirm-send'&&sending){const r=command('send-home',[...sendIds]);if(r.ok){sending=false;sendIds.clear();selectedId='';onSelect?.('');render(true);notice('送養完成')}else sayResult(r)}
  if(a==='rotate-item'){const p=draft?.position||itemPosition();draft=command('catalog-preview',{id:supply,style:categoryStyle,x:p.x,z:p.z,turn:turnIndex((p.turn||0)+1)});notifyLayout();render(true)}
  if(a==='start-guide')startGuide()
  if(a==='guide-next')nextGuide()
  if(a==='guide-skip')finishGuide()
  if(a==='switch-layout'){draft=null;undo=[];slotCache=null;const r=command('switch-layout');if(r.ok){onLayout?.(null,null);supply=customLayout(read().state.layout)?'house':'cage';categoryStyle=supply==='cage'?read().state.layout.cageStyle||0:0;catalogSig='';notifyLayout();render(true);notice('已移動用品')}else sayResult(r)}
  if(a==='hand-snack')run('hand-snack',{id:selectedId},null)
  if(a==='replay-guide')openGuide()
  if(a==='pause-clock'){const pause=!read().state.paused;run('pause-clock',pause,pause?'已暫停遊戲時間':'已繼續遊戲時間')}
  if(a==='retrieve'){const id=read().state.layout.stored?.find(id=>id==='food'||id==='water');if(id){setTab('layout');setSupply(id)}}
  if(a==='fill-snack')run('fill-snack','food',null)
  if(a==='fill-food')run('fill','food',null)
  if(a==='fill-water')run('fill','water',null)
  if(a==='feed')return // Obsolete individual bowl feeding is never offered.
  if(a==='birth'){const r=run('birth',null,'已開始配對');if(r.ok)$('carePairChooser').open=false}
  if(a==='pair-selected'){const r=run('birth',[$('carePairFirst').value,$('carePairSecond').value]);if(r.ok){$('carePairChooser').open=false;inside.scrollTop=0}render(true)}
  if(a==='clear-selection')backRoster()
  if(a==='hello'&&selectedId){if(read().held?.status==='held')run('pet-held',selectedId,null);else {const c=$('carePairChooser');c.open=!c.open;$('carePairFirst').value=selectedId;$('carePairSecond').value='';pairGridSig='';render(true);inside.scrollTop=0}}
  if(a==='close-pair'){$('carePairChooser').open=false;render(true);inside.scrollTop=0}
  if(a==='back-roster')backRoster()
  if(a==='park')run('park',{id:selectedId,station:$('carePlayStation').value},'正在前往遊樂區')
  if(a==='hold'){const h=read().held;const r=run(h?'release':'hold',selectedId,null);if(r.ok&&tutorialStep===5){guideFollowDone=true;render(true)}}
  if(a==='finish-layout')finishArrangement()
  if(a==='cancel-pair')run('cancel-pair',null,'配對已取消')
  if(a==='auto-pair')run('auto-pair',!read().state.autoPair,'已調整配對設定')
  if(a==='browse-looks')openLookGallery(Number(b.dataset.inviteIndex))
  if(a==='adopt')openInvite()
  if(a==='cancel-invite'){if(galleryIndex!==null){closeLookGallery();return}inviteSuccess='已取消邀請，未新增住客';closeInvite()}
  if(a==='confirm-invite'&&inviteOpen){const result=command('adopt',inviteDraft.map(x=>({...x})));if(result.ok){inviteSuccess='已邀請兩位新住客';closeInvite(false);selectResident(result.residents[0].id,true)}else{inviteError=result.reason||'blocked';renderInvite(read().state,language())}}
  if(a==='next-slot')nextSlot()
  if(a==='confirm')commit()
  if(a==='cancel'){draft=null;notifyLayout();render(true);notice('已取消預覽')}
  if(a==='store'){const p=itemPosition();propose(p.x,p.z,true)}
  if(a==='undo-layout')undoLayout()
 }
 el.addEventListener('click',click);nav.addEventListener('click',click);hud.addEventListener('click',click);topResident.addEventListener('click',()=>{if(tab==='residents')backRoster();else {selectResident('');setTab('residents')}});clockDock.addEventListener('click',click);
 q('.careTabs').addEventListener('keydown',e=>{if(guideOpen||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();e.stopPropagation();const i=buttons.findIndex(b=>b.dataset.tab===tab),n=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowLeft'?2:1))%3;setTab(buttons[n].dataset.tab);buttons[n].focus()})
 $('carePairChooser').addEventListener('toggle',()=>render(true));feed.addEventListener('change',()=>selectResident(feed.value));feed.addEventListener('click',()=>{if(!selectedId&&feed.value)selectResident(feed.value)});$('carePairFirst').addEventListener('change',()=>render(true));$('carePairSecond').addEventListener('change',()=>render(true));speed.addEventListener('change',()=>run('speed',speed.value,'已調整時間速度'))
 return {element:el,show(tutorial=false){visible=true;folded=false;detailMode=false;inviteOpen=false;inviteError='';inviteSuccess='';inviteDraft=[];categorySig='';layoutMessage=null;el.hidden=false;selectedId='';onSelect?.('');draft=null;undo=[];slotCache=null;$('carePairChooser').open=false;guideOpen=tutorial||!read().state.guideSeen;tutorialStep=0;catalogSig='';supply=customLayout(read().state.layout)?'house':'cage';categoryStyle=supply==='cage'?read().state.layout.cageStyle||0:read().state.layout.catalog?.items.house?.style||0;tab='care';syncPages();inside.scrollTop=0;notifyLayout();render(true);$('careNotice').hidden=true;if(!guideOpen&&read().state.layoutRepaired){notice('已修復舊佈置的通道，其他用品盡量保留。');command('ack-layout-repair',true)}},hide(){stopTheme();folded=false;commandNote.hidden=true;clearTimeout(commandNoteTimer);topStatus.hidden=true;detailMode=false;draft=null;selectedId='';onSelect?.('');visible=false;guideOpen=false;tutorialStep=0;slotCache=null;el.hidden=true;nav.hidden=true;hud.hidden=true;topStatus.hidden=true;themeLabel.hidden=true;clockDock.hidden=true;sending=false;sendIds.clear();clearTimeout(noticeTimer);notifyLayout()},render,selectResident,get selectedId(){return selectedId},get view(){return guideOpen?'guide':tab},guideNotice(s,ok=true){if(tutorialStep===5&&ok){guideFollowDone=true;render(true)}guideNotice(s,ok)},reacted(name){notice(formatName({name})+' · '+tr('已注意到你'))},focusStart(){if(guideOpen)q('[data-act=start-guide]').focus({preventScroll:true})},get guideOpen(){return guideOpen},get inviting(){return inviteOpen},cancelInvite(){if(inviteOpen){if(galleryIndex!==null)closeLookGallery();else{inviteSuccess='已取消邀請，未新增住客';closeInvite()}}},get collapsed(){return el.dataset.collapsed==='true'},get choosingPair(){return visible&&tab==='residents'&&$('carePairChooser').open},get clockAllowed(){return visible&&!inviteOpen&&!sending&&!guideOpen&&!tutorialStep&&tab!=='layout'&&!read().held&&!read().state.paused},get editSupply(){return visible&&!guideOpen&&tab==='layout'?(themeChooser.open?'cage':supply):null},get draft(){return draft},get position(){return itemPosition()},nudge(dx,dz){const p=draft?.position||itemPosition();return propose(p.x+dx,p.z+dz)},propose,cancelPreview(){draft=null;notifyLayout();render(true)},slots}
}
