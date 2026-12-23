// ── 波の画面（オシロスコープのように、たて＝振動のはば、よこ＝時間） ──
const COL={ink:'#1f2a44',a:'#d63a2f',b:'#1c62b8',yel:'#ffcb2e',ind:'#3d4a9e',grid:'#d5dfec',mid:'#8fa2bb'};
class Scope{
  // rows: [{f:[Hz…],amp:0〜1,color,h}] を上から順に、1段ずつえがく
  constructor(root,{win=.01,rows=[],marks={},rowH}={}){Object.assign(this,{root,win,rows,marks,p:1,rowH});root.classList.add('scope');this.cv=document.createElement('canvas');this.ov=el('ov');root.append(this.cv,this.ov);this.c=this.cv.getContext('2d');
    this.ro=new ResizeObserver(()=>{if(!root.isConnected){this.ro.disconnect();return}this.draw()});this.ro.observe(root)}
  set(rows,{anim=true,marks}={}){this.rows=rows;if(marks)this.marks=marks;if(this.off)this.off();if(anim){this.p=0;this.off=Tick.add(dt=>{this.p=Math.min(1,this.p+dt/.4);this.draw();return this.p<1})}else this.p=1;this.draw()}
  lab(x,y,h,c=''){const e=el('ol '+c,h,'span');e.style.left=x+'px';e.style.top=y+'px';this.ov.append(e)}
  draw(){const w=this.root.clientWidth,h=this.root.clientHeight,c=this.c;if(!w||!h)return;const d=Math.min(3,window.devicePixelRatio||1);if(this.cv.width!==Math.round(w*d)||this.cv.height!==Math.round(h*d)){this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d)}
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);this.ov.innerHTML='';const n=Math.max(1,this.rows.length),big=n===1&&h>190;const L=0,W=w;
    c.lineWidth=1.500;c.strokeStyle=COL.grid;c.beginPath();for(let i=1;i<10;i++){c.moveTo(W*i/10,0);c.lineTo(W*i/10,h)}c.stroke();
    const top=big?30:8,RH=(h-top-(big?14:8))/n;
    this.rows.forEach((r,i)=>{const mid=top+RH*(i+.5),A=RH/2-(big?6:3);
      if(n===1){c.beginPath();for(const s of[-1,-.6,-.2,.2,.6,1]){c.moveTo(0,mid-A*s);c.lineTo(W,mid-A*s)}c.stroke()}
      c.strokeStyle=COL.mid;c.setLineDash([7,6]);c.beginPath();c.moveTo(0,mid);c.lineTo(W,mid);c.stroke();c.setLineDash([]);
      if(!r.f||!r.f.length)return;const nf=r.norm||r.f.length,fn=t=>r.f.reduce((s,f)=>s+waveAt(f,t,r.h),0)/nf*r.amp;
      const X=W*this.p;c.strokeStyle=r.color;c.lineWidth=big?5:4;c.lineJoin='round';c.lineCap='round';c.beginPath();for(let x=0;x<=X;x+=1.5){const y=mid-A*fn(x/W*this.win);x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
      const f=r.f[0],mk=this.marks;if(this.p<1||i)return;
      if(mk.count){let k=0;for(;;k++){const t=(k+.25)/f;if(t>this.win)break;const x=t/this.win*W,y=mid-A*r.amp;c.fillStyle=r.color;c.beginPath();c.arc(x,y,13,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='#fff';c.font='700 16px "BIZ UDPGothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k+1,x,y+1)}}
      const arr=(x1,y1,x2,y2)=>{c.strokeStyle=c.fillStyle=COL.ink;c.lineWidth=3;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();const a=Math.atan2(y2-y1,x2-x1);[[x2,y2,a],[x1,y1,a+Math.PI]].forEach(([x,y,a])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x-11*Math.cos(a-.45),y-11*Math.sin(a-.45));c.lineTo(x-11*Math.cos(a+.45),y-11*Math.sin(a+.45));c.fill()})};
      if(mk.amp){const k=mk.amp===true?0:mk.amp,x=(k+.25)/f/this.win*W;arr(x,mid,x,mid-A*r.amp);this.lab(x+12,mid-A*r.amp*.5,R('振幅'),'l')}
      if(mk.per){const k=1,x1=(k+.25)/f/this.win*W,x2=(k+1.25)/f/this.win*W,y=mid-A*r.amp-16;if(x2<W){arr(x1,y,x2,y);this.lab((x1+x2)/2,y-20,R('1回の振動'),'c')}}});
    if(big)this.lab(W-8,h-15,R('時間')+' →','r s')}
}
const LV=5,ampOf=l=>l/LV,gainOf=l=>.3*l/LV;   // 振幅と、鳴らす音の大きさは、同じ割合
// ── 鍵盤 ──
class Keys{
  constructor(root,{lo=60,hi=72,down,up,mono=true}){Object.assign(this,{root,lo,hi,down,up,cur:new Map()});root.classList.add('keys');const wh=[];for(let m=lo;m<=hi;m++)if(!isBlack(m))wh.push(m);const w=100/wh.length;this.w=w;let h='';
    for(let m=lo;m<=hi;m++){const b=isBlack(m),i=wh.filter(x=>x<m).length,nm=NM[m%12];h+=`<button type="button" class="ky ${b?'bk':'wk'}" data-m="${m}" style="left:${b?i*w-w*.31:i*w}%;width:${b?w*.62:w}%" aria-label="${m>=lo+12?'高い':''}${nm}">${b?'':`<b>${m>=lo+12&&m%12===0?R('高い')+'<br>':''}${nm}</b>`}</button>`}root.innerHTML=h;
    root.addEventListener('pointerdown',e=>{const k=e.target.closest('.ky');if(!k||this.lock||e.button>0)return;e.preventDefault();AU.unlock();if(mono)[...this.cur.keys()].forEach(p=>this.rel(p));this.cur.set(e.pointerId,0);this.go(e.pointerId,+k.dataset.m)});
    root.addEventListener('pointermove',e=>{if(!this.cur.has(e.pointerId))return;const k=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.ky');if(k&&root.contains(k)&&+k.dataset.m!==this.cur.get(e.pointerId))this.go(e.pointerId,+k.dataset.m)});
    this.u=e=>{if(!root.isConnected){document.removeEventListener('pointerup',this.u);document.removeEventListener('pointercancel',this.u);return}if(this.cur.has(e.pointerId))this.rel(e.pointerId)};document.addEventListener('pointerup',this.u);document.addEventListener('pointercancel',this.u);
    root.addEventListener('click',e=>{const k=e.target.closest('.ky');if(e.detail===0&&k&&!this.lock){this.go('k',+k.dataset.m);setTimeout(()=>this.rel('k'),500)}})}
  go(id,m){const o=this.cur.get(id);if(o)this.hi_(o,0);this.cur.set(id,m);this.hi_(m,1);this.down(m)}
  rel(id){const m=this.cur.get(id);this.cur.delete(id);if(m){this.hi_(m,0);this.up&&this.up(m)}}
  hi_(m,v){$(`[data-m="${m}"]`,this.root)?.classList.toggle('dn',!!v)}
}
