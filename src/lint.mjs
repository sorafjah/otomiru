// 開発用：ふりがなのない漢字をさがす。node src/lint.mjs（引数をつけると、読みも全部出す）
import fs from 'fs';
const rd=f=>fs.readFileSync(new URL(f+'.js',import.meta.url),'utf8');
const src=['rhythm','wave','chord','song','watch','try','quiz','app'].map(rd).join('\n').replace(/^\s*\/\/.*$/gm,'').replace(/\s\/\/ .*$/gm,'').replace(/\s\/\/[^\n'`]*$/gm,'').replace(/aria-label="[^"]*"/g,'').replace(/\$\{[^{}]*\}/g,'§');
const{toks}=new Function(rd('ruby')+';return{toks}')();
const set=new Set();for(const m of src.matchAll(/'([^'\n]*)'|`([^`]*)`/g)){const s=m[1]??m[2];for(const t of s.split(/<[^>]*>|§/))if(/[\u4e00-\u9fff]/.test(t))set.add(t.trim())}
let bad=0;for(const s of set){const b=toks(s).filter(t=>!t.r&&/[\u4e00-\u9fff々]/.test(t.t)&&!/^[0-9.]+[年月日時分秒]$/.test(t.t)).map(t=>t.t);if(b.length){bad++;console.log('×',b.join('/'),'←',s)}}
console.log('ふりがななし',bad,'/',set.size);
if(process.argv[2])for(const s of set)console.log(toks(s).map(t=>t.r?`${t.t}(${t.r})`:t.t).join(''));
