// ── 画面 ──
let cfg=Object.assign({n:5,lv:2,bpm:72},store.get('cfg',{})),ruby=store.get('ruby',true),acts={},backTo=null,leave=null;
const main=$('#main'),intro=$('#intro');
function setNow(t){$('#now span').innerHTML=R(t)}
function toast(t){const e=$('#toast');e.innerHTML=R(t);e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2800)}
function screen(html,{now,back,on,cls='',leave:lv}){Seq.stop();Later.clear();Tick.clear();if(leave){const f=leave;leave=null;f()}leave=lv||null;$$('.ghost').forEach(g=>g.remove());$('#toast').classList.remove('on');document.body.classList.toggle('hm',cls==='home');main.innerHTML=html;acts=on||{};backTo=back||null;$('#back').hidden=!back;setNow(now)}
const dots=(n,i)=>`<div class="dots" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i class="${k===i?'on':k<i?'was':''}"></i>`).join('')}</div>`;
const svg=(b,{vb,cls='art',label=''})=>`<svg class="${cls}" viewBox="${vb}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${b}</svg>`;
// しるし：音の波がうつった目
const wavePath=(x,y,w,a,n,st)=>{let d='';for(let i=0;i<=w;i+=2)d+=`${i?'L':'M'}${(x+i).toFixed(1)} ${(y-a*Math.sin(i/w*n*2*Math.PI)).toFixed(1)}`;return `<path d="${d}" fill="none" stroke="${st}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`};
const eyeArt=()=>`<path d="M14 115Q200 -78 386 115Q200 308 14 115Z" fill="#fff" stroke="${COL.ink}" stroke-width="10" stroke-linejoin="round"/><circle cx="200" cy="115" r="80" fill="${COL.b}" stroke="${COL.ink}" stroke-width="10"/>`+wavePath(130,115,140,40,2,'#fff')+wavePath(38,115,76,15,2,COL.a)+wavePath(286,115,76,15,2,COL.a);
const barsArt=(x,y,u,h,seq)=>{let t=x;const F={h:COL.b,q:COL.a,e:COL.yel};return[...seq].map(k=>{const w=K[k].b*u,r=`<rect x="${t+3}" y="${y}" width="${w-6}" height="${h}" rx="12" fill="${F[k]}" stroke="${COL.ink}" stroke-width="5"/><g color="${k==='e'?COL.ink:'#fff'}" transform="translate(${t+w/2-h*.24} ${y+h*.14}) scale(${h*.72/58})">${glyph(k).replace(/<svg[^>]*>|<\/svg>/g,'')}</g>`;t+=w;return r}).join('')};
const pianoArt=(x,y,w,h,n,on=[])=>{const u=w/n;let s='';for(let i=0;i<n;i++)s+=`<rect x="${x+i*u}" y="${y}" width="${u}" height="${h}" rx="6" fill="${on.includes(i)?COL.yel:'#fff'}" stroke="${COL.ink}" stroke-width="5"/>`;[0,1,3,4,5,7,8].forEach(i=>{if(i<n-1)s+=`<rect x="${x+(i+1)*u-u*.3}" y="${y}" width="${u*.6}" height="${h*.58}" rx="4" fill="${COL.ink}"/>`});return s};
const hand=(x,y,s=1)=>`<g transform="translate(${x} ${y}) rotate(-20) scale(${s})" stroke="${COL.ink}" stroke-width="5" stroke-linejoin="round" fill="#ffe3c8"><path d="M-14 8V-44q0-14 14-14t14 14V-8q30 0 44 14 8 8 4 30l-6 44H2L-34 30q-8-12 2-18 8-4 18 8Z"/></g>`;
const plate=c=>`<rect width="520" height="300" fill="${c}"/>`;
const GA=[plate('#dfeafa')+`<rect x="70" y="50" width="380" height="200" rx="20" fill="#fff" stroke="${COL.ink}" stroke-width="6"/><path d="M80 150H440" stroke="${COL.mid}" stroke-width="3" stroke-dasharray="10 9"/>`+wavePath(92,150,336,66,3,COL.a),
 plate('#fff0c2')+pianoArt(70,70,380,190,6,[2])+hand(268,236,1.05),
 plate('#ffe0da')+barsArt(60,60,100,78,'qeeh')+`<rect x="63" y="168" width="394" height="78" rx="12" fill="#fff" stroke="${COL.ink}" stroke-width="5" stroke-dasharray="14 10"/><text x="260" y="228" text-anchor="middle" font-size="60" font-weight="700" fill="${COL.ink}" font-family="BIZ UDPGothic">？</text>`];
function home(){screen(`<div class="scroll homew"><header class="ttl">${svg(eyeArt(),{vb:'0 0 400 230',cls:'logo',label:'音の波がうつった目'})}<div><h1>${R('音を目で見る')}</h1><p>${R('長さ・高さ・重なりを、形と色で')}</p></div></header>
  <div class="gates">${[['watch','見るだけ','動く絵の説明を見るよ'],['try','さわって試す','帯や鍵盤で、音を出すよ'],['quiz','問題','聞いて、見て、考えるよ']].map(([a,t,s],i)=>`<button type="button" class="gate" data-act="${a}">${svg(GA[i],{vb:'0 0 520 300'})}<strong>${R(t)}</strong><small>${R(s)}</small></button>`).join('')}</div><button type="button" class="adult" data-act="adult">${R('先生へ・設定')}</button></div>`,{now:'やりたいものを、選んでね',cls:'home',on:{watch:watchMenu,try:tryMenu,quiz:quizMenu,adult}})}
const TH={vib:()=>`<g transform="translate(70 -20) scale(1)"><path d="${forkPath(0)}" transform="translate(0 0) scale(.95)" fill="none" stroke="${COL.ink}" stroke-width="22" stroke-linecap="round"/></g><path d="M196 70q-30 40 0 80M166 50q-46 60 0 120M326 70q30 40 0 80M356 50q46 60 0 120" fill="none" stroke="${COL.a}" stroke-width="8" stroke-linecap="round"/>`,
 amp:()=>wavePath(40,150,180,28,2,COL.b)+wavePath(300,150,180,100,2,COL.a),pit:()=>wavePath(40,150,180,70,1.5,COL.b)+wavePath(300,150,180,70,4,COL.a),len:()=>barsArt(60,50,200,84,'h')+barsArt(60,160,200,84,'qee'),
 cho:()=>pianoArt(50,60,420,190,7,[0,2,4]),mm:()=>`<circle cx="150" cy="150" r="74" fill="${COL.yel}" stroke="${COL.ink}" stroke-width="6"/><circle cx="370" cy="150" r="74" fill="${COL.ind}" stroke="${COL.ink}" stroke-width="6"/><path d="M242 150h36m-14-14 14 14-14 14" stroke="${COL.ink}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g font-family="BIZ UDPGothic" font-weight="700" font-size="56" text-anchor="middle"><text x="150" y="170" fill="${COL.ink}">ミ</text><text x="370" y="170" fill="#fff">ミ♭</text></g>`,
 song:()=>[[0,2,4],[1,1,3],[2,2,1],[4,1,1.5],[5,1.5,0]].map(([x,w,y],i)=>`<rect x="${50+x*62}" y="${60+y*42}" width="${w*62-6}" height="40" rx="10" fill="${[COL.b,'#fff',COL.yel,COL.a,'#fff'][i]}" stroke="${COL.ink}" stroke-width="5"/>`).join(''),
 rhy:()=>barsArt(60,108,100,90,'qeeh'),wav:()=>wavePath(60,84,400,48,4,COL.a)+pianoArt(60,160,400,110,8,[3]),mic:()=>`<g transform="translate(60 20) scale(9.500)" fill="#fff" stroke="${COL.ink}" stroke-width=".8" stroke-linecap="round"><path d="${IC.mic}"/></g>`+wavePath(300,140,180,60,3,COL.a),len2:()=>barsArt(160,50,200,84,'q')+barsArt(160,160,200,84,'ee')};
const card=(i,x,k,bg,mk)=>`<button type="button" class="card" data-act="go" data-arg="${i}"><div class="th">${svg(plate(bg)+TH[k](),{vb:'0 0 520 300'})}</div><strong>${R(x.name)}</strong><small>${R(x.lead)}</small>${seen.has(mk)?`<em class="okm">${ic('ok')}${R('見たよ')}</em>`:''}</button>`;
const seen=new Set();
const menu=(html,n,now,go,extra='')=>screen(`<div class="scroll menuw"><div class="cards c${n}">${html}</div>${extra}</div>`,{now,back:home,on:{go:i=>go(+i),adult}});
function watchMenu(){menu(W.map((w,i)=>card(i,w,w.k,'#dfeafa','w'+w.k)).join(''),7,'見たい説明を、選んでね',i=>watch(i,0))}
function tryMenu(){menu(T.map((t,i)=>card(i,t,t.k,'#fff0c2','')).join(''),4,'試したいものを、選んでね',i=>T[i].go())}
function quizMenu(){menu(Q.map((t,i)=>card(i,t,{len:'len2'}[t.k]||t.k,'#ffe0da','')).join(''),4,'やってみたい問題を、選んでね',i=>quiz(Q[i].k),`<button type="button" class="adult" data-act="adult">${R('先生へ・設定')}</button>`)}
function watch(i,p){const w=W[i];if(w.song)return songView(i);const g=w.pages[p],end=p===w.pages.length-1;if(end)seen.add('w'+w.k);let f=null;
  screen(`<div class="play"><section class="stage" id="st"></section><section class="panel scroll">${dots(w.pages.length,p)}<p class="big">${R(g.t)}</p>${g.term?`<div class="term"><small>${R('教科書の言葉')}</small><strong>${R(g.term[0])}</strong><p>${R(g.term[1])}</p></div>`:''}<div class="foot"><button type="button" class="btn" data-act="re" aria-label="もう一度">${ic('again')}<span>${R('もう一度')}</span></button>${p?`<button type="button" class="btn" data-act="go" data-arg="${p-1}" aria-label="もどる">${ic('back')}<span>${R('もどる')}</span></button>`:''}<button type="button" class="btn main" data-act="${end?'nx':'go'}" data-arg="${p+1}">${ic('next')}<span>${R(end?(i+1<W.length?'次の説明':'説明を選ぶ'):'次へ')}</span></button></div></section></div>`,
   {now:`「${w.name}」を見ているよ`,back:watchMenu,on:{re:()=>{Later.clear();Tick.clear();Seq.stop();f&&f()},go:x=>watch(i,+x),nx:()=>watch(i+1,0)}});
  f=g.s($('#st'));Later.set(()=>f&&f(),450)}
function songView(i){seen.add('wsong');let S=0,mj=true;screen(`<div class="scroll col sg"><div class="row top">${seg('so',SONGS.map((s,k)=>[k,s.n]),0)}${seg('mj',[['1','長調（明るい感じ）'],['0','短調（暗い感じ）']],'1')}</div><div class="grow" id="rl"></div><ul class="leg"><li><i class="l1"></i><span>${R('横の長さ＝音の長さ')}</span></li><li><b>↑</b><span>${R('上にあるほど、高い音')}</span></li><li><i class="l3"></i><span>${R('下の3つの重なり＝和音')}</span></li><li><i class="l4" id="l4"></i><span id="mt"></span></li></ul><p class="say" id="by"></p><div class="row acts"><button type="button" class="btn main" data-act="play" id="pl"></button></div></div>`,{now:'「鳴らす」をおして、曲の形を見てね',back:watchMenu,on:{so:v=>{Seq.stop();S=+v;segSet('so',v);r.set({song:SONGS[S],beat:0});tx()},mj:v=>{const b=Seq.busy;Seq.stop();mj=v==='1';segSet('mj',v);r.set({maj:mj,beat:0});tx();if(b)go()},play:()=>Seq.busy?Seq.stop():go()}});
  const r=new Roll($('#rl'));const tx=()=>{$('#by').innerHTML=`<span>${R(`${SONGS[S].n}　${SONGS[S].by}`)}</span>`;$('#l4').className=mj?'l4':'l4 mn';$('#mt').innerHTML=R(mj?'ミとラ（短調で変わる音）':'ミ♭とラ♭（半音1つ分、低い）')};const go=()=>{playBtn($('#pl'),true);r.play(()=>playBtn($('#pl'),false))};tx();playBtn($('#pl'),false)}
// ── 最初の説明 ──
const INTRO=[
 {h:'長さが見える',t:'音の長さを、帯の長さで見るよ。',s:()=>svg(barsArt(50,50,210,80,'h')+barsArt(50,146,210,80,'qq')+barsArt(50,242,210,80,'qee'),{vb:'20 24 480 324'})},
 {h:'高さと大きさが見える',t:'鍵盤をおすと、音が波の形になるよ。',s:()=>svg(wavePath(40,80,440,56,4,COL.a)+pianoArt(40,170,440,150,8,[4])+hand(320,300,.8),{vb:'10 0 500 380'})},
 {h:'重なりが見える',t:'音を重ねて、明るい感じと暗い感じをくらべるよ。',s:()=>svg(`<g transform="translate(0 20)">${TH.mm()}</g>`,{vb:'40 60 440 220'})},
 {h:'さわり方',t:'入り口は3つ。上のボタンは、いつでも使えるよ。',s:()=>`<ul class="ks">${[['<b>1</b>','見るだけ','動く絵の説明'],['<b>2</b>','さわって試す','帯や鍵盤で音を出す'],['<b>3</b>','問題','聞いて、見て、考える'],['<b class="aa">あ</b>','ふりがな','出したり、消したり'],[ic('snd'),'音','出したり、消したり'],['<b>？</b>','説明','この説明を、もう一度']].map(x=>`<li><i>${x[0]}</i><div><strong>${R(x[1])}</strong><span>${R(x[2])}</span></div></li>`).join('')}</ul>`}];
let inI=0;
function openIntro(){Seq.stop();inI=0;intro.hidden=false;drawIntro()}
function drawIntro(){const p=INTRO[inI],end=inI===INTRO.length-1;intro.innerHTML=`<div class="ib" role="dialog" aria-modal="true" aria-label="説明"><div class="ih">${dots(INTRO.length,inI)}<button type="button" class="skip" data-in="x">${R(end?'とじる':'飛ばす')}</button></div><div class="ia">${p.s()}</div><div class="it"><h2>${R(p.h)}</h2><p>${R(p.t)}</p></div><div class="foot">${inI?`<button type="button" class="btn" data-in="b">${ic('back')}<span>${R('もどる')}</span></button>`:''}<button type="button" class="btn main" data-in="${end?'x':'n'}">${ic('next')}<span>${R(end?'始める':'次へ')}</span></button></div></div>`}
// ── 先生へ ──
function adult(){const from=backTo===home?quizMenu:home;screen(`<div class="scroll adp"><article>
 <h2>${R('問題の設定（この端末に残ります）')}</h2><div class="sets">${stepper('n','1回の問題の数',cfg.n,3,10,1,R('問'))}${stepper('bp','お手本の速さ（1分間の拍の数）',cfg.bpm,40,120,4)}<div class="sr"><span>${R('リズムのむずかしさ')}</span>${seg('lv',[[1,'やさしい'],[2,'ふつう'],[3,'むずかしい']],cfg.lv)}</div></div>
 <p class="fine">${R('やさしい：2分音符と4分音符。ふつう：8分音符が加わります。むずかしい：付点4分音符と4分休符が加わります。')}</p>
 <h2>${R('ねらい')}</h2><p>${R('音の長さ、高さ、大きさ、重なりを、形と色で理解します。')}</p>
 <h2>${R('授業での使い方（例）')}</h2><ol><li>${R('「見るだけ」の「音の大きさ」「音の高さ」を、大きな画面で全員で見る。')}</li><li>${R('「音の波」で2つの音をくらべ、振幅と振動数のちがいを言葉にする。')}</li><li>${R('「リズムの帯」で1小節を作り、手拍子で打って、友だちに当ててもらう。')}</li></ol>
 <h2>${R('音が出ないとき')}</h2><p>${R('画面の上の「音」が「音あり」になっているか、端末の音量と消音の設定を確かめてください。音を消していても、波や帯の形で学べます。')}</p>
 <h2>${R('「声の波」について')}</h2><p>${R('マイクの許可が必要です。声は画面に波をかくためだけに使い、録音も送信もしません。声の波は、いろいろな振動数の音が混ざった形になります。')}</p>
 <h2>${R('内容について')}</h2><p>${R('音の高さはラ＝440Hzの平均律です。「音の波」は、形をくらべやすいように、ひとつの振動数だけの音（純音）を鳴らしています。画面の振幅と、鳴らす音の振幅は、同じ割合で変わります。実際に聞こえる大きさは、端末や高さによって少し変わります。')}</p><p>${R('「明るい感じ」「暗い感じ」は、よく使われる言い表し方です。感じ方のちがいは、まちがいにしないで聞いてください。')}</p><p>${R('曲は、フランス民謡「きらきら星」と、ベートーヴェン作曲「よろこびの歌」の旋律です。伴奏の和音は、このアプリのためにつけました。歌詞と録音は使っていません。')}</p>
 </article></div>`,{now:'先生のためのページです',back:from,on:{lv:v=>{cfg.lv=+v;segSet('lv',v);store.set('cfg',cfg)}}});
 bindStep(main,'n',v=>{cfg.n=v;store.set('cfg',cfg)});bindStep(main,'bp',v=>{cfg.bpm=v;store.set('cfg',cfg)})}
// ── 上のボタン ──
function setRuby(){document.documentElement.classList.toggle('norb',!ruby);$('#ruby').setAttribute('aria-pressed',ruby);$('#ruby .lb').innerHTML=ruby?'ふりがなあり':'ふりがななし'}
function setSnd(){$('#snd').setAttribute('aria-pressed',AU.on);$('#snd .ibx').innerHTML=ic(AU.on?'snd':'mute');$('#snd .lb').innerHTML=R(AU.on?'音あり':'音なし')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;AU.unlock();
  if(b.dataset.in){const k=b.dataset.in;if(k==='x'){intro.hidden=true;intro.innerHTML='';sess.set('intro','1')}else{inI+=k==='n'?1:-1;drawIntro()}return}
  if(b.id==='back'){backTo&&backTo();return}if(b.id==='ruby'){ruby=!ruby;store.set('ruby',ruby);setRuby();return}if(b.id==='snd'){AU.setOn(!AU.on);setSnd();return}if(b.id==='help'){openIntro();return}
  const a=b.dataset.act;if(a&&acts[a])acts[a](b.dataset.arg,b)});
['touchend','pointerup'].forEach(t=>document.addEventListener(t,()=>{if(AU.ctx)AU.unlock()},{passive:true}));
// iPad：拡大やはね返りを止める（スクロールする所はそのまま）
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest('.scroll')||e.target.closest('.pi,.trk .pc,.keys'))e.preventDefault()},{passive:false});
let lastT=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<300&&!e.target.closest('button,input,label'))e.preventDefault();lastT=n},{passive:false});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input'))e.preventDefault()});
$('#back').innerHTML=ic('back');setRuby();setSnd();home();if(!sess.get('intro'))openIntro();
