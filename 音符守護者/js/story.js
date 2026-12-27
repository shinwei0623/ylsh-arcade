'use strict';
/* 音符守護者：地圖探索與劇情。戰鬥仍由 game.js 負責。
   內容在 story-data.js；這裡只有引擎：地圖、行走、對話、樂譜冊、存檔。 */
const T=32, SSAVE='guardian-1';
const S={map:null,x:0,y:0,dir:'d',walk:0,busy:0,flags:{},frag:{},party:[],lv:1,exp:0,trail:[],ents:[],stick:null,keys:{},near:null,sat:1,satTo:1,teach:false,bakes:[]};
window.S=S;
const F=k=>!!S.flags[k];
const setF=(k,v=1)=>{S.flags[k]=v;ssave()};
function ssave(){if(S.teach||!S.map)return;try{localStorage.setItem(SSAVE,JSON.stringify({v:2,own:S.own,map:S.map.id,x:S.x,y:S.y,dir:S.dir,flags:S.flags,frag:S.frag,party:S.party,lv:S.lv,exp:S.exp}))}catch(e){}}
function sload(){try{const d=JSON.parse(localStorage.getItem(SSAVE)||'null');if(!d||!MAPS[d.map])return null;if(d.v<2){const f=(d.frag||{}).silent||[];d.frag={silent:[...new Set(f.flatMap(i=>[i*2,i*2+1]))].filter(i=>i<24)};d.v=2}return d}catch(e){return null}}

/* ---------- 樂譜碎片 ---------- */
const parts=s=>SCORE[s]?SCORE[s].length:1;
const fragN=s=>(S.frag[s]||[]).length, pct=s=>s==='own'?100:Math.round(fragN(s)/parts(s)*100);
const needAcc=s=>pct(s)>=100?.6:pct(s)>=80?.75:.9;
// 給 n 片還沒有的碎片
async function getFrag(song,_,why,n=1){
 const l=S.frag[song]=S.frag[song]||[],miss=SCORE[song].map((_,i)=>i).filter(i=>!l.includes(i));if(!miss.length)return;const was=pct(song),got=[];
 for(let k=0;k<n&&miss.length;k++)got.push(...miss.splice(k===0?0:Math.floor(Math.random()*miss.length),1));l.push(...got);const i=got[0];ssave();Snd.fx('frag');S.sparkle=1.2;Snd.asSong(L=>{let tt=L;for(const g of got)tt+=playPart(song,g,tt);return tt});
 await new Promise(done=>card({cls:'lesson fragc',t:`《${SONGS[song].name}》樂譜碎片`,b:()=>`<p>${why||''}</p><p>得到 ${got.length} 片，目前 ${l.length} / ${parts(song)} 片。收集率 <b>${pct(song)}%</b></p><div class="bar"><i style="width:${pct(song)}%"></i><u style="left:60%"></u><u style="left:80%"></u></div>`,go:'點一下繼續',staff:got.flatMap(g=>SCORE[song][g].map(n=>n[0])).filter(m=>m<78).slice(0,8),key(){this.adv()},adv(){if(G.t-this.at>.5)closeCard()},done}));
 if(was<60&&pct(song)>=60)toast('碎片夠多了，也許已經可以喚醒原作者。','收集率超過 60%',6);
 if(pct(song)===100)toast('一音不缺。這首歌會發出最完整的力量。','樂譜完成 100%',6);
}
function playPart(song,i,t0=0){if(!Snd.ctx)return 0;const sp=60/SONGS[song].bpm;let t=Snd.ctx.currentTime+t0;for(const[m,b]of SCORE[song][i]){Snd.play('pno',m,{t,d:b*sp,v:.7,rev:.4});Snd.play('cel',m+12,{t,d:b*sp,v:.35,rev:.5});t+=b*sp}return SCORE[song][i].reduce((s,n)=>s+n[1],0)*sp}
function addExp(n){S.exp+=n;let up=0;while(S.exp>=S.lv*40&&S.lv<20){S.exp-=S.lv*40;S.lv++;up=1}if(up)toast(`開戰時的旋律能量提高到 ${startMp()}%`,`琴藝提升到 ${S.lv} 級`,5);ssave()}
function sideBonus(){return S.teach?0:RPG.bonus()}
const startMp=()=>Math.min(100,25+(S.lv-1)*5+sideBonus());

/* ---------- 對話與演出（都回傳 Promise，劇本用 await 接起來） ---------- */
const say=(...l)=>new Promise(r=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i],l[i+1]]);talk(o,r)});
const wait=s=>new Promise(r=>setAfter(s,r));
const choose=(who,q,...a)=>new Promise(r=>card({cls:'talk ask',face:who,t:FORMS[who].name,b:`<p>${q}</p><div class="opts">${a.map((x,i)=>`<button data-o="${i}">${x}</button>`).join('')}</div>`,go:'',pick(i){G.card=null;$('card').className='';Snd.play('cel',84,{v:.4,d:.4,rev:.4});r(i)}}));
$('card').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b&&G.card&&G.card.pick)G.card.pick(+b.dataset.o)});
const perform=(song,title,o={})=>new Promise(r=>{layout(false);G.passOv=o.pass||.6;startSeq('gate',song,title,Object.assign({},o,{done(rh,acc){G.passOv=0;layout(true);r({rh,acc})}}))});
const battle=b=>new Promise(r=>{S.bcb=r;S.back={x:S.x,y:S.y};G.bt=Object.assign({id:'village',sub:'',song:S.map.song||'silent',spd:.9,hd:0,names:1,pass:.6},b,{script:[...b.script,['win']]});S.lastAcc=0;b.song&&(G.bt.song=b.song);G.forms=['hero',...S.party];if(!G.forms.includes(G.form))G.form=G.forms[G.forms.length-1];G.teach=false;G.mp=startMp();G.score=0;G.stat={n:0,weak:0,chord:0,beat:0,miss:0};G.maxCombo=0;$('app').classList.remove('map');cv.style.filter='';G.m='play';mhud();control();enter(0);G.mp=b.full?200:startMp();hud(1)});
// 由 game.js 在腳本走到 win 時呼叫
function battleWon(){const s=G.stat,acc=s.weak/Math.max(1,s.weak+s.miss),xp=Math.round((G.bt.xp||20)*(1+acc*.5));S.lastAcc=acc;const loot=S.teach?"":RPG.reward(xp);toMap();toast(`準確 ${Math.round(acc*100)}%　最高連擊 ${G.maxCombo}　經驗 +${xp}${loot}`,'戰鬥勝利',4);addExp(xp);const r=S.bcb;S.bcb=null;r&&r(true)}
function flee(){toMap();const r=S.bcb;S.bcb=null;r&&r(false)}
function toMap(){S.safe=3;timers.length=0;G.bt=null;G.lv=0;G.en=[];G.shots=[];G.frags=[];G.notes=[];G.fx=[];G.pops=[];G.boss=null;G.rest=null;G.seq=null;G.card=null;$('card').className='';G.m='map';G.hp=HP;G.fade=1;layout(true);bgm()}
function layout(full){$('app').classList.toggle('map',full);G.m='map';S.stick=null;S.keys={};control();hud(1);mhud()}
const bgm=()=>Snd.setMode(S.map.bgm?S.map.bgm():'hush');

/* ---------- 地圖 ---------- */
function goMap(id,x,y,dir){
 const M=MAPS[id];S.map=Object.assign(M,{id});if(!M.g){M.g=Array.from({length:M.h},()=>Array(M.w).fill(M.base));for(const[c,x,y,w=1,h=1]of M.paint)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(M.g[j]&&i>=0&&i<M.w)M.g[j][i]=c}
 if(x!==undefined){S.x=x;S.y=y}if(dir)S.dir=dir;S.trail=[];S.near=null;S.crowd=0;G.m='map';refresh();S.satTo=M.sat?M.sat():1;S.sat=S.satTo;G.fade=1;layout(true);bgm();ssave();
 banner(M.name,M.sub||'');if(M.enter)run(M.enter);
}
async function warp(id,x,y,dir){S.busy++;Snd.play('cel',79,{v:.4,d:.6,rev:.6});await wait(.05);S.busy--;goMap(id,x,y,dir)}
// 依旗標重建場上的人與物；打倒的怪物換地圖才會再出現
function refresh(keep){const old=S.ents;S.ents=S.map.ents().filter(Boolean).map(e=>{const o=keep&&old.find(q=>q.id===e.id);return Object.assign({w:1,hx:e.x,hy:e.y,t:Math.random()*6},e,o?{x:o.x,y:o.y,dead:o.dead,t:o.t}:null)});if(!S.teach)RPG.populate(keep&&old);S.satTo=S.map.sat?S.map.sat():1;mhud()}
async function run(fn){if(S.busy)return;S.busy++;S.stick=null;S.keys={};try{await fn()}catch(e){console.error(e)}S.busy--;if(G.m==='map'){refresh(true);ssave()}}
const BLOCK=new Set(['~','#','W',' ']);
function solid(x,y){const M=S.map,i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=M.w||j>=M.h)return true;const c=M.g[j][i];if(BLOCK.has(c)&&!(M.open&&M.open(i,j)))return true;
 for(const t of M.trees||[])if(Math.abs(x-t[0]-.5)<.55&&Math.abs(y-t[1]-.72)<.42)return true;
 for(const b of M.blds||[])if(x>b.x-b.w/2&&x<b.x+b.w/2&&y>b.y-(b.d||2)&&y<b.y)return true;
 for(const e of S.ents)if(e.big&&!e.dead&&Math.abs(x-e.x)<.85&&Math.abs(y-e.y)<1.35)return true;
 for(const e of S.ents)if(e.blk&&!e.dead&&Math.abs(x-e.x)<e.blk[0]&&Math.abs(y-e.y)<e.blk[1])return true;
 for(const e of S.ents)if(e.solid!==0&&!e.dead&&e.kind!=='mon'&&e.kind!=='spark'&&Math.abs(x-e.x)<e.w*.42&&Math.abs(y-e.y)<.36)return true;return false}
const free=(x,y)=>!solid(x-.27,y)&&!solid(x+.27,y)&&!solid(x-.27,y-.24)&&!solid(x+.27,y-.24);
function mapStep(dt){
 S.sat+=(S.satTo-S.sat)*Math.min(1,dt*.9);if(S.sparkle>0)S.sparkle-=dt;if(S.safe>0&&!S.busy)S.safe-=dt;for(const e of S.ents)e.t+=dt;
 S.near=null;if(S.busy||G.card||G.seq||$('sheet').open||G.fade>.75){S.walk=0;return}
 let vx=0,vy=0;const k=S.keys;if(k.l)vx--;if(k.r)vx++;if(k.u)vy--;if(k.d)vy++;if(S.stick){vx=S.stick.dx;vy=S.stick.dy}const n=Math.hypot(vx,vy);
 if(n>.22){const v=4.3*Math.min(1,n)*dt/n;vx*=v;vy*=v;const ox=S.x,oy=S.y;if(free(S.x+vx,S.y))S.x+=vx;else if(Math.abs(vx)>Math.abs(vy)*2){for(const d of[-1,1])if(free(S.x+vx,S.y+d*.4)&&free(S.x,S.y+d*dt*3)){S.y+=d*dt*3;break}}
  if(free(S.x,S.y+vy))S.y+=vy;else if(Math.abs(vy)>Math.abs(vx)*2){for(const d of[-1,1])if(free(S.x+d*.4,S.y+vy)&&free(S.x+d*dt*3,S.y)){S.x+=d*dt*3;break}}
  S.dir=Math.abs(vx)>Math.abs(vy)*1.05?(vx<0?'l':'r'):(vy<0?'u':'d');S.walk+=dt;const l=S.trail[0];if(!l||Math.hypot(l.x-S.x,l.y-S.y)>.12)S.trail.unshift({x:S.x,y:S.y,dir:S.dir});S.trail.length=Math.min(S.trail.length,70)}else S.walk=0;
 for(const e of S.ents){if(e.dead)continue;const d=Math.hypot(e.x-S.x,e.y-S.y);
  if(e.kind==='mon'){const calm=S.safe>0;let tx=e.hx+Math.cos(e.t*.7)*1.1,ty=e.hy+Math.sin(e.t*.9)*.7,v=1.1;if(d<3.6&&!e.still&&!calm){tx=S.x;ty=S.y;v=2.1}const a=Math.hypot(tx-e.x,ty-e.y);if(a>.05&&!e.still){const nx=e.x+(tx-e.x)/a*v*dt,ny=e.y+(ty-e.y)/a*v*dt;if(!solid(nx,ny)){e.x=nx;e.y=ny}}if(d<(e.big?1.25:.72)&&!calm){run(async()=>{if(await e.run(e))e.dead=1;else{S.y+=0;const s=Math.hypot(S.x-e.x,S.y-e.y)||1;e.x=e.hx;e.y=e.hy;for(let i=0;i<14;i++){const nx=S.x+(S.x-e.x)/s*.12,ny=S.y;if(free(nx,ny))S.x=nx}}});return}}
  else if(e.kind==='spark'&&d<.7){run(()=>e.run(e));return}
  else if(e.run&&d<1.25+(e.w-1)*.5+(e.blk?.7:0)){const fx={l:-1,r:1}[S.dir]||0,fy={u:-1,d:1}[S.dir]||0,s=d-((e.x-S.x)*fx+(e.y-S.y)*fy)*.35;if(!S.near||s<S.near.s)S.near={e,s}}}
 for(const z of S.map.exits||[])if(S.x>z.x&&S.x<z.x+z.w&&S.y>z.y&&S.y<z.y+z.h){run(async()=>{if(z.if&&!z.if()){await z.no();S.y+=z.by||0;S.x+=z.bx||0;return}setAfter(0,()=>warp(...z.to))});return}
}
function act(){Snd.wake();if(G.card){if(G.card.adv)G.card.adv();return}if(S.busy||G.m!=='map'||G.seq||!S.near)return;const e=S.near.e;S.dir=Math.abs(e.x-S.x)>Math.abs(e.y-S.y)?(e.x<S.x?'l':'r'):(e.y<S.y?'u':'d');e.face=1;run(()=>e.run(e))}

/* ---------- 地面烘焙 ---------- */
const GROUND={
 ',':(c,x,y,R)=>{for(let i=0;i<5;i++){c.fillStyle=R()<.5?'rgba(255,255,255,.7)':'rgba(140,160,210,.28)';c.beginPath();c.ellipse(x+R()*T,y+R()*T,3+R()*8,1+R()*2,0,0,TAU);c.fill()}},
 '.':(c,x,y,R)=>{for(let i=0;i<9;i++){c.strokeStyle=R()<.5?'#8cc46a':'#5a9a52';c.lineWidth=1.6;const a=x+R()*T,b=y+R()*T;c.beginPath();c.moveTo(a,b);c.lineTo(a+R()*3-1.5,b-3-R()*4);c.stroke()}if(R()<.16){c.fillStyle=pick(['#fff','#ffd84a','#ff9ab8']);const a=x+6+R()*20,b=y+6+R()*20;for(let i=0;i<4;i++){c.beginPath();c.arc(a+Math.cos(i*1.57)*2.2,b+Math.sin(i*1.57)*2.2,1.7,0,TAU);c.fill()}}},
 '=':(c,x,y,R,M)=>{const col=M.road||(M.base===','?'#b9b2bd':'#d9bf94');c.fillStyle=hx2(col,-26);c.beginPath();c.roundRect(x-3,y-3,T+6,T+6,9);c.fill();for(let j=0;j<3;j++)for(let i=0;i<3;i++){c.fillStyle=hx2(col,(R()-.5)*26);c.beginPath();c.roundRect(x+i*11+(j%2)*4-2+R(),y+j*10.7+R(),10,9,3.5);c.fill();c.fillStyle='rgba(255,250,235,.3)';c.fillRect(x+i*11+(j%2)*4,y+j*10.7+1.6,6,1.4)}},
 '~':(c,x,y,R,M,i,j,at)=>{c.fillStyle='#4a78b8';c.fillRect(x,y,T,T);c.fillStyle='rgba(20,40,110,.22)';c.fillRect(x,y+T*.5,T,T*.5);for(let k=0;k<4;k++){c.fillStyle='rgba(220,240,255,.42)';c.fillRect(x+R()*22,y+R()*T,5+R()*10,1.6)}const e=M.base===','?'#f4f8ff':M.base==='.'?'#d9bf94':'#f4f8ff';if(at(i,j-1)!=='~'){c.fillStyle='#6a5a78';c.fillRect(x,y,T,9);c.fillStyle='#8d7c98';c.fillRect(x,y,T,4)}c.fillStyle=e;if(at(i-1,j)!=='~')c.fillRect(x-1,y,3,T);if(at(i+1,j)!=='~')c.fillRect(x+T-2,y,3,T)},
 'i':(c,x,y,R)=>{c.fillStyle='#b8dcf0';c.fillRect(x,y,T,T);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.3;for(let k=0;k<2;k++){c.beginPath();const a=x+R()*T,b=y+R()*T;c.moveTo(a,b);c.lineTo(a+R()*16-8,b+R()*16-8);c.stroke()}},
 'b':(c,x,y,R)=>{for(let k=0;k<4;k++){c.fillStyle=hx2('#a8703f',(R()-.5)*26);c.fillRect(x,y+k*8,T,7);c.fillStyle='#6b3f2a';c.fillRect(x,y+k*8+7,T,1);c.fillRect(x+3,y+k*8+3,1.5,1.5);c.fillRect(x+27,y+k*8+3,1.5,1.5)}},
 'w':(c,x,y,R)=>{for(let k=0;k<4;k++){c.fillStyle=hx2('#c08a58',(R()-.5)*20);c.fillRect(x,y+k*8,T,7.4);c.fillStyle='rgba(80,40,30,.4)';c.fillRect(x,y+k*8+7.4,T,.9);if(R()<.4)c.fillRect(x+R()*T,y+k*8,1,8)}},
 's':(c,x,y,R,M,i,j)=>{c.fillStyle=(i+j)%2?'#d8cce4':'#c0b2d4';c.fillRect(x,y,T,T);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x+1,y+1,T-2,1.4);c.fillStyle='rgba(70,50,110,.3)';c.fillRect(x,y+T-1.2,T,1.2);c.fillRect(x+T-1.2,y,1.2,T)},
 'p':(c,x,y,R,M,i,j)=>{c.fillStyle=hx2(M.plaza||'#cbbfae',((i+j)%2?8:-6)+(R()-.5)*8);c.fillRect(x,y,T,T);c.strokeStyle='rgba(90,60,70,.25)';c.lineWidth=1;c.strokeRect(x+.5,y+.5,T,T);c.fillStyle='rgba(255,250,235,.3)';c.fillRect(x+2,y+2,T-4,1.5)},
 'k':(c,x,y,R,M,i,j)=>{c.fillStyle=hx2('#44447a',((i*3+j*5)%4)*5-8);c.fillRect(x,y,T,T);c.strokeStyle='rgba(170,170,240,.28)';c.lineWidth=1.2;c.strokeRect(x+1,y+1,T-2,T-2);if(R()<.12){c.fillStyle='rgba(180,180,255,.5)';c.fillRect(x+R()*20,y+R()*26,6,1.6)}},
 'r':(c,x,y,R,M,i,j,at)=>{c.fillStyle='#a63a48';c.fillRect(x,y,T,T);c.fillStyle='#c25560';for(let k=0;k<2;k++)c.fillRect(x+8+k*14,y+(k*16),3,3);c.fillStyle='#f0c860';if(at(i-1,j)!=='r')c.fillRect(x,y,3,T);if(at(i+1,j)!=='r')c.fillRect(x+T-3,y,3,T)},
 'W':(c,x,y,R,M,i,j,at)=>{const col=M.wall||'#e4d0b0';c.fillStyle=col;c.fillRect(x,y,T,T);if(M.wall)stones(c,x,y,T,T,col,R,16);else{c.fillStyle='rgba(150,100,70,.25)';for(let k=0;k<3;k++)star(c,x+6+k*10,y+8+(k%2)*14,3,'rgba(190,120,90,.5)')}if(at(i,j+1)!=='W'){c.fillStyle='#8a5632';c.fillRect(x,y+T-9,T,9);c.fillStyle='#b98250';c.fillRect(x,y+T-9,T,2.5)}if(at(i,j-1)!=='W'){c.fillStyle='#6b3f2a';c.fillRect(x,y,T,6)}},
 '#':(c,x,y,R,M,i,j,at)=>{stones(c,x,y,T,T,M.base===','?'#9a92b4':'#a89478',R,18);if(at(i,j-1)!=='#'){c.fillStyle=M.base===','?'#fff':'#7ab860';c.beginPath();c.roundRect(x-1,y-3,T+2,13,6);c.fill()}},
 '*':(c,x,y,R)=>{c.fillStyle='rgba(120,130,220,.16)';c.beginPath();c.roundRect(x+1.5,y+1.5,T-3,T-3,5);c.fill();c.strokeStyle='rgba(200,215,255,.35)';c.lineWidth=1.2;c.stroke();if(R()<.3)star(c,x+R()*T,y+R()*T,3,'rgba(255,245,200,.8)')},
 ' ':(c,x,y,R,M)=>{if(M.base===' ')return;c.fillStyle=M.void||'#1a1430';c.fillRect(x-1,y-1,T+2,T+2)}
};
function bake(){
 const M=S.map;if(!M)return;if(HD.on()){S.bake={key:'hd'};return}const key=M.id+(M.ver?M.ver():'')+U.toFixed(3);let b=S.bakes.find(q=>q.key===key);Art.u=U;Art.spr=Art.sprs.get(U.toFixed(3))||new Map();Art.sprs.set(U.toFixed(3),Art.spr);Art.key='';if(b){S.bake=b;return}
 const c0=document.createElement('canvas');c0.width=Math.ceil(M.w*T*U);c0.height=Math.ceil(M.h*T*U);const c=c0.getContext('2d',{willReadFrequently:true});c.scale(U,U);const R=rng(11),at=(i,j)=>M.g[j]&&M.g[j][i]!==undefined?M.g[j][i]:M.g[clamp(j,0,M.h-1)][clamp(i,0,M.w-1)];
 c.fillStyle={',':'#e6eefb','.':M.grass||'#78b45e','k':'#3a3a68','w':'#b98250','s':'#cbbedb','*':'#141236'}[M.base]||'#141236';c.fillRect(0,0,M.w*T,M.h*T);
 if(M.base===' ')for(let i=0;i<340;i++){c.fillStyle=`rgba(255,250,225,${.2+R()*.7})`;const q=R()<.12?2.4:1.3;c.fillRect(R()*M.w*T,R()*M.h*T,q,q)}
 const order=[',','.','w','s','k','p','*','#','=','~','i','b','r','W',' '];for(const k of order)for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++)if(M.g[j][i]===k&&GROUND[k])GROUND[k](c,i*T,j*T,R,M,i,j,at);
 if(M.deco)M.deco(c,R);dither(c0,16);b={key,cv:c0};S.bakes.push(b);if(S.bakes.length>3)S.bakes.shift();S.bake=b;
}

/* ---------- 地圖人物：正面、背面，側面沿用戰鬥人物 ---------- */
Art.rawWalk=function(c,f,back,fr,walk){
 const L=FORMS[f],D=hx2(L.coat,-30),Hh=L.hair,HD=hx2(Hh,-32),HL=hx2(Hh,30),st=L.style||'',k=fr/4*TAU,b=walk?Math.abs(Math.sin(k))*2:0,p=(cl,a)=>{c.fillStyle=cl;c.beginPath();a();c.fill()},ln=(cl,w,...q)=>{c.strokeStyle=cl;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();q.forEach((z,i)=>i?c.lineTo(...z):c.moveTo(...z));c.stroke()};
 if(st==='tick'){const a=Math.sin(k)*.5;c.translate(0,-6-Math.sin(k)*2);p('#7a4a2c',()=>{c.moveTo(-16,0);c.lineTo(-9,-40);c.lineTo(9,-40);c.lineTo(16,0)});p('#a56c40',()=>{c.moveTo(-13,-2);c.lineTo(-7,-37);c.lineTo(7,-37);c.lineTo(13,-2)});p('#fff3da',()=>{c.moveTo(-8,-14);c.lineTo(-5,-34);c.lineTo(5,-34);c.lineTo(8,-14)});c.save();c.translate(0,-10);c.rotate(a);ln('#d9a441',2,[0,0],[0,-38]);p('#f0c860',()=>c.arc(0,-24,4,0,TAU));c.restore();p('#2a1826',()=>{c.arc(-4,-22,1.9,0,TAU);c.arc(4,-22,1.9,0,TAU)});ln('#a4564e',1.4,[-2,-17.5],[2,-17.5]);p('#f0c860',()=>c.rect(-16,-3,32,4));p('rgba(200,220,255,.85)',()=>{c.ellipse(-20,-26,8,4,.6,0,TAU);c.ellipse(20,-26,8,4,-.6,0,TAU)});return}
 c.translate(0,-b);for(const s of[-1,1]){const l=walk?Math.max(0,Math.sin(k)*s)*5:0;ln('#5a4a54',6.5,[s*4,-15],[s*4.4,-6-l+b]);p('#5a3322',()=>c.roundRect(s*4.4-4,-6-l+b,8,6,2.5))}
 if(!back&&(st==='long'||st==='skirt'))p(HD,()=>c.roundRect(-16,-52,32,27,8));
 if(st==='skirt'||st==='bonnet'||st==='long')p(D,()=>{c.moveTo(-9,-26);c.lineTo(-14,-5);c.quadraticCurveTo(0,-2,14,-5);c.lineTo(9,-26)});
 p(D,()=>{c.moveTo(-10,-24);c.lineTo(-12,-11);c.quadraticCurveTo(0,-8,12,-11);c.lineTo(10,-24)});p(L.coat,()=>c.roundRect(-10,-37,20,23,6));p(hx2(L.coat,28),()=>c.roundRect(-8,-35,4,16,2));p(L.trim,()=>c.rect(-10,-20.5,20,2.4));
 const sw=walk?Math.sin(k)*3:0;for(const s of[-1,1]){ln(D,6,[s*9,-33],[s*12.5,-25],[s*12,-19+sw*s]);p('#fbdcb8',()=>c.arc(s*12,-17+sw*s,2.9,0,TAU))}
 if(!back){if(st)p('#fff6e4',()=>{c.moveTo(-4,-37);c.lineTo(4,-37);c.lineTo(0,-30)});if(st==='priest'){p('#fff',()=>c.rect(-4,-38,8,4));ln('#f0c860',1.6,[0,-31],[0,-23]);ln('#f0c860',1.6,[-3,-28.500],[3,-28.5])}}
 if(st==='bonnet')p('#fff6e4',()=>c.rect(-6,-24,12,14));
 p(HD,()=>c.ellipse(0,-51,15.5,15,0,0,TAU));if(back&&(st==='long'||st==='skirt'))p(HD,()=>c.roundRect(-15,-52,30,25,8));
 if(!back){p('#e8b48c',()=>c.ellipse(0,-49.4,12.6,12.4,0,0,TAU));p('#fbdcb8',()=>c.ellipse(0,-50,12,11.8,0,0,TAU));p('rgba(240,130,110,.5)',()=>{c.ellipse(-8,-44.5,2.6,1.5,0,0,TAU);c.ellipse(8,-44.5,2.6,1.5,0,0,TAU)});
  if(fr===7&&!walk||st==='old'){ln('#4a2c22',1.4,[-7,-48.5],[-3,-48.5]);ln('#4a2c22',1.4,[3,-48.5],[7,-48.5])}else for(const s of[-5,5]){p('#fff',()=>c.ellipse(s,-49,3,3.9,0,0,TAU));p(EYE[f]||'#4a5a6a',()=>c.ellipse(s,-48.7,2.3,3.5,0,0,TAU));p('#2a1826',()=>c.ellipse(s,-49.2,1.3,2.4,0,0,TAU));p('#fff',()=>c.rect(s-1.4,-51.4,1.3,1.5));ln('#3a2030',1.4,[s-3,-52.6],[s+3,-52.6])}
  ln('#b8605a',1.2,[-1.5,-42.4],[1.5,-42.4]);if(st==='beard'||st==='old')p(Hh,()=>{c.moveTo(-10,-46);c.quadraticCurveTo(-9,-33,0,-31);c.quadraticCurveTo(9,-33,10,-46);c.quadraticCurveTo(4,-42.500,0,-44);c.quadraticCurveTo(-4,-42.5,-10,-46)});
  p(Hh,()=>{c.moveTo(-14.5,-46);c.quadraticCurveTo(-17,-66,0,-66);c.quadraticCurveTo(17,-66,14.5,-46);c.quadraticCurveTo(13,-53,10,-57);c.quadraticCurveTo(7,-53,3,-58);c.quadraticCurveTo(-1,-53,-5,-58);c.quadraticCurveTo(-9,-53,-11,-56);c.quadraticCurveTo(-13,-52,-14.5,-46)})}
 else{p(Hh,()=>c.ellipse(0,-52,14.5,14,0,0,TAU));p(HD,()=>{c.moveTo(-13,-46);for(let i=0;i<=6;i++)c.lineTo(-12+i*4,i%2?-37:-41);c.lineTo(13,-46)})}
 p(HL,()=>c.ellipse(-5,-61,5,2,-.3,0,TAU));
 if(st==='bonnet'){p('#d8667a',()=>c.ellipse(0,-57,16.5,11.5,0,Math.PI,TAU));p('#fff',()=>c.roundRect(-16.500,-59,33,4,2))}if(st==='cap'){p('#4a5a7a',()=>c.ellipse(0,-58,15.5,9.5,0,Math.PI,TAU));p('#34425c',()=>c.roundRect(-13,-59,26,4,2))}
 if(f==='hero'){p('#a63a48',()=>c.ellipse(0,-62,17.5,8,-.05,0,TAU));p('#c8525c',()=>c.ellipse(-3,-64,11,4.4,-.1,0,TAU));p('#fff6dc',()=>{c.moveTo(9,-66);c.quadraticCurveTo(21,-80,24,-66);c.quadraticCurveTo(17,-65,10,-62)})}
 if(f==='handel'||f==='bach')p(Hh,()=>{for(const s of[-1,1])for(let i=0;i<3;i++){c.moveTo(s*13+5,-54+i*8);c.arc(s*13,-54+i*8,5,0,TAU)}});
 if(!st||f==='hero')p(L.scarf,()=>{c.roundRect(-9,-39.5,18,5,2.5);if(!back)c.roundRect(3,-37,5,11,2)});if(back&&(!st||f==='hero'))p(hx2(L.scarf,-24),()=>c.roundRect(-3,-37,6,14+sw*.5,2.5));
 if(f==='gruber'&&back){c.save();c.translate(0,-25);c.rotate(.5);p('#c8823a',()=>{c.ellipse(0,6,8,9,0,0,TAU);c.ellipse(0,-5,6,6.500,0,0,TAU)});p('#3a2030',()=>c.arc(0,2,2.6,0,TAU));p('#5a3322',()=>c.rect(-1.5,-26,3,20));c.restore()}
};
function person(c,f,x,y,dir,walk,t){
 const st=FORMS[f].style,side=(dir==='l'||dir==='r')&&!st,fr=walk?Math.floor(t*8)%4:st==='tick'?Math.floor(t*5)%4:(Math.floor(t*1.5)%8===7?7:0),z=.8;c.fillStyle='rgba(50,40,90,.28)';c.beginPath();c.ellipse(x,y+1,12,4,0,0,TAU);c.fill();
 if(side){const fr2=walk?Math.floor(t*12)%8:0,s=Art.sprite(['w',f,'s',walk?1:0,fr2].join(),80,80,42,74,k=>{k.scale(z,z);Art.rawHero(k,f,walk?'run':'idle',fr2)});c.save();c.translate(x,y);if(dir==='l')c.scale(-1,1);Art.put(c,s,0,2);c.restore()}
 else Art.put(c,Art.sprite(['w',f,dir==='u'?1:0,walk?1:0,fr].join(),64,76,32,70,k=>{k.scale(z,z);Art.rawWalk(k,f,dir==='u',fr,walk)}),x,y+2)}

/* ---------- 地圖上的物件 ---------- */
const PROP={
 chest:(c,o)=>{c.fillStyle='#7a4a2c';c.fillRect(-13,-14,26,14);c.fillStyle='#96603a';c.beginPath();c.roundRect(-14,o?-27:-23,28,o?8:11,4);c.fill();if(o){c.fillStyle='#2a1826';c.fillRect(-12,-18,24,6)}c.fillStyle='#f0c860';c.fillRect(-14,-13,28,2.5);c.fillRect(-14,-3,28,2.5);c.fillRect(-3,-17,6,8);Art.note(c,-1,-4,4,'#5a3322',0)},
 spark:(c)=>{star(c,0,-10,11,'#fff0a8');Art.note(c,-2,-6,6,'#c8701e',1)},
 bars:(c)=>{c.fillStyle='#5a4a78';for(let i=0;i<7;i++)c.fillRect(-30+i*9.4,-66,4,68);c.fillStyle='#8a7ab0';c.fillRect(-34,-62,68,5);c.fillRect(-34,-22,68,5);c.strokeStyle='#f0c860';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-26,-50+i*5);c.lineTo(26,-50+i*5);c.stroke()}Art.note(c,-4,-36,8,'#f0c860',1)},
 crate:c=>{for(const[x,y]of[[-16,0],[14,0],[-1,-24]]){c.fillStyle='#8a5a34';c.fillRect(x-13,y-26,26,26);c.strokeStyle='#5a3322';c.lineWidth=2.5;c.strokeRect(x-12,y-25,24,24);c.beginPath();c.moveTo(x-12,y-25);c.lineTo(x+12,y-1);c.stroke()}},
 desk:c=>{c.fillStyle='#8a5632';c.fillRect(-30,-24,60,8);c.fillStyle='#6b3f2a';c.fillRect(-27,-16,6,16);c.fillRect(21,-16,6,16);c.fillStyle='#fff6e4';c.fillRect(-18,-29,20,6);c.fillRect(-10,-32,20,5);c.fillStyle='#3a2030';c.fillRect(14,-34,6,10);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(17,-34);c.lineTo(23,-46);c.stroke()},
 fount:c=>{stones(c,-34,-20,68,20,'#c8bcb0',rng(2),13);c.fillStyle='#6aa8d8';c.beginPath();c.ellipse(0,-20,30,8,0,0,TAU);c.fill();c.fillStyle='#d8ccc0';c.fillRect(-5,-52,10,32);c.beginPath();c.ellipse(0,-52,16,5,0,0,TAU);c.fill();c.strokeStyle='#d8f0ff';c.lineWidth=2.5;for(const s of[-1,1]){c.beginPath();c.moveTo(0,-58);c.quadraticCurveTo(s*18,-64,s*20,-24);c.stroke()}},
 lace:c=>{c.fillStyle='#8a5632';c.fillRect(-24,-14,48,5);c.fillRect(-21,-9,4,9);c.fillRect(17,-9,4,9);c.fillStyle='#5a78a8';c.beginPath();c.ellipse(0,-22,20,11,0,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=1.3;for(let i=0;i<6;i++){c.beginPath();c.arc(-12+i*5,-22,4,0,TAU);c.stroke()}},
 grave:c=>{c.fillStyle='#9a92a8';c.beginPath();c.roundRect(-13,-36,26,36,[13,13,0,0]);c.fill();c.fillStyle='#6a6278';c.fillRect(-7,-24,14,2);c.fillRect(-5,-18,10,2)},
 wheel:c=>{c.strokeStyle='#7a4a2c';c.lineWidth=5;c.beginPath();c.arc(0,-34,24,0,TAU);c.stroke();c.lineWidth=3;for(let i=0;i<8;i++){const a=i*TAU/8;c.beginPath();c.moveTo(0,-34);c.lineTo(Math.cos(a)*32,-34+Math.sin(a)*32);c.stroke()}c.fillStyle='#5a3322';c.fillRect(-4,-12,8,12)},
 console:c=>{c.fillStyle='#2a2a5a';c.beginPath();c.roundRect(-22,-40,44,40,4);c.fill();c.fillStyle='#8a8ad8';c.fillRect(-17,-35,34,16);c.fillStyle='#3a3a78';for(let i=0;i<4;i++)c.fillRect(-16+i*9,-14,6,5)},
 sign:c=>{c.fillStyle='#6b3f2a';c.fillRect(-2.5,-18,5,18);c.fillStyle='#b98250';c.beginPath();c.roundRect(-15,-31,30,16,3);c.fill();c.fillStyle='#6b3f2a';c.fillRect(-10,-27,20,2);c.fillRect(-10,-22,14,2)},
 piano:c=>{c.fillStyle='#3a2030';c.beginPath();c.roundRect(-38,-52,76,50,4);c.fill();c.fillStyle='#5a3040';c.fillRect(-34,-48,68,20);c.fillStyle='#fff6e4';c.fillRect(-34,-24,68,9);c.fillStyle='#2a1826';for(let i=0;i<15;i++)if(i%7!==2&&i%7!==6)c.fillRect(-32+i*4.6,-24,2.6,5);c.fillStyle='#4a2838';c.fillRect(-38,-15,76,6);c.fillRect(-35,-9,6,9);c.fillRect(29,-9,6,9);c.fillStyle='#fff3da';c.fillRect(-12,-44,24,16);c.fillStyle='#7a6a60';for(let i=0;i<4;i++)c.fillRect(-10,-41+i*3.4,20,1)},
 shelf:c=>{c.fillStyle='#7a4a2c';c.fillRect(-24,-58,48,58);c.fillStyle='#4a2c22';for(let i=0;i<3;i++)c.fillRect(-21,-55+i*18,42,15);const q=['#c8465a','#4a78c8','#e8bd5c','#54906a','#8a5a9a'];for(let i=0;i<3;i++)for(let j=0;j<8;j++){c.fillStyle=q[(i*3+j*2)%5];c.fillRect(-20+j*5,-53+i*18+(j%3),4,13-(j%3))}},
 bed:c=>{c.fillStyle='#7a4a2c';c.beginPath();c.roundRect(-18,-60,36,60,4);c.fill();c.fillStyle='#fff6e4';c.fillRect(-15,-54,30,16);c.fillStyle='#4a78b8';c.beginPath();c.roundRect(-16,-40,32,36,4);c.fill();c.fillStyle='#6a98d0';c.fillRect(-16,-40,32,6)},
 lamp:c=>lamp(c,0,0,58), tree:c=>{fir(c,0,0,112,rng(4),['#155045','#22775a','#55a868'],0);const R=rng(9);for(let i=0;i<30;i++){const k=R(),x=(R()*2-1)*(1-k)*28,y=-14-k*86;c.fillStyle=['#ff5a5a','#ffd24a','#6ad4ff','#fff'][i%4];c.beginPath();c.arc(x,y,2.2,0,TAU);c.fill()}star(c,0,-114,10,'#ffe88a')},
 well:c=>{stones(c,-18,-20,36,20,'#a89cae',rng(2),12);c.fillStyle='#24406a';c.beginPath();c.ellipse(0,-20,15,5,0,0,TAU);c.fill();c.fillStyle='#7a4a2c';c.fillRect(-17,-48,4,30);c.fillRect(13,-48,4,30);roof(c,-16,-46,32,14,'#a8483c',rng(3))},
 bell:c=>{c.fillStyle='#f0c860';c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-7,-14,0,-15);c.quadraticCurveTo(7,-14,7,0);c.fill();c.fillStyle='#a8702a';c.beginPath();c.arc(0,1,2.5,0,TAU);c.fill();c.fillStyle='#c8364e';c.fillRect(-4,-19,8,4)},
 pew:c=>{c.fillStyle='#8a5632';c.beginPath();c.roundRect(-40,-24,80,14,3);c.fill();c.fillStyle='#b98250';c.fillRect(-40,-24,80,4);c.fillStyle='#6b3f2a';c.fillRect(-42,-26,6,26);c.fillRect(36,-26,6,26);c.fillRect(-38,-10,76,4)},
 altar:c=>{c.fillStyle='#fff6e4';c.fillRect(-36,-30,72,30);c.fillStyle='#f0c860';c.fillRect(-36,-30,72,4);c.fillRect(-36,-6,72,3);star(c,0,-15,9,'#f0c860');for(const x of[-28,28]){c.fillStyle='#fff';c.fillRect(x-2.5,-44,5,14);c.fillStyle='#ffcf6a';c.beginPath();c.ellipse(x,-48,2.6,5,0,0,TAU);c.fill()}c.fillStyle='#e8bd5c';c.fillRect(-2,-56,4,26);c.fillRect(-9,-49,18,4)},
 organ:c=>{c.fillStyle='#7a4a2c';c.beginPath();c.roundRect(-56,-52,112,52,4);c.fill();c.strokeStyle='#e8bd5c';c.lineWidth=2;c.strokeRect(-51,-47,102,18);for(let k=0;k<11;k++){const h=78-Math.abs(k-5)*9,x=-50+k*9;const g=c.createLinearGradient(x,0,x+8,0);g.addColorStop(0,'#a87a34');g.addColorStop(.35,'#fff4c0');g.addColorStop(1,'#80561f');c.fillStyle=g;c.beginPath();c.roundRect(x,-52-h,8,h,[4,4,0,0]);c.fill();c.fillStyle='#3a2030';c.fillRect(x+2,-62,4,4)}c.fillStyle='#fff6e4';c.fillRect(-30,-24,60,7)},
 stall:c=>{c.fillStyle='#8a5632';c.fillRect(-30,-22,60,22);for(let i=0;i<6;i++){c.fillStyle=['#e8455c','#ffb04a','#8ac45a'][i%3];for(let j=0;j<3;j++){c.beginPath();c.arc(-25+i*10,-23-j%2*4,4,0,TAU);c.fill()}}c.fillStyle='#6b3f2a';c.fillRect(-31,-56,4,56);c.fillRect(27,-56,4,56);for(let i=0;i<7;i++){c.fillStyle=i%2?'#fff3da':'#c8465a';c.beginPath();c.moveTo(-35+i*10,-60);c.lineTo(-25+i*10,-60);c.lineTo(-25+i*10,-46);c.arc(-30+i*10,-46,5,0,Math.PI);c.fill()}},
 door:(c,o)=>{c.fillStyle='#b8a4d8';arch(c,0,2,54,82);c.fill();c.fillStyle='#5a4a8a';arch(c,0,2,46,74);c.fill();c.fillStyle=o?grad(c,-70,0,'#fff6d0','#ffb765'):'#2a2350';arch(c,0,2,40,68);c.fill();if(!o){c.strokeStyle='#8a7ac0';c.lineWidth=1.5;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-18,-36+i*5);c.lineTo(18,-36+i*5);c.stroke()}}else Art.note(c,-3,-26,12,'#a4303a',1)},
 school:c=>{house(c,-62,0,124,74,{w:'#ecd9d0',r:'#8a4a3a'},rng(8));c.fillStyle='#5a3322';arch(c,0,1,28,46);c.fill();c.fillStyle='#96552e';arch(c,0,1,22,40);c.fill();c.fillStyle='#8a4a3a';c.fillRect(-12,-150,24,26);poly(c,[[-17,-149],[0,-172],[17,-149]]);c.fill();c.fillStyle='#f0c860';c.beginPath();c.moveTo(-6,-130);c.quadraticCurveTo(-6,-142,0,-142);c.quadraticCurveTo(6,-142,6,-130);c.fill()},
 church:c=>{const R=rng(5);stones(c,-90,-92,180,92,'#e2d2be',R,15);c.fillStyle='rgba(70,40,90,.16)';c.fillRect(40,-92,50,92);roof(c,-90,-90,180,58,'#4a5f8e',R);stones(c,-28,-188,56,188,'#ecdcc6',R,13);c.fillStyle='rgba(70,40,90,.16)';c.fillRect(12,-188,16,188);c.fillStyle='#3f5684';poly(c,[[-36,-186],[0,-262],[36,-186]]);c.fill();c.fillStyle='#fff';poly(c,[[-32,-190],[0,-263],[4,-238],[-12,-204],[-20,-196]]);c.fill();c.strokeStyle='#f0c860';c.lineWidth=3.5;c.beginPath();c.moveTo(0,-284);c.lineTo(0,-260);c.moveTo(-8,-276);c.lineTo(8,-276);c.stroke();c.fillStyle='#5a3322';arch(c,0,-128,26,44);c.fill();c.fillStyle='#e8bd5c';c.beginPath();c.moveTo(-10,-134);c.quadraticCurveTo(-9,-160,0,-160);c.quadraticCurveTo(9,-160,10,-134);c.fill();for(const x of[-60,60]){c.fillStyle='#5a3322';arch(c,x,-22,24,52);c.fill();c.fillStyle=grad(c,-72,-24,'#ff9a6a','#ffe08a');arch(c,x,-25,18,45);c.fill();c.fillStyle='#4a78c8';c.fillRect(x-7,-50,7,10);c.fillStyle='#c8465a';c.fillRect(x,-40,7,10)}c.fillStyle='#5a3322';arch(c,0,1,40,66);c.fill();c.fillStyle='#96552e';arch(c,0,1,32,58);c.fill();c.fillStyle='#5a3322';c.fillRect(-1,-54,2,55)}
};
const houseSpr=(w,h,wall,rf,seed)=>c=>{house(c,-w/2,0,w,h,{w:wall,r:rf},rng(seed));c.fillStyle='#5a3322';c.beginPath();c.roundRect(-11,-34,22,35,[8,8,0,0]);c.fill();c.fillStyle='#a5663a';c.beginPath();c.roundRect(-8,-31,16,32,[6,6,0,0]);c.fill();c.fillStyle='#f0c860';c.beginPath();c.arc(4,-15,1.6,0,TAU);c.fill()};

function mapDraw(){
 const hd=HD.on();HD.show(hd);if(hd){HD.draw();mapTop(null);return}if(S.bake.key==='hd')bake();
 SNOW=S.map.base===',';
 const M=S.map,t=G.t,c=lx,mw=M.w*T,mh=M.h*T;const px=S.x*T,py=S.y*T;let ox=mw<=W?(mw-W)/2:clamp(px-W/2,0,mw-W),oy=mh<=H?(mh-H)/2:clamp(py-H*.55,0,mh-H);ox=Math.round(ox*U)/U;oy=Math.round(oy*U)/U;S.ox=ox;S.oy=oy;
 c.setTransform(U,0,0,U,0,0);c.fillStyle=M.void||'#1a1430';c.fillRect(0,0,W,H);c.save();c.translate(-ox,-oy);c.drawImage(S.bake.cv,0,0,mw,mh);if(M.over)M.over(c,t);
 const L=[];for(const r of M.trees||[]){const x=(r[0]+.5)*T,y=(r[1]+.92)*T;if(x>ox-60&&x<ox+W+60&&y>oy-10&&y<oy+H+130)L.push({y,d:()=>{c.fillStyle='rgba(50,40,90,.25)';c.beginPath();c.ellipse(x,y,17,5,0,0,TAU);c.fill();Art.put(c,Art.sprite('tr'+M.base+r[2]+(M.leaf||''),96,130,48,122,k=>M.base===','?fir(k,0,0,[92,108,120][r[2]],rng(20+r[2]),['#1f5058','#33766a','#5f9f7c']):leafy(k,r[2],M.leaf)),x,y)}})}
 for(const b of M.blds||[]){const x=b.x*T,y=b.y*T;L.push({y,d:()=>{const[w,h]=b.size||[180,190];c.fillStyle='rgba(50,40,90,.25)';c.fillRect(x-b.w*T/2-2,y-3,b.w*T+8,7);Art.put(c,Art.sprite('b'+M.id+b.k,w,h,w/2,h-8,b.fn||PROP[b.k]),x,y);for(const g of b.glow||[])glow(c,x+g[0],y+g[1],g[2],'rgba(255,180,90,.55)',S.sat)}})}
 for(const e of S.ents){if(e.dead||e.kind==='zone')continue;const x=e.x*T,y=e.y*T;L.push({y:y+(e.id==='back'?-200:0),d:()=>{
  if(e.kind==='mon'){const f=Math.floor(e.t*8)%8,z=e.big?.95:.72;c.fillStyle='rgba(40,20,70,.35)';c.beginPath();c.ellipse(x,y+1,e.big?32:13,5,0,0,TAU);c.fill();Art.put(c,Art.sprite(['mm',e.look,f].join(),e.big?130:90,e.big?120:84,e.big?64:45,e.big?108:76,k=>{k.scale(z,z);Art.rawEnemy(k,{k:e.look,id:0,hit:0,wind:0,sh:0,vy:0,slow:0},f/8*(e.look==='golem'?1:TAU/(e.look==='bat'?14:4)))}),x,y-(e.look==='bat'?16:0))}
  else if(e.look){let d=e.dir||'d';if(e.face||S.near&&S.near.e===e){d=Math.abs(S.x-e.x)>Math.abs(S.y-e.y)*1.2?(S.x<e.x?'l':'r'):(S.y<e.y?'u':'d')}person(c,e.look,x,y,d,0,e.t)}
  else{const o=e.open?1:0,[w,h]=e.size||[90,70];if(e.shine)glow(c,x,y-12,40,'rgba(255,230,150,.9)',.6+.3*Math.sin(t*4));Art.put(c,Art.sprite('p'+e.kind+o,w,h,w/2,h-6,k=>PROP[e.kind](k,o)),x,y);if(e.glow)glow(c,x,y+e.glow[0],e.glow[1],'rgba(255,190,100,.6)',S.sat)}}})}
 const walk=S.walk>0;S.party.slice(-5).forEach((f,i)=>{const q=S.trail[(i+1)*9]||S.trail[S.trail.length-1];if(q&&Math.hypot(q.x-S.x,q.y-S.y)>.3)L.push({y:q.y*T-.5,d:()=>person(c,f,q.x*T,q.y*T,q.dir,walk,t+i*.2)})});
 L.push({y:py,d:()=>{if(S.safe>0&&Math.floor(t*10)%2)c.globalAlpha=.5;person(c,'hero',px,py,S.dir,walk,t);if(!S.teach)Stage.outfit(c,px,py,RPG.gear(),t,S.dir,walk,0,.8);c.globalAlpha=1;if(S.sparkle>0)for(let i=0;i<8;i++){const a=i*TAU/8+t*3,r=26*(1.3-S.sparkle);star(c,px+Math.cos(a)*r,py-30+Math.sin(a)*r*.7,5,'#ffe48a')}}});
 L.sort((a,b)=>a.y-b.y).forEach(o=>o.d());c.restore();
 if(M.snow){c.fillStyle='#fff';for(const s of G.snow){c.globalAlpha=.4+s.r*.16;c.beginPath();c.arc(s.x%W,s.y,s.r*.8,0,TAU);c.fill()}c.globalAlpha=1}
 if(M.dark){c.fillStyle=M.dark;c.fillRect(0,0,W,H)}Art.vignette(c,W,H);SNOW=true;
 mapTop([ox,oy])}
// 地圖上層：提示泡泡、閃光、淡入淡出。o 為空時，底下是 hd.js 的立體畫面
window.__H=()=>H;
function mapTop(o){
 const t=G.t,d=cx;d.setTransform(1,0,0,1,0,0);if(o){d.imageSmoothingEnabled=false;d.drawImage(lo,0,0,lo.width*PX,lo.height*PX)}else d.clearRect(0,0,cv.width,cv.height);d.setTransform(scale*dpr,0,0,scale*dpr,0,0);
 if(S.near&&!S.busy){const e=S.near.e,[px,py]=o?[e.x*T-o[0],e.y*T-o[1]-(e.tall||(e.look?64:42))]:HD.at(e.x,e.y,e.kind==='door'||e.kind==='organ'?4.1:e.kind==='tree'?6:e.look==='tick'?2.3:e.look?2.6:2.1),x=px,y=py+Math.sin(t*5)*2;d.fillStyle='#5a3322';d.beginPath();d.roundRect(x-14,y-22,28,22,7);d.fill();d.beginPath();d.moveTo(x-5,y-1);d.lineTo(x+5,y-1);d.lineTo(x,y+6);d.fill();d.fillStyle='#fbf0d4';d.beginPath();d.roundRect(x-12,y-20,24,18,5);d.fill();Art.note(d,x-3,y-7,6,'#a4303a',1)}
 if(G.flash>0){d.fillStyle=`rgba(255,246,220,${G.flash*.8})`;d.fillRect(0,0,W,H)}if(G.fade>0){d.fillStyle=`rgba(10,8,28,${G.fade})`;d.fillRect(0,0,W,H)}
 const f=!o?'none':`saturate(${S.sat.toFixed(2)}) brightness(${(.86+.14*Math.min(1,S.sat)).toFixed(2)})`;if(cv.style.filter!==f)cv.style.filter=f;
 if(G.seq)drawScore();if(!$('app').classList.contains('map'))keys();
 if(!!G.card!==S.tk){S.tk=!!G.card;$('mhud').classList.toggle('talk',S.tk)}
 const lab=G.card?(G.card.adv?'繼續':''):S.near?(S.near.e.verb||(S.near.e.look?'對話':'調查')):'';if(lab!==S.lab){S.lab=lab;$('act').firstChild.textContent=lab||'　';$('act').classList.toggle('on',!!lab)}
}
const LEAF={'':['#2f6a3e','#4a9150','#7abf62'],pink:['#a85a7a','#e08aa8','#ffc8d8'],lime:['#4a7a2e','#7ab03e','#b8dc62'],grey:['#3a3a68','#5a5a90','#8a8ac0']};
const leafy=(c,v,lf)=>{const Lf=LEAF[lf||''];c.fillStyle='#7a4a2c';c.fillRect(-5,-34,10,36);const R=rng(40+v);for(const[cl,k]of[[Lf[0],1],[Lf[1],.82],[Lf[2],.5]])for(let i=0;i<14;i++){const a=R()*TAU,r=R()*28*k;c.fillStyle=cl;c.beginPath();c.arc(Math.cos(a)*r-(1-k)*9,-62+Math.sin(a)*r*.8-(1-k)*12,11*k+3,0,TAU);c.fill()}};

/* ---------- 操作：左側搖桿、右側調查鍵，也能用鍵盤 ---------- */
function mhud(){const on=G.m==='map'&&$('app').classList.contains('map');$('mhud').classList.toggle('on',on);if(!on||!S.map)return;const g=goal();$('goal').textContent=g;$('goal').hidden=!g;const s=S.map.song;$('prog').hidden=!s;if(s)$('prog').innerHTML=`<small>${SONGS[s].name}</small><b>${pct(s)}%</b><span class="bar"><i style="width:${pct(s)}%"></i><u style="left:60%"></u><u style="left:80%"></u></span>`}
{const pad=$('stick'),knob=pad.firstChild;let id=null,bx=0,by=0;
 const mv=e=>{const dx=clamp((e.clientX-bx)/46,-1,1),dy=clamp((e.clientY-by)/46,-1,1);S.stick={dx,dy};knob.style.transform=`translate(${dx*30}px,${dy*30}px)`};
 const up=e=>{if(e.pointerId!==id)return;id=null;S.stick=null;knob.style.transform=''};
 pad.addEventListener('pointerdown',e=>{e.preventDefault();Snd.wake();id=e.pointerId;const r=pad.getBoundingClientRect();bx=r.left+r.width/2;by=r.top+r.height/2;try{pad.setPointerCapture(id)}catch(_){}mv(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,up);
 // 在畫面上拖曳也能走；輕點一下等於調查
 let cid=null,sx0,sy0,st;cv.addEventListener('pointerdown',e=>{if(G.m!=='map')return;e.preventDefault();cid=e.pointerId;sx0=e.clientX;sy0=e.clientY;st=G.t;try{cv.setPointerCapture(cid)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==cid)return;const dx=e.clientX-sx0,dy=e.clientY-sy0;if(Math.hypot(dx,dy)>12)S.stick={dx:clamp(dx/50,-1,1),dy:clamp(dy/50,-1,1)}});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId!==cid)return;cid=null;const tap=!S.stick&&G.t-st<.4;S.stick=null;if(tap&&n==='pointerup')act()});
 $('act').addEventListener('pointerdown',e=>{e.preventDefault();act()});for(const q of[pad,$('act')]){q.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});q.addEventListener('contextmenu',e=>e.preventDefault())}
 $('mmenu').onclick=()=>{Snd.wake();if(!S.busy)sheet('book')};
 const K={arrowleft:'l',arrowright:'r',arrowup:'u',arrowdown:'d',a:'l',d:'r',w:'u',s:'d'};
 addEventListener('keydown',e=>{if(G.m!=='map'||G.seq||$('sheet').open)return;const k=e.key.toLowerCase();if(K[k]){S.keys[K[k]]=1;e.preventDefault()}else if((k==='z'||k==='enter'||k===' ')&&!e.repeat){e.preventDefault();act()}else if(k==='x'||k==='escape'){if(!S.busy)sheet('book')}else if(G.card&&G.card.pick&&/[1-3]/.test(k))document.querySelectorAll('[data-o]')[k-1]?.click()});
 addEventListener('keyup',e=>{const q=K[e.key.toLowerCase()];if(q)S.keys[q]=0});}

/* ---------- 樂譜冊 ---------- */
function bookHTML(){
 return `<p class="goalbig"><b>目前目標</b>　${goal()||'自由探索'}</p><button onclick="document.getElementById('sheet').close();RPG.open('gear')">紙娃娃 · 三槽樂譜與技能（開場能量加成 ${sideBonus()}）</button><h3>樂譜</h3>`+Object.keys(SCORE).filter(s=>s!=='own'&&(fragN(s)||S.map.song===s)).map(s=>`<div class="sc"><h4>《${SONGS[s].name}》<small>${SONGS[s].by}，${SONGS[s].year}</small></h4><div class="bar bigbar"><i style="width:${pct(s)}%"></i><u style="left:60%"></u><u style="left:80%"></u></div><p class="n">收集率 ${pct(s)}%。60% 可以嘗試喚醒作曲家，80% 起喚醒更容易，100% 絕招加強。戰鬥準確率越高，掉落的碎片越多。</p><div class="cells">${SCORE[s].map((_,i)=>`<button data-part="${s},${i}" ${(S.frag[s]||[]).includes(i)?'':'disabled'} aria-label="第 ${i+1} 片"><canvas width="260" height="96"></canvas></button>`).join('')}</div><button class="big" data-all="${s}">試奏目前的樂譜</button></div>`).join('')+
 `<h3>夥伴</h3><div class="ppl">${['hero',...S.party].map(f=>`<article><canvas data-p="${f}" width="180" height="200"></canvas><div><h4>${FORMS[f].full||FORMS[f].name}</h4>${f==='hero'?`<p>琴藝 ${S.lv} 級，開戰時旋律能量 ${startMp()}%</p><p>再 ${S.lv*40-S.exp} 點經驗升級</p>`:`<small>${FORMS[f].life}</small><p>專長：${FORMS[f].perk}</p><p>絕招：${FORMS[f].ultName}</p>`}</div></article>`).join('')}</div>
 <h3>選項</h3><div class="col row"><button data-a="diff">難度：${DIFF.n[sv.diff]}</button><button data-a="gfx">地圖畫面：${HD.fail?'輕量（此裝置不支援精緻）':sv.gfx===0?'輕量':'精緻'}</button><button data-a="ctl2">戰鬥操作：${JP?'簡譜按鈕':'鋼琴鍵'}</button><button data-a="snd2">聲音：${Snd.on?'開':'關'}</button><button data-a="how">怎麼玩</button><button data-a="title">回到標題（自動存檔）</button></div>`}
function bookDraw(b){b.querySelectorAll('[data-part]').forEach(q=>{const[s,i]=q.dataset.part.split(','),c=q.firstChild.getContext('2d'),has=!q.disabled;Art.staff(c,4,66,252,9,has?'#8a745c':'#cbbca0',0);if(!has){c.fillStyle='#b8a888';c.font='900 34px "Noto Serif TC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('？',130,48);return}const n=SCORE[s][i];n.forEach(([m,bt],k)=>Art.head(c,30+k*(200/Math.max(1,n.length-1||1)),m>77?m-12:m,66,9,'#3a2030',bt))})}
$('shb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.part){const[s,i]=b.dataset.part.split(',');preview(b,()=>Snd.asSong(L=>L+playPart(s,+i,L)))}if(b.dataset.all){const s=b.dataset.all;preview(b,()=>Snd.asSong(t=>{for(let i=0;i<parts(s);i++)t+=(S.frag[s]||[]).includes(i)?playPart(s,i,t):SCORE[s][i].reduce((a,n)=>a+n[1],0)*60/SONGS[s].bpm*.4;return t}))}
 if(b.dataset.a==='gfx'&&!HD.fail){sv.gfx=sv.gfx===0?1:0;save();if(sv.gfx&&!HD.ok){b.textContent='載入中';HD.load().then(()=>{bake();sheet('book')})}else{bake();sheet('book')}}
 if(b.dataset.a==='ctl2'){sv.ctl=JP?'piano':'num';save();control();sheet('book')}if(b.dataset.a==='diff'){sv.diff=(sv.diff+1)%3;save();sheet('book')}if(b.dataset.a==='snd2'){Snd.on=!Snd.on;sheet('book')}if(b.dataset.a==='flee'){$('sheet').close();flee()}if(b.dataset.story){const p=PRESETS[+b.dataset.story];$('sheet').close();journey(p)}});

/* ---------- 開始 ---------- */
async function journey(preset){if(!await loadSnd())return;$('title').classList.remove('on');$('app').classList.remove('tt');G.teach=false;G.bt=null;G.lv=0;S.busy=0;S.teach=!!preset;const d=preset?preset.make():sload();Object.assign(S,{flags:{},frag:{},party:[],lv:1,exp:0},d?{flags:d.flags,frag:d.frag,party:d.party,lv:d.lv,exp:d.exp}:{});setOwn(d&&d.own);if(d)goMap(d.map,d.x,d.y,d.dir);else goMap(...NEWGAME)}
$('go').onclick=()=>journey();
$('bnew').onclick=async()=>{const b=$('bnew');if(b.dataset.sure){try{localStorage.removeItem(SSAVE)}catch(e){}b.dataset.sure='';titleText();journey()}else{b.dataset.sure=1;b.textContent='確定重來？';DeckTime.after(()=>{b.dataset.sure='';titleText()},3500)}};
$('blv').onclick=()=>{$('lvs').hidden=!$('lvs').hidden};
function titleText(){const d=sload();$('go').textContent=d?'繼續旅程':'開始旅程';$('bnew').hidden=!d;$('bnew').textContent='重新開始'}

/* 玩家自己寫的旋律：終章的絕招 */
function setOwn(a){S.own=a&&a.length?a:null;if(S.own){SONGS.own={name:'小奏的旋律',by:'小奏',year:'未來',beat:4,bpm:104,notes:S.own.map((m,i)=>[m,i===S.own.length-1?2:1]),ch:{0:'C',4:'F',6:'G'},tail:[],tch:{}};SCORE.own=[];SCCH.own=[];const n=SONGS.own.notes;for(let r=0;r<2;r++)for(let i=0;i<n.length;i+=4){SCORE.own.push(n.slice(i,i+4));SCCH.own.push(['C','F','Am','G'][(r*2+i/4)%4])}Object.assign(FORMS.hero,{ult:'own',ultName:'未來之歌',ultText:'親手寫下的旋律，推進全體樂句'})}else{delete SONGS.own;delete SCORE.own;FORMS.hero.ult=null}}
const compose=n=>new Promise(r=>{const a=[];layout(false);const show=()=>{card({cls:'lesson',t:'寫下你的旋律',b:()=>`<p>這首歌還沒有人聽過。彈 ${n} 個音，它就是你的。</p><p>已經寫了 <b>${a.length}</b> / ${n} 個音。</p>`,go:a.length>=n?'':'用琴鍵寫，什麼音都可以',staff:a.length?[...a]:null,skip:a.length?'重寫':'',onskip(){a.length=0;show()},key(m){if(a.length>=n)return;a.push(m);show();if(a.length>=n){$('cskip').hidden=true;const me=G.card;setAfter(.8,()=>{let t=0;a.forEach((m,i)=>setAfter(t+=.38,()=>{Snd.play('pno',m,{v:.8,d:.6,rev:.5});Snd.play('cel',m+12,{v:.5,d:.6,rev:.6});G.glow[m]=.9}));setAfter(t+1,async()=>{if(G.card===me){G.card=null;$('card').className=''}layout(true);const i=await choose('tick','這就是你的旋律嗎？','就是它','我想再寫一次');if(i){a.length=0;layout(false);show()}else r(a)})})}}})};show()});
