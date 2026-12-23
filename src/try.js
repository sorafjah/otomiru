// ── さわって試す ──
const stepper=(id,label,v,min,max,st=1,unit='')=>`<div class="stp" data-id="${id}" data-min="${min}" data-max="${max}" data-st="${st}"><label for="i_${id}">${R(label)}</label><input id="i_${id}" inputmode="numeric" value="${v}" autocomplete="off">${unit?`<span>${unit}</span>`:''}<button type="button" data-d="1" aria-label="ふやす">△</button><button type="button" data-d="-1" aria-label="へらす">▽</button></div>`;
const bindStep=(root,id,f)=>{const b=$(`.stp[data-id=${id}]`,root);if(!b)return;const i=$('input',b),mn=+b.dataset.min,mx=+b.dataset.max,st=+b.dataset.st;let cur=+i.value;const go=v=>{cur=clamp(Math.round(v),mn,mx);i.value=cur;$('[data-d="1"]',b).disabled=cur>=mx;$('[data-d="-1"]',b).disabled=cur<=mn;f(cur)};
  $$('button',b).forEach(q=>q.addEventListener('click',()=>go(+q.dataset.d>0?Math.floor(cur/st)*st+st:Math.ceil(cur/st)*st-st)));i.addEventListener('focus',()=>i.select());i.addEventListener('change',()=>{const n=parseInt(i.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)),10);go(isNaN(n)?cur:n)});i.addEventListener('keydown',e=>{if(e.key==='Enter')i.blur()});
  $('[data-d="1"]',b).disabled=cur>=mx;$('[data-d="-1"]',b).disabled=cur<=mn;return{set:v=>{cur=v;i.value=v;$('[data-d="1"]',b).disabled=cur>=mx;$('[data-d="-1"]',b).disabled=cur<=mn}}};
const seg=(act,opts,cur)=>`<div class="seg" role="group">${opts.map(([v,l,i])=>`<button type="button" data-act="${act}" data-arg="${v}" aria-pressed="${String(v)===String(cur)}">${i||''}<span>${R(l)}</span></button>`).join('')}</div>`;
const segSet=(act,v)=>$$(`.seg [data-act="${act}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.arg===String(v)));
const playBtn=(b,on,l='鳴らす')=>{if(!b)return;b.classList.toggle('stop',on);b.innerHTML=`${ic(on?'stop':'play')}<span>${R(on?'止める':l)}</span>`};
const T=[
 {k:'rhy',name:'リズムの帯',lead:'帯をならべて、鳴らす',go:tryRhythm},
 {k:'wav',name:'音の波',lead:'鍵盤をおして、波を見る',go:tryWave},
 {k:'cho',name:'和音を重ねる',lead:'明るい感じ、暗い感じ',go:tryChord},
 {k:'mic',name:'声の波',lead:'自分の声を、波で見る',go:tryVoice}];
const sayEl=()=>$('#say span')||$('#say').appendChild(document.createElement('span'));
// 1) リズムの帯
const rs=store.get('rhy',{});let RS={bpm:80,click:true,n:1,more:false,...rs,ms:rs.ms||['','']};
function tryRhythm(){const now=()=>{if(Seq.busy)return;setNow(ry.sel?'この帯を、どうする？':ry.empty?'下の帯を、タップするか、上に動かしてね':ry.full?'できたら「鳴らす」をおしてね':'帯をならべて、リズムを作ってね')};
  screen(`<div class="scroll col tr"><div class="row top">${seg('n',[[1,'1小節'],[2,'2小節']],RS.n)}${seg('ck',[[1,'拍の音あり'],[0,'なし']],RS.click?1:0)}${stepper('bpm','速さ',RS.bpm,40,160,10)}</div>
   <div class="box grow" id="ry"></div>
   <div class="row acts"><button type="button" class="btn" data-act="split">${ic('cut')}<span>${R('2つに分ける')}</span></button><button type="button" class="btn" data-act="del">${ic('trash')}<span>${R('消す')}</span></button><button type="button" class="btn" data-act="clr"><span>${R('全部消す')}</span></button><button type="button" class="btn" data-act="more"><span></span></button><button type="button" class="btn main" data-act="play" id="pl"></button></div></div>`,{now:'',back:tryMenu,on:{
    n:v=>{Seq.stop();RS.n=+v;segSet('n',v);ry.setN(RS.n);sv()},ck:v=>{RS.click=v==='1';segSet('ck',v);sv()},split:()=>ry.split(),del:()=>ry.del(),clr:()=>{Seq.stop();ry.set(Array(RS.n).fill(''))},
    more:()=>{RS.more=!RS.more;ry.pal=palOf();ry.drawPal();mb();sv()},
    play:()=>{if(Seq.busy){Seq.stop();return}if(ry.empty){toast('まず、下の帯をならべてね。');return}ry.sel=null;ry.draw();btns();setNow('帯の長さと、音の長さをくらべてね');playBtn($('#pl'),true);
      playRhythm({ms:ry.seq,bpm:RS.bpm,click:RS.click,tick:b=>ry.tick(b),end:()=>{ry.rest();playBtn($('#pl'),false);now()}})}}});
  const palOf=()=>RS.more?'whdqerf':'hqer',mb=()=>$('[data-act=more] span').innerHTML=R(RS.more?'音符をへらす':'音符をふやす');
  const sv=()=>{RS.ms=ry.seq;store.set('rhy',RS)},btns=()=>{$('[data-act=split]').disabled=!ry.canSplit();$('[data-act=del]').disabled=!ry.sel;$('[data-act=clr]').disabled=ry.empty};
  const ry=new Rhythm($('#ry'),{pal:palOf(),n:RS.n});ry.set(RS.ms.slice(0,RS.n).concat(RS.n>RS.ms.length?['']:[]));ry.change=()=>{btns();now();sv()};
  bindStep(main,'bpm',v=>{RS.bpm=v;sv();if(Seq.busy)Seq.stop()});mb();btns();now();playBtn($('#pl'),false)}
// 2) 音の波
function tryWave(){const st={mode:1,cur:0,v:[{m:null,l:3},{m:null,l:3}]};let hold=null;
  const nm=m=>(m>=72?'高い':'')+NM[m%12];
  screen(`<div class="scroll col wv"><div class="row top">${seg('md',[[1,'1つを見る'],[2,'2つをくらべる']],1)}${stepper('lv','音の大きさ',3,1,LV)}<button type="button" class="btn" data-act="rep">${ic('again')}<span>${R('もう一度聞く')}</span></button></div>
   <div class="duo grow" id="sc"></div><p class="say" id="say" role="status"></p><div class="kbox"><div id="kb"></div></div></div>`,{now:'鍵盤をおしてね',back:tryMenu,on:{
    md:v=>{st.mode=+v;segSet('md',v);st.cur=0;if(st.mode===2){st.v[1]={m:null,l:st.v[0].l};if(st.v[0].m)st.cur=1}lv.set(st.v[st.cur].l);build()},
    slot:i=>{st.cur=+i;lv.set(st.v[st.cur].l);mark();if(st.v[st.cur].m)beep()},rep:()=>rep()}});
  const lv=bindStep(main,'lv',v=>{st.v[st.cur].l=v;if(st.v[st.cur].m){upd(st.cur);beep()}talk()});
  let sc=[];
  const build=()=>{const n=st.mode;$('#sc').className='duo grow'+(n===1?' solo':'');$('#sc').innerHTML=[...Array(n).keys()].map(i=>`<button type="button" class="sl" data-act="slot" data-arg="${i}"><h3>${n===2?`<em class="tag ${'ab'[i]}">${'あい'[i]}</em>`:''}<span class="tt"></span></h3><div class="sw"></div></button>`).join('');sc=$$('#sc .sw').map(e=>new Scope(e,{marks:{count:true}}));sc.forEach((s,i)=>upd(i,false));mark();talk()};
  const upd=(i,anim=true)=>{const v=st.v[i],b=$$('#sc .sl')[i];if(!b)return;$('.tt',b).innerHTML=v.m?R(`${nm(v.m)}　振動数 ${hz(v.m)}Hz　振幅 ${v.l}`):R('鍵盤をおすと、ここに波が出るよ');sc[i].set([{f:v.m?[freq(v.m)]:[],amp:ampOf(v.l),color:i?COL.b:COL.a}],{anim});b.setAttribute('aria-label',v.m?`${nm(v.m)} 振動数${hz(v.m)}ヘルツ 振幅${v.l}`:'まだ波がない')};
  const mark=()=>{$$('#sc .sl').forEach((b,i)=>b.classList.toggle('on',st.mode===2&&i===st.cur));$('[data-act=rep]').disabled=!st.v.some((v,i)=>i<st.mode&&v.m);setNow(st.mode===1?(st.v[0].m?'高さや大きさを変えて、波の形を見てね':'鍵盤をおしてね'):`鍵盤をおすと「${'あい'[st.cur]}」に波が出るよ`)};
  const beep=()=>{hold&&hold.stop();const v=st.v[st.cur];AU.ok&&AU.tone({f:freq(v.m),d:.7,g:gainOf(v.l),h:H.sine})};
  const rep=()=>{const L=st.v.slice(0,st.mode).map((v,i)=>({...v,i})).filter(v=>v.m);Seq.play({len:L.length*1.2,plan:t=>L.forEach((v,j)=>AU.tone({f:freq(v.m),t:t+j*1.2,d:1,g:gainOf(v.l),h:H.sine})),tick:s=>$$('#sc .sl').forEach((b,i)=>b.classList.toggle('ring',L[Math.floor(s/1.2)]?.i===i)),end:()=>$$('#sc .sl').forEach(b=>b.classList.remove('ring'))})};
  const talk=()=>{const[a,b]=st.v,o=sayEl();if(st.mode===1){o.innerHTML=R(a.m?`0.01秒の間に、およそ${(freq(a.m)/100).toFixed(1)}回の振動。1秒間では、${hz(a.m)}回だよ。`:'低い音と高い音で、波の数をくらべてみてね。');return}
    if(!a.m||!b.m){o.innerHTML=R('2つの音をくらべるよ。');return}
    o.innerHTML=(a.m===b.m?R('高さは同じ。振動数も同じだよ。'):R(`高いのは「${a.m>b.m?'あ':'い'}」。振動数が大きいね。`))+(a.l===b.l?R('大きさは同じ。振幅も同じだよ。'):R(`大きいのは「${a.l>b.l?'あ':'い'}」。振幅が大きいね。`))};
  new Keys($('#kb'),{down:m=>{Seq.stop();const v=st.v[st.cur];v.m=m;hold&&hold.stop();const t0=performance.now();const n=AU.ok?AU.tone({f:freq(m),g:gainOf(v.l),h:H.sine}):null;hold={stop:()=>{hold=null;if(n){const w=Math.max(0,260-(performance.now()-t0));setTimeout(()=>n.stop(.08),w)}}};upd(st.cur);mark();talk()},
    up:()=>{hold&&hold.stop();if(st.mode===2&&st.cur===0&&!st.v[1].m){st.cur=1;lv.set(st.v[1].l);mark()}}});build()}
// 3) 和音
function tryChord(){const st={r:60,maj:true,on:[true,true,true],tab:'k'};let v=null,s=null;
  screen(`<div class="scroll col ch"><div class="row top">${seg('tab',[['k','鍵盤で見る'],['w','波で見る']],'k')}<div class="rts"><span class="lbl">${R('下の音')}</span>${seg('rt',ROOTS.map(m=>[m,NM[m%12]]),60)}</div></div>
   <div class="box grow" id="cs"></div><p class="say" id="say"></p>
   <div class="row mid">${seg('mj',[[1,'長三和音（明るい感じ）'],[0,'短三和音（暗い感じ）']],1)}</div>
   <div class="row acts"><button type="button" class="btn" data-act="cmp">${ic('again')}<span>${R('2つを聞きくらべる')}</span></button><button type="button" class="btn" data-act="one">${ic('play')}<span>${R('1音ずつ')}</span></button><button type="button" class="btn main" data-act="play">${ic('play')}<span>${R('重ねて鳴らす')}</span></button></div></div>`,{now:'和音を鳴らして、くらべてね',back:tryMenu,on:{
    tab:x=>{Seq.stop();st.tab=x;segSet('tab',x);build()},rt:x=>{st.r=+x;segSet('rt',x);upd();snd()},mj:x=>{st.maj=x==='1';segSet('mj',x);upd();snd()},play:()=>snd(),
    one:()=>{const t=triad(st.r,st.maj),L=ALL.filter(i=>st.on[i]);Seq.play({len:L.length*.75,plan:q=>L.forEach((i,j)=>AU.tone({f:freq(t[i]),t:q+j*.75,d:.7,g:.2})),tick:q=>v&&v.light(L[Math.floor(q/.75)]??-1),end:()=>v&&v.light(-1)})},
    cmp:()=>{st.on=[true,true,true];setNow('真ん中の音だけが、動くよ');compareTriad(px,()=>{if($('#cs'))setNow('和音を鳴らして、くらべてね')})}}});
  const px={get r(){return st.r},get maj(){return st.maj},set(o){st.maj=o.maj;segSet('mj',st.maj?1:0);upd()},light:i=>v&&v.light(i)};
  const talk=()=>{const t=triad(st.r,st.maj),n=st.on.filter(Boolean).length;sayEl().innerHTML=n<3?R('鍵盤の丸をタップすると、音を重ねたり、外したりできるよ。'):R(st.maj?'下から半音4つ分、その上に半音3つ分。これが長三和音だよ。':'下から半音3つ分、その上に半音4つ分。真ん中の音が、半音1つ分低いよ。')};
  const snd=()=>{const t=triad(st.r,st.maj).filter((m,i)=>st.on[i]);if(!t.length){toast('丸をタップして、音を入れてね。');return}Seq.play({len:2,plan:q=>AU.chord(t,{t:q,d:1.8,...(s?{g:.2,h:H.sine}:{g:.15})}),tick:()=>v&&v.light(ALL.filter(i=>st.on[i])),end:()=>v&&v.light(-1)})};
  const upd=()=>{if(v)v.set({r:st.r,maj:st.maj,on:st.on});if(s){const t=triad(st.r,st.maj);s.set(laneRows(t,st.maj,st.on));laneLabels($('#cs'),t,st.maj)}talk()};
  const build=()=>{v=s=null;$('#cs').innerHTML=st.tab==='k'?'<div class="cvw"></div>':'<div class="sw one"></div>';if(st.tab==='k')v=new ChordView($('.cvw'),{r:st.r,maj:st.maj,on:st.on,tap:i=>{st.on[i]=!st.on[i];upd();if(st.on.some(Boolean))snd();else Seq.stop()}});else s=new Scope($('#cs .sw'),{win:.02});upd()};build()}
// 4) 声の波：マイクの音は、この画面で波にするだけ。録音も送信もしない
function tryVoice(){let str=null,an=null,buf=null,fz=false,src=null,smooth=0,my=0;
  const close=()=>{my++;if(str){str.getTracks().forEach(t=>t.stop());str=null;src&&src.disconnect();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}};
  screen(`<div class="scroll col vo"><div class="sl grow vs"><h3><span class="tt" id="vt">${R('まだ、マイクを使っていないよ')}</span></h3><div class="sw" id="vw"></div></div><p class="say" id="say"><span>${R('声は、波にするだけ。録音も送信もしないよ。')}</span></p><div class="row acts"><button type="button" class="btn" data-act="fz" disabled><span></span></button><button type="button" class="btn main" data-act="mic">${ic('mic')}<span>${R('マイクを使う')}</span></button></div></div>`,{now:'「マイクを使う」をおしてね',back:()=>{close();tryMenu()},leave:close,on:{
    fz:()=>{fz=!fz;lab();setNow(fz?'波を止めたよ。形をよく見てね':'高い声、低い声を出してみてね')},
    mic:async()=>{if(str){close();$('#vt').innerHTML=R('マイクを止めたよ');fz=false;lab();btn();setNow('「マイクを使う」をおしてね');return}
      const me=++my;AU.unlock();if(!navigator.mediaDevices||!AU.ctx){no();return}
      try{try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(me!==my){s.getTracks().forEach(t=>t.stop());return}str=s}catch(e){if(me===my)no();return}
      await AU.ready();const c=AU.ctx;src=c.createMediaStreamSource(str);an=c.createAnalyser();an.fftSize=4096;buf=new Float32Array(4096);src.connect(an);btn();lab();setNow('高い声、低い声を出してみてね');sayEl().innerHTML=R('大きい声、小さい声でも、くらべてみてね。声は録音しないよ。');
      Tick.add(()=>{if(me!==my||!cv.isConnected)return false;if(!fz)an.getFloatTimeDomainData(buf),draw(c.sampleRate)})}}});
  const btn=()=>$('[data-act=mic]').innerHTML=`${ic(str?'stop':'mic')}<span>${R(str?'マイクを止める':'マイクを使う')}</span>`,lab=()=>{const b=$('[data-act=fz]');b.disabled=!str;$('span',b).innerHTML=R(fz?'つづきを見る':'波を止める')};
  const no=()=>{$('#vt').innerHTML=R('マイクが使えないみたい');sayEl().innerHTML=R('先生といっしょに、マイクの設定を見てみてね。「音の波」なら、マイクなしで試せるよ。')};
  const sc=new Scope($('#vw'),{win:.02}),cv=sc.cv;lab();sc.draw();
  const draw=sr=>{sc.draw();const w=sc.root.clientWidth,h=sc.root.clientHeight,c=sc.c,n=Math.round(sr*.02);let e=0;for(let i=0;i<buf.length;i++)e+=buf[i]*buf[i];const rms=Math.sqrt(e/buf.length);
    let st=0,best=-1;for(let i=1;i<buf.length-n;i++)if(buf[i-1]<0&&buf[i]>=0){let m=0;for(let j=i;j<i+n/8;j++)m=Math.max(m,buf[j]);if(m>best+1e-3){best=m;st=i}}
    const mid=h/2+7,A=h/2-16;c.strokeStyle=COL.a;c.lineWidth=5;c.lineJoin='round';c.beginPath();for(let i=0;i<n;i++){const y=mid-clamp(buf[st+i]*2.6,-1,1)*A,x=i/n*w;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    const f=rms>.008?pitch(buf,sr):0;smooth=f?(smooth&&Math.abs(f-smooth)<smooth*.12?smooth*.8+f*.2:f):0;$('#vt').innerHTML=R(smooth?`振動数 およそ${Math.round(smooth/5)*5}Hz`:rms>.008?'音が聞こえているよ':'声を出してみてね')}}
// 自己相関で、声の振動数をおよそ求める（80〜1000Hz）
function pitch(b,sr){const N=2048,lo=Math.floor(sr/1000),hi=Math.min(Math.floor(sr/80),b.length-N-1),r=[];let mx=0;for(let l=lo-1;l<=hi+1;l++){let s=0,a=0,c=0;for(let i=0;i<N;i+=2){s+=b[i]*b[i+l];a+=b[i]*b[i];c+=b[i+l]*b[i+l]}r[l]=s/Math.sqrt(a*c||1);if(l>=lo&&l<=hi)mx=Math.max(mx,r[l])}
  if(mx<.8)return 0;for(let l=lo;l<=hi;l++)if(r[l]>mx*.93&&r[l]>=r[l-1]&&r[l]>=r[l+1]){const d=(r[l-1]-r[l+1])/(2*(r[l-1]-2*r[l]+r[l+1])||1);return sr/(l+clamp(d,-1,1))}return 0}
