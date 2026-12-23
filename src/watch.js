// ── 見るだけ ──
// stage(el) は、絵をおいて「鳴らす」動きを返す
const two=(e,a,b)=>{e.innerHTML=`<div class="duo">${[a,b].map((x,i)=>`<div class="sl"><h3><span>${R(x.t)}</span></h3><div class="sw"></div><p class="rd">${R(x.d||'')}</p></div>`).join('')}</div>`;
  const s=$$('.sw',e).map((q,i)=>new Scope(q,{rows:[[a,b][i]],marks:[a,b][i].marks||{}}));
  return()=>{const x=[a,b];Seq.play({len:2.5,plan:t=>x.forEach((r,i)=>AU.tone({f:r.f[0],t:t+i*1.3,d:1.05,g:gainOf(r.amp*LV),h:H.sine})),tick:t=>{$$('.sl',e).forEach((q,i)=>q.classList.toggle('on',t>=i*1.3&&t<i*1.3+1.1))},end:()=>$$('.sl',e).forEach(q=>q.classList.remove('on'))});s.forEach((q,i)=>{q.set(q.rows,{anim:false});Later.set(()=>q.root.isConnected&&q.set(q.rows),i*1300)})}};
const rows=(e,list,bpm=66)=>{e.innerHTML=`<div class="brs">${list.map(l=>`<div class="br"><h3>${R(l.t)}</h3>${barRow(l.s,{beats:l.of||2})}</div>`).join('')}</div>`;const n=list[0].of||2;
  return()=>{let i=0;const L=$$('.br',e),go=()=>{if(i>=list.length||!L[i].isConnected)return;const l=list[i],row=L[i],k=i++;L.forEach((x,j)=>x.classList.toggle('on',j===k));playRhythm({ms:[l.s],bpm,total:n,tick:b=>paint(row,b),end:f=>{row.classList.remove('on');unpaint(row);if(f)Later.set(go,350)}})};go()}};
// 音さ（おんさ）
const forkPath=x=>{const a=150-x,b=230+x;return `M190 330V236M190 238C${150} 238 150 214 150 190Q150 120 ${a} 50M190 238C230 238 230 214 230 190Q230 120 ${b} 50`};
const fork=e=>{e.innerHTML=`<svg class="art" viewBox="0 0 640 380"><g class="arcs" fill="none" stroke="${COL.a}" stroke-width="6" stroke-linecap="round"></g><path class="fk" d="${forkPath(0)}" transform="translate(130 0)" fill="none" stroke="${COL.ink}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path class="fk f2" d="${forkPath(0)}" transform="translate(130 0)" fill="none" stroke="#b7c5d8" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const F=$$('.fk',e),A=$('.arcs',e);return()=>{let t=0;const off=Tick.add(dt=>{t+=dt;if(!F[0].isConnected)return false;const k=Math.exp(-t*.9)*(t<3?1:0),x=15*k*Math.sin(t*34);F.forEach(f=>f.setAttribute('d',forkPath(x)));
      A.innerHTML=t<2.6?[0,1,2,3].map(i=>{const p=(t*1.1+i/4)%1,r=60+p*190,o=(1-p)*Math.exp(-t*.5);return `<path opacity="${o.toFixed(2)}" d="M${320-r*.8} ${110-r*.5}Q${320-r*1.15} 110 ${320-r*.8} ${110+r*.5}M${320+r*.8} ${110-r*.5}Q${320+r*1.15} 110 ${320+r*.8} ${110+r*.5}"/>`}).join(''):'';return t<3});
    Seq.play({len:3,plan:t=>AU.ok&&(n=>{n.v.gain.cancelScheduledValues(t);n.v.gain.setValueAtTime(0,t);n.v.gain.linearRampToValueAtTime(.3,t+.008);n.v.gain.exponentialRampToValueAtTime(.002,t+2.9)})(AU.tone({f:440,t,d:3,g:.3,h:H.sine}))})}};
// ふるえる先の動きを、時間をよこにしてかいていく
const trace=e=>{e.innerHTML='<canvas class="fit"></canvas>';const cv=$('canvas',e),c=cv.getContext('2d');let t=0;const D=()=>{const w=e.clientWidth,h=e.clientHeight,d=Math.min(3,devicePixelRatio||1);if(!w)return;cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);const m=h*.5,A=Math.min(h*.26,110),px=w*.3,W=5.2,y=u=>m-A*Math.sin(W*u),lw=Math.max(12,w*.022);
      c.strokeStyle=COL.mid;c.lineWidth=2;c.setLineDash([8,7]);c.beginPath();c.moveTo(px,m);c.lineTo(w,m);c.stroke();c.setLineDash([]);
      c.strokeStyle=COL.a;c.lineWidth=6;c.lineCap=c.lineJoin='round';c.beginPath();const sp=w*.115;for(let x=0;x<=w-px;x+=3){const u=t-x/sp;if(u<0)break;x?c.lineTo(px+x,y(u)):c.moveTo(px+x,y(u))}c.stroke();
      const Y=y(t);c.strokeStyle=COL.ink;c.lineWidth=lw;c.beginPath();c.moveTo(-10,m);c.lineTo(w*.035,m);c.stroke();c.lineWidth=lw;c.beginPath();c.moveTo(w*.035,m-h*.0);c.quadraticCurveTo(w*.17,m,px-w*.02,Y);c.stroke();c.fillStyle=COL.yel;c.strokeStyle=COL.ink;c.lineWidth=4;c.beginPath();c.arc(px,Y,lw*.85,0,7);c.fill();c.stroke()};
  D();return()=>{t=0;Tick.add(dt=>{t+=dt;if(!cv.isConnected)return false;D();return t<9});Seq.play({len:2.4,plan:q=>AU.tone({f:440,t:q,d:2.2,g:.2,h:H.sine,r:.8})})}};
const oneScope=(e,row,marks)=>{e.innerHTML='<div class="sw one"></div>';const s=new Scope($('.sw',e),{rows:[row],marks});return()=>{s.set(s.rows);Seq.play({len:1.5,plan:t=>AU.tone({f:row.f[0],t,d:1.3,g:gainOf(row.amp*LV),h:H.sine})})}};
const chordStage=(o,run)=>e=>{e.innerHTML='<div class="cvw"></div>';const v=new ChordView($('.cvw',e),o);return()=>run(v)};
const songStage=e=>{const r=stageSong(e);return()=>r.play()};
const ALL=[0,1,2];
const W=[
{k:'vib',name:'音の正体',lead:'音は、物のふるえ',pages:[
  {t:'音さをたたくと、ふるえて音が出るよ。このふるえを、振動というよ。',s:fork},
  {t:'ふるえる先の動きを、時間を横にしてかくと、波の形になるよ。（絵は、ゆっくり動かしているよ）',s:trace},
  {t:'波の、中心からの高さが振幅。1秒間に振動する回数が、振動数だよ。',s:e=>oneScope(e,{f:[262],amp:.8,color:COL.a},{amp:true,per:true}),term:['振幅と振動数','振幅は、振動の中心からのはば。振動数の単位は、Hz（ヘルツ）。']}]},
{k:'amp',name:'音の大きさ',lead:'大きい音の波は、どんな形？',pages:[
  {t:'同じ高さの音を、小さく、大きく鳴らすよ。波は、どう変わるかな。',s:e=>two(e,{t:'小さい音',f:[330],amp:.3,color:COL.b},{t:'大きい音',f:[330],amp:1,color:COL.a})},
  {t:'大きい音ほど、波が高い。振幅が大きいんだね。',s:e=>two(e,{t:'小さい音',d:'振幅が小さい',f:[330],amp:.3,color:COL.b,marks:{amp:true}},{t:'大きい音',d:'振幅が大きい',f:[330],amp:1,color:COL.a,marks:{amp:true}}),term:['振幅','振幅が大きいほど、音は大きい。波の数は変わらない。']}]},
{k:'pit',name:'音の高さ',lead:'高い音の波は、どんな形？',pages:[
  {t:'低い音と、高い音を鳴らすよ。大きさは同じだよ。',s:e=>two(e,{t:'低い音',f:[262],amp:.8,color:COL.b},{t:'高い音',f:[784],amp:.8,color:COL.a})},
  {t:'同じ時間の中の、波の数を数えてみたよ。高い音ほど、波の数が多いね。',s:e=>two(e,{t:'低い音',d:'振動数 262Hz',f:[262],amp:.8,color:COL.b,marks:{count:true}},{t:'高い音',d:'振動数 784Hz',f:[784],amp:.8,color:COL.a,marks:{count:true}}),term:['振動数','振動数が大きいほど、音は高い。']},
  {t:'ドと、その上のド。振動数は、ちょうど2倍だよ。',s:e=>two(e,{t:'ド',d:'振動数 262Hz',f:[freq(60)],amp:.8,color:COL.b,marks:{count:true}},{t:'高いド',d:'振動数 523Hz',f:[freq(72)],amp:.8,color:COL.a,marks:{count:true}}),term:['オクターブ','ドから次のドまでのはば。1オクターブ上がると、振動数は2倍。']}]},
{k:'len',name:'音の長さ',lead:'音の長さを、帯の長さに',pages:[
  {t:'帯が長いほど、音も長いよ。拍に合わせて、聞いてみてね。',s:e=>rows(e,[{t:'2分音符　2拍',s:'h'},{t:'4分音符　1拍',s:'q'},{t:'8分音符　半拍',s:'e'}])},
  {t:'8分音符2つで、4分音符1つと同じ長さだよ。',s:e=>rows(e,[{t:'4分音符1つ',s:'q',of:1},{t:'8分音符2つ',s:'ee',of:1}],52)},
  {t:'どれも、長さは2拍。分け方がちがうだけだね。',s:e=>rows(e,[{t:'2分音符1つ',s:'h'},{t:'4分音符2つ',s:'qq'},{t:'8分音符4つ',s:'eeee'}]),term:['音符の長さ','2分音符＝4分音符2つ。4分音符＝8分音符2つ。']}]},
{k:'cho',name:'和音',lead:'音を重ねると？',pages:[
  {t:'ドの音に、ミ、ソを重ねるよ。',s:chordStage({hops:false,on:[1,0,0]},v=>{v.set({on:[1,0,0]});const g=.13;Seq.play({len:4.6,plan:t=>[0,1,2].forEach(i=>AU.tone({f:freq(triad(60,true)[i]),t:t+i*1.1,d:4.4-i*1.1,g,r:.3})),tick:s=>{const n=Math.min(3,1+Math.floor(s/1.1));if(v.n!==n){v.n=n;v.set({on:ALL.map(i=>i<n)})}v.light(ALL.slice(0,n))},end:()=>{v.n=0;v.set({on:[1,1,1]});v.light(-1)}})})},
  {t:'高さのちがう音が、同時にひびくと、和音になるよ。',s:e=>{e.innerHTML='<div class="sw one"></div>';const t=triad(60,true),s=new Scope($('.sw',e),{win:.02,rows:laneRows(t,true,[1,1,1])});laneLabels(e,t,true);return()=>{s.set(s.rows);Seq.play({len:2.2,plan:q=>AU.chord(t,{t:q,d:2,h:H.sine,g:.17})})}},term:['和音','高さのちがう2つ以上の音が、同時にひびいたもの。']}]},
{k:'mm',name:'長三和音と短三和音',lead:'明るい感じと、暗い感じ',pages:[
  {t:'これは、長三和音。明るい感じに聞こえるかな。',s:chordStage({maj:true},v=>playTriad(v,true))},
  {t:'真ん中の音を、半音1つ分だけ低くすると、短三和音。暗い感じに聞こえるかな。',s:chordStage({maj:true},v=>{v.set({maj:true});v.light(-1);Later.set(()=>{v.set({maj:false});playTriad(v,false)},900)})},
  {t:'くらべて聞こう。変わるのは、真ん中の音だけだよ。感じ方は、人それぞれでいいんだよ。',s:chordStage({maj:true},v=>compareTriad(v)),term:['長三和音と短三和音','ちがいは、真ん中の音が半音1つ分。']}]},
{k:'song',name:'曲を見る',lead:'長さ・高さ・重なりが、全部見える',song:1}];
const laneRows=(t,maj,on)=>[...t.map((m,i)=>({f:on[i]?[freq(m)]:[],amp:.85,color:i===1?(maj?'#c98a00':COL.ind):COL.mid2})),{f:t.filter((m,i)=>on[i]).map(freq),amp:1,color:COL.a,norm:3}];
COL.mid2='#44597a';
const laneLabels=(e,t,maj)=>{$('.lbs',e)?.remove();e.append(el('lbs',[...t.map(m=>nmOf(m,maj)),'重なった波'].map(x=>`<span><b>${R(x)}</b></span>`).join('')))};
const playTriad=(v,maj,end)=>Seq.play({len:3.6,plan:t=>{const n=triad(v.r,maj);n.forEach((m,i)=>AU.tone({f:freq(m),t:t+i*.45,d:.42,g:.18}));AU.chord(n,{t:t+1.5,d:1.9})},tick:s=>v.light(s<1.35?Math.floor(s/.45):s>1.45&&s<3.4?true:-1),end:f=>{v.light(-1);end&&end(f)}});
const compareTriad=(v,end)=>{v.set({maj:true});return Seq.play({len:6.4,plan:t=>[1,0,1,0].forEach((m,i)=>AU.chord(triad(v.r,!!m),{t:t+i*1.6,d:1.4})),tick:s=>{const m=Math.floor(s/1.6)%2===0;if(m!==v.maj)v.set({maj:m});v.light(s%1.6<1.4?true:-1)},end:f=>{v.light(-1);end&&end(f)}})};
// 曲を見る
function stageSong(root,upd){root.innerHTML='<div class="rl"></div>';const r=new Roll($('.rl',root));return{r,play:end=>r.play(end)}}
