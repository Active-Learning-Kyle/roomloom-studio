import {lifeStage,SUPPLIES,MAX_RESIDENTS,SPEEDS} from './hamster-care.js'
import {lifePairReason,pairs} from './hamster-life.js'
const copy={
 '倉鼠小屋':'Hamster house','照料':'Care','佈置':'Arrange','住客':'Residents','食物':'Food','飲水':'Water','補充飼料':'Refill food','補水':'Refill water','餵一口':'Give a snack','繁衍 +1':'Welcome a baby +1','迎接住客':'Welcome a resident','遊戲日':'Game day','幼年':'Young','成年':'Adult','老年':'Senior','生命紀錄':'Life records','暫無紀錄':'No records yet','時間速度':'Time speed','舒緩':'Relaxed','標準':'Standard','快速':'Fast','僅觀察時累積遊戲時間；離開即暫停。':'Game time runs only here; it pauses when you leave.','食盆':'Food bowl','水瓶':'Water bottle','木質玩具':'Wooden toy','選用品後拖曳模型，或按箭頭移動。':'Select an accessory, then drag it or use the arrows.','管道、跑輪及平台固定，保持通道暢通。':'Tunnels, wheel and terraces stay fixed to keep routes clear.','向左':'Left','向右':'Right','已補充食物':'Food refilled','已加水':'Water refilled','已餵食':'Snack given','已迎接新住客':'New resident welcomed','已移動用品':'Accessory moved','已調整時間速度':'Time speed updated','最多 10 位小住客，現在已滿。':'All 10 resident places are occupied.','需要至少兩位成年住客。':'At least two adult residents are needed.','請等候繁衍冷卻結束。':'Please wait for the cooldown to end.','目前沒有安全空間，稍候再試。':'No safe space right now; try again shortly.','此位置會碰到其他用品或堵住通道。':'This position would collide or block a route.','已到可移動範圍邊緣。':'At the edge of the safe range.','小住客正在此處，稍候再移動。':'A resident is here; wait before moving.','先補充食物吧。':'Refill food first.','只在少於兩位住客時可以迎接成年新住客。':'Welcome an adult only when fewer than two residents remain.','已自動保存':'Saved locally','暫時無法保存':'Unable to save locally','虛擬遊戲，不代表實際飼養方式。':'Fictional game, not real pet-care advice.','選擇餵食對象':'Choose a resident','沒有住客':'No residents','天':'d','灰灰':'Gray','雪球':'Snowball','金豆':'Goldie','奶糖':'Cream','芝麻':'Sesame','灰豆':'Graybean','已到上限':'At capacity','冷卻':'Cooldown','可繁衍':'Ready','成年住客不足':'Need adults'
}
Object.assign(copy,{'尋找合適伴侶':'Find a compatible partner','已開始配對':'Pairing started','正在相互認識':'Getting to know each other','回小屋築巢':'Nesting in the little house','等待寶寶出生':'Waiting for the baby','自動配對':'Automatic pairing','手動配對':'Manual pairing','已調整配對設定':'Pairing preference updated','雄':'Male','雌':'Female','伴侶':'Partner','沒有伴侶':'No partner','需要異性且非直系／同胞的成年住客。':'A compatible unrelated adult pair is needed.','正在配對或築巢，請稍候。':'Pairing or nesting is already in progress.','輕點倉鼠讓牠轉頭或醒來。':'Tap a hamster to get its attention.','已注意到你':'Noticed you','邀請新住客':'Invite a resident','配對繁衍':'Pair & nest','新寶寶會在安全的地方出生。':'The baby arrives when there is a safe place.'})
const reasonCopy={partners:'需要異性且非直系／同胞的成年住客。',nesting:'正在配對或築巢，請稍候。',full:'最多 10 位小住客，現在已滿。',adults:'需要至少兩位成年住客。',cooldown:'請等候繁衍冷卻結束。',space:'目前沒有安全空間，稍候再試。',blocked:'此位置會碰到其他用品或堵住通道。',edge:'已到可移動範圍邊緣。',occupied:'小住客正在此處，稍候再移動。',food:'先補充食物吧。',adopt:'只在少於兩位住客時可以迎接成年新住客。'}
const activityText={sleep:'睡覺',rest:'休息',eat:'吃東西',drink:'喝水',wheel:'跑輪',tube:'探索管道',play:'追逐玩耍',explore:'探索',courtship:'相互認識',nesting:'築巢',alert:'留意動靜',curious:'好奇',dispute:'小小爭執',terrace:'探索平台',hide:'躲藏'}
Object.assign(copy,{'睡覺':'Sleeping','休息':'Resting','吃東西':'Eating','喝水':'Drinking','跑輪':'Running','探索管道':'Exploring tunnels','追逐玩耍':'Playing chase','探索':'Exploring','相互認識':'Bonding','築巢':'Nesting','留意動靜':'Alert','好奇':'Curious','小小爭執':'Brief squabble','探索平台':'On a terrace','躲藏':'Hiding'})
const stageText={young:'幼年',adult:'成年',senior:'老年'}
export function makeHabitatCarePanel(host,{language,read,command,onLayout}){
 const tr=s=>language()==='en'?(copy[s]||s):s
 const el=document.createElement('div');el.setAttribute('role','region');el.className='habitatCare';el.hidden=true;el.setAttribute('aria-label','Hamster care')
 el.innerHTML='<div class="careTabs" role="tablist"><button data-tab="care" role="tab"></button><button data-tab="layout" role="tab"></button><button data-tab="residents" role="tab"></button></div><div class="careInside"><div class="careMeta"><span id="careDay"></span><span id="careSaved"></span></div><section data-page="care"><div class="careMeters"><div><label id="careFoodLabel"></label><strong id="careFoodValue"></strong><progress id="careFood" max="100"></progress></div><div><label id="careWaterLabel"></label><strong id="careWaterValue"></strong><progress id="careWater" max="100"></progress></div></div><div class="careButtons"><button data-act="fill-food"></button><button data-act="fill-water"></button></div><label id="careFeedLabel" for="careFeedTarget"></label><div class="careFeedRow"><select id="careFeedTarget"></select><button data-act="feed"></button></div><button data-act="birth" class="carePrimary"></button><small id="careBirthHint" aria-live="polite"></small><button data-act="auto-pair" aria-pressed="false"></button><button data-act="adopt" hidden></button></section><section data-page="layout" hidden><p id="careArrangeHint"></p><div class="careSupplyChoices"><button data-supply="food"></button><button data-supply="water"></button><button data-supply="toy"></button></div><div class="careMoveRow"><button data-act="left">←</button><b id="careSelected"></b><button data-act="right">→</button></div><small id="careFixedHint"></small></section><section data-page="residents" hidden><div id="careRoster" class="careRoster"></div><label id="careSpeedLabel" for="careSpeed"></label><select id="careSpeed"><option value="gentle"></option><option value="normal"></option><option value="fast"></option></select><p id="careTimeHint"></p><details id="careHistory"><summary></summary><div id="careRecords"></div></details></section><small class="careFoot"></small></div><output id="careNotice" role="status" aria-live="polite"></output>'
 host.append(el)
 const $=id=>el.querySelector('#'+id),q=s=>el.querySelector(s)
 let tab='care',supply='food',visible=false,signature='',noticeTimer=0
 const feed=$('careFeedTarget'),speed=$('careSpeed')
 const formatName=p=>language()==='en'?String(p.name).replace(/^([^ ]+)/,name=>copy[name]||name):p.name
 function setText(node,s){if(node.textContent!==s)node.textContent=s}
 function notice(s,ok=true){
  const n=$('careNotice');setText(n,tr(s));n.dataset.ok=String(ok);n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.hidden=true},2700)
 }
 function sayResult(result,success){if(result.ok)notice(success);else notice(reasonCopy[result.reason]||reasonCopy.blocked,false);render(true);return result}
 function run(action,value,success){return sayResult(command(action,value),success)}
 function setTab(next){tab=next;for(const b of el.querySelectorAll('[data-tab]')){const yes=b.dataset.tab===tab;b.setAttribute('aria-selected',String(yes));b.dataset.active=String(yes)}for(const p of el.querySelectorAll('[data-page]'))p.hidden=p.dataset.page!==tab;onLayout?.(tab==='layout'?supply:null);render(true)}
 function setSupply(id){supply=id;for(const b of el.querySelectorAll('[data-supply]'))b.dataset.active=String(b.dataset.supply===id);onLayout?.(tab==='layout'?supply:null);render(true)}
 function render(force=false){
  if(!visible)return
  const {state:s,saved,activity={}}=read(),lang=language(),birth=lifePairReason(s)
  setText($('careDay'),tr('遊戲日')+' '+s.day.toFixed(1))
  setText($('careSaved'),tr(saved?'已自動保存':'暫時無法保存'))
  for(const k of ['Food','Water']){const v=Math.ceil(s[k.toLowerCase()]);$( 'care'+k).value=v;setText($('care'+k+'Value'),v+'%')}
  const pair=s.pairing,a=pair&&s.residents.find(p=>p.id===pair.father),b=pair&&s.residents.find(p=>p.id===pair.mother)
  const text=pair?(a&&b?formatName(a)+' ♥ '+formatName(b)+' · ':'')+(pair.phase==='courtship'?tr('正在相互認識'):tr('回小屋築巢')+' · '+Math.max(0,Math.ceil((pair.due-s.day)*SPEEDS[s.speed]))+'s'):birth==='full'?tr('已到上限'):birth==='partners'?tr('尋找合適伴侶'):birth==='cooldown'?tr('冷卻')+' · '+Math.max(1,Math.ceil((s.nextBirth-s.day)*SPEEDS[s.speed]))+'s':tr('可繁衍')
  setText($('careBirthHint'),text+' · '+s.residents.length+'/'+MAX_RESIDENTS)
  q('[data-act=adopt]').hidden=s.residents.length>=MAX_RESIDENTS||s.residents.length>=2&&pairs(s).length>0
  q('[data-act=birth]').disabled=!!birth;const auto=q('[data-act=auto-pair]');auto.setAttribute('aria-pressed',String(s.autoPair));setText(auto,tr(s.autoPair?'自動配對':'手動配對'))
  speed.value=s.speed
  const sig=JSON.stringify([lang,tab,s.residents.map(p=>[p.id,p.name,p.color,p.sex,p.bond,activity[p.id],lifeStage(p),Math.floor(p.age)]),s.records,supply,s.autoPair,s.pairing?.phase])
  if(!force&&sig===signature)return
  signature=sig
  for(const [key,label] of Object.entries({care:'照料',layout:'佈置',residents:'住客'}))setText(q('[data-tab='+key+']'),tr(label))
  for(const [key,label] of Object.entries({'fill-food':'補充飼料','fill-water':'補水',feed:'餵一口',birth:'配對繁衍',adopt:'邀請新住客'}))setText(q('[data-act='+key+']'),tr(label))
  setText($('careFoodLabel'),tr('食物'));setText($('careWaterLabel'),tr('飲水'));setText($('careFeedLabel'),tr('選擇餵食對象'))
  setText($('careArrangeHint'),tr('選用品後拖曳模型，或按箭頭移動。'));setText($('careFixedHint'),tr('管道、跑輪及平台固定，保持通道暢通。'))
  for(const [id,data] of Object.entries(SUPPLIES)){const b=q('[data-supply='+id+']');setText(b,tr(data.name));b.dataset.active=String(id===supply)}
  setText($('careSelected'),tr(SUPPLIES[supply].name));q('[data-act=left]').setAttribute('aria-label',tr('向左'));q('[data-act=right]').setAttribute('aria-label',tr('向右'))
  const selected=feed.value
  feed.replaceChildren(...s.residents.map(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=formatName(p)+" · "+tr(stageText[lifeStage(p)]);return o}))
  if(!s.residents.length){const o=document.createElement('option');o.textContent=tr('沒有住客');o.value='';feed.append(o)}
  if(s.residents.some(p=>p.id===selected))feed.value=selected
  for(const [value,label] of Object.entries({gentle:'舒緩',normal:'標準',fast:'快速'}))setText(speed.querySelector('[value='+value+']'),tr(label))
  speed.value=s.speed;setText($('careSpeedLabel'),tr('時間速度'));setText($('careTimeHint'),tr('僅觀察時累積遊戲時間；離開即暫停。'));setText(q('.careFoot'),tr('虛擬遊戲，不代表實際飼養方式。'))
  $('careRoster').replaceChildren(...s.residents.map(p=>{const row=document.createElement('div');row.className='careResident';const dot=document.createElement('i');dot.className='careCoat '+p.color;const title=document.createElement('b');title.textContent=formatName(p);const age=document.createElement('span'),mate=s.residents.find(a=>a.id===p.bond);age.textContent=tr(p.sex==='male'?'雄':'雌')+' · '+tr(stageText[lifeStage(p)])+' · '+Math.floor(p.age)+tr('天')+(mate?' · ♥ '+formatName(mate):'')+(activity[p.id]?' · '+tr(activityText[activity[p.id]]||activityText.rest):'');row.append(dot,title,age);return row}))
  setText(q('#careHistory summary'),tr('生命紀錄')+' ('+s.records.length+')')
  $('careRecords').replaceChildren(...(s.records.length?s.records.slice().reverse().map(p=>{const r=document.createElement('div');r.textContent=formatName(p)+' · '+p.age+tr('天')+' · '+tr(stageText[p.stage]);return r}):[document.createTextNode(tr('暫無紀錄'))]))
 }
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return
  if(b.dataset.tab)setTab(b.dataset.tab)
  if(b.dataset.supply)setSupply(b.dataset.supply)
  const a=b.dataset.act
  if(a==='fill-food')run('fill','food','已補充食物')
  if(a==='fill-water')run('fill','water','已加水')
  if(a==='feed')run('feed',feed.value,'已餵食')
  if(a==='birth')run('birth',null,'已開始配對')
  if(a==='auto-pair')run('auto-pair',!read().state.autoPair,'已調整配對設定')
  if(a==='adopt')run('adopt',null,'已迎接新住客')
  if(a==='left'||a==='right')run('move',{id:supply,x:read().state.layout[supply]+(a==='left'?-.01:.01)},'已移動用品')
 })
 speed.addEventListener('change',()=>run('speed',speed.value,'已調整時間速度'))
 return {element:el,show(){visible=true;el.hidden=false;setTab('care');setSupply(supply);$('careNotice').hidden=true},hide(){visible=false;el.hidden=true;clearTimeout(noticeTimer);onLayout?.(null)},render,reacted(name){notice(name+' · '+tr('已注意到你'))},get editSupply(){return visible&&tab==='layout'?supply:null},move(x){if(tab!=='layout')return;return run('move',{id:supply,x},'已移動用品')},dragMove(x){if(tab!=='layout')return;const result=command('move',{id:supply,x});if(result.ok)render(true);return result},dragFinish(result){if(result?.ok)notice('已移動用品');else if(result)notice(reasonCopy[result.reason]||reasonCopy.blocked,false)}}
}
