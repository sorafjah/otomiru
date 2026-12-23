// ── 音：Web Audio でその場で作る（録音した音は使っていない） ──
const NM=['ド','ド♯','レ','レ♯','ミ','ファ','ファ♯','ソ','ソ♯','ラ','ラ♯','シ'],NF=['ド','レ♭','レ','ミ♭','ミ','ファ','ソ♭','ソ','ラ♭','ラ','シ♭','シ'];
const isBlack=m=>[1,3,6,8,10].includes(m%12);
const freq=m=>440*Math.pow(2,(m-69)/12);   // 平均律。ラ=440Hz。半音12こ上で、ちょうど2倍
const hz=m=>Math.round(freq(m));
const H={sine:[1],soft:[1,.34,.12,.05],reed:[1,.55,.35,.18,.08]};
const waveAt=(f,t,h=H.sine)=>{let y=0;for(let i=0;i<h.length;i++)y+=h[i]*Math.sin(2*Math.PI*f*(i+1)*t);return y};
const AU={ctx:null,on:store.get('sound',true),live:new Set(),pw:new Map(),
  unlock(){
    if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
      try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}   // iPadの消音スイッチの影響を受けにくくする
      try{this.ctx=new A({latencyHint:'interactive'})}catch(e){return}
      const c=this.ctx,cmp=c.createDynamicsCompressor();cmp.threshold.value=-8;cmp.ratio.value=6;this.out=c.createGain();this.out.gain.value=this.on?1:0;this.out.connect(cmp);cmp.connect(c.destination);
      const b=c.createBufferSource();b.buffer=c.createBuffer(1,1,22050);b.connect(c.destination);b.start(0)}
    if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{})},
  async ready(){this.unlock();const c=this.ctx;if(c&&c.state!=='running')await Promise.race([c.resume().catch(()=>{}),new Promise(r=>setTimeout(r,350))])},
  clock(){const c=this.ctx;return c&&c.state==='running'?()=>c.currentTime:()=>performance.now()/1000},
  get ok(){return !!this.ctx&&this.ctx.state==='running'},
  setOn(v){this.on=v;store.set('sound',v);if(this.ctx)this.out.gain.setTargetAtTime(v?1:0,this.ctx.currentTime,.015)},
  wave(h){let w=this.pw.get(h);if(!w){const im=new Float32Array(h.length+1);h.forEach((a,i)=>im[i+1]=a);w=this.ctx.createPeriodicWave(new Float32Array(h.length+1),im,{disableNormalization:true});this.pw.set(h,w)}return w},
  // d を省くと、stop() まで鳴りつづける
  tone({f,t,d,g=.22,h=H.soft,a=.012,r=.05}){
    if(!this.ok)return{stop(){}};const c=this.ctx,o=c.createOscillator(),v=c.createGain();t=Math.max(t??c.currentTime,c.currentTime);
    o.setPeriodicWave(this.wave(h));o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);o.connect(v);v.connect(this.out);o.start(t);
    const n={o,v,stop:(q=.05)=>{const k=c.currentTime;try{v.gain.cancelScheduledValues(k);v.gain.setTargetAtTime(0,k,q/3);o.stop(k+q*2)}catch(e){}this.live.delete(n)}};
    if(d!=null){const e=t+Math.max(d,a+r);v.gain.setValueAtTime(g,e-r);v.gain.linearRampToValueAtTime(0,e);o.stop(e+.02)}
    o.onended=()=>{this.live.delete(n);v.disconnect()};this.live.add(n);return n},
  click(t,strong){if(!this.ok)return;const c=this.ctx,o=c.createOscillator(),v=c.createGain();o.type='triangle';o.frequency.setValueAtTime(strong?1500:1050,t);o.frequency.exponentialRampToValueAtTime(strong?900:640,t+.04);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(strong?.3:.16,t+.002);v.gain.exponentialRampToValueAtTime(.001,t+.07);o.connect(v);v.connect(this.out);o.start(t);o.stop(t+.09);
    const n={stop:()=>{try{o.stop()}catch(e){}this.live.delete(n)}};o.onended=()=>{this.live.delete(n);v.disconnect()};this.live.add(n)},
  chord(ms,{t,d=1.8,roll=0,g=.13,h=H.soft}={}){const k=t??(this.ok?this.ctx.currentTime+.03:0);ms.forEach((m,i)=>this.tone({f:freq(m),t:k+i*roll,d:d-i*roll,g,h,a:.02,r:.25}))},
  good(){if(!this.ok)return;const k=this.ctx.currentTime+.02;[79,84].forEach((m,i)=>this.tone({f:freq(m),t:k+i*.11,d:.22,g:.1,h:H.sine,r:.15}))},
  stopAll(){[...this.live].forEach(n=>n.stop(.03));this.live.clear()}};
// 決まった順番に鳴らして、いま何秒目かを知らせる
const Seq={off:null,end:null,
  async play({plan,len,tick,end}){this.stop();const me=this.tok={};await AU.ready();if(this.tok!==me)return;
    const c=AU.clock(),t0=c()+.09;plan&&plan(t0);this.end=end;const lat=AU.ok?Math.min(.12,AU.ctx.outputLatency||0):0;
    this.off=Tick.add(()=>{const s=c()-t0-lat;if(s>=len){this.off=null;const e=this.end;this.end=null;this.tok=null;tick&&tick(len,true);e&&e(true);return false}tick&&s>=0&&tick(s)})},
  stop(){this.tok=null;if(this.off){this.off();this.off=null}AU.stopAll();const e=this.end;this.end=null;e&&e(false)},
  get busy(){return !!this.tok}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)Seq.stop()});
