// ── 共通の小道具 ──
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('otomiru_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('otomiru_'+k,JSON.stringify(v))}catch(e){}}};
const sess={get(k){try{return sessionStorage.getItem('otomiru_'+k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem('otomiru_'+k,v)}catch(e){}}};
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const el=(cls,html='',tag='div')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e};
// 毎コマの動き。画面が変わると全部とまる。dtは秒（1/30でクランプ）
const Tick={fs:new Set(),last:0,run:0,add(f){this.fs.add(f);if(!this.run){this.run=1;this.last=performance.now();requestAnimationFrame(Tick.loop)}return()=>this.fs.delete(f)},
  loop(n){const dt=Math.min(1/30,Math.max(0,(n-Tick.last)/1000));Tick.last=n;for(const f of [...Tick.fs])if(Tick.fs.has(f)&&f(dt)===false)Tick.fs.delete(f);if(Tick.fs.size)requestAnimationFrame(Tick.loop);else Tick.run=0},clear(){this.fs.clear()}};
// 時間がきたら動く。画面が変わると取り消す
const Later={ids:new Set(),set(f,ms){const id=setTimeout(()=>{Later.ids.delete(id);f()},ms);this.ids.add(id);return id},clear(){this.ids.forEach(clearTimeout);this.ids.clear()}};
const IC={back:'M15 5L8 12l7 7',next:'M9 5l7 7-7 7',play:'M8 5.5v13l10.5-6.5Z',stop:'M7 7h10v10H7Z',snd:'M4 9.5v5h3.5L12 18.5v-13L7.500 9.500ZM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',mute:'M4 9.5v5h3.5L12 18.5v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5',again:'M19 12a7 7 0 1 1-2.200-5.100M19 4v4.500h-4.500',ok:'M5 12.500l4.500 4.500L19 7',bulb:'M9 17h6M10 20h4M12 3.500a6 6 0 0 0-3.500 10.800V17h7v-2.700A6 6 0 0 0 12 3.500Z',cut:'M12 4v16M8.500 8L4.500 12l4 4M15.500 8l4 4-4 4',trash:'M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13',mic:'M12 3.500a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V6.500a3 3 0 0 0-3-3ZM6 11.500a6 6 0 0 0 12 0M12 17.500V21'};
const ic=(k,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"${k==='play'||k==='stop'?' fill="currentColor"':''}/></svg>`;
