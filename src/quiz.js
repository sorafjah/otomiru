// ── 問題 ──
const RP={1:{pal:'hq',p:['hqq','qqh','qhq','hh','qqqq']},2:{pal:'hqe',p:['qqeeq','eeqqq','qeeqq','eeqh','heeq','qeeh','eeqeeq','qqqee','hqee','eeeeqq']},3:{pal:'hdqer',p:['qrqq','qqqr','eeqqr','deqq','qqde','deh','qreeq','hrq','eeqrq','hde']}};
const Q=[
 {k:'wav',name:'波の問題',lead:'高い音、大きい音の波は？'},
 {k:'len',name:'長さの問題',lead:'同じ長さの音符は？'},
 {k:'rhy',name:'リズムを組み立てる',lead:'聞こえたリズムを、帯で作る'},
 {k:'cho',name:'和音の問題',lead:'長三和音かな、短三和音かな'}];
const scRow=(m,l,color)=>({f:[freq(m)],amp:ampOf(l),color,m,l});
const playWaves=(L,on)=>Seq.play({len:L.length*1.25,plan:t=>L.forEach((r,i)=>AU.tone({f:r.f[0],t:t+i*1.25,d:1.05,g:gainOf(r.l),h:H.sine})),tick:s=>on(Math.floor(s/1.25)),end:()=>on(-1)});
const wvOpt=(r,mk)=>({mount:e=>{e.classList.add('sw');new Scope(e,{rows:[r],marks:mk||{}})},r});
const mk2=(a,b,ok)=>{const sw=rnd(2),o=[{...a,ok:ok===0},{...b,ok:ok===1}];if(sw)o.reverse();o.forEach((x,i)=>{x.tag='あい'[i];x.r.color=i?COL.b:COL.a});return o};
const LO=[60,62,64],HI=[69,71,72];
const WQ={
 high:()=>{const w=rnd(2),o=mk2(wvOpt(scRow(pick(LO),4)),wvOpt(scRow(pick(HI),4)),w);return{q:w?'高い音は、どっちの波？':'低い音は、どっちの波？',opts:o,hear:1,hint:'同じ時間の中の、波の数を数えてみてね。',mk:{count:true},why:'波の数が多い、つまり振動数が大きいほど、高い音だよ。'}},
 loud:()=>{const m=pick([62,64,65]),w=rnd(2),o=mk2(wvOpt(scRow(m,2)),wvOpt(scRow(m,5)),w);return{q:w?'大きい音は、どっちの波？':'小さい音は、どっちの波？',opts:o,hear:1,hint:'波の高さ（振幅）をくらべてみてね。',mk:{amp:true},why:'振幅が大きいほど、大きい音だよ。'}},
 mix:()=>{const w=rnd(2),o=mk2(wvOpt(scRow(pick(LO),5)),wvOpt(scRow(pick(HI),2)),w);return{q:w?'高い音は、どっちの波？':'大きい音は、どっちの波？',opts:o,hear:1,hint:w?'高い音は、波の数が多いよ。波の高さは、音の大きさだよ。':'大きい音は、波が高いよ。波の数は、音の高さだよ。',mk:w?{count:true}:{amp:true},why:w?'波は低くても、波の数が多いほうが高い音だよ。':'波の数は少なくても、振幅が大きいほうが大きい音だよ。'}},
 same:()=>{const h=rnd(2),a=scRow(h?64:60,h?2:4,COL.a),b=scRow(h?64:72,h?5:4,COL.b);return{q:'2つの波で、同じなのは？',stage:e=>twoSc(e,a,b),opts:[{t:'音の高さ',ok:!!h},{t:'音の大きさ',ok:!h}],hint:'波の数が同じなら、高さが同じ。波の高さが同じなら、大きさが同じだよ。',why:h?'波の数が同じだから、高さは同じ。振幅がちがうから、大きさがちがうよ。':'振幅が同じだから、大きさは同じ。波の数がちがうから、高さがちがうよ。'}},
 ear:()=>{const p=rnd(2),up=rnd(2),a=p?scRow(65,4,COL.ink):scRow(65,3,COL.ink),x=p?scRow(60,4):scRow(65,1),y=p?scRow(72,4):scRow(65,5),o=mk2(wvOpt(x),wvOpt(y),up);return{ear:1,q:'2つ目の音は、どっちの波？',ref:a,stage:()=>{new Scope($('.refc .mt'),{rows:[a]}).root.classList.add('sw');return()=>playWaves([a,up?y:x],i=>{$('.refc')?.classList.toggle('ring',i===0);$('.refc .ot2').innerHTML=R(i===1?'2つ目の音が鳴っているよ':'1つ目の音の波')})},auto:1,opts:o,hint:p?'2つ目の音は、1つ目より高い？　低い？　高い音は、波の数が多いよ。':'2つ目の音は、1つ目より大きい？　小さい？　大きい音は、波が高いよ。',why:p?(up?'高くなったから、波の数が多いほうだよ。':'低くなったから、波の数が少ないほうだよ。'):(up?'大きくなったから、振幅が大きいほうだよ。':'小さくなったから、振幅が小さいほうだよ。')}},
 word:()=>{const f=rnd(2);return{q:f?'振動数が大きいほど、音はどうなる？':'振幅が大きいほど、音はどうなる？',opts:shuffle([{t:'高くなる',ok:!!f},{t:'大きくなる',ok:!f},{t:'長くなる'}]),hint:f?'振動数は、1秒間に振動する回数だよ。':'振幅は、振動の中心からのはばだよ。',stage:e=>twoSc(e,...(f?[scRow(60,4,COL.a),scRow(72,4,COL.b)]:[scRow(64,2,COL.a),scRow(64,5,COL.b)])),why:f?'振動数が大きいほど、高い音。':'振幅が大きいほど、大きい音。'}}};
const twoSc=(e,a,b)=>{e.innerHTML=`<div class="duo">${['あ','い'].map((t,i)=>`<div class="sl"><h3><em class="tag ${'ab'[i]}">${t}</em></h3><div class="sw"></div></div>`).join('')}</div>`;$$('.sw',e).forEach((q,i)=>new Scope(q,{rows:[[a,b][i]]}));return()=>playWaves([a,b],k=>$$('.sl',e).forEach((q,i)=>q.classList.toggle('on',i===k)))};
const gls=s=>`<span class="gls">${[...s].map(k=>glyph(k)).join('')}</span>`;
const same=(a,o,ok,t)=>()=>({q:`${t}と、同じ長さはどれ？`,big:a,opts:shuffle(o.map(s=>({g:s,ok:s===ok}))),bars:[a,ok],all:[a,...o]});
const LQ={
 q2:same('q',['e','ee','eee'],'ee','4分音符1つ'),h2:same('h',['q','qq','qqq'],'qq','2分音符1つ'),h4:same('h',['ee','eee','eeee'],'eeee','2分音符1つ'),
 long:()=>{const l=rnd(2);return{q:l?'いちばん長い音符は、どれ？':'いちばん短い音符は、どれ？',opts:shuffle(['h','q','e'].map(s=>({g:s,ok:s===(l?'h':'e'),t:K[s].n}))),bars:['h','q','e'],all:['h','q','e']}},
 gap:()=>{const[a,x]=pick([['hq','q'],['qqq','q'],['hee','q'],['qq','h'],['eeq','h'],['qqqe','e'],['heeq'.slice(0,3)+'e','e']].filter(([a,x])=>sum(a)+K[x].b===4));return{q:'4拍にするには、あとどれを入れる？',lane:a,add:x,opts:['h','q','e'].map(s=>({g:s,ok:s===x,t:K[s].n}))}}};
const CN=[{t:'長三和音（明るい感じ）'},{t:'短三和音（暗い感じ）'}];
const CQ={
 ear:()=>{const r=pick([60,62,64,65]),mj=!!rnd(2);return{ear:1,auto:1,q:'聞こえた和音は、どっち？',stage:e=>earBox(e,()=>Seq.play({len:2.1,plan:t=>AU.chord(triad(r,mj),{t,d:1.9,g:.15}),tick:()=>lampOn(1),end:()=>lampOn(0)})),opts:CN.map((o,i)=>({...o,ok:(i===0)===mj})),hint:'長三和音、短三和音の順に鳴らすよ。くらべてみてね。',hintDo:()=>Seq.play({len:3.7,plan:t=>[1,0].forEach((m,i)=>AU.chord(triad(r,!!m),{t:t+i*1.8,d:1.6})),tick:s=>{lampOn(1);lampT(s<1.8?'長三和音':'短三和音')},end:()=>{lampOn(0);lampT('')}}),rev:[r,mj],why:mj?'下から、半音4つ分、3つ分。長三和音だよ。':'下から、半音3つ分、4つ分。短三和音だよ。'}},
 two:()=>{const r=pick([60,62,64,65]),w=rnd(2),f=rnd(2);return{ear:1,auto:1,q:w?'短三和音（暗い感じ）は、どっち？':'長三和音（明るい感じ）は、どっち？',stage:e=>earBox(e,()=>Seq.play({len:3.7,plan:t=>[0,1].forEach(i=>AU.chord(triad(r,i===f),{t:t+i*1.8,d:1.6,g:.15})),tick:s=>{lampOn(s%1.8<1.6);lampT(s<1.8?'あ':'い')},end:()=>{lampOn(0);lampT('')}})),opts:['あ','い'].map((t,i)=>({t,ok:(i===f)===!w})),hint:'「あ」と「い」は、真ん中の音だけがちがうよ。真ん中の音が低いほうが、短三和音だよ。',rev:[r,!w],why:'ちがうのは、真ん中の音が半音1つ分だけ。'}},
 look:()=>{const r=pick(ROOTS),mj=!!rnd(2);return{q:'この和音は、どっち？',stage:e=>{e.innerHTML='<div class="cvw"></div>';const v=new ChordView($('.cvw',e),{r,maj:true});v.maj=mj;v.draw();v.root.classList.add('plain');return()=>playTriad(v,mj)},opts:CN.map((o,i)=>({...o,ok:(i===0)===mj})),hint:'下の音から真ん中の音まで、半音いくつ分かな。4つ分なら長三和音、3つ分なら短三和音だよ。',why:mj?'下から、半音4つ分、3つ分。長三和音だよ。':'下から、半音3つ分、4つ分。短三和音だよ。'}},
 mid:()=>({q:'長三和音と短三和音で、ちがうのはどの音？',opts:[{t:'下の音'},{t:'真ん中の音',ok:1},{t:'上の音'}],hint:'ドミソと、ドミ♭ソをくらべてみてね。',rev:[60,false],why:'ちがうのは、真ん中の音だけだよ。'}),
 half:()=>({q:'長三和音を短三和音に変えるには、真ん中の音をどうする？',opts:shuffle([{t:'半音1つ分、低くする',ok:1},{t:'半音1つ分、高くする'},{t:'半音2つ分、低くする'}]),hint:'長三和音は、下から半音4つ分と3つ分。短三和音は、3つ分と4つ分だよ。',rev:[60,false],why:'真ん中の音を、半音1つ分低くすると、短三和音になるよ。'})};
const lampOn=v=>$('.lamp',main)?.classList.toggle('on',!!v),lampT=t=>{const e=$('.lampt',main);if(e)e.innerHTML=t?R(t):'&nbsp;'};
const earBox=(e,f)=>{e.innerHTML=`<div class="ear"><i class="lamp">${ic('snd')}</i><b class="lampt">&nbsp;</b></div>`;return f};
let last=null;
function quiz(kind){const bank={wav:WQ,len:LQ,cho:CQ}[kind];let list=[];
  if(bank){let ks=Object.keys(bank);if(!AU.on)ks=ks.filter(k=>k!=='ear'&&k!=='two');while(list.length<cfg.n)list.push(...shuffle(ks));list=list.slice(0,cfg.n).map(k=>bank[k])}
  else{const P=RP[cfg.lv].p;while(list.length<cfg.n)list.push(...shuffle(P));list=list.slice(0,cfg.n)}
  const st={kind,list,i:0,first:0};kind==='rhy'?rhythmQ(st):choiceQ(st)}
const nextQ=st=>{if(++st.i>=st.list.length)result(st);else st.kind==='rhy'?rhythmQ(st):choiceQ(st)};
const qHead=st=>`<div class="qh">${dots(st.list.length,st.i)}<span>${st.i+1}<small> / ${st.list.length}</small></span></div>`;
const fb=(t,ok)=>{const f=$('#fb');f.className='fb '+(ok?'ok':'ng');f.innerHTML=`<b>${ok?ic('ok'):''}${R(ok?'正解！':'おしい！')}</b><p>${R(t)}</p>`};
const qNow=t=>setNow(t);
function choiceQ(st){const q=st.list[st.i](),len=st.kind==='len';let miss=0,done=0,play=null;const canHear=q.hear||q.stage&&!q.nohear;
  screen(`<div class="scroll col qz">${qHead(st)}<h2 class="qt">${R(q.q)}</h2><div class="qs${(q.stage&&!q.ref)||q.big||q.lane?'':' none'}" id="qs"></div>
   <div class="opts ${q.opts[0].mount?'wv':''} n${q.opts.length+(q.ref?1:0)}">${q.ref?`<div class="opt refc"><span class="ot2">${R('1つ目の音の波')}</span><div class="mt"></div></div>`:''}${q.opts.map((o,i)=>`<button type="button" class="opt" data-act="a" data-arg="${i}">${o.tag?`<em class="tag ${'ab'[i]}">${o.tag}</em>`:''}${o.mount?'<div class="mt"></div>':''}${o.g?gls(o.g):''}${o.t?`<span class="ot">${R(o.t)}</span>`:''}<i class="mkz"></i></button>`).join('')}</div>
   <div class="qb"><div class="fb" id="fb" role="status"></div><div class="row"><button type="button" class="btn" data-act="hint">${ic('bulb')}<span>${R('ヒント')}</span></button>${canHear?`<button type="button" class="btn" data-act="hear">${ic('snd')}<span>${R('音を聞く')}</span></button>`:''}<button type="button" class="btn main" data-act="next" hidden>${ic('next')}<span>${R(st.i+1<st.list.length?'次へ':'結果を見る')}</span></button></div></div></div>`,{now:q.ear?'音をよく聞いて、答えを選んでね':'答えを選んでね',back:quizMenu,on:{
    a:i=>{if(done)return;const o=q.opts[+i],b=$$('button.opt')[+i];if(o.ok){done=1;if(!miss)st.first++;b.classList.add('ok');$('.mkz',b).innerHTML=ic('ok')+R('正解');$$('.opt').forEach(x=>x.disabled=true);$('[data-act=hint]').hidden=true;$('[data-act=next]').hidden=false;fb(q.why||why(),true);qNow('説明を見たら「次へ」をおしてね');Seq.stop();AU.good();Later.set(reveal,450)}
      else{miss++;b.classList.add('ng');b.disabled=true;$('.mkz',b).innerHTML=R('ちがったよ');fb(q.hint||'帯の長さで、くらべてみよう。',false);if(len)hint()}},
    hint:()=>hint(1),hear:()=>{if(q.auto&&!AU.on)toast('音が消えているよ。上の「音」で出せるよ。');play&&play()},next:()=>nextQ(st)}});
  const S=$('#qs');
  $$('button.opt .mt').forEach((e,i)=>q.opts[i].mount(e));
  if(q.big)S.innerHTML=`<div class="bigg">${gls(q.big)}<b>${R(K[q.big].n)}</b></div>`;
  const laneShow=x=>S.innerHTML=`<div class="brs"><div class="br">${barRow(q.lane+(x||''),{beats:4,cls:x?'fin':'gap'})}<div class="scale">${[1,2,3,4].map(i=>`<i>${i}</i>`).join('')}</div></div></div>`;
  if(q.lane)laneShow();
  if(q.stage)play=q.stage(S);else if(q.hear)play=()=>playWaves(q.opts.map(o=>o.r),k=>$$('.opt').forEach((b,i)=>b.classList.toggle('ring',i===k)));
  const why=()=>q.lane?`あと${beatsText(K[q.add].b)}で、4拍になるね。`:q.bars.length===3?'帯にすると、長さのちがいがよく見えるね。':'帯をならべると、ぴったり同じ長さだね。';
  const barsOf=L=>{const mx=Math.max(2,...L.map(sum));return L.map(s=>({t:[...s].length>1||!q.big?`${K[s[0]].n}${q.big?[...s].length+'つ':''}`:K[s].n+'1つ',s,of:mx}))};
  const hint=(tell)=>{if(len){if(q.lane)$$('.opt').forEach((b,i)=>{if(!$('.bb',b))b.insertAdjacentHTML('beforeend',`<span class="bb">${barRow(q.opts[i].g,{beats:4})}</span>`)});else $$('.opt').forEach((b,i)=>{if(!$('.bb',b))b.insertAdjacentHTML('beforeend',`<span class="bb">${barRow(q.opts[i].g,{beats:3})}</span>`)});if(q.big&&!$('.bb',S))$('.bigg',S).insertAdjacentHTML('beforeend',`<span class="bb">${barRow(q.big,{beats:3})}</span>`);if(tell){const f=$('#fb');f.className='fb hi';f.innerHTML=`<p>${R(q.lane?'あいている所に、ぴったり入る帯はどれかな。':'帯の長さで、くらべてみてね。')}</p>`}return}
    const f=$('#fb');f.className='fb hi';f.innerHTML=`<p>${R(q.hint)}</p>`;if(q.hintDo)q.hintDo()};
  const reveal=()=>{if(!S.isConnected)return;if(!q.mk&&!q.ref)S.classList.remove('none');
    if(q.mk)$$('.mt').forEach((e,i)=>{e.innerHTML='';e.className='mt sw';new Scope(e,{rows:[q.opts[i].r],marks:q.mk})});
    else if(q.lane){laneShow(q.add);playRhythm({ms:[q.lane+q.add],bpm:88,tick:b=>paint(S,b),end:()=>unpaint(S)})}
    else if(q.bars){play=rows(S,barsOf(q.bars),76);play()}
    else if(q.rev){S.innerHTML='<div class="cvw"></div>';const v=new ChordView($('.cvw',S),{r:q.rev[0],maj:true});if(!q.rev[1])Later.set(()=>v.set({maj:false}),500);play=()=>q.ear?playTriad(v,q.rev[1]):compareTriad(v);Later.set(play,q.rev[1]?200:900)}
    else if(play){$('.plain',S)?.classList.remove('plain');play()}};
  if(q.auto)Later.set(()=>play&&play(),500)}
function rhythmQ(st){const ans=st.list[st.i],L=RP[cfg.lv];let miss=0,done=0,hintOn=false;
  screen(`<div class="scroll col qz rq">${qHead(st)}<h2 class="qt">${R('聞こえたリズムを、帯で作ってね')}</h2>
   <div class="lis"><button type="button" class="btn main" data-act="hear" id="pl"></button><div class="cnt">${[1,2,3,4].map(i=>`<i>${i}</i>`).join('')}</div><i class="lamp">${ic('snd')}</i><b class="lampt">&nbsp;</b><div class="gh" hidden>${barRow(ans,{beats:4,cls:'mys'})}</div></div>
   <div class="box grow" id="ry"></div>
   <div class="qb"><div class="fb" id="fb" role="status"></div><div class="row"><button type="button" class="btn" data-act="hint">${ic('bulb')}<span>${R('ヒント')}</span></button><button type="button" class="btn" data-act="own" disabled>${ic('play')}<span>${R('自分のを聞く')}</span></button><button type="button" class="btn" data-act="del" disabled>${ic('trash')}<span>${R('消す')}</span></button><button type="button" class="btn" data-act="show" hidden><span>${R('答えを見る')}</span></button><button type="button" class="btn main" data-act="chk" disabled>${ic('ok')}<span>${R('答え合わせ')}</span></button><button type="button" class="btn main" data-act="next" hidden>${ic('next')}<span>${R(st.i+1<st.list.length?'次へ':'結果を見る')}</span></button></div></div></div>`,{now:'まず、お手本を聞いてね',back:quizMenu,on:{
    hear:()=>{if(Seq.busy&&hearing){Seq.stop();return}hear()},own:()=>{ry.sel=null;ry.draw();btns();playRhythm({ms:ry.seq,bpm:cfg.bpm,tick:b=>ry.tick(b),end:()=>ry.rest()})},del:()=>ry.del(),
    hint:()=>{hintOn=true;const f=$('#fb');f.className='fb hi';f.innerHTML=`<p>${R('お手本の長さが、帯で出るよ。')}</p>`;hear()},
    show:()=>{ry.set([ans]);win(true)},chk:()=>{const a=ry.seq[0];if(a===ans){win();return}miss++;let i=0,t=0;while(a[i]===ans[i]){t+=K[a[i]].b;i++}
      $$('.trk .pc').forEach((p,j)=>p.classList.toggle('good',j<i));fb(`${Math.floor(t)+1}拍目から、もう一度聞いてみてね。`,false);if(miss>1){$('[data-act=show]').hidden=false}setNow('お手本と、くらべてみてね')},next:()=>nextQ(st)}});
  let hearing=false;const ry=new Rhythm($('#ry'),{pal:L.pal,n:1});const btns=()=>{$('[data-act=own]').disabled=ry.empty;$('[data-act=del]').disabled=!ry.sel;$('[data-act=chk]').disabled=!ry.full};
  ry.keep=true;ry.change=()=>{btns();if(Seq.busy&&!hearing)Seq.stop();if(!done)setNow(ry.sel?'「消す」をおすか、動かしてね':ry.full?'できたら「答え合わせ」をおしてね':ry.empty?'下の帯をタップして、ならべてね':`あと${beatsText(ry.room(0))}入るよ`)};
  const hear=()=>{const C=$$('.cnt i'),g=$('.gh'),big=$('.lis');g.hidden=!(hintOn||!AU.on);if(!g.hidden)unpaint(g);hearing=true;playBtn($('#pl'),true);
    playRhythm({ms:[ans],bpm:cfg.bpm,count:4,tick:(b,ev)=>{const k=Math.floor(b+4)%4;C.forEach((c,i)=>c.classList.toggle('on',i===k&&b<4));lampT(b<0?'用意':'お手本');big.classList.toggle('pre',b<0);lampOn(ev.some(([s,d])=>b>=s&&b<s+d*.9));if(!g.hidden)paint(g,b)},end:()=>{hearing=false;C.forEach(c=>c.classList.remove('on'));lampOn(0);lampT('');big.classList.remove('pre');if(!g.hidden){paint(g,4)}if($('#pl'))playBtn($('#pl'),false,'お手本を聞く');if(!done&&ry.empty)setNow('下の帯をタップして、ならべてね')}})};
  const win=shown=>{done=1;if(!miss&&!shown)st.first++;ry.sel=null;ry.lock=true;ry.draw();$('#ry').classList.add('locked');['hint','del','show','chk'].forEach(k=>$(`[data-act=${k}]`).hidden=true);$('[data-act=next]').hidden=false;$('[data-act=own]').disabled=false;if(shown){fb('',true);$('#fb').className='fb hi';$('#fb').innerHTML=`<p>${R('答えは、これだよ。帯を見ながら、もう一度聞いてみてね。')}</p>`}else{fb('聞こえた長さを、帯にできたね。',true);AU.good()}setNow('見なおしたら「次へ」をおしてね');Later.set(()=>playRhythm({ms:[ans],bpm:cfg.bpm,tick:b=>ry.tick(b),end:()=>ry.rest()}),700)};
  playBtn($('#pl'),false,'お手本を聞く');Later.set(hear,600)}
function result(st){const n=st.list.length;AU.good();
  screen(`<div class="scroll res"><div class="rbox">${svg(eyeArt(),{vb:'0 0 400 230',cls:'rl'})}<h2>${R(`${n}問、やりとげたね！`)}</h2><p class="big">${R(`1回で正解できたのは、${st.first}問だよ。`)}</p>${dotsR(n,st.first)}<p>${R({wav:'波の数は音の高さ、振幅は音の大きさ。',len:'4分音符1つは、8分音符2つと同じ長さ。',rhy:'音の長さを、帯の長さで表せたね。',cho:'ちがいは、真ん中の音が半音1つ分。'}[st.kind])}</p><div class="row"><button type="button" class="btn" data-act="again">${ic('again')}<span>${R('もう一度')}</span></button><button type="button" class="btn main" data-act="menu">${ic('next')}<span>${R('ほかの問題へ')}</span></button></div></div></div>`,{now:'おつかれさま！',back:quizMenu,on:{again:()=>quiz(st.kind),menu:quizMenu}})}
const dotsR=(n,k)=>`<div class="rd2" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i class="${i<k?'on':''}">${i<k?ic('ok'):''}</i>`).join('')}</div>`;
