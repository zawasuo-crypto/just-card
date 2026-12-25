// リザルトBGM。音源ファイルなしで、その場で合成して鳴らす（オリジナル曲）
const bgm=(()=>{
 const hz=m=>440*2**((m-69)/12)
 // 1マス=16分音符。[拍位置, 音(MIDI), 長さ(マス)]
 const SONGS={
  // クリア：明るく跳ねる C-G-Am-F
  clear:{bpm:138,steps:128,vol:.95,build(add){
   const roots=[48,43,45,41,48,43,41,43],chords=[[60,64,67],[59,62,67],[60,64,69],[60,65,69],[60,64,67],[59,62,67],[60,65,69],[59,62,67]]
   roots.forEach((r,b)=>{const s=b*16
    ;[0,3,6,8,11,14].forEach((k,i)=>add(s+k,'bass',r+(i%2?12:0),2))
    for(let k=0;k<16;k+=2)add(s+k,'pluck',chords[b][(k/2)%3]+12,2)
    ;[2,6,10,14].forEach(k=>chords[b].forEach(n=>add(s+k,'stab',n,1.4)))
    ;[0,4,8,12].forEach(k=>add(s+k,'kick'));[4,12].forEach(k=>add(s+k,'snare'));[2,6,10,14].forEach(k=>add(s+k,'hat'))
   })
   ;[[0,76,2],[2,79,2],[4,84,4],[8,83,2],[10,79,4],[16,74,2],[18,79,2],[20,83,4],[24,86,2],[26,83,4],[32,84,2],[34,81,2],[36,76,4],[40,81,2],[42,84,4],[48,81,2],[50,84,2],[52,89,4],[56,88,2],[58,86,2],[60,84,3],
     [64,88,3],[67,84,3],[70,79,2],[72,84,2],[74,88,4],[80,86,3],[83,83,3],[86,79,2],[88,83,2],[90,86,4],[96,89,2],[98,88,2],[100,86,2],[102,84,4],[108,81,2],[110,84,2],[112,83,2],[114,86,2],[116,91,6],[124,86,2],[126,83,2]].forEach(n=>add(n[0],'lead',n[1],n[2]))
  }},
  // 失敗：とぼとぼ歩く短調。最初に「ワンワンワンワーン」
  fail:{bpm:92,steps:96,intro:16,vol:1,build(add){
   const bars=[[45,[57,60,64]],[40,[56,59,64]],[45,[57,60,64]],[38,[57,62,65]],[40,[56,59,62]],[45,[57,60,64]]]
   bars.forEach(([r,ch],b)=>{const s=b*16
    ;[0,8].forEach((k,i)=>add(s+k,'tuba',r-(i?5:0),3))
    ;[4,12].forEach(k=>{ch.forEach(n=>add(s+k,'pizz',n,1));add(s+k,'hat')})
   })
   ;[[0,69,3],[4,72,2],[6,71,2],[8,69,5],[16,68,3],[20,71,2],[22,69,2],[24,68,5],[32,69,3],[36,72,2],[38,74,2],[40,76,6],[48,77,3],[52,76,2],[54,74,2],[56,69,6],[64,71,3],[68,68,2],[70,71,2],[72,74,5],[80,72,3],[84,71,3],[88,69,6]].forEach(n=>add(n[0],'sad',n[1],n[2]))
  },opening(add){[[0,64,3],[4,63,3],[8,62,3],[12,61,9]].forEach(n=>add(n[0],'wah',n[1],n[2]))}}
 }
 SONGS.perfect={...SONGS.clear,bpm:156,build(add){SONGS.clear.build((s,v,n,l)=>{add(s,v,n===undefined?n:n+2,l);if(v==='lead')add(s,'spark',n+14,l)})}}
 function voice(ctx,out,t,kind,n,len){
  const g=ctx.createGain();g.connect(out)
  const env=(v,a,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
  const osc=(type,f,det=0,end=len,to=g)=>{const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+end+.03);return o}
  const low=f=>{const q=ctx.createBiquadFilter();q.type='lowpass';q.frequency.value=f;q.connect(g);return q}
  if(kind==='kick'){env(.55,.003,.2);osc('sine',150,0,.2).frequency.exponentialRampToValueAtTime(42,t+.13);return}
  if(kind==='snare'||kind==='hat'){
   const hat=kind==='hat',d=hat?.045:.15;env(hat?.07:.2,.002,d)
   const s=ctx.createBufferSource(),q=ctx.createBiquadFilter();q.type='highpass';q.frequency.value=hat?7500:1400
   s.buffer=noiseBuf(ctx);s.connect(q).connect(g);s.start(t);s.stop(t+d+.02);return
  }
  const f=hz(n)
  if(kind==='bass'){env(.24,.006,len+.04);osc('sawtooth',f,0,len+.04,low(520))}
  else if(kind==='pluck'){env(.075,.004,.24);osc('triangle',f,0,.24)}
  else if(kind==='stab'){env(.035,.005,len+.03);const q=low(2300);osc('sawtooth',f,-7,len+.03,q);osc('sawtooth',f,7,len+.03,q)}
  else if(kind==='lead'){env(.1,.008,len+.1);const q=low(3400);osc('square',f,-4,len+.1,q);osc('sawtooth',f,5,len+.1,q)}
  else if(kind==='spark'){env(.03,.004,.3);osc('sine',f,0,.3)}
  else if(kind==='tuba'){env(.3,.02,len+.08);osc('triangle',f,0,len+.08);osc('sawtooth',f,0,len+.08,low(300))}
  else if(kind==='pizz'){env(.07,.004,.16);osc('triangle',f,0,.16)}
  else{ // sad / wah：ミュートトロンボーン風
   const wah=kind==='wah',q=low(500),d=len+.12
   q.Q.value=4;q.frequency.setValueAtTime(420,t);q.frequency.linearRampToValueAtTime(1500,t+Math.min(.13,len*.4));q.frequency.linearRampToValueAtTime(520,t+d)
   env(wah?.24:.13,.03,d)
   const o=osc('sawtooth',f*.965,0,d,q);o.frequency.linearRampToValueAtTime(f,t+.06)
   const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*(wah&&len>5?.028:.009),t+len*.6);l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d+.03)
   if(wah&&len>5)o.frequency.linearRampToValueAtTime(f*.9,t+d)
  }
 }
 const bufs=new WeakMap()
 function noiseBuf(ctx){
  if(!bufs.has(ctx)){const b=ctx.createBuffer(1,ctx.sampleRate*.25,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;bufs.set(ctx,b)}
  return bufs.get(ctx)
 }
 function compile(name){
  const s=SONGS[name],intro=s.intro||0,first=[],loop=[]
  s.opening?.((...e)=>first.push(e));s.build((...e)=>loop.push(e))
  const by=(a,b)=>a[0]-b[0];first.sort(by);loop.sort(by)
  // n 番目の音を返す。イントロの後はずっと繰り返し
  return {s,at(i){
   if(i<first.length)return first[i]
   i-=first.length
   const e=loop[i%loop.length];return [e[0]+intro+Math.floor(i/loop.length)*s.steps,...e.slice(1)]
  }}
 }
 function player(ctx,name,delay=0){
  const {s,at}=compile(name),step=15/s.bpm,out=ctx.createGain(),t0=ctx.currentTime+delay
  out.gain.value=s.vol;out.connect(ctx.destination)
  let i=0
  return {out,fill(until){for(let e;(e=at(i)),t0+e[0]*step<until;i++){const t=t0+e[0]*step;if(t>=ctx.currentTime-.05)voice(ctx,out,Math.max(t,ctx.currentTime),e[1],e[2],(e[3]||1)*step)}}}
 }
 let now=null,timer=0,wanted=''
 function stop(fade=.25){
  clearInterval(timer);timer=0
  if(!now)return
  const {out}=now,t=ac.currentTime;now=null
  out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+fade)
  setTimeout(()=>out.disconnect(),fade*1000+60)
 }
 function start(delay){
  stop(.05)
  if(!wanted||mute||!ac||document.hidden)return
  const p=now=player(ac,wanted,delay)
  const pump=()=>p.fill(ac.currentTime+.35)
  pump();timer=setInterval(pump,90)
 }
 document.addEventListener('visibilitychange',()=>document.hidden?stop(.05):start(.1))
 return {
  play(name,delay=0){wanted=name;start(delay)},
  end(){wanted='';stop()},
  sync(){mute?stop(.05):start(.05)},
  playing:()=>now?wanted:'',player
 }
})()
