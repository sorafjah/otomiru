// ── 和音：下の音から、長三和音は半音4つ＋3つ、短三和音は半音3つ＋4つ ──
const triad=(r,maj)=>[r,r+(maj?4:3),r+7];
const ROOTS=[60,62,64,65,67,69];
// 音の名前。長三和音は♯、短三和音は♭で書くと、ここで使う6つの和音は正しいつづりになる
const nmOf=(m,maj)=>(maj?NM:NF)[m%12];
class ChordView{
  constructor(root,{r=60,maj=true,on=[1,1,1],hops=true,tap}={}){Object.assign(this,{root,r,maj,on:[...on],hops,tap});root.classList.add('cv');
    const wh=[];for(let m=60;m<=76;m++)if(!isBlack(m))wh.push(m);this.wh=wh;const w=this.w=100/wh.length;let s='';wh.forEach((m,i)=>s+=`<i class="w" style="left:${i*w}%;width:${w}%"></i>`);for(let m=60;m<=76;m++)if(isBlack(m))s+=`<i class="b" style="left:${this.cx(m)-w*.31}%;width:${w*.62}%"></i>`;
    root.innerHTML=`<div class="hop"></div><div class="kb">${s}${[0,1,2].map(i=>`<button type="button" class="tn t${i}" data-t="${i}"></button>`).join('')}</div>`;root.addEventListener('click',e=>{const b=e.target.closest('.tn');if(b&&this.tap)this.tap(+b.dataset.t)});this.draw()}
  cx(m){return isBlack(m)?this.wh.filter(x=>x<m).length*this.w:(this.wh.indexOf(m)+.5)*this.w}
  set(o){Object.assign(this,o);this.draw()}
  light(i){$$('.tn',this.root).forEach((e,j)=>e.classList.toggle('lit',i===true||i===j||(Array.isArray(i)&&i.includes(j))))}
  draw(){const t=triad(this.r,this.maj);this.root.classList.toggle('mn',!this.maj);
    $$('.tn',this.root).forEach((e,i)=>{e.style.left=this.cx(t[i])+'%';e.style.top=isBlack(t[i])?'40%':'78%';e.classList.toggle('off',!this.on[i]);e.innerHTML=`<b class="nm${nmOf(t[i],this.maj).length}">${nmOf(t[i],this.maj)}</b>`;e.setAttribute('aria-label',['下の音','真ん中の音','上の音'][i]+' '+nmOf(t[i],this.maj));e.tabIndex=this.tap?0:-1});
    const X=m=>this.cx(m)*10;let s='',lab='';
    if(this.hops)[[0,1],[1,2]].forEach(([a,b],g)=>{if(!this.on[a]||!this.on[b])return;const n=t[b]-t[a];for(let m=t[a];m<t[b];m++){const x1=X(m)+3,x2=X(m+1)-3;s+=`<path d="M${x1} 122Q${(x1+x2)/2} -14 ${x2} 122" class="g${g}"/>`;lab+=`<i class="hn" style="left:${(X(m)+X(m+1))/20}%">${m-t[a]+1}</i>`}lab+=`<span class="hl g${g}" style="left:${(X(t[a])+X(t[b]))/20}%">${R(`半音${n}つ分`)}</span>`});
    $('.hop',this.root).innerHTML=`<svg viewBox="0 0 1000 130" preserveAspectRatio="none" aria-hidden="true">${s}</svg>${lab}`}
}
