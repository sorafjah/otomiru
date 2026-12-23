// ── 音符と帯。帯の長さ＝拍の数（4分音符＝1拍） ──
const K={w:{b:4,n:'全音符',s:'ターアーアーアー'},h:{b:2,n:'2分音符',s:'ターアー'},d:{b:1.5,n:'付点4分音符',s:'ターア'},q:{b:1,n:'4分音符',s:'タン'},e:{b:.5,n:'8分音符',s:'タ'},r:{b:1,n:'4分休符',s:'ウン',rest:1},f:{b:.5,n:'8分休符',s:'ウ',rest:1}};
const SPLIT={w:'hh',h:'qq',q:'ee',d:'qe',r:'ff'};
const beatsText=b=>b===.5?'半拍':b===1.5?'1拍半':b+'拍';
const sum=a=>[...a].reduce((s,k)=>s+K[k].b,0);
const glyph=(k,cls='')=>{const head=(o)=>`<ellipse cx="14" cy="48" rx="${o?7.6:8.8}" ry="${o?5:6.2}" transform="rotate(-24 14 48)" ${o?'fill="none" stroke="currentColor" stroke-width="3.4"':'fill="currentColor"'}/>`,stem='<path d="M21.600 46V9" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" fill="none"/>';
  const g={w:`<ellipse cx="18" cy="38" rx="9.500" ry="6.200" fill="none" stroke="currentColor" stroke-width="4"/>`,h:head(1)+stem,q:head()+stem,d:head()+stem+'<circle cx="31" cy="47" r="3.200" fill="currentColor"/>',e:head()+stem+'<path d="M20.800 8.500c1.500 9.500 13.500 12 9.500 26 .3-8.500-4.300-12.500-9.500-14Z" fill="currentColor"/>',
    r:'<path d="M13 10 25 26c-6 5-5.500 9 2.500 18-8-3.500-12.500 1-5 9.500C11 48 10.500 39.500 19 39.500L9.500 28.500c6.500-6 7-10.500 3.500-18.500Z" fill="currentColor"/>',f:'<circle cx="13.500" cy="24" r="4.600" fill="currentColor"/><path d="M12 27c6 3 11 .5 14.500-6.500L18.500 50" stroke="currentColor" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}[k];
  return `<svg class="gl ${cls}" viewBox="0 0 38 58" aria-hidden="true">${g}</svg>`};
const pcIn=k=>`${glyph(k)}<b>${K[k].s}</b><i class="fil"></i>`;
const nameOf=k=>`${K[k].n}（${beatsText(K[k].b)}）`;
// 並べたものを動かさずに見せる帯。seq は 'qee' のような文字列。beats は横幅ぜんたいの拍
const barRow=(seq,{beats=4,cls='',start=0}={})=>{let t=start;return `<div class="lane st ${cls}" style="--n:${beats}">${[...seq].map(k=>{const h=`<div class="pc k-${k}" style="left:${t/beats*100}%;width:${K[k].b/beats*100}%" data-s="${t}" data-b="${K[k].b}" role="img" aria-label="${nameOf(k)}">${pcIn(k)}</div>`;t+=K[k].b;return h}).join('')}</div>`};
// 鳴らしている間、帯が左からぬられていく
const paint=(root,beat)=>$$('.pc',root).forEach(p=>{const s=+p.dataset.s,b=+p.dataset.b,x=(beat-s)/b;p.classList.toggle('on',x>=0&&x<1);const f=$('.fil',p);if(f)f.style.transform=`scaleX(${clamp(x,0,1)})`});
const unpaint=root=>$$('.pc',root).forEach(p=>{p.classList.remove('on');$('.fil',p).style.transform='scaleX(0)'});
// リズムを鳴らす。seq は小節ごとの配列
const playRhythm=({ms,bpm=80,click=true,count=0,m=67,total,tick,end})=>{const q=60/bpm,N=total??ms.length*4,ev=[];ms.forEach((a,i)=>{let t=i*4;for(const k of a){if(!K[k].rest)ev.push([t,K[k].b]);t+=K[k].b}});
  return Seq.play({len:(N+count)*q,plan:t0=>{for(let i=0;i<count;i++)AU.click(t0+i*q,i%4===0);if(click)for(let i=0;i<N;i++)AU.click(t0+(count+i)*q,i%4===0);ev.forEach(([s,b])=>AU.tone({f:freq(m),t:t0+(count+s)*q,d:b*q*.93,g:.2,h:H.reed}))},
    tick:(s,fin)=>tick&&tick(fin?N:s/q-count,ev),end})};
// 帯をならべる台。さわって試す・問題の両方で使う
class Rhythm{
  constructor(root,{pal,n=1,change,lock}){Object.assign(this,{root,pal,change,ms:Array.from({length:n},()=>[]),sel:null,id:0,lock:false});
    root.classList.add('ry');root.innerHTML=`<div class="tracks"></div><div class="pal" role="group" aria-label="音符をえらぶ"></div>`;this.tr=$('.tracks',root);this.pl=$('.pal',root);this.drawPal();this.draw();
    root.addEventListener('pointerdown',e=>this.down(e));root.addEventListener('click',e=>{if(e.detail===0)this.key(e)})}
  drawPal(){this.pl.innerHTML=[...this.pal].map(k=>`<button type="button" class="pi" data-pal="${k}" aria-label="${nameOf(k)}をならべる" style="--b:${K[k].b}"><span class="pc k-${k}">${pcIn(k)}</span><span class="pn">${R(K[k].n)}<small>${R(beatsText(K[k].b))}</small></span></button>`).join('')}
  setN(n){while(this.ms.length<n)this.ms.push([]);this.ms.length=n;this.sel=null;this.draw();this.emit()}
  set(ms){this.ms=ms.map(a=>[...a].map(k=>({k,id:++this.id})));this.sel=null;this.draw();this.emit()}
  get seq(){return this.ms.map(a=>a.map(p=>p.k).join(''))}
  get full(){return this.ms.every(a=>sum(a.map(p=>p.k))===4)}
  get empty(){return this.ms.every(a=>!a.length)}
  emit(){this.change&&this.change(this)}
  draw(pop){this.tr.innerHTML=this.ms.map((a,i)=>{let t=0;return `<div class="trk"><div class="bn">${[1,2,3,4].map(b=>`<i data-bt="${i*4+b-1}">${b}</i>`).join('')}</div><div class="lane" data-m="${i}" style="--n:4">${a.map((p,j)=>{const b=K[p.k].b,h=`<button type="button" class="pc k-${p.k}${p.id===this.sel?' sel':''}${pop&&pop.includes(p.id)?' pop':''}" data-i="${i}" data-j="${j}" data-s="${i*4+t}" data-b="${b}" style="left:${t/4*100}%;width:${b/4*100}%" aria-label="${nameOf(p.k)}">${pcIn(p.k)}</button>`;t+=b;return h}).join('')}${t<4&&!t?`<span class="emp"><b>${R(i?'2小節目':'ここに、ならぶよ')}</b></span>`:''}<i class="head"></i></div></div>`}).join('')}
  room(i){return 4-sum(this.ms[i].map(p=>p.k))}
  add(k,at){if(this.lock)return;let i=at?at.i:this.ms.findIndex((a,x)=>this.room(x)>=K[k].b);
    if(i<0||this.room(i)<K[k].b){const mx=at?this.room(i):Math.max(...this.ms.map((a,x)=>this.room(x)));toast(mx<=0?'もう、いっぱいだよ。帯をタップすると、消せるよ。':`ここには、あと${beatsText(mx)}だけ入るよ。`);return false}
    const p={k,id:++this.id};this.ms[i].splice(at?at.j:this.ms[i].length,0,p);this.sel=null;this.draw([p.id]);this.emit();if(!at||at.snd!==false)this.beep(k);return true}
  beep(k){if(!K[k].rest&&AU.ok&&!Seq.busy)AU.tone({f:freq(67),d:Math.min(1.4,K[k].b*.7),g:.18,h:H.reed})}
  find(id){for(let i=0;i<this.ms.length;i++){const j=this.ms[i].findIndex(p=>p.id===id);if(j>=0)return{i,j}}}
  del(){const f=this.find(this.sel);if(!f||this.lock)return;this.ms[f.i].splice(f.j,1);this.sel=null;this.draw();this.emit()}
  canSplit(){const f=this.find(this.sel);if(!f)return false;const s=SPLIT[this.ms[f.i][f.j].k];return !!s&&[...s].every(k=>this.pal.includes(k))}
  split(){const f=this.find(this.sel);if(!f||this.lock||!this.canSplit())return;const ps=[...SPLIT[this.ms[f.i][f.j].k]].map(k=>({k,id:++this.id}));this.ms[f.i].splice(f.j,1,...ps);this.sel=null;this.draw(ps.map(p=>p.id));this.emit()}
  tapPc(b){const p=this.ms[+b.dataset.i][+b.dataset.j];this.sel=this.sel===p.id?null:p.id;this.draw();this.emit()}
  key(e){const a=e.target.closest('[data-pal]'),p=e.target.closest('.trk .pc');if(this.lock)return;if(a)this.add(a.dataset.pal);else if(p)this.tapPc(p)}
  down(e){const a=e.target.closest('[data-pal]'),b=e.target.closest('.trk .pc');if(this.lock||(!a&&!b)||this.dg||e.button>0)return;AU.unlock();
    const src=a?$('.pc',a):b,k=a?a.dataset.pal:this.ms[+b.dataset.i][+b.dataset.j].k,r=src.getBoundingClientRect(),x0=e.clientX,y0=e.clientY,pid=e.pointerId;let gh=null,at=null;
    const lanes=()=>$$('.lane',this.tr);
    const mv=v=>{if(v.pointerId!==pid)return;const dx=v.clientX-x0,dy=v.clientY-y0;
      if(!gh){if(Math.hypot(dx,dy)<9)return;if(!this.keep)Seq.stop();gh=src.cloneNode(true);gh.classList.add('ghost');gh.classList.remove('sel');const u=lanes()[0].clientWidth/4;gh.style.cssText=`left:0;top:0;width:${K[k].b*u}px;height:${lanes()[0].clientHeight}px`;document.body.append(gh);if(b)b.classList.add('away');this.gw=K[k].b*u}
      gh.style.transform=`translate(${v.clientX-this.gw/2}px,${v.clientY-gh.offsetHeight*.6}px)`;
      at=null;$$('.drop',this.tr).forEach(x=>x.remove());
      lanes().forEach((L,i)=>{const q=L.getBoundingClientRect();if(v.clientY<q.top-30||v.clientY>q.bottom+30||v.clientX<q.left-40||v.clientX>q.right+40||at)return;
        const bt=(v.clientX-q.left)/q.width*4-K[k].b/2;let t=0,j=0,pos=0;const A=this.ms[i];for(let c=0;c<A.length;c++){const w=K[A[c].k].b;if(bt>=t+w/2){j=c+1;pos=t+w}t+=w}at={i,j,snd:false};const d=el('drop','','i');d.style.left=pos/4*100+'%';L.append(d)})};
    const up=v=>{if(v.pointerId!==pid)return;document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);this.dg=0;$$('.drop',this.tr).forEach(x=>x.remove());
      if(!gh){if(v.type==='pointerup'){if(!this.keep)Seq.stop();a?this.add(k):b.isConnected?this.tapPc(b):0}return}
      gh.remove();if(v.type==='pointercancel'){this.draw();return}
      if(a){if(at)this.add(k,at);return}
      const i=+b.dataset.i,j=+b.dataset.j,p=this.ms[i][j];
      if(at){if(at.i!==i&&this.room(at.i)<K[k].b){toast(`ここには、あと${beatsText(this.room(at.i))}だけ入るよ。`);this.draw();return}this.ms[i].splice(j,1);if(at.i===i&&at.j>j)at.j--;this.ms[at.i].splice(at.j,0,p);this.sel=null;this.draw([p.id]);this.emit()}
      else{this.sel=p.id;this.del()}};
    this.dg=1;document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}
  tick(b){paint(this.tr,b);$$('.lane',this.tr).forEach((L,i)=>{const h=$('.head',L),x=b-i*4;h.classList.toggle('on',x>=0&&x<4);h.style.left=clamp(x/4,0,1)*100+'%'});$$('[data-bt]',this.tr).forEach(x=>x.classList.toggle('on',Math.floor(b)===+x.dataset.bt))}
  rest(){unpaint(this.tr);$$('.head,.bn i',this.tr).forEach(h=>h.classList.remove('on'))}
}
