const pool=[[["桜華 忠臣",860],["クー・シー",880],["コラプス",900],["アダム",900],["ルルカ",930],["シャルル・リヒター",930]],[["レム",960],["アイズ",990],["シャドウ（シド・カゲノー）",1000],["イグニス",1000],["アーチャー（ギルガメッシュ）",1030]],[["アクセラレータ",940],["ニーズヘッグ",940],["猫宮ひなた",940],["岡部 倫太郎",940],["みりぽゆ",950]],[["ソーン＝ユーリエフ",880],["芥川龍之介",970],["アクセラレータ",1030],["ロックマン.EXE＆光熱斗",1040],["レゼ",1040]],[["ジャンヌダルク",890],["アミスター=バランディン",920],["めぐみん",940],["青春アリス",940],["トマス",970],["ラヴィ",970]],[["グスタフ",840],["鬼ヶ式うら",940],["エドワード・エルリック",1070],["ジャンヌダルク",1100],["めぐみん",1100],["ラヴィ",1100],["ジャスティス",1100]],[["Voidoll",770],["十文字アタリ",890],["上条当麻",890],["コクリコ",940],["ザック＆レイチェル",940],["ジョーカー",940],["ラム",940],["中島敦",940],["チーちゃん",940],["キルア=ゾルディック",940],["セイバー（リチャード1世）",940],["パワー（血の悪魔）",940]],[["コクリコ",970],["ジョーカー",1000],["ピエール77世",1000],["ラム",1040],["チーちゃん",1040],["キルア=ゾルディック",1040],["某＜なにがし＞",1040],["春麗",1040]]]
const $=id=>document.getElementById(id),all=pool.flatMap((group,i)=>group.map(([name,ms])=>({name,ms,role:1+(i>>1),type:i%2+1,kind:i%2?'周囲':'近距離'})))
const selected=()=>all.filter(x=>(!$('role').selectedIndex||x.role===$('role').selectedIndex)&&x.type===$('type').selectedIndex+1)
const defenders={"350":["Voidoll"],"360":["マルコス’55","Bugdoll"],"370":["クー・シー"],"440":["リリカ"],"450":["メルーニャ"],"540":["コラプス","シャルル・リヒター","ゴン=フリークス","アーチャー（ギルガメッシュ）","ターニャ","ステリア","ボンドルド","みりぽゆ","ロックマン.EXE＆光熱斗","イスタカ","レゼ","ぶれいずどらごん","ルチアーノ","ソーン＝ユーリエフ","ランサー（エルキドゥ）","エドワード・エルリック","モノクマ","鬼ヶ式うら","‡ファースト‡","上条当麻","ザック＆レイチェル","チーちゃん","キルア=ゾルディック","セイバー（リチャード1世）","ーペルリニエ","某＜なにがし＞"],"550":["ルルカ","シャドウ（シド・カゲノー）","狐ヶ咲甘色","リュウ","イグニス","アイズ","マリア","オクトバリ・ニャル・タココ","双挽 乃保","アインズ","ゲームバズーカガール","深川 まとい","糸廻 輪廻","ジャンヌダルク","トマス","ポプ子＆ピピ美","ヴィオレッタ","グスタフ","十文字アタリ","一姫","かけだし勇者","テスラ","零夜"],"560":["アダム","リムル","デルミン","ノクティス","デンジ","御坂美琴","ポロロッチョ","キリト","レム","ソル＝バッドガイ","リヴァイ","アクセラレータ","ニーズヘッグ","猫宮ひなた","岡部 倫太郎","メグメグ","鏡音リン","13（サーティーン）","ロキシー・ミグルディア","シノン","ギルガメッシュ","アミスター=バランディン","青春アリス","ライザ","佐藤四郎兵衛忠信","鏡音レン","ジャスティス","コクリコ","ジョーカー","ラム","中島敦","パワー（血の悪魔）","アル・ダハブ","ベル・クラネル","アクア","アスナ","初音ミク","春麗"],"570":["桜華 忠臣","2B","エミリア","芥川龍之介","めぐみん","ラヴィ","輝龍院きらら","ピエール77世"],"580":["セイバーオルタ","カイ","ディズィー"]}
let guardMs=550
const guardLabel=()=> (survival?'防・癒　発動 ':'ダメカ発動 ')+(guardMs/1000).toFixed(2)+' 秒'
try{
 const saved=Number(localStorage.getItem('guardMs'))
 if(defenders[saved])guardMs=saved
}catch{}
$('speed').value=String(guardMs)
function applySpeed(){
 const value=Number($('speed').value)
 if(!defenders[value])return
 guardMs=value
 $('caption').textContent=guardLabel()
 try{localStorage.setItem('guardMs',String(guardMs))}catch{}
}
$('speed').onchange=applySpeed
function normalize(s){return s.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)).replace(/[ 　・&=＝]/g,'')}
function searchDefenders(){
 const query=normalize($('query').value)
 const aliases={'ザック＆レイチェル':'ザクレイ','Voidoll':'ボイド ボイドール','Bugdoll':'バグドール','十文字アタリ':'あたり','桜華 忠臣':'ただおみ'}
 const list=$('matches')
 list.replaceChildren()
 for(const [ms,names] of Object.entries(defenders)){
  for(const name of names){
   if(!normalize(name+(aliases[name]||'')).includes(query))continue
   const row=document.createElement('button'),time=document.createElement('b')
   row.textContent=name
   time.textContent=(ms/1000).toFixed(2)+'秒'
   row.append(time)
   row.onclick=()=>{
    $('speed').value=ms
    applySpeed()
    $('lookup').open=false
    $('query').value=''
    $('speed').focus()
   }
   list.append(row)
  }
 }
 if(!list.childElementCount)list.textContent='該当するキャラはありません'
 list.scrollTop=0
}
$('query').oninput=searchDefenders
$('lookup').ontoggle=()=>{if($('lookup').open)searchDefenders()}
function choices(){
 $('enemy').replaceChildren(new Option('ランダム',''))
 for(const x of selected())$('enemy').add(new Option(x.name+'・'+x.kind+' '+(x.ms/1000).toFixed(2)+'秒',all.indexOf(x)))
}
choices()
$('role').onchange=$('type').onchange=choices
let phase='idle',ac,mute=false,records=[],attack,start,reaction,task,frame,pointer,guarded=false
const num=()=>+$('count').value
const target=()=>Math.ceil(num()*4/5)
let preparingCue=false,survival=true,hp=100,heals=0,healPointer=null,healAt=0,coolUntil=0,nextNormal=0,cardAt=0,safeUntil=0,noticeUntil=0,normalCount=0
const hpHint=()=>hp<=10?'次の通常攻撃でHPゼロ！　癒で回復':hp===55?'残り55%　癒で全回復できる':'通常攻撃は癒で回復　赤い合図は防'
function hpDraw(msg='通常 −45%'){
 $('health').className=hp<=10?'low':''
 $('hpNum').textContent='HP '+hp+'%'
 $('life').style.width=hp+'%'
 $('damage').textContent=msg
}
function chooseSide(right,save=true){
 if(phase!=='idle')return
 $('deck').classList.toggle('reverse',right)
 $('leftGuard').setAttribute('aria-pressed',String(!right))
 $('rightGuard').setAttribute('aria-pressed',String(right))
 if(save)try{localStorage.setItem('guardSide',right?'right':'left')}catch{}
}
$('leftGuard').onclick=()=>chooseSide(false)
$('rightGuard').onclick=()=>chooseSide(true)
let startRight=false
try{startRight=localStorage.getItem('guardSide')==='right'}catch{}
chooseSide(startRight,false)
function updateMode(value){
 survival=value
 document.body.classList.toggle('hp',value)
 $('survive').setAttribute('aria-pressed',String(value))
 $('solo').setAttribute('aria-pressed',String(!value))
 idle()
}
$('survive').onclick=()=>updateMode(true)
$('solo').onclick=()=>updateMode(false)
function resetHeal(){
 healPointer=null
 $('heal').style.transform=''
 $('heal').style.transition=''
}
function paintCooldown(now){
 const label=healAt?'発動中':coolUntil>now?((Math.ceil((coolUntil-now)/100)/10).toFixed(1)+'秒'):''
 if($('cd').textContent!==label)$('cd').textContent=label
}
function recover(now){
 healAt=0;hp=100;heals++;noticeUntil=now+720
 safeUntil=Math.max(safeUntil,now+600)
 hpDraw('全回復！')
 tone(450,1040,.27,.095)
 fx.heal()
 showStance()
}
function normal(now){
 hp=Math.max(0,hp-45);normalCount++;noticeUntil=now+800
 hpDraw(hp<=10?'−45%　危険':'−45%')
 tone(145,65,.16,.19,'triangle')
 fx.damage()
 if(hp===0){hpDraw('戦闘不能');finish(false,true);return}
 nextNormal=now+2300+Math.random()*700
 safeUntil=Math.max(safeUntil,now+1250)
 showStance()
}
function battle(){
 const now=performance.now()
 // Settle events in timestamp order, even after a slow frame.
 if(healAt&&now>=healAt&&healAt<=nextNormal)recover(now)
 if(!preparingCue&&now>=nextNormal){
  normal(now)
  if(phase!=='wait')return
 }
 if(healAt&&now>=healAt)recover(now)
 if(now>=noticeUntil&&noticeUntil){noticeUntil=0;hpDraw(hp<=10?'要回復':'通常 −45%')}
 paintCooldown(now)
 if(now>=cardAt&&now>=safeUntil&&!healAt){
  // Holding heal cannot stall the round indefinitely.
  if(healPointer){resetHeal();preparingCue=true;safeUntil=now+650;hpDraw('回復未使用')}
  else{cue();return}
 }
 frame=requestAnimationFrame(battle)
}
function dragHeal(e){
 if(healPointer?.id!==e.pointerId)return
 const dy=healPointer.y-e.clientY
 healPointer.armed=healPointer.armed?dy>=16:dy>=24&&dy>=Math.abs(e.clientX-healPointer.x)
 $('heal').style.transition='none'
 $('heal').style.transform='translateY(-'+Math.min(60,Math.max(0,dy)+(healPointer.armed?14:0))+'px)'
}
$('heal').onpointerdown=e=>{
 if(!survival||phase!=='wait'||preparingCue||healPointer||e.button!==0||healAt)return
 e.preventDefault()
 const now=performance.now()
 if(hp===100||now<coolUntil){
  hpDraw(hp===100?'HP満タン':'再使用待ち');noticeUntil=now+600;return
 }
 healPointer={id:e.pointerId,x:e.clientX,y:e.clientY,armed:false}
 $('heal').setPointerCapture(e.pointerId)
}
$('heal').onpointermove=dragHeal
$('heal').onpointerup=e=>{
 if(healPointer?.id!==e.pointerId)return
 dragHeal(e)
 const armed=healPointer.armed
 resetHeal()
 if(!armed||phase!=='wait')return
 const now=performance.now()
 healAt=now+guardMs;coolUntil=now+3200
 paintCooldown(now)
}
$('heal').onlostpointercapture=$('heal').onpointercancel=e=>{if(healPointer?.id===e.pointerId)resetHeal()}
$('heal').oncontextmenu=e=>e.preventDefault()

function unlock(){try{ac??=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});if(ac.state!=='running')ac.resume()}catch{}}
function tone(from,to,len,vol=.1,wave='sine'){
 if(mute||!ac||ac.state!=='running')return
 let t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
 o.type=wave;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)
}
$('sound').onclick=()=>{mute=!mute;$('waves').setAttribute('d',mute?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 4Q26 12 19 20');$('sound').setAttribute('aria-pressed',!mute);if(!mute){unlock();tone(650,1050,.18)};soundLabel();bgm.sync()}
function soundLabel(){$('music').textContent=mute?'♪ 音 OFF':'♪ 音 ON';$('music').setAttribute('aria-pressed',String(!mute))}
$('music').onclick=()=>$('sound').click()
function show(title,tip,style=''){
 $('big').textContent=title;$('hint').textContent=tip
 $('game').className=(phase==='idle'?'':'play ')+style
 $('settings').disabled=phase!=='idle'
}
function stats(){
 $('goal').textContent='成功 / '+target()+'回でクリア'
 $('round').textContent=String(Math.min(num(),records.length+(phase==='result'?0:1))).padStart(2,'0')+' / '+num()
 $('score').textContent=records.filter(x=>x.ok).length
 $('ticks').innerHTML=Array.from({length:num()},(_,i)=>'<i style="background:'+(records[i]?records[i].ok?'#53fff6':'#ff3266':i===records.length&&phase!=='result'?'white':'#445783')+'"></i>').join('')
 $('rt').innerHTML=(reaction??'—')+' <small>ms</small>'
}
function resetCard(){
 pointer=null;$('card').style.transition='';$('card').style.transform='';$('arrows').style.visibility='visible'
 $('caption').textContent=guardLabel()
}
function outcome(last){
 if(last.dead)return {label:'HP 0',info:'通常攻撃でHPがなくなった'}
 const label=last.early?'EARLY':last.ok?'BLOCK!':'HIT!'
 const info=last.early?'お手付き！　合図の前に出した':last.margin===null?'入力なし':last.ok?last.margin+' ms の余裕':(-last.margin)+' ms 遅れ'
 return {label,info}
}
function feedback(last){
 const {label,info}=outcome(last)
 return label+'　'+info
}
function idle(){
 hp=100;heals=normalCount=healAt=coolUntil=noticeUntil=0;resetHeal();hpDraw();paintCooldown(0)
 $('previous').textContent=''
 fx.reset();bgm.end()
 clearTimeout(task);cancelAnimationFrame(frame);phase='idle';resetCard();reaction=null;records=[];stats()
 $('go').textContent='練習スタート'
 $('mode').textContent=$('enemy').value?$('enemy').selectedOptions[0].text:$('role').value+'　/　'+$('type').value
 $('previous').textContent=num()+'回中'+target()+'回でクリア　全成功でPERFECT'
 $('previous').dataset.pass='true'
 show('READY',survival?'赤い合図は防　HPが減ったら癒':'カードを上に上げて攻撃を防ごう')
}
$('settings').onclick=()=>$('config').showModal()
$('done').onclick=()=>$('config').close()
$('config').onclose=idle
$('close').onclick=()=>$('report').close()
$('report').onclose=idle
function wait(){
 if(survival){hp=100;healAt=coolUntil=0}
 resetHeal();hpDraw();paintCooldown(performance.now())
 phase='intro';resetCard();guarded=false;reaction=null;stats()
 const items=selected();attack=$('enemy').value?all[$('enemy').value]:items[Math.floor(Math.random()*items.length)]
 $('mode').textContent=attack.name+'　/　'+attack.kind
 $('go').textContent='練習を中断'
 $('previous').textContent=''
 const final=fx.round(records.length+1,num())
 show(final?'FINAL':'ROUND '+String(records.length+1).padStart(2,'0'),'カードの準備をしよう','intro')
 task=setTimeout(beginWait,1200)
}
function showStance(){
 if(phase==='intro'){
  $('hint').textContent=pointer?.armed?'READY':'カードの準備をしよう'
 }else if(phase==='wait'){
  show(pointer?.armed?'READY':'',survival?hpHint():pointer?.armed?'合図で指を離そう':'カードを上に上げて攻撃を防ごう',pointer?.armed?'armed':'neutral')
 }
}
function beginWait(){
 phase='wait'
 showStance()
 if(survival){
  const now=performance.now()
  nextNormal=now+1900+Math.random()*900
  cardAt=now+3700+Math.random()*7400
  preparingCue=false;safeUntil=noticeUntil=0
  battle()
 }else task=setTimeout(()=>{frame=requestAnimationFrame(cue)},1300+Math.random()*3200)
}
function cue(){
 $('previous').textContent='';stats()
 phase='attack';show('','','danger')
 fx.cue()
 start=performance.now();tone(1180,580,.18,.13,'triangle');tick()
}
function tick(){
 if(survival)paintCooldown(performance.now())
 let elapsed=performance.now()-start
 if(reaction!==null&&!guarded&&reaction+guardMs<=attack.ms&&elapsed>=reaction+guardMs){
 guarded=true;tone(560,1550,.26,.14);tone(870,2100,.2,.09);show('GUARD','ダメカ発動！','good');fx.guard()
 }
 if(elapsed>=attack.ms){finish(false);return}
 frame=requestAnimationFrame(tick)
}
function finish(early,dead=false){
 resetHeal();healAt=0
 clearTimeout(task);cancelAnimationFrame(frame);phase='result';resetCard()
 const margin=reaction===null?null:attack.ms-guardMs-reaction,ok=margin!==null&&margin>=0
 records.push({...attack,ok,margin,reaction,early,dead,hp});stats()
 if(early)tone(360,95,.3,.11,'triangle')
 else{tone(180,42,.32,.3);tone(ok?1950:245,ok?570:65,.24,.13,ok?'triangle':'sawtooth')}
 const {label,info}=outcome(records.at(-1))
 $('game').style.setProperty('--impact',ok?'#53fff6':'#ff9868')
 show(label,info,(ok?'good':'bad')+' strike')
 $('previous').dataset.pass=String(ok)
 $('previous').textContent=records.length===num()?'全ラウンド終了':'ラウンド '+records.length+' 終了'
 fx.result(records)
 task=setTimeout(records.length>=num()?summary:wait,1500)
}
function summary(){
 const wins=records.filter(x=>x.ok).length
 const perfect=wins===num(),clear=wins>=target()
 $('report').className=perfect?'perfect':clear?'clear':'fail'
 $('badge').textContent=perfect?'PERFECT!':clear?'CLEAR!':'ナタデココになりました。'
 $('nata').innerHTML=clear?'':'<img src="nata.jpg" width="1080" height="720" alt="ガラスの器に盛りつけられたナタデココ">'
 const timed=records.filter(x=>x.reaction!==null)
 $('title').textContent='ガード成功　'+records.filter(x=>x.ok).length+' / '+num()
 const rival=$('enemy').value?all[$('enemy').value]:null
 $('rivalName').textContent=rival?rival.name:'ランダム'
 $('rivalInfo').textContent=rival?rival.kind+'攻撃　'+(rival.ms/1000).toFixed(2)+'秒':$('role').value+'・'+$('type').value+'攻撃'
 $('usedSpeed').textContent=(guardMs/1000).toFixed(2)+'秒'
 $('mean').textContent=(timed.length?'平均反応 '+Math.round(timed.reduce((s,x)=>s+x.reaction,0)/timed.length)+' ms　 最速 '+Math.min(...timed.map(x=>x.reaction))+' ms':'反応の記録なし')+'　お手付き '+records.filter(x=>x.early).length+' 回'
 $('mean').textContent='最大コンボ '+fx.maxStreak(records)+'　'+$('mean').textContent
 if(survival)$('mean').textContent='残りHP '+hp+'%　通常被弾 '+normalCount+'回　回復 '+heals+'回　'+$('mean').textContent
 $('log').innerHTML=records.map(x=>x.dead?'<div><span>通常攻撃</span><b>HP 0%</b></div>':'<div><span>'+x.name+'・'+x.kind+'</span><b style="color:'+(x.ok?'#53fff6':'#ff7894')+'">'+(x.early?'お手付き':x.reaction===null?'入力なし':x.reaction+' ms　'+(x.ok?'+':'')+x.margin)+'</b></div>').join('')
 const final=records[records.length-1]
 $('finalHit').textContent='最終ラウンド　'+feedback(final)
 $('finalHit').style.color=final.ok?'#53fff6':'#ffbd89'
 $('report').showModal()
 $('again').focus({preventScroll:true})
 $('report').scrollTop=0
 if(perfect){
  tone(740,1880,.55,.1)
  tone(1150,2380,.75,.06,'triangle')
 }else if(clear)tone(540,1290,.32)
 fx.summary(records,clear,perfect)
 bgm.play(perfect?'perfect':clear?'clear':'fail',clear?.9:.45)
}
$('go').onclick=()=>{if(phase!=='idle'){idle();return}unlock();fx.start();wait()}
$('again').onclick=()=>{$('report').addEventListener('close',()=>$('go').click(),{once:true});$('report').close()}
$('card').onpointerdown=e=>{
 if(!['intro','wait','attack'].includes(phase)||reaction!==null||pointer||e.button!==0)return
 e.preventDefault();unlock();pointer={id:e.pointerId,y:e.clientY,x:e.clientX,armed:false};$('card').setPointerCapture(e.pointerId)
}
function track(e){
 const dy=pointer.y-e.clientY
 const dx=Math.abs(pointer.x-e.clientX)
 const was=pointer.armed
 // Small hysteresis avoids accidental disarming during a long hold.
 pointer.armed=pointer.armed ? dy>=16 : dy>=24&&dy>=dx
 if(pointer.armed&&!was&&phase!=='attack')fx.armed()
 const lift=Math.min(74,Math.max(0,dy)+(pointer.armed?18:0))
 $('card').style.transition='none'
 $('card').style.transform='translateY(-'+lift+'px)'
 $('arrows').style.visibility=pointer.armed?'hidden':'visible'
 $('caption').textContent=pointer.armed?'セット完了　/　下に戻すとキャンセル':guardLabel()
 showStance()
}
$('card').onpointermove=e=>{if(pointer?.id===e.pointerId)track(e)}
$('card').onpointerup=e=>{
 if(pointer?.id!==e.pointerId)return
 const released=performance.now()
 track(e)
 const armed=pointer.armed
 resetCard()
 showStance()
 if(!armed)return
 if(phase==='wait'){
  finish(true)
  return
 }
 if(phase!=='attack')return
 const dt=released-start
 if(dt>=attack.ms){finish(false);return}
 reaction=Math.round(dt);stats();$('arrows').style.visibility='hidden'
 $('card').style.transform='translateY(-24px) scale(.92)'
 $('hint').textContent='入力済み　/　ガード準備中'
 fx.fire()
}
$('card').onlostpointercapture=$('card').onpointercancel=e=>{
 if(pointer?.id!==e.pointerId)return
 resetCard()
 showStance()
}
$('card').oncontextmenu=e=>e.preventDefault()
document.onvisibilitychange=()=>{if(document.hidden&&phase!=='idle'&&!$('report').open)idle()}
updateMode(true)

// ページ更新時に練習設定を引き継ぐ
{
 const ids=['role','type','enemy','count']
 window.claude?.hot?.snapshot?.(()=>({picks:ids.map(id=>$(id).selectedIndex)}))
 window.claude?.hot?.ready?.(data=>{
  if(!data?.picks||phase!=='idle')return
  ids.forEach((id,i)=>{$(id).selectedIndex=data.picks[i];if(i===1)choices()})
  idle()
 })
}
