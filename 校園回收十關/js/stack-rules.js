// ===== 疊疊回收桶：規則（不碰畫面） =====
// 每個字元是一件東西：小寫=可直接收，大寫=沒清，要先進沖洗槽
// n 報紙 m 壓平紙箱 b 紙餐盒 p 寶特瓶 c 鋁罐 g 玻璃罐 x 貼膠帶紙箱 t 衛生紙 f 塑膠叉 d 髒塑膠袋 z 電池
const S_JUNK='tfd',S_BAT='z',S_TAPE='x';
const sGrp=x=>x==='m'?'n':x;                       // 紙箱和報紙同一類
const sState=x=>S_JUNK.includes(x)?'junk':x===S_BAT?'bat':x===S_TAPE?'tape':x!==x.toLowerCase()?'dirty':'ok';
const sTop=c=>c[c.length-1];
const sDone=c=>c.length===4&&c.every(x=>sState(x)==='ok'&&sGrp(x)===sGrp(c[0]));
// 目的地：0,1,2… 桶子；'s' 沖洗槽；'k' 拆解台；'j' 一般垃圾桶；'z' 電池盒
function sMoves(s){const m=[],C=s.cols;
  const put=(x,from)=>{let e=0;C.forEach((c,j)=>{if(j===from||c.length>3)return;if(!c.length){if(e)return;if(from>=0&&C[from].length===1)return;e=1;m.push([from,j])}else if(sState(sTop(c))==='ok'&&sGrp(sTop(c))===sGrp(x))m.push([from,j])})};
  C.forEach((c,i)=>{if(!c.length||sDone(c))return;const x=sTop(c),t=sState(x);
    if(t==='dirty'){if(!s.sink)m.push([i,'s'])}else if(t==='tape'){if(!s.cut)m.push([i,'k'])}
    else if(t==='junk')m.push([i,'j']);else if(t==='bat')m.push([i,'z']);else put(x,i)});
  if(s.sink)put(s.sink,'s');if(s.cut)put(s.cut,'k');return m}
function sApply(s,[a,b]){const n={cols:s.cols.map(c=>c.slice()),sink:s.sink,cut:s.cut};let x;
  if(a==='s'){x=n.sink;n.sink=''}else if(a==='k'){x=n.cut;n.cut=''}else x=n.cols[a].pop();
  if(b==='s')n.sink=x.toLowerCase();else if(b==='k')n.cut='m';else if(typeof b==='number')n.cols[b].push(x);return n}
// 玩家可做的合法移動（比求解器寬，允許沒效率的走法）
function sLegal(s,a,b){const x=a==='s'?s.sink:a==='k'?s.cut:sTop(s.cols[a]);if(!x||a===b)return'';const t=sState(x);
  if(b==='s')return t==='dirty'?(s.sink?'沖洗槽已經有東西了':''):t==='ok'?'這件是乾淨的，不用再洗':'這件不是用洗的';
  if(b==='k')return t==='tape'?(s.cut?'拆解台已經有東西了':''):'這件沒有東西要拆';
  if(b==='j')return t==='junk'?'':t==='bat'?'電池不能丟一般垃圾，要單獨回收':'這件可以回收，別當垃圾丟掉';
  if(b==='z')return t==='bat'?'':'電池盒只收電池';
  if(t==='dirty')return'還沒清，放進去會弄髒整桶';if(t==='tape')return'膠帶還沒拆，要先上拆解台';if(t==='junk')return'這個不能回收，要丟一般垃圾桶';if(t==='bat')return'電池要單獨收，不能混進桶裡';
  const c=s.cols[b];if(c.length>3)return'這桶滿了';if(c.length&&(sState(sTop(c))!=='ok'||sGrp(sTop(c))!==sGrp(x)))return'不同類不能疊在一起';return''}
const sWon=s=>!s.sink&&!s.cut&&s.cols.every(c=>!c.length||sDone(c));
const sKey=s=>s.cols.map(c=>c.join('').replace(/m/g,'n')).sort().join('|')+'/'+s.sink+'/'+(s.cut?'n':'');
// 下界：壓在底層同類以上的都得搬，要處理的再多一步
function sH(s){let h=(s.sink?1:0)+(s.cut?1:0);const base={};for(const c of s.cols){if(!c.length)continue;let k=0;const g=sState(c[0])==='ok'?sGrp(c[0]):null;if(g){k=1;while(k<c.length&&sState(c[k])==='ok'&&sGrp(c[k])===g)k++;(base[g]=base[g]||[]).push(k)}for(let i=k;i<c.length;i++){const t=sState(c[i]);h+=t==='dirty'||t==='tape'?2:1}}
  for(const g in base){const a=base[g];h+=a.reduce((x,y)=>x+y,0)-Math.max(...a)}return h}
// A*；w=1 為最少步數，w>1 快速找提示。回傳路徑、null（無解）或 undefined（超過上限）
function sSolve(s0,w=1,cap=200000){if(sWon(s0))return[];const B=[],best=new Map([[sKey(s0),0]]);let n=0;const push=(f,o)=>{const i=Math.round(f*2);(B[i]=B[i]||[]).push(o)};push(sH(s0)*w,{s:s0,g:0,p:null});
  for(let i=0;i<B.length;i++){const q=B[i];while(q&&q.length){const o=q.pop();if(best.get(sKey(o.s))<o.g)continue;if(sWon(o.s)){const r=[];for(let e=o;e.p;e=e.p)r.unshift(e.m);return r}if(++n>cap)return undefined;
      for(const m of sMoves(o.s)){const t=sApply(o.s,m),k=sKey(t),g=o.g+1;if(best.has(k)&&best.get(k)<=g)continue;best.set(k,g);const f=g+sH(t)*w;push(Math.max(f,i/2),{s:t,g,p:o,m})}}}
  return null}
const sParse=l=>({cols:l.cols.split(',').map(c=>[...c]),sink:'',cut:''});
