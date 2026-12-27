// 規則：純資料，不碰畫面。單人與連線共用。io.ask 問真人，io.show 演出，io.save 存檔。
if(typeof require!=='undefined'){Object.assign(globalThis,require('./story.js'));globalThis.GEO=require('./geo.js')}
var RK=Object.keys(REG);
const RADJ={},LINK=(a,b)=>{(RADJ[a]=RADJ[a]||[]).push(b);(RADJ[b]=RADJ[b]||[]).push(a)};
GEO.adj.forEach(([a,b])=>LINK(a,b));GEO.ferry.forEach(f=>LINK(f[0],f[1]));
const isFerry=(a,b)=>GEO.ferry.some(f=>(f[0]===a&&f[1]===b)||(f[1]===a&&f[0]===b));
const TR={m0:['m1'],m1:['m0','yuanshan','siwei'],yuanshan:['m1'],siwei:['m1']};
const SEA={s1:['s2','wushi','damayan'],s2:['s1','s3','qiliban','jialiwan'],s3:['s2','s4','lize','jialiwan'],s4:['s3','suao','masai'],wushi:['s1'],damayan:['s1'],qiliban:['s2'],jialiwan:['s2','s3'],lize:['s3'],suao:['s4'],masai:['s4']};
const nb=(i,k)=>[...(RADJ[k]||[]),...(i===P&&TR[k]||[]),...(i===Z&&SEA[k]||[])];
const rnd=s=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return((s.seed>>>8)%65536)/65536},ri=(s,n)=>Math.floor(rnd(s)*n),pickOf=(s,a)=>a[ri(s,a.length)];
const homes=(s,i)=>RK.reduce((a,k)=>a+s.R[k].h[i],0),ppl=(s,i)=>homes(s,i)+s.p[i].band;
const add=(s,i,w,d,m=14)=>s.p[i][w]=Math.max(0,Math.min(m,s.p[i][w]+d)),food=(s,i,d)=>add(s,i,'food',d),sil=(s,i,d)=>add(s,i,'sil',d,30);
const bond=(s,a,b,d)=>{if(a===b)return;s.bond[a][b]=s.bond[b][a]=Math.max(-3,Math.min(3,s.bond[a][b]+d))},remember=(s,who,at)=>s.p[who].mem[at]=Math.min(2,s.p[who].mem[at]+1);
// 誰擁有這裡：有城看城主，否則人多的；沒有人時看是誰圍起來的
function own(s,k){const r=s.R[k];if(!r)return-1;if(r.lv&&r.h[r.co]>0)return r.co;const m=Math.max(...r.h);if(!m)return r.cl;const t=[0,1,2,3].filter(i=>r.h[i]===m);return t.includes(r.was)?r.was:t[0]}
const lands=(s,i)=>RK.filter(k=>own(s,k)===i),cities=(s,i)=>RK.filter(k=>s.R[k].lv&&own(s,k)===i).length;
function chainOf(s,k){const i=own(s,k);if(i<0)return 0;const S=new Set([k]),q=[k];while(q.length)RADJ[q.pop()].forEach(j=>{if(!S.has(j)&&own(s,j)===i){S.add(j);q.push(j)}});return S.size}
const chain=(s,i)=>Math.max(0,...lands(s,i).map(k=>chainOf(s,k)));
const rent=(s,k)=>{const r=s.R[k];if(sieger(s,k)>=0)return 0;return Math.min(6,1+r.lv+(r.f>1?1:0)+(chainOf(s,k)>=4?1:0))};
// 圍城：第三幕起，城的鄰地有一半以上（至少 2 處）被同一個對手占住
function sieger(s,k){const r=s.R[k];if(s.act<2||!r.lv)return-1;const o=own(s,k),n=RADJ[k];for(let i=0;i<4;i++)if(i!==o){const c=n.filter(j=>own(s,j)===i&&s.R[j].h[i]).length;if(c>=2&&c*3>=n.length*2)return i}return-1}
const score=(s,i)=>lands(s,i).reduce((a,k)=>a+PTS[REG[k].t][i]*(s.R[k].lv?2:1),0)+Math.floor(s.p[i].sil/2);
function newGame(human,seed,len){const s={v:3,act:0,st:0,len:len||3,seed:seed>>>0,human:[0,1,2,3].map(i=>human.includes(i)),R:{},p:[],bond:[0,1,2,3].map(()=>[0,0,0,0]),log:[],head:null,seen:[]};
 const F=[5,6,4,4],S0=[3,4,2,4],G=[0,1,4,2],N=[2,3,6,5],S=['jialiwan','wushi','m0','s2'];
 for(let i=0;i<4;i++)s.p.push({food:F[i],sil:S0[i],gun:G[i],band:N[i],pos:S[i],mem:[0,0,0,0],fav:0,wish:0,open:0,fist:0,win:0,hand:[],net:0});
 RK.forEach(k=>s.R[k]={h:[0,0,0,0],f:0,lv:0,co:-1,cl:-1,was:-1,mk:[],sick:0});
 const v={damayan:1,dimei:1,qiliban:2,jialiwan:2,saohu:1,waiziwai:1,lize:1,zhenzhu:1};for(const k in v){s.R[k].h[B]=v[k];s.R[k].was=B}Object.assign(s.R.wushi,{f:1,was:W});s.R.wushi.h[W]=2;
 for(let i=0;i<40;i++)rnd(s);s.p.forEach((p,i)=>{p.wish=ri(s,3);draw(s,i)});return s}
function draw(s,i){const p=s.p[i];if(p.hand.length>=3)return null;const D=['boat','herb','net','mason','guns','rice','spy','recall','rice','mason',...(s.act?['night','marry','night','marry']:[])],c=pickOf(s,D);p.hand.push(c);return c}
const wish=(s,i)=>{const w=WISH[i][s.p[i].wish],[v,m]=w.f(s);return{...w,v,m,ok:v>=m}};
// 走 n 步以內到得了的地方；同樣到得了時，選過路費少的路
const tollAt=(s,i,k)=>{const r=s.R[k];if(!r||r.h[i])return 0;const o=own(s,k);return o>=0&&o!==i&&r.lv&&sieger(s,k)<0?1:0},tolls=(s,i,path)=>path.slice(1,-1).filter(k=>tollAt(s,i,k));
function reach(s,i,n){const from=s.p[i].pos,D={[from]:[from]},C={[from]:0};if(s.p[i].net)n=1;let L={[from]:{c:0,p:[from]}};for(let d=0;d<n;d++){const N={};for(const k in L)nb(i,k).forEach(j=>{if(L[k].p.includes(j))return;const c=L[k].c+(k===from?0:tollAt(s,i,k));if(!N[j]||c<N[j].c)N[j]={c,p:[...L[k].p,j]}});for(const j in N)if(C[j]==null||N[j].c<C[j]){C[j]=N[j].c;D[j]=N[j].p}L=N}return D}
const kind=(s,i,k)=>WAY[k]?WAY[k].t:s.R[k].h[i]||own(s,k)===i?'own':own(s,k)>=0?'meet':'empty';
// 每回合的收成
function yields(s,i){let f=0,g=0;RK.forEach(k=>{const r=s.R[k],o=own(s,k);if(o!==i&&!r.h[i])return;if(sieger(s,k)>=0&&o===i)return;const n=Math.max(1,r.h.filter(x=>x).length),t=REG[k].t;
  f+=(r.f*(t==='農'?1.1:.8)+(r.f?0:i===B||i===P?(t==='漁'?.9:.55)*(r.h[i]?1:.5):t==='漁'?.5:.1))/n;if(o===i){g+=(t==='林'?1:0)+(r.lv>1?1:0)+(REG[k].port&&i===Z?1:0)}});return{f:Math.floor(f),g:Math.min(3,Math.ceil(g*.5))}}
const winterNeed=(s,i)=>Math.ceil(ppl(s,i));
const WT={pig:9,war:9,siege:7,out:8,rob:6,clash:7,hold:7,ring:6,co:5,both:5,sick:6,repel:4,city:4,till:3,settle:2,rent:2,mark:3,starve:3};
function note(s,e){if(!e)return null;e.a=s.act;if(e.t!=='rent'||e.n>2)s.log.push(e);const b=x=>(WT[x.t]||0)+(x.t==='till'&&x.i!==B?1:0);if(!s.head||b(e)>=b(s.head))s.head=e;return e}
function tidy(s){RK.forEach(k=>{const r=s.R[k];if(r.lv&&!r.h[r.co]){const m=Math.max(...r.h);if(m)r.co=r.h.indexOf(m);else{r.lv=0;r.co=-1}}if(r.h.some(x=>x))r.cl=-1;r.was=own(s,k)})}
// 圍地：空地的四周全是同一個人的，就算他的
function ringUp(s){const ev=[];RK.forEach(k=>{const r=s.R[k];if(r.h.some(x=>x))return;const o=new Set(RADJ[k].map(j=>s.R[j].h.some(x=>x)?own(s,j):-1)),i=[...o][0];const v=o.size===1&&i>=0?i:-1;if(v!==r.cl){r.cl=v;if(v>=0)ev.push(note(s,{t:'ring',i:v,h:-1,k}))}});tidy(s);return ev}
function flee(s,j,k){const n=s.R[k].h[j];s.R[k].h[j]=0;if(!n)return;const to=RADJ[k].filter(q=>s.R[q].h[j]).sort((a,b)=>s.R[a].h[j]-s.R[b].h[j])[0];if(to)s.R[to].h[j]+=n;else s.p[j].band+=n;tidy(s)}
function lose(s,i,n){let c=0;while(c<n&&ppl(s,i)>1){if(s.p[i].band)s.p[i].band--;else{const k=RK.filter(k=>s.R[k].h[i]).sort((a,b)=>s.R[b].h[i]-s.R[a].h[i])[0];s.R[k].h[i]--}c++}tidy(s);return c}
/* ===== 行動點數 ===== */
const cityCost=(s,k)=>[2,3,4][s.R[k].lv]-(REG[k].t==='磚'?1:0);
function menu(s,i,k,pts){const p=s.p[i],r=s.R[k],L=[],put=(id,c,t,h)=>{if(c<=pts)L.push({id,c,t,h})};if(pts<1)return L;
 if(!r){put('food',1,WAY[k].t==='m'?'打獵':'捕魚','糧 +2');put('call',1,WAY[k].t==='m'?'等走散的人':'載想上船的人','多 1 群人');return L}
 const mine=r.h[i]>0,o=own(s,k);
 if(p.band&&(mine||o<0||o===i))put('put:'+k,1,'放 1 群人在這裡',o<0?'這裡變成你的地方':'人多，才守得住');
 if(p.band)RADJ[k].forEach(j=>{const x=s.R[j];if(own(s,j)===i?x.h[i]===0||true:own(s,j)<0)put('put:'+j,1,`放 1 群人到${REG[j].n}`,own(s,j)<0?'空地':'你的地方')});
 if(mine&&r.f<3)put('till',1,'開墾',i===B?'獵場會變成田':`田 ${r.f} → ${Math.min(3,r.f+(i===W?2:1))}`);
 if(mine&&o===i&&r.lv<3&&(r.lv||cities(s,i)<3)){const c=cityCost(s,k);if(p.sil>=c&&r.h[i]>r.lv)put('city',1,`築${CITY[r.lv+1]}`,`用 ${c} 銀。租金和防守都更高`)}
 if(s.act>=1&&mine&&r.h[i]>=2)RADJ[k].forEach(j=>{const q=own(s,j);if(q>=0&&q!==i&&!s.R[j].h[i]&&s.R[j].h[q])put('atk:'+j,2,`攻打${REG[j].n}`,`${ROLE[q].n} ${s.R[j].h[q]} 群人${s.R[j].lv?'，有'+CITY[s.R[j].lv]:''}`)});
 put('food',1,'找糧','糧 +2');if(p.food>=3)put('sell',1,'賣糧','糧 −2，銀 +2');return L}
function exec(s,i,k,id){const p=s.p[i],[a,to]=id.split(':');let e=null;
 if(a==='food')food(s,i,2);if(a==='call')p.band++;if(a==='sell'){food(s,i,-2);sil(s,i,2)}
 if(a==='put'&&p.band&&s.R[to]){const nw=!s.R[to].h[i];p.band--;s.R[to].h[i]++;tidy(s);e=nw?note(s,{t:'settle',i,h:-1,k:to,n:1}):null}
 if(a==='till'){const r=s.R[k];r.f=Math.min(3,r.f+(i===W?2:1));e=note(s,{t:'till',i,h:-1,k,n:r.f})}
 if(a==='city'){const r=s.R[k];sil(s,i,-cityCost(s,k));r.lv++;r.co=i;tidy(s);e=note(s,{t:'city',i,h:-1,k,n:r.lv})}return e}
function useCard(s,i,c,who){const p=s.p[i],x=p.hand.indexOf(c);if(x<0)return'';p.hand.splice(x,1);
 if(c==='boat')p.band+=2;if(c==='mason')sil(s,i,3);if(c==='guns')p.gun+=2;if(c==='rice')food(s,i,3);if(c==='net'&&who>=0)s.p[who].net=1;
 if(c==='herb'){const k=RK.find(k=>s.R[k].sick&&s.R[k].h[i]);if(k)s.R[k].sick=0;else p.band++}
 if(c==='recall'){const k=RK.filter(k=>s.R[k].h[i]).sort((a,b)=>s.R[b].h[i]-s.R[a].h[i])[0];if(k){const n=Math.min(2,s.R[k].h[i]);s.R[k].h[i]-=n;p.band+=n;tidy(s)}}return c}
/* ===== 大事件 ===== */
const EVT={
 sick(s,o,src){const k=src||pickOf(s,RK.filter(k=>!s.R[k].sick&&s.R[k].h.some(x=>x)).sort((a,b)=>s.R[b].h.reduce((x,y)=>x+y)-s.R[a].h.reduce((x,y)=>x+y)).slice(0,4));if(k){s.R[k].sick=2;hitSick(s,k,o)}},
 plague(s,o){const k=RK.filter(k=>s.R[k].lv).sort((a,b)=>s.R[b].lv*9+Math.max(...s.R[b].h)-s.R[a].lv*9-Math.max(...s.R[a].h))[0];EVT.sick(s,o,k)},
 hunt(s,o){for(let i=0;i<4;i++){const L=RK.filter(k=>s.R[k].h[i]&&!s.R[k].f);food(s,i,L.length>5?5:L.length);L.forEach(k=>o.push({k,g:'糧'}))}},
 rice(s,o){for(let i=0;i<4;i++){const L=lands(s,i).filter(k=>s.R[k].f);food(s,i,Math.floor(L.reduce((a,k)=>a+s.R[k].f,0)/2));L.forEach(k=>o.push({k,g:'糧'}))}},
 bug(s,o){for(let i=0;i<4;i++){const L=lands(s,i).filter(k=>s.R[k].f);food(s,i,-Math.floor(L.reduce((a,k)=>a+s.R[k].f,0)/2));L.forEach(k=>o.push({k,b:'蟲'}))}},
 union(s,o){RK.filter(k=>s.R[k].h[W]&&RADJ[k].some(j=>s.R[j].h[B])).slice(0,2).forEach(k=>{if(ppl(s,W)>1)s.R[k].h[W]--;o.push({k,b:'−1'})});bond(s,B,W,-1)},
 ship(s,o){RK.filter(k=>REG[k].port&&own(s,k)>=0).forEach(k=>{sil(s,own(s,k),2);o.push({k,g:'銀'})})},
 feud(s,o){RK.forEach(k=>{const r=s.R[k];if(r.h.filter(x=>x).length>1){r.h=r.h.map(x=>Math.max(0,x-1));o.push({k,b:'−1'})}})},
 slide(s,o){RK.filter(k=>REG[k].t==='林').forEach(k=>{const r=s.R[k],i=own(s,k);if(i>=0&&r.h[i]){r.h[i]--;o.push({k,b:'−1'})}})},
 pirate(s,o){RK.filter(k=>REG[k].port&&own(s,k)>=0&&own(s,k)!==Z).forEach(k=>{if(s.R[k].lv)o.push({k,g:'守住'});else{sil(s,own(s,k),-2);o.push({k,b:'銀'})}})},
 water(s,o){RK.filter(k=>s.R[k].f===2).forEach(k=>{s.R[k].f=3;o.push({k,g:'田'})})},
 typhoon(s,o){RK.filter(k=>s.R[k].f).forEach(k=>{s.R[k].f--;o.push({k,b:'田'})});s.p.forEach((p,i)=>{if(WAY[p.pos]&&WAY[p.pos].t==='s')food(s,i,-1)})},
 quake(s,o){RK.filter(k=>s.R[k].lv).forEach(k=>{s.R[k].lv--;if(!s.R[k].lv)s.R[k].co=-1;o.push({k,b:'倒塌'})})},
 reserve(s,o){const k=RK.filter(k=>s.R[k].h[B]&&!s.R[k].mk.length).sort((a,b)=>s.R[b].h[B]-s.R[a].h[B])[0];if(k){s.R[k].mk=[B];o.push({k,g:'碑'});note(s,{t:'mark',i:B,h:-1,k})}},
 open(s,o){s.p[W].band+=2;o.push({k:s.R[s.p[W].pos]?s.p[W].pos:'wushi',g:'+2'})}};
function hitSick(s,k,o){const r=s.R[k],i=own(s,k);if(i>=0&&Math.max(...r.h)>0){const j=r.h.indexOf(Math.max(...r.h));if(ppl(s,j)>1)r.h[j]--;o.push({k,b:'病'});note(s,{t:'sick',i:j,h:-1,k})}}
function spread(s){const o=[],S=RK.filter(k=>s.R[k].sick);S.forEach(k=>{s.R[k].sick--;const c=RADJ[k].filter(j=>!s.R[j].sick&&s.R[j].h.reduce((a,b)=>a+b)>=3);if(s.R[k].sick&&c.length&&rnd(s)<.7){const j=pickOf(s,c);s.R[j].sick=1;hitSick(s,j,o)}});tidy(s);return o}
/* ===== 抉擇 ===== */
function dil(s,i,o){const A=!o,p=s.p[i],all=d=>[0,1,2,3].forEach(j=>bond(s,i,j,d));let e=null;
 switch(s.act*10+i){
 case 0:A?(p.band++,bond(s,B,W,1)):lose(s,B,1);break;case 1:A?(food(s,W,-1),bond(s,W,B,1)):(s.R.wushi.lv||(s.R.wushi.lv=1,s.R.wushi.co=W),bond(s,W,B,-1));break;
 case 2:A?(p.band+=2,food(s,P,-1)):p.gun+=2;break;case 3:A?food(s,Z,2):(food(s,Z,3),p.gun++,all(-1));break;
 case 10:A?(food(s,B,-1),food(s,P,1),bond(s,B,P,2)):(bond(s,B,P,-1),remember(s,P,B));break;
 case 11:if(A)bond(s,W,B,1);else{bond(s,W,B,-2);remember(s,B,W);const k=RK.filter(k=>s.R[k].h[B]&&!s.R[k].lv&&RADJ[k].some(j=>own(s,j)===W))[0]||RK.find(k=>s.R[k].h[B]&&!s.R[k].lv);if(k){flee(s,B,k);if(p.band)p.band--;s.R[k].h[W]++;tidy(s);e=note(s,{t:'pig',i:W,h:B,k})}}break;
 case 12:A?(food(s,P,p.gun?4:2),p.gun=Math.max(0,p.gun-2)):lose(s,P,1);break;case 13:A?(p.band+=2,food(s,Z,-1)):food(s,Z,1);break;
 case 20:A?p.fav++:food(s,B,1);break;case 21:A?(food(s,W,-2),p.fav++):(food(s,W,1),bond(s,W,Z,2));break;
 case 22:A?(food(s,P,2),p.fav++,bond(s,P,Z,-1),remember(s,Z,P)):(p.gun+=2,bond(s,P,Z,2));break;case 23:A?(p.gun=Math.max(0,p.gun-1),all(1)):(p.gun+=2,all(-1));break;
 case 30:A?p.fav++:p.band++;break;case 31:A?p.fav++:(s.p[B].fav--,remember(s,B,W),bond(s,W,B,-2));break;
 case 32:A?p.fav++:(food(s,P,3),lose(s,P,1),p.fav--);break;case 33:A?(p.gun=0,p.fav+=2):food(s,Z,2);break}tidy(s);return e}
const COME=[[0,3,0,1],[1,4,2,2],[1,3,2,2],[0,3,1,2]],stones=(s,i)=>Math.max(1,Math.min(4,2+s.p[i].fav));
/* ===== 電腦玩家 ===== */
const NAT=[.62,.48,.55,.45];
const hungry=(s,i)=>{const left=s.len-((s.st-1)%99);return s.p[i].food+yields(s,i).f*Math.max(1,s.len-s.st+1)<winterNeed(s,i)+1};
const plan=(s,i)=>s.plan&&s.plan[i]||{};
const AI={
 plan(s,i){const p=s.p[i],last=s.st>=s.len,act=Math.min(3,s.act+(last?1:0));if(s.act===3&&last)return{t:'mark',L:AI.mark(s,i).map(x=>x.k)};
  const D=reach(s,i,2),C=[],pop=p.band,net=p.net;if(hungry(s,i))C.push({t:'food',v:3.6});
  for(const k in D){if(!s.R[k]||s.R[k].sick)continue;const r=s.R[k],o=own(s,k);
   if(o<0){if(pop)C.push({t:'settle',k,v:3+PTS[REG[k].t][i]*.4+(REG[k].port&&i===Z?1.5:0)+Math.min(pop,4)*.2})}
   else if(o===i){if(r.h[i]>r.lv&&r.lv<3&&(r.lv||cities(s,i)<3)&&p.sil>=cityCost(s,k))C.push({t:'city',k,v:3.4+(p.sil>5?.8:0)})}
   else{const f=pop+Math.min(p.gun,3)*.5-r.h[o]-r.lv*.9;if(act>=1&&pop>=2&&f>=1)C.push({t:'war',k,h:o,v:3.2+f*.3-s.bond[i][o]*.8+p.mem[o]*.5-(i===B?.8:0)});else if(pop)C.push({t:'talk',k,h:o,v:2.6+s.bond[i][o]*.5})}}
  C.forEach(c=>c.v+=rnd(s)*1.2);C.sort((a,b)=>b.v-a.v);return C[0]||{t:'food'}},
 dil:(s,i)=>rnd(s)<DIL[s.act][i].w?0:1,
 v(s,i,k,x,hg){const p=s.p[i],[a,to]=x.id.split(':'),r=s.R[to||k];// 每個行動的價值
  if(a==='food')return hg?4.2:p.food<3?1.8:.7;if(a==='call')return ppl(s,i)<9?2.2:.8;if(a==='sell')return p.food>8&&p.sil<4&&!hg?2:-1;
  if(a==='put'){const o=own(s,to),e=o<0;let v=e?3.1+PTS[REG[to].t][i]*.4+(REG[to].port&&i===Z?2:0)+r.f*.4:1+(r.h[i]<2?.9:0)-(r.h[i]>3?1.5:0);if(e&&RADJ[to].filter(j=>own(s,j)===i).length)v+=.6;if(!e&&RADJ[to].some(j=>own(s,j)>=0&&own(s,j)!==i&&s.R[j].h[own(s,j)]>r.h[i]&&s.bond[i][own(s,j)]<1))v+=.9;if(r.sick)v-=2;return v}
  if(a==='till')return i===B?(hg?1.6:-.6):(hg?2.4:2.5)+(i===W?.9:0)+(REG[k].t==='農'?.5:0)-r.f*.35;
  if(a==='city')return 2.5+(p.sil>5?1:0)-(r.lv*.4)+(i===W||i===P?.3:0);
  if(a==='atk'){const q=own(s,to),n=s.R[k].h[i]-1,d=r.h[q];return(n+p.gun*.5>=d+1+r.lv*.8?3+(n-d)*.5:-3)-s.bond[i][q]*1.1+(i===B?-1:0)+(RADJ[to].filter(j=>own(s,j)===i).length*.2)+(sieger(s,to)===i?1.5:0)}return 0},
 act(s,i,k,pts){const hg=hungry(s,i),P=plan(s,i),L=menu(s,i,k,pts).map(x=>({x,v:(P.t==='food'&&x.id==='food'?1.5:P.t==='settle'&&x.id==='put:'+P.k&&own(s,P.k)<0?4:P.t==='city'&&x.id==='city'&&k===P.k?4:P.t==='war'&&x.id==='atk:'+P.k?2:0)+AI.v(s,i,k,x,hg)/(x.c>1?1.25:1)+rnd(s)*1.1})).sort((a,b)=>b.v-a.v);return L.length?L[0].x.id:'end'},
 move(s,i,d){let best=null;const hg=hungry(s,i),p=s.p[i];[0,1].forEach(w=>{const A=d[1-w]+1,D=reach(s,i,d[w]);for(const k in D){const t=kind(s,i,k);let v;if(t==='meet'){const h=own(s,k),R=rent(s,k),f=p.band+p.gun*.4-s.R[k].h[h]-s.R[k].lv;v=(p.band?3+s.bond[i][h]*.6:.8)-(p.sil<R?1.2:R*.3)+(s.act&&f>1?1.8+f*.4-(i===B?1:0):0)}
    else{const L=menu(s,i,k,A).map(x=>AI.v(s,i,k,x,hg)/(x.c>1?1.6:1)).sort((a,b)=>b-a);v=L.slice(0,A).reduce((a,b)=>a+Math.max(0,b),0)*.75}
    if(D[k].some((q,j)=>j&&isFerry(q,D[k][j-1])))v+=p.hand.length<3?.7:0;if(s.R[k]&&s.R[k].sick)v-=1.5;v-=tolls(s,i,D[k]).length*.5;const P=plan(s,i);if(P.k&&(P.t==='settle'?own(s,P.k)<0&&(k===P.k||s.R[k]&&t!=='meet'&&RADJ[k].includes(P.k)):k===P.k&&(P.t==='city'?t==='own':own(s,k)===P.h)))v+=k===P.k?6:5;v+=rnd(s)*2.6;if(!best||v>best.v)best={v,w,to:k}}});return best},
 meet(s,i,h,k){const p=s.p[i],r=s.R[k],R=rent(s,k),f=p.band+Math.min(p.gun,3)*.5-r.h[h]-r.lv*.9+(p.hand.includes('night')?r.lv*.9:0),P=plan(s,i);if(P.k===k&&P.h===h){if(P.t==='war'&&s.act&&p.band>=2&&f>=.5)return'war';if(P.t==='talk'&&p.band)return'talk'}if(s.act&&p.band>=2&&f>=1&&rnd(s)<.5-s.bond[i][h]*.17+(i===B?-.2:.1)+p.mem[h]*.15)return'war';if(p.band&&rnd(s)<.55+s.bond[i][h]*.12+(p.sil<R?.3:0))return'talk';return'pay'},
 war(s,i,n,m,o){if(o.first)return s.p[i].gun&&rnd(s)<.7?'gun':'go';if(n+(s.p[i].gun?1:0)<m-(o.lv?0:1)||n<=1&&m>1)return'stop';return s.p[i].gun&&(m>=n||rnd(s)<.4)?'gun':'go'},
 card(s,i){const p=s.p[i];for(const c of p.hand){if(CARD[c].w!=='turn')continue;if(c==='rice'&&!hungry(s,i)&&p.food>5)continue;if(c==='mason'&&cities(s,i)>=3)continue;if(c==='recall'&&(p.band>1||homes(s,i)<8))continue;if(c==='spy'){return{c,who:pickOf(s,[0,1,2,3].filter(j=>j!==i))}}if(c==='net'){const w=[0,1,2,3].filter(j=>j!==i).sort((a,b)=>score(s,b)-score(s,a))[0];return{c,who:w}}return{c,who:-1}}return null},
 gift(s,i,h){const p=s.p[i];if(s.bond[i][h]<0&&rnd(s)<.7)return'';return p.food>=4&&rnd(s)<.45?'food':p.gun>=3&&rnd(s)<.3?'gun':''},
 pOpen(s,i,j,o={}){const p=s.p[i];return Math.max(.06,Math.min(.95,NAT[i]+s.bond[i][j]*.13-p.mem[j]*.22+(o.gift?.2:0)-s.act*.03))},
 hand(s,i,j,o={}){if(o.seen!=null)return o.seen?rnd(s)<.75+s.bond[i][j]*.08:rnd(s)<.12;return rnd(s)<AI.pOpen(s,i,j,o)},
 mark(s,i){return RK.filter(k=>s.R[k].h[i]&&!s.R[k].mk.length).sort((a,b)=>s.R[b].h[i]+s.R[b].f+s.R[b].lv*2-s.R[a].h[i]-s.R[a].f-s.R[a].lv*2).slice(0,stones(s,i)).map(k=>{const o=s.R[k].h.findIndex((x,j)=>x&&j!==i);return{k,both:o<0||s.bond[i][o]>=0||rnd(s)<.35}})}};
function doMark(s,i,L){const ev=[];(L||[]).slice(0,stones(s,i)).forEach(({k,both})=>{const r=RK.includes(k)&&s.R[k];if(!r||!r.h[i]||r.mk.length)return;const o=[0,1,2,3].filter(j=>j!==i&&r.h[j]);
  if(both&&o.length){r.mk=[i,...o];o.forEach(j=>bond(s,i,j,1));ev.push(note(s,{t:'both',i,h:o[0],k}))}else{r.mk=[i];if(o.length){o.forEach(j=>{flee(s,j,k);remember(s,j,i)});ev.push(note(s,{t:'out',i,h:o[0],k}))}else ev.push(note(s,{t:'mark',i,h:-1,k}))}});return ev}
/* ===== 流程 ===== */
const STEPS=(s)=>['intro',...Array(s.len).fill('round'),...(s.act===3?['mark']:[]),'winter'];
async function play(s,io){while(s.act<4){const S=STEPS(s),q=S[s.st];await FLOW[q](s,io);s.st++;if(s.st>=S.length){s.act++;s.st=0}io.save(s)}await io.show('end',{},s)}
const ask=async(s,io,i,p,ai)=>{if(!s.human[i])return ai();const a=await io.ask(i,p,s);return a==null?ai():a};
const each=f=>Promise.all([0,1,2,3].map(f)),others=i=>[0,1,2,3].filter(j=>j!==i);
const place=(s,i,k,path)=>{const t=kind(s,i,k),r=s.R[k];return{k,n:(REG[k]||WAY[k]).n,t,toll:path?tolls(s,i,path).length:0,h:t==='meet'?own(s,k):-1,f:r?r.f:0,lv:r?r.lv:0,rent:t==='meet'?rent(s,k):0,ter:r?REG[k].t:'',o:r?r.h.map((x,j)=>x&&j!==i?j:-1).filter(j=>j>=0):[]}};
// 打仗：i 攻、h 守、地點 k；src 是出兵的地方（''＝跟著走的人）
async function battle(s,io,i,h,k,src,surprise){const p=s.p[i],q=s.p[h],r=s.R[k],take=()=>src?s.R[src].h[i]-1:p.band;let n=take(),night=!!surprise;const n0=n,m0=r.h[h];const set=v=>{const d=n-v;n=v;if(src)s.R[src].h[i]-=d;else p.band-=d};
 bond(s,i,h,-2);remember(s,h,i);p.fist++;await io.show('war',{i,h,k,n,m:r.h[h],lv:r.lv},s);
 if(p.hand.includes('night')&&r.lv&&!night&&await ask(s,io,i,{k:'yes',t:'要用「夜襲」嗎？',d:CARD.night.d,a:'出牌',b:'留著'},()=>true)){useCard(s,i,'night');night=true;await io.show('card',{i,c:'night'},s)}
 if(q.hand.includes('marry')&&await ask(s,io,h,{k:'yes',t:'要用「和親」嗎？',d:CARD.marry.d,a:'出牌',b:'留著'},()=>rnd(s)<.8)){useCard(s,h,'marry');await io.show('card',{i:h,c:'marry'},s);bond(s,i,h,3);if(n){set(n-1);r.h[i]++}tidy(s);const e=note(s,{t:'co',i,h,k});await io.show('warend',{e,i,h,k,t:'marry'},s);return e}
 let first=1,res='hold';while(n>0&&r.h[h]>0){const lv=night||sieger(s,k)===i?0:r.lv;const a=await ask(s,io,i,{k:'war',n,m:r.h[h],gun:p.gun,lv,h,place:REG[k].n,first},()=>AI.war(s,i,n,r.h[h],{first,lv}));if(a==='stop'){if(first)return'back';res='stop';break}first=0;
  const ga=a==='gun'&&p.gun?1:0;let gd=0;if(q.gun)gd=await ask(s,io,h,{k:'wdef',n,m:r.h[h],gun:q.gun,h:i,place:REG[k].n},()=>rnd(s)<.6)?1:0;p.gun-=ga;q.gun-=gd;
  const D=c=>Array.from({length:c},()=>1+ri(s,6)).sort((x,y)=>y-x),da=D(Math.min(3,n)),dd=D(Math.min(2,r.h[h])),ba=ga,bd=(lv?1:0)+(lv>2?1:0)+gd;let la=0,ld=0;for(let x=0;x<Math.min(da.length,dd.length);x++)(da[x]+(x?0:ba)>dd[x]+(x?0:bd))?ld++:la++;
  set(n-la);r.h[h]-=ld;await io.show('dice',{i,h,k,da,dd,ba,bd,la,ld,n,m:r.h[h],ga,gd},s)}
 const lost=n0-n;let e;if(r.h[h]<=0){res='win';p.win++;r.h[h]=0;const mv=n;set(0);r.h[i]+=mv;r.f=Math.max(0,r.f-1);if(r.lv){r.lv--;r.co=r.lv?i:-1}r.was=i;const loot=Math.min(2,q.sil);sil(s,h,-loot);sil(s,i,loot);e=note(s,{t:'war',i,h,k})}else e=note(s,{t:'hold',i,h,k});tidy(s);await io.show('warend',{e,i,h,k,t:res,la:lost,ld:m0-r.h[h]},s);return e}
const FLOW={
 async intro(s,io){const c=COME[s.act];c.forEach((n,i)=>s.p[i].band+=n);await io.show('act',{come:c},s);
  const a=await each(i=>ask(s,io,i,{k:'dil',...DIL[s.act][i]},()=>AI.dil(s,i)));for(let i=0;i<4;i++){const e=dil(s,i,a[i]);if(e)await io.show('ev',{e},s)}for(const e of ringUp(s))await io.show('ev',{e},s);await io.show('sync',{},s)},
 async round(s,io){s.head=null;
  // 大事件
  const E=EVENT[s.act].filter(e=>!s.seen.includes(s.act+e.id)),ev=pickOf(s,E.length?E:EVENT[s.act]);s.seen.push(s.act+ev.id);const sp=spread(s);if(sp.length)await io.show('spread',{o:sp},s);await io.show('event',{ev},s);const o=[];EVT[ev.id](s,o);tidy(s);await io.show('hit',{o,ev},s);for(const e of ringUp(s))await io.show('ev',{e},s);
  const dice=[0,1,2,3].map(()=>[1+ri(s,3),1+ri(s,3)]);
  const askMove=i=>ask(s,io,i,{k:'move',d:dice[i],net:s.p[i].net,sets:[0,1].map(w=>Object.entries(reach(s,i,dice[i][w])).map(([k,q])=>place(s,i,k,q)))},()=>AI.move(s,i,dice[i]),true),mv=await each(askMove);
  const st=(s.act+s.st)%4,ord=[0,1,2,3].map(x=>(x+st)%4),hu=ord.filter(i=>s.human[i]);if(hu.length===1){ord.splice(ord.indexOf(hu[0]),1);ord.unshift(hu[0])}
  for(const i of ord){const sn=snap(s);while(await turn(s,io,i,mv[i],dice[i])==='back'){restore(s,sn);await io.show('undo',{i},s);mv[i]=await askMove(i)}for(const e of ringUp(s))await io.show('ev',{e},s);await io.show('turnend',{i},s)}
  // 圍城
  if(s.act>=2)for(const k of RK){const x=sieger(s,k),h=own(s,k);if(x>=0&&s.R[k].h[h]){if(s.R[k].h[h]>1)s.R[k].h[h]--;const e=note(s,{t:'siege',i:x,h,k});await io.show('ev',{e},s)}}
  const inc=[0,1,2,3].map(i=>{const y=yields(s,i);food(s,i,y.f);sil(s,i,y.g);return y});s.plan=[0,1,2,3].map(i=>s.human[i]?null:AI.plan(s,i));await io.show('news',{e:s.head,inc},s)},
 async mark(s,io){await io.show('markIntro',{},s);const a=await each(i=>ask(s,io,i,{k:'mark',n:stones(s,i),L:RK.filter(k=>s.R[k].h[i]&&!s.R[k].mk.length).map(k=>place(s,i,k))},()=>AI.mark(s,i)));for(const i of[B,P,Z,W])for(const e of doMark(s,i,a[i]))await io.show('ev',{e},s)},
 async winter(s,io){const out=[0,1,2,3].map(i=>{const n=winterNeed(s,i),f=s.p[i].food,d=Math.max(0,n-f);food(s,i,-n);const g=lose(s,i,Math.min(3,d));if(g)note(s,{t:'starve',i,h:-1,k:'',n:g});return{n,f,g}});await io.show('winter',{out},s)}};
const snap=s=>JSON.stringify(s),restore=(s,j)=>{const o=JSON.parse(j);for(const k in s)delete s[k];Object.assign(s,o)};
// 除了骰子和打仗的結果，自己回合的每一步都能返回。回傳 'back' 表示玩家要重新選目的地
const noAtk=(s,i,k,pts)=>{const r=s.R[k];if(!r||!RADJ[k].some(j=>{const q=own(s,j);return q>=0&&q!==i&&!s.R[j].h[i]&&s.R[j].h[q]}))return'';return s.act<1?'第二幕起才能攻打。':r.h[i]<2?`要從這裡攻打隔壁，這裡要先有你的 2 群人，現在有 ${r.h[i]} 群。`:pts<2?'攻打要用 2 次，次數不夠了。':''};
async function turn(s,io,i,m,d){let p=s.p[i],cb=s.human[i]&&s.human.filter(x=>x).length===1;const w=m.w?1:0,D=reach(s,i,d[w]),to=D[m.to]?m.to:p.pos,path=D[to];let pts=d[1-w]+1;p.net=0;await io.show('walk',{i,path},s);p.pos=to;
 for(const k of tolls(s,i,path)){const h=own(s,k),g=Math.min(1,p.sil);if(g){sil(s,i,-1);sil(s,h,1);await io.show('toll',{i,h,k},s)}}
 for(let x=1;x<path.length;x++)if(isFerry(path[x-1],path[x])){const c=draw(s,i);await io.show('draw',{i,c},s);break}
 const p0=pts;let sn=null;
 again:while(true){pts=p0;sn=null;if(kind(s,i,to)==='meet')while(true){sn=snap(s);const h=own(s,to),R=rent(s,to),r=s.R[to];
  let a='pay';if(!r.h[h])a='pay';else a=await ask(s,io,i,{k:'meet',h,rent:R,sil:p.sil,food:p.food,place:REG[to].n,m:r.h[h],lv:r.lv,band:p.band,war:s.act>=1&&p.band>0,talk:p.band>0,back:cb},()=>AI.meet(s,i,h,to));if(a==='back'){if(cb)return'back';a='pay'}if(a==='war'&&(s.act<1||!p.band))a='pay';if(a==='talk'&&!p.band)a='pay';
  if(a==='pay'){const g=Math.min(R,p.sil),f=Math.min(R-g,p.food);sil(s,i,-g);sil(s,h,g);food(s,i,-f);food(s,h,f);if(g+f)bond(s,i,h,rnd(s)<.4?1:0);const e=note(s,{t:'rent',i,h,k:to,n:g+f});await io.show('rent',{e,g,f},s)}
  if(a==='war'){if(await battle(s,io,i,h,to,'')==='back'){restore(s,sn);p=s.p[i];await io.show('undo',{i},s);continue}cb=false;sn=null;pts=Math.min(1,pts)}
  if(a==='talk'){const t=await talk(s,io,i,h,to,path);if(t==='back'){restore(s,sn);p=s.p[i];await io.show('undo',{i},s);continue}if(t==='war'||s.human[h]||s.human.filter(x=>x).length>1){cb=false;sn=null}if(t!=='co')pts=0}break}
 // 花掉行動點數
 const st=[];let guard=40;while(guard--){const L=menu(s,i,p.pos,pts),H=p.hand.filter(c=>CARD[c].w==='turn');if(!L.length&&!(s.human[i]&&(st.length||sn||cb||H.length&&pts>0)))break;let a;if(!s.human[i]){const c=AI.card(s,i);if(c)a={card:c.c,who:c.who}}if(!a)a=await ask(s,io,i,{k:'acts',place:(REG[p.pos]||WAY[p.pos]).n,at:p.pos,ter:REG[p.pos]?REG[p.pos].t:'',pts,L,hand:H,back:st.length||sn?'act':cb?'move':'',no:s.human[i]?noAtk(s,i,p.pos,pts):''},()=>({id:AI.act(s,i,p.pos,pts)}));
  if(a.id==='back'){if(st.length){const b=st.pop();restore(s,b.s);pts=b.pts;p=s.p[i];guard++;guard++;await io.show('undo',{i},s);continue}if(sn){restore(s,sn);p=s.p[i];await io.show('undo',{i},s);continue again}if(cb)return'back';continue}
  if(a.card){if(!H.includes(a.card))continue;if(s.human[i])st.push({s:snap(s),pts});const who=[0,1,2,3].includes(a.who)&&a.who!==i?a.who:others(i)[0];useCard(s,i,a.card,who);await io.show('card',{i,c:a.card,who,spy:a.card==='spy'&&s.human[i]?{t:WISH[who][s.p[who].wish].t,h:s.p[who].hand}:null},s);guard++;continue}
  if(a.id==='end')break;const x=L.find(y=>y.id===a.id);if(!x)continue;const b0={s:snap(s),pts};pts-=x.c;const at=p.pos;if(a.id.startsWith('atk:')){const k=a.id.slice(4);if(await battle(s,io,i,own(s,k),k,at)==='back'){restore(s,b0.s);pts=b0.pts;p=s.p[i];await io.show('undo',{i},s);continue}st.length=0;cb=false;sn=null}else{if(s.human[i])st.push(b0);const e=exec(s,i,at,a.id);await io.show('did',{i,k:a.id.startsWith('put:')?a.id.slice(4):at,id:a.id.split(':')[0],e},s)}}break}}
// 談：伸手或握拳
async function talk(s,io,i,h,to,path){const p=s.p[i],q=s.p[h];await io.show('meet',{i,h,k:to},s);
 const gift=await ask(s,io,i,{k:'gift',h,food:p.food,gun:p.gun,place:REG[to].n},()=>AI.gift(s,i,h));if(gift==='back')return'back';const g=gift==='food'&&p.food?'food':gift==='gun'&&p.gun?'gun':'';if(g)await io.show('gift',{i,h,g},s);
 let first=-1;for(const[x,y]of[[h,i],[i,h]])if(first<0&&s.p[x].mem[y]&&await ask(s,io,x,{k:'mem',h:y,n:s.p[x].mem[y]},()=>rnd(s)<.5)){s.p[x].mem[y]--;first=y;await io.show('mem',{who:x,at:y},s)}
 const hand={},hm=async(x,y,seen)=>!!await ask(s,io,x,{k:'hand',h:y,seen,visitor:x===i,war:s.act>=1,place:REG[to].n},()=>AI.hand(s,x,y,{seen,gift:x===h&&g}));
 const lines={};[[i,'v'],[h,'h']].forEach(([x,r])=>{if(!s.human[x]){hand[x]=AI.hand(s,x,x===i?h:i,{gift:x===h&&g});const T=SAY[r][(rnd(s)<.78)===hand[x]?'s':'f'];lines[x]=T[ri(s,3)]}});await io.show('talk',{i,h,lines},s);
 // 旁邊的人先在手機上猜完，平板才可以翻開任何一隻手
 const bets={},betting=each(async x=>{if(x!==i&&x!==h&&s.human[x]){const b=await io.ask(x,{k:'bet',i,h,place:REG[to].n},s);if(b!=null)bets[x]=!!b}});
 if(first>=0){const o=first===i?h:i;if(hand[first]==null)hand[first]=await hm(first,o);await betting;await io.show('peek',{who:first,open:hand[first],i,h},s);hand[o]=s.human[o]?await hm(o,first,hand[first]):AI.hand(s,o,first,{seen:hand[first]})}
 await each(async x=>{if((x===i||x===h)&&hand[x]==null)hand[x]=await hm(x,x===i?h:i)});await betting;
 const a=hand[i],b=hand[h],r=s.R[to];if(g){p[g]--;q[g]++;bond(s,i,h,1)}a?p.open++:p.fist++;b?q.open++:q.fist++;let t;
 if(a&&b){t='co';p.band--;r.h[i]++;food(s,i,1);food(s,h,1);bond(s,i,h,1)}else if(a){t='repel';remember(s,i,h);bond(s,i,h,-1);p.pos=path.length>1?path[path.length-2]:to}
 else if(b){t='rob';remember(s,h,i);bond(s,i,h,-2);const n=Math.min(2,q.sil),f=Math.min(2-n,q.food);sil(s,h,-n);sil(s,i,n);food(s,h,-f);food(s,i,f)}
 else{t='clash';bond(s,i,h,-2);lose(s,i,1);if(r.h[h]>1)r.h[h]--}tidy(s);const e=note(s,{t,i,h,k:to});const win=Object.keys(bets).filter(x=>bets[x]===(a&&b)).map(Number);win.forEach(x=>sil(s,x,1));await io.show('reveal',{e,a,b,bets,win},s);
 if(!a&&s.act>=1&&p.band&&r.h[h]){if(await battle(s,io,i,h,to,'',b)!=='back')return'war';await io.show('undo',{i},s)}return t}
const mixed=s=>RK.filter(k=>s.R[k].h.filter(x=>x).length>1).length;
if(typeof module!=='undefined')module.exports={RK,newGame,play,wish,ppl,homes,yields,winterNeed,reach,kind,menu,AI,mixed,stones,nb,own,lands,cities,chain,score,rent,sieger,cityCost,RADJ};
