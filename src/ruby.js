// ── ふりがな：辞書から自動でつける。1語は「漢字:よみ」を | でつなぐ（よみのない部分は : をつけない） ──
const DICT_SRC=`4分:しぶ|音符:おんぷ 8分:はちぶ|音符:おんぷ 2分:にぶ|音符:おんぷ 全音符:ぜんおんぷ 付点:ふてん|4分:しぶ|音符:おんぷ 4分:しぶ|休符:きゅうふ 8分:はちぶ|休符:きゅうふ 音符:おんぷ 休符:きゅうふ
半拍:はんぱく 1|拍半:ぱくはん 1|拍:ぱく 3|拍:ぱく 拍:はく 手拍子:てびょうし 小節:しょうせつ 2|小節目:しょうせつめ 帯:おび 鍵盤:けんばん 和音:わおん 長三和音:ちょうさんわおん 短三和音:たんさんわおん 長調:ちょうちょう 短調:たんちょう 半音:はんおん 旋律:せんりつ 伴奏:ばんそう 歌詞:かし 民謡:みんよう 作曲:さっきょく 曲:きょく
音:おと 1|音:おん|ずつ 音|さ 音さ:おんさ 音楽:おんがく 純音:じゅんおん 平均律:へいきんりつ 音量:おんりょう 消音:しょうおん 録音:ろくおん 送信:そうしん 波:なみ 振動数:しんどうすう 振動:しんどう 振幅:しんぷく 単位:たんい 倍:ばい 回:かい 回数:かいすう
目:め 見:み 聞:き 鳴:な 長:なが 高:たか 低:ひく 大:おお|き 大きな:おおきな 小:ちい|さ 重:かさ 明:あか|る 暗:くら 感:かん|じ 感じ方:かんじかた 形:かたち 色:いろ 速:はや 同:おな|じ 同時:どうじ 変:か 作:つく 組:く 立:た 数:かず 数:かぞ|え 多:おお|い 少:すく|な 少:すこ|し
下:した 上:うえ 上:あ|が 真:ま|ん|中:なか 中:なか 横:よこ 先:さき 間:あいだ 時間:じかん 秒間:びょうかん 物:もの 正体:しょうたい 自分:じぶん 声:こえ 人:ひと 友:とも|だち 先生:せんせい 全員:ぜんいん 全部:ぜんぶ 画面:がめん 絵:え 動:うご 手本:てほん 用意:ようい
試:ため 選:えら 答:こた 答え合わせ:こたえあわせ 正解:せいかい 問題:もんだい 問:もん 合:あ 消:け 止:と 始:はじ 出:で 出:だ|し 出:だ|す 入:はい 入:い|れ 入:い|り|口:ぐち 飛:と 次:つぎ 説明:せつめい 教科書:きょうかしょ 言葉:ことば 言:い 結果:けっか 考:かんが 使:つか 使い方:つかいかた 必要:ひつよう 許可:きょか 設定:せってい 端末:たんまつ 残:のこ 授業:じゅぎょう 例:れい 打:う 当:あ 確:たし 学:まな 混:ま 内容:ないよう 割合:わりあい 実際:じっさい 表:あらわ 方:ほう さわり方:さわりかた 分け方:わけかた 言い表し方:いいあらわしかた 分:わ|け 分:ぶん 理解:りかい 加:くわ 番目:ばんめ 外:はず 丸:まる 作った:つくった きらきら星:きらきらぼし 歌:うた 以上:いじょう 短:みじか 中心:ちゅうしん 順:じゅん 一度:いちど`;
const DICT=new Map();let DMAX=0;
for(const w of DICT_SRC.split(/\s+/)){let p;
  // 「読み:よみ」に送りがながまざる語（感じ方:かんじかた など）は、かなの部分をそろえて切り分ける
  const m=w.match(/^([^:|]*[ぁ-ん][^:|]*):([^:|]+)$/);
  if(m){const seg=m[1].match(/[ぁ-ん]+|[^ぁ-ん]+/g);const re=new RegExp('^'+seg.map(s=>/[ぁ-ん]/.test(s)?s:'(.+?)').join('')+'$');const r=m[2].match(re);if(!r)throw new Error(w);let k=1;p=seg.map(s=>/[ぁ-ん]/.test(s)?{t:s}:{t:s,r:r[k++]})}
  else p=w.split('|').map(x=>{const[t,r]=x.split(':');return r?{t,r}:{t}});
  const key=p.map(x=>x.t).join('');DICT.set(key,p);DMAX=Math.max(DMAX,key.length)}
const tokC=new Map();
function toks(s){if(tokC.has(s))return tokC.get(s);const out=[];const push=o=>{const l=out[out.length-1];if(!o.r&&l&&!l.r)l.t+=o.t;else out.push({...o})};
  for(let i=0;i<s.length;){
    // 時刻・日付・時間の「年月日時分秒」には、ふりがなをつけない（4分音符などは別）
    const num=s.slice(i).match(/^[0-9.]+(年|月|日|時|秒|分(?!音符|休符|の))(?!間)/);if(num){push({t:num[0]});i+=num[0].length;continue}
    let hit=0;for(let n=Math.min(DMAX,s.length-i);n>0;n--){const w=s.substr(i,n);if(DICT.has(w)){DICT.get(w).forEach((o,k)=>push(k?{...o,j:1}:o));i+=n;hit=1;break}}
    if(!hit){push({t:s[i]});i++}}
  tokC.set(s,out);return out}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// 文節らしい所でだけ折り返す（かな→漢字・カタカナ・「 の境目、句読点の後）
function R(s){s=String(s);const U=[],C=[];let cur={c:'',h:''};
  for(const t of toks(s)){if(t.r)U.push({c:t.t,j:t.j,h:`<ruby>${esc(t.t)}<rt>${t.r}</rt></ruby>`});else for(const ch of t.t)U.push({c:ch,h:esc(ch)})}
  const flush=()=>{if(cur.c)C.push(cur);cur={c:'',h:''}};
  U.forEach(u=>{const p=cur.c.slice(-1);if(p){const punct=/[、。！？　]/.test(p)?!/[、。！？」』）]/.test(u.c):/[」』）・]/.test(p)&&!/[、。！？」』）とのをにがはもでかよね]/.test(u.c);const kana=/[ぁ-んー]/.test(p)&&/[\u4e00-\u9fffァ-ヶA-Z0-9「『（]/.test(u.c)&&!(p==='ー'&&/[ァ-ヶ]/.test(u.c));if(punct||(kana&&!u.j)||(u.c==='（'))flush()}cur.c+=u.c;cur.h+=u.h});flush();
  return C.map(k=>k.c.length<=14?`<span class="w">${k.h}</span>`:k.h).join('')}
