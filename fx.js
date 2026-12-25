// 演出専用。判定・秒数・合図のタイミングには一切関与しない。
// app.js より先に読み込み、$ / tone / ac / mute は呼び出し時に参照する。
const fx=(()=>{
 const el=id=>document.getElementById(id)
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.id='fx'
 el('game').append(canvas)
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 let level=calm.matches?'mild':'max',parts=[],raf=0,last=0,timers=[],best=0
 try{level=localStorage.getItem('guardFx')||level;best=Number(localStorage.getItem('guardBest'))||0}catch{}
 el('fxLevel').value=level
 el('fxLevel').onchange=()=>{level=el('fxLevel').value;try{localStorage.setItem('guardFx',level)}catch{}}
 const max=()=>level==='max'
 const GOLD=['#ffe45c','#fff6c2','#ffab2e','#ffffff'],CYAN=['#53fff6','#ffffff','#5b9dff','#b8fffb'],
  PURPLE=['#d78bff','#ffffff','#53fff6','#ff7ae0'],GREEN=['#61ffad','#d6ffe6','#2ee58a'],EMBER=['#ff9868','#ff3266','#ffd0a8'],
  PARTY=['#ffe45c','#53fff6','#ff5fa2','#a98bff','#ffffff','#61ffad']
 const pick=a=>a[Math.random()*a.length|0],rand=(a,b)=>a+Math.random()*(b-a)

 function resize(){
  const d=Math.min(2,devicePixelRatio||1)
  canvas.width=innerWidth*d;canvas.height=innerHeight*d;c.setTransform(d,0,0,d,0,0)
 }
 addEventListener('resize',resize);resize()
 function frame(now){
  const dt=Math.min(.04,(now-last)/1000);last=now
  c.clearRect(0,0,innerWidth,innerHeight)
  parts=parts.filter(p=>(p.t+=dt)<p.life)
  for(const p of parts){
   if(p.t<0)continue
   const k=p.t/p.life
   c.globalCompositeOperation=p.paper?'source-over':'lighter'
   c.globalAlpha=p.paper?Math.min(1,(1-k)*3):1-k
   c.fillStyle=c.strokeStyle=p.color
   if(p.ring){
    c.lineWidth=p.w*(1-k)+.5
    const r=p.r*(1-(1-k)**3)
    c.beginPath()
    if(p.sides)for(let i=0;i<=p.sides;i++){const a=i/p.sides*Math.PI*2+Math.PI/6;c.lineTo(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r)}
    else c.arc(p.x,p.y,r,0,Math.PI*2)
    c.stroke();continue
   }
   const drag=Math.exp(-p.drag*dt)
   p.vx*=drag;p.vy=p.vy*drag+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt
   if(p.paper){
    c.save();c.translate(p.x,p.y);c.rotate(p.spin*p.t);c.scale(1,Math.cos(p.t*p.spin*1.7))
    c.fillRect(-p.size/2,-p.size,p.size,p.size*2);c.restore()
   }else{
    c.lineWidth=p.size*(1-k*.6);c.lineCap='round'
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke()
   }
  }
  c.globalAlpha=1
  raf=parts.length?requestAnimationFrame(frame):0
 }
 function add(p){
  parts.push({t:-(p.delay||0),life:.7,drag:3,g:0,size:3,vx:0,vy:0,...p})
  if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}
 }
 function burst(x,y,n,colors,speed=520,o={}){
  if(!max())n=Math.ceil(n*.35)
  for(let i=0;i<n;i++){
   const a=Math.random()*Math.PI*2,v=speed*rand(.25,1)
   add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,color:pick(colors),size:rand(2,5),life:rand(.4,.95),g:300,...o})
  }
 }
 const ring=(x,y,r,color,o={})=>add({x,y,r,color,ring:1,w:9,life:.55,...o})
 function confetti(n){
  if(!max())n=Math.ceil(n*.3)
  for(let i=0;i<n;i++)add({x:rand(0,innerWidth),y:-20,vx:rand(-60,60),vy:rand(120,380),g:150,drag:.6,paper:1,size:rand(5,9),spin:rand(3,9),color:pick(PARTY),life:rand(2.2,3.6),delay:rand(0,1.3)})
 }
 const center=id=>{const r=el(id).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 function clear(){parts=[];c.clearRect(0,0,innerWidth,innerHeight)}
 const later=(f,ms)=>timers.push(setTimeout(f,ms))
 function shake(power,ms,cards=true){
  if(!max())return
  const steps=[];for(let i=0;i<8;i++){const p=power*(1-i/8);steps.push({transform:'translate('+rand(-p,p)+'px,'+rand(-p,p)+'px)'})}
  steps.push({transform:'none'})
  // 操作中のカードは揺らさない
  for(const n of document.querySelectorAll('.stats,#health,.stage'+(cards?',#pad':'')))n.animate(steps,{duration:ms})
 }
 function flash(color,o=.5){
  if(max())el('flash').animate([{background:color,opacity:o},{background:color,opacity:0}],{duration:320,easing:'ease-out'})
 }
 const pop=(n,s=1.5)=>n?.animate([{transform:'scale('+s+')',filter:'brightness(1.8)'},{transform:'none',filter:'none'}],{duration:380,easing:'cubic-bezier(.2,1.6,.4,1)'})
 const buzz=p=>{try{if(!mute)navigator.vibrate?.(p)}catch{}}
 function noise(len,vol,freq){
  if(mute||!ac||ac.state!=='running')return
  const b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
  s.buffer=b;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol
  s.connect(f).connect(g).connect(ac.destination);s.start()
 }
 const SCALE=[0,2,4,7,9]
 const note=(i,base=523)=>base*2**((SCALE[i%5]+12*Math.floor(i/5))/12)
 const chime=(i,len=.22,vol=.08)=>{const f=note(i);tone(f,f*1.003,len,vol,'triangle');tone(f*2,f*2.003,len*.8,vol*.4)}
 const streak=a=>{let n=0;for(let i=a.length-1;i>=0&&a[i].ok;i--)n++;return n}
 const maxStreak=a=>{let n=0,m=0;for(const x of a)m=Math.max(m,n=x.ok?n+1:0);return m}
 const heat=n=>document.body.dataset.heat=n>=7?3:n>=4?2:n>=2?1:0
 const grade=x=>x.margin<=30?['ギリギリ!!','edge']:x.reaction<=200?['神反応!!','god']:x.reaction<=260?['EXCELLENT!','ex']:x.reaction<=330?['GREAT!','great']:['NICE!','nice']
 function callout(top,main,kind){
  const n=el('callout')
  n.className=kind;n.firstElementChild.textContent=top;n.lastElementChild.textContent=main
  n.getAnimations().forEach(a=>a.cancel())
  n.animate([{opacity:0,transform:'scale('+(max()?2.3:1.15)+') rotate(-9deg)'},{opacity:1,transform:'scale(.93) rotate(-4deg)',offset:.12},{opacity:1,transform:'scale(1) rotate(-4deg)',offset:.2},{opacity:1,transform:'scale(1.03) rotate(-4deg)',offset:.85},{opacity:0,transform:'scale(1.1) rotate(-4deg)'}],{duration:1400})
 }
 function float(text,kind){
  const n=el('float');n.textContent=text;n.className=kind
  n.animate([{opacity:1,transform:'translateY(10px) scale(1.5)'},{opacity:1,transform:'none',offset:.3},{opacity:0,transform:'translateY(-24px)'}],{duration:850})
 }
 function roll(value){
  const n=el('rt').firstChild,from=performance.now()
  if(!max()||!n)return
  const step=now=>{
   if(!n.isConnected)return
   const k=Math.min(1,(now-from)/380);n.data=Math.round(value*(1-(1-k)**3))+' '
   if(k<1)requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
 }
 return {
  maxStreak,
  start(){const [x,y]=center('go');burst(x,y,40,PARTY,600);ring(x,y,260,'#ff5f93');tone(260,1040,.3,.09,'triangle');buzz(20)},
  round(n,total){
   timers.forEach(clearTimeout);timers=[]
   const end=n===total
   noise(.22,.1,end?2600:1500)
   if(end){tone(392,784,.4,.08,'triangle');flash('#ffe45c',.28);const [x,y]=center('big');ring(x,y,240,'#ffe45c');burst(x,y,30,GOLD,420)}
   return end
  },
  armed(){const [x,y]=center('card');ring(x,y,95,'#53fff6',{w:5,life:.35});buzz(8)},
  // 赤い合図を最優先。残っている演出はここで全部消す
  cue(){timers.forEach(clearTimeout);timers=[];clear();el('callout').getAnimations().forEach(a=>a.cancel());el('float').getAnimations().forEach(a=>a.cancel());el('flash').getAnimations().forEach(a=>a.cancel())},
  fire(){
   const [x,y]=center('card');buzz(14)
   ring(x,y,130,'#53fff6',{life:.3})
   for(let i=0;i<(max()?22:7);i++)add({x:x+rand(-45,45),y:y+rand(-20,50),vy:rand(-950,-400),color:pick(CYAN),life:rand(.2,.45),size:rand(2,4)})
  },
  guard(){const [x,y]=center('big');ring(x,y,150,'#53fff6',{sides:6,w:14});ring(x,y,105,'#ffffff',{sides:6,w:6,delay:.05});burst(x,y,18,CYAN,300)},
  heal(){
   const [x,y]=center('heal')
   ring(x,y,170,'#61ffad');flash('#23d982',.22);float('全回復 +','up');pop(el('hpNum'),1.4);buzz(18)
   for(let i=0;i<(max()?34:10);i++)add({x:x+rand(-70,70),y:y+rand(-10,70),vy:rand(-420,-120),color:pick(GREEN),life:rand(.5,1),size:rand(2,5),drag:1})
   ;[0,2,4].forEach((i,k)=>later(()=>chime(i,.2,.05),k*65))
  },
  damage(){const [x,y]=center('health');burst(x,y,20,EMBER,360);float('−45%','down');shake(9,280,false);noise(.2,.3,700);buzz(35)},
  result(a){
   const x=a[a.length-1],n=streak(a),[bx,by]=center('big'),tick=el('ticks').children[a.length-1]
   heat(n);pop(tick,2.4)
   if(!x.ok){
    burst(bx,by,46,EMBER,620);ring(bx,by,230,'#ff3266');shake(17,420);flash('#ff3266',.35);noise(.4,.45,520);buzz([60,40,60])
    const lost=streak(a.slice(0,-1))
    if(x.margin!==null&&x.margin>=-60)callout('あと '+(-x.margin)+' ms','おしい!!','miss')
    else if(lost>=2)callout(lost+' COMBO','BREAK…','miss')
    return
   }
   const [label,kind]=grade(x),power=Math.min(n,10)
   const colors=n>=7?PARTY:n>=4?GOLD:n>=2?PURPLE:CYAN
   burst(bx,by,55+power*13,colors,620+power*45)
   ring(bx,by,240,colors[0],{w:14});ring(bx,by,330+power*12,'#ffffff',{delay:.07,w:6})
   if(n>=4)ring(bx,by,420,colors[2],{delay:.16,sides:6})
   shake(7+power,300);flash(colors[0],.32+power*.018);noise(.25,.3,1600);buzz(n>=4?[25,25,45]:28)
   pop(el('score'),2);roll(x.reaction)
   const record=best>0&&x.reaction<best
   if(!best||record){best=x.reaction;try{localStorage.setItem('guardBest',best)}catch{}}
   callout(record?'自己ベスト '+x.reaction+' ms':n>=2?label:'',n>=2?n+' COMBO':label,record?'god':kind)
   chime(n-1,.3)
   later(()=>chime(n+1),85);later(()=>chime(n+3,.3),170)
   if(record||kind==='god'||kind==='edge'||n===5||n===10||n===15||n===20){
    confetti(45)
    for(let i=0;i<4;i++)later(()=>chime(n+4+i,.16,.055),260+i*60)
   }
  },
  summary(a,clearRun,perfect){
   timers.forEach(clearTimeout);timers=[];clear()
   el('report').append(canvas)
   el('log').childNodes.forEach((row,i)=>row.animate([{opacity:0,transform:'translateX(-22px)'},{opacity:1,transform:'none'}],{duration:240,delay:180+Math.min(i,10)*55,fill:'backwards'}))
   if(!clearRun){
    tone(300,620,.16,.12);later(()=>tone(640,380,.32,.07),130);buzz(35)
    return
   }
   confetti(perfect?170:80)
   ;(perfect?[0,2,4,5,7,9,10]:[0,2,4,5]).forEach((i,k)=>later(()=>chime(i,.35,.07),k*95))
   for(let i=0;i<(perfect?9:3);i++)later(()=>{
    const x=rand(.12,.88)*innerWidth,y=rand(.08,.5)*innerHeight
    burst(x,y,48,perfect?[GOLD,PURPLE,CYAN][i%3]:CYAN,430,{g:180});ring(x,y,115,'#ffffff',{w:5});noise(.3,.12,900)
   },250+i*330)
   buzz(perfect?[40,40,40,40,140]:[40,40,80])
  },
  reset(){timers.forEach(clearTimeout);timers=[];clear();el('game').append(canvas);heat(0);el('callout').getAnimations().forEach(a=>a.cancel())}
 }
})()
