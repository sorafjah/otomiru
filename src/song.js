// ── 曲：どれも作った人の著作権が切れている旋律。歌詞は使わない。和音はこのアプリ用につけた ──
const TW='CCGGAAG- FFEEDDC-'.replace(/ /g,''),TW2='GGFFEED-GGFFEED-';
const N0={C:60,D:62,E:64,F:65,G:67,A:69};
const mel=s=>{const o=[];for(const ch of s){if(ch==='-')o[o.length-1][1]++;else o.push([N0[ch],1])}return o};
const V={C:[48,52,55],F:[48,53,57],G:[47,50,55]};
const SONGS=[
 {n:'きらきら星',by:'フランス民謡',bpm:104,mel:mel(TW+TW2+TW),ch:'CCFCFCGC'+'CFCGCFCG'+'CCFCFCGC',cb:2},
 {n:'よろこびの歌',by:'ベートーヴェン作曲',bpm:112,mel:(()=>{const a=mel('EEFGGFEDCCDE'),e1=[[64,1.5],[62,.5],[62,2]],e2=[[62,1.5],[60,.5],[60,2]];return[...a,...e1,...a,...e2]})(),ch:'CCGGCCCG'+'CCGGCCGC',cb:2}];
// 長調を短調にするとき、ミとラが半音1つ分低くなる（和声的短音階。シはそのまま）
const isMid=m=>m%12===4||m%12===9;
const toMin=(m,maj)=>!maj&&isMid(m)?m-1:m;
class Roll{
  constructor(root){this.root=root;root.classList.add('roll');this.cv=document.createElement('canvas');root.append(this.cv);this.c=this.cv.getContext('2d');this.beat=0;this.maj=true;this.song=SONGS[0];this.ro=new ResizeObserver(()=>root.isConnected?this.draw():this.ro.disconnect());this.ro.observe(root)}
  notes(){let t=0;const a=[];for(const[m,b]of this.song.mel){a.push({m:toMin(m,this.maj),o:m,t,b,me:1});t+=b}this.len=t;[...this.song.ch].forEach((c,i)=>V[c].forEach(m=>a.push({m:toMin(m,this.maj),o:m,t:i*this.song.cb,b:this.song.cb})));return a}
  set(o){Object.assign(this,o);this.draw()}
  play(end){const q=60/this.song.bpm,ns=this.notes();return Seq.play({len:(this.len+.4)*q,plan:t0=>ns.forEach(n=>AU.tone({f:freq(n.m),t:t0+n.t*q,d:n.b*q*(n.me?.93:.97),g:n.me?.17:.055,h:n.me?H.reed:H.soft,r:.07})),tick:s=>{this.beat=s/q;this.draw()},end:f=>{this.beat=f?this.len:0;this.draw();end&&end(f)}})}
  draw(){const w=this.root.clientWidth,h=this.root.clientHeight,c=this.c;if(!w||!h)return;const d=Math.min(3,devicePixelRatio||1);if(this.cv.width!==Math.round(w*d)||this.cv.height!==Math.round(h*d)){this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d)}c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    const lo=45,hi=71,rh=h/(hi-lo),u=Math.max(46,w/14),ns=this.notes(),x0=clamp(this.beat*u-w*.3,0,Math.max(0,this.len*u-w+16)),X=t=>t*u-x0+8,Y=m=>h-(m-lo+1)*rh;
    for(let b=0;b<=this.len;b++){const x=X(b);c.strokeStyle=b%4?COL.grid:COL.mid;c.lineWidth=b%4?1.500:2.500;c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
    const pad=Math.min(3,rh*.1),R1=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
    for(const n of ns){const x=X(n.t),W=n.b*u-3;if(x>w||x+W<0)continue;const mid=isMid(n.o),on=this.beat>=n.t&&this.beat<n.t+n.b&&this.beat>0,H_=n.me?rh*1.5:rh,y=Y(n.m)+(rh-H_)/2;
      R1(x+1,y+pad,W,H_-pad*2,Math.min(8,H_*.3));c.fillStyle=mid?(this.maj?COL.yel:COL.ind):n.me?'#fff':'#dfe7f1';c.fill();c.lineWidth=on?5:2.500;c.strokeStyle=on?COL.a:COL.ink;c.stroke();
      if(n.me||rh>13){c.fillStyle=mid&&!this.maj?'#fff':COL.ink;c.font=`700 ${Math.max(11,Math.min(22,H_*.62))}px "BIZ UDPGothic",sans-serif`;c.textAlign='center';c.textBaseline='middle';if(n.me)c.fillText((this.maj?NM:NF)[n.m%12],x+W/2,y+H_/2+1)}}
    if(this.beat>0&&this.beat<this.len){c.strokeStyle=COL.a;c.lineWidth=4;c.beginPath();c.moveTo(X(this.beat),0);c.lineTo(X(this.beat),h);c.stroke()}}
}
