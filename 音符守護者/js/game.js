'use strict';
const $=i=>document.getElementById(i), pick=a=>a[Math.floor(Math.random()*a.length)];
const cv=$('cv'),cx=cv.getContext('2d'),kb=$('kb'),kx=kb.getContext('2d'),sc=$('score'),sx=sc.getContext('2d');
let TS=1,W=900,H=460,gy=400,scale=1,dpr=1,KW=900,KH=200;
const lo=document.createElement('canvas'),lx=lo.getContext('2d');let PX=2,U=1;   // 低解析度畫布：放大後就是點陣畫面
const HP=12;                                     // 12 半顆 = 6 顆心
const SAVE='qinjian-1';
let sv={lv:0,forms:[],bio:{},les:[],names:1,hint:1,diff:1};
const DIFF={n:['輕鬆','普通','挑戰'],spd:[.82,1.08,1.3],nz:[1.8,1,.62],hd:[0,.8,2.5]},spdx=()=>cfg().spd*DIFF.spd[sv.diff];
try{Object.assign(sv,JSON.parse(localStorage.getItem(SAVE)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(sv))}catch(e){}};

const G={t:0,m:'title',slow:1,dist:0,en:[],shots:[],fx:[],pops:[],notes:[],frags:[],hp:HP,mp:0,combo:0,maxCombo:0,score:0,form:'hero',forms:['hero'],lv:0,pc:0,left:0,route:0,mel:0,atk:0,hurt:0,shield:0,lit:0,hist:[],down:new Map(),glow:{},shake:0,flash:0,boss:null,seq:null,card:null,wait:0,stat:{n:0,weak:0,chord:0,beat:0},snow:[],speed:0,fade:0,miss:0,jam:0,idle:0,cd:{},kills:0};
const cfg=()=>G.bt||LEVELS[G.lv];                 // G.bt：劇情中的戰鬥
window.G=G;
const hx=()=>W*.22;

/* ---------- 版面 ---------- */
function size(){
 dpr=Math.min(window.devicePixelRatio||1,2);const r=cv.getBoundingClientRect(),k=kb.getBoundingClientRect();if(!r.width)return;const sg=[r.width,r.height,k.width,k.height,dpr].join(),same=sg===size.sg;size.sg=sg;
 const gy0=gy,hx0=hx();
 if(!same){TS=Math.max(1,.95/Math.min(r.height/370,r.width/560));
 cv.width=r.width*dpr;cv.height=r.height*dpr;kb.width=k.width*dpr;kb.height=k.height*dpr;KW=k.width;KH=k.height;
 scale=Math.min(r.height/370,r.width/560);W=r.width/scale;H=r.height/scale;gy=H-Math.min(64,H*.15);
 PX=Math.max(1,Math.round(scale*dpr/1.3));U=scale*dpr/PX;lo.width=Math.ceil(cv.width/PX);lo.height=Math.ceil(cv.height/PX);
  // 地面高度或寬度變了：場上的東西跟著地面與主角一起移動
  const dy=gy-gy0,dx=hx()-hx0;if(size.on&&(dy||dx)){for(const o of [...G.en,...G.shots,...G.frags,...G.fx,...G.pops,...G.notes,G.boss].filter(Boolean)){o.x+=dx;o.y+=dy;if(o.gy!==undefined)o.gy=gy;if(o.ty!==undefined)o.ty+=dy}if(G.gate)G.gate.x+=dx;if(G.bridge)G.bridge.x+=dx}}
 const s=sc.getBoundingClientRect();if(s.width){sc.width=s.width*dpr;sc.height=s.height*dpr}
 buildScene();if(!same&&size.on)draw();   // 改尺寸會清空畫布，立刻補畫才不會閃
}
const sceneId=()=>cfg().id;
function buildScene(){if(G.m==='map'){bake();return}Art.build(sceneId(),U,W,gy)}
new ResizeObserver(size).observe($('stage'));
/* ---------- 操作方式：鋼琴鍵，或手機用的簡譜按鈕 ---------- */
const small=()=>Math.min(innerWidth,innerHeight)<=500&&matchMedia('(pointer:coarse)').matches;
function control(){JP=sv.ctl?sv.ctl==='num':small();$('app').classList.toggle('num',JP);$('bctl').textContent='操作：'+(JP?'簡譜按鈕':'鋼琴鍵');mod.n=0;mod.once=false;padc='';
 $('swap').firstChild.textContent=JP?'換鋼琴鍵':'換簡譜';$('swap').setAttribute('aria-label',JP?'換成鋼琴鍵':'換成簡譜按鈕');
 if(G.card)cardText(G.card);if(G.seq&&typeof G.seq.help==='function')$('scoreh').textContent=G.seq.help();size()}
// 隨時可換：放開所有按住的鍵、清掉彈到一半的指法，敵人停半秒讓手移過去
function swap(){sv.ctl=JP?'piano':'num';save();G.down.clear();for(const n of G.hist)if(n.st==='pend')n.st='ok';G.hist.length=0;G.glow={};G.hold=.7;control()}
const mod={n:0,once:false,t:0,used:false},pads=[...document.querySelectorAll('.pad [data-m]')],mods=[...document.querySelectorAll('.pad .ac')];
for(const b of pads){b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.wake();let m=+b.dataset.m;if(mod.n>0||mod.once){const x=m+(FLAT?-1:1);if(!isW(x))m=x;mod.used=true;mod.once=false}G.down.set(e.pointerId,m);press(m)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,e=>G.down.delete(e.pointerId))}
for(const b of mods){b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.wake();try{b.setPointerCapture(e.pointerId)}catch(_){}mod.n++;mod.t=G.t;mod.used=false});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>{if(!mod.n)return;mod.n--;if(!mod.used&&G.t-mod.t<.35)mod.once=!mod.once})}
for(const p of document.querySelectorAll('.pad')){p.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});p.addEventListener('contextmenu',e=>e.preventDefault())}
const sofaK=m=>{const o=jp(m);return{b:o.ac?(FLAT?m+1:m-1):m,ac:!!o.ac}};let padc='';
function padDraw(hint){const h=new Set(),g=new Set();let ac=false;for(const m of hint){const k=sofaK(m);h.add(k.b);ac=ac||k.ac}for(const m of G.down.values())g.add(sofaK(m).b);for(const m in G.glow)if(G.glow[m]>.55)g.add(sofaK(+m).b);const on=mod.n>0||mod.once,bp=G.m==='play'&&Snd.beatPhase(),bt=bp&&bp.ph<.18,s=[...h,'|',...g,ac,on,FLAT,bt,G.jam>0].join();if(s===padc)return;padc=s;
 for(const b of pads){b.classList.toggle('hint',h.has(+b.dataset.m));b.classList.toggle('on',g.has(+b.dataset.m))}for(const b of mods){b.firstChild.textContent=FLAT?'♭':'♯';b.classList.toggle('hint',ac&&!on);b.classList.toggle('on',on)}$('app').classList.toggle('bt',!!bt);$('app').classList.toggle('jam',G.jam>0)}

/* ---------- 琴鍵 ---------- */
const kw=()=>KW/WHITE.length;
const blackX=m=>{const i=WHITE.findIndex(w=>w>m);return i*kw()};
function keyAt(x,y){if(y<KH*.56)for(const m of BLACK)if(Math.abs(x-blackX(m))<kw()*.3)return m;return WHITE[clamp(Math.floor(x/kw()),0,WHITE.length-1)]}
function kpos(e){const r=kb.getBoundingClientRect();return keyAt(e.clientX-r.left,e.clientY-r.top)}
kb.addEventListener('pointerdown',e=>{e.preventDefault();Snd.wake();try{kb.setPointerCapture(e.pointerId)}catch(_){}const m=kpos(e);G.down.set(e.pointerId,m);press(m)});
kb.addEventListener('pointermove',e=>{if(!G.down.has(e.pointerId))return;const m=kpos(e);if(m!==G.down.get(e.pointerId)){G.down.set(e.pointerId,m);if(isW(m))press(m,1)}});
for(const n of['pointerup','pointercancel'])kb.addEventListener(n,e=>{G.down.delete(e.pointerId);Snd.wake()});
kb.addEventListener('contextmenu',e=>e.preventDefault());kb.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
const PC={a:60,s:62,d:64,f:65,g:67,h:69,j:71,k:72,l:74,';':76,w:61,e:63,t:66,y:68,u:70,o:73,p:75};
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k===' '){e.preventDefault();ult();return}if(k==='escape'){pause();return}const m=PC[k];if(m&&!$('sheet').open&&!(G.m==='map'&&!G.seq)){Snd.wake();G.down.set(k,m);press(m)}});
addEventListener('keyup',e=>G.down.delete(e.key.toLowerCase()));

/* ---------- 彈奏：發聲、辨識指法、轉成招式 ---------- */
function press(m,slide){if(RPG.lock())return;
 const t=G.t;
 if(slide||G.jam>0){RPG.note(m,slide?.24:.32)||Snd.key(m,null,slide?.24:.32);G.glow[m]=.5;if(G.rest&&G.rest.t>0)restHit();if(slide&&G.m==='play'&&!G.card&&!G.seq){G.sl=(G.sl||0)+1;if(G.sl===8)toast('滑過琴鍵只有聲音，不會攻擊。看準音符，一鍵一鍵彈。')}return}
 RPG.note(m)||Snd.key(m,FORMS[G.form].inst);G.glow[m]=1;G.lit=clamp(Math.round((m-60)/3),0,5);G.atk=.28;G.playedAt=G.t;
 const last=G.hist[G.hist.length-1],n={m,t,st:''};G.hist.push(n);if(G.hist.length>12)G.hist.shift();
 const ev=read(m,t,last);ev.n=n;
 if(G.card){G.card.key&&G.card.key(m,ev);return}
 if(G.seq){seqNote(m,last);return}
 if(G.m!=='play')return;
 if(G.rest&&G.rest.t>0){restHit();return}
 G.stat.n++;fight(m,ev);
}
const RN={1:'C♯',3:'E♭',6:'F♯',8:'A♭',10:'B♭'};
function triadOf(ms){const pc=[...new Set(ms.map(m=>m%12))];if(pc.length!==3)return null;for(const r of pc){const s=pc.map(p=>(p-r+12)%12).sort((a,b)=>a-b).join(),n=ABC[r]||RN[r];if(s==='0,4,7')return{r,q:'major',name:n+' 大三和弦'};if(s==='0,3,7')return{r,q:'minor',name:n+' 小三和弦'};if(s==='0,3,6')return{r,q:'dim',name:n+' 減三和弦'}}return null}
const rollOK=()=>G.card?/triad|minor/.test(G.card.need||''):foes().some(e=>e.sh&&e.x<W);
function read(m,t,last){
 const h=G.hist,ev={m};
 const roll=JP&&rollOK(),cw=roll?.75:.17,now=h.filter(n=>t-n.t<cw&&!n.used).slice(roll?-3:0);
 if(now.length===3){const tr=triadOf(now.map(n=>n.m));if(tr){ev.triad=tr;ev.use=now;now.forEach(n=>n.used=1);return ev}}
 if(last&&!isW(last.m)&&isW(m)&&t-last.t<.9&&Math.abs(m-last.m)===1){ev.resolve=1;ev.use=[last]}
 if(last&&t-last.t<.55&&t-last.t>.04&&last.m!==m&&Math.abs(m-last.m)<=5)ev.part=1;
 let n=1,dir=0;for(let i=h.length-1;i>0;i--){const a=h[i],b=h[i-1];if(!isW(b.m)||!isW(a.m)||a.t-b.t>.55||a.t-b.t<.06)break;const d=stepOf(a.m)-stepOf(b.m);if(Math.abs(d)!==1||(n>1&&d!==dir))break;dir=d;n++}
 if(n>=4&&n%4===0){ev.scale=n;ev.dir=dir;ev.use=h.slice(-4)}
 const l5=h.slice(-5);if(l5.length===5&&l5.every((q,i)=>!i||q.t-l5[i-1].t<.42)&&l5[0].m===l5[2].m&&l5[2].m===l5[4].m&&l5[1].m===l5[3].m&&Math.abs(l5[0].m-l5[1].m)<=2&&l5[0].m!==l5[1].m){ev.trill=1;ev.use=l5}
 const l3=h.slice(-3);if(l3.length===3&&l3.every((q,i)=>!i||(q.t-l3[i-1].t<.6&&q.t-l3[i-1].t>.07))&&!l3.some(q=>q.used)){const a=l3[1].m-l3[0].m,b=l3[2].m-l3[1].m;if(a*b>0){const tr=triadOf(l3.map(q=>q.m));if(tr){ev.arp=tr;ev.use=l3}}}
 return ev;
}
function onBeat(w=.075,whole){const b=Snd.beatPhase();if(!b)return true;const d=(whole?Math.min(b.ph,1-b.ph):Math.min(b.ph,Math.abs(b.ph-.5),1-b.ph))*b.sp;return d<w}
const mid=e=>e.y-(e.k==='boss'?80:e.k==='golem'?50:e.air?18:32);
const foes=()=>G.en.concat(G.boss&&!G.boss.gone&&!G.boss.fin?[G.boss]:[]).filter(e=>!e.dead&&!e.done);
function focus(){let b=null;for(const e of foes())if(e.x<W+6&&(!b||(e.i>0)-(b.i>0)>0||((e.i>0)===(b.i>0)&&e.x<b.x)))b=e;return b}
const ready=(k,s)=>{if((G.cd[k]||0)>G.t)return false;G.cd[k]=G.t+s;return true};
const excuse=l=>{for(const n of l){if(n.st==='miss')G.miss=Math.max(0,G.miss-1);n.st='ok'}};
function fight(m,ev){
 const f=G.form,all=foes(),front=all.filter(e=>e.x<hx()+460);
 // 前一個音沒有接成指法，就立刻判定
 if(!ev.part&&!ev.triad&&!ev.resolve&&!(JP&&rollOK()))for(const n of G.hist)if(n.st==='pend'&&G.t-n.t>.17)miss(n);
 if(ev.triad){
  const T=ev.triad,sh=front.filter(e=>e.sh),okk=sh.filter(e=>e.any||f==='handel'||(CHQ[e.ch][0]===T.r&&CHQ[e.ch][1]===T.q));excuse(ev.use);say3(T.name,T.q==='minor'?'#cfe8ff':'#ffe9a0');Snd.chord({0:'C',7:'G',5:'F',9:'Am',4:'Em',2:'Dm',10:'Bb'}[T.r]||'G',.45,.7);
  if(okk.length){G.stat.chord++;good();gain(8);ring(hx()+30,gy-34,T.q==='minor'?'#9fdcff':'#ffd97a',340);G.shake=6;for(const e of okk){e.sh=0;e.i=0;Snd.fx('break');burst(e.x-14,mid(e),'#ffd98a',20);pop(e,'破盾！','#ffe08a');if(T.q==='minor')e.slow=4;if(e.k!=='boss')e.x+=26}}
  else if(sh.length){pop(sh[0],'要彈 '+CHN[sh[0].ch],'#ffb0a0');addMiss()}
  else if(front.length&&ready('triad',4)){ring(hx()+30,gy-34,'#ffd97a',260);adv(front.sort((a,b)=>a.x-b.x)[0],1)}
  return}
 if(ev.trill&&ready('trill',7)){excuse(ev.use);say3('顫音護盾',FORMS[f].col);G.shield=3.2;return}
 if(ev.arp&&all.some(e=>e.air&&!e.sh)&&ready('arp',5)){excuse(ev.use);say3('分解和弦','#e0d4ff');for(const e of all)if(e.air&&e.x<W)adv(e,1);for(let i=0;i<16;i++)G.fx.push({k:'p',x:hx()+30+i*26,y:gy-50-i*9-Math.random()*40,vx:60,vy:-60,t:.9,c:pick(['#c6b4ff','#fff','#8fe3ff']),r:3});return}
 if(ev.scale&&front.some(e=>!e.sh)&&ready('scale',6)){excuse(ev.use);G.fx.push({k:'dash',x:hx(),y:gy-(ev.dir>0?60:40),t:.3,w:W-hx(),c:FORMS[f].col});say3(ev.dir>0?'上行音階':'下行音階','#d4f8e0');for(const e of front)adv(e,1);return}
 // 單音：必須是某個目標「現在需要的音」
 let best=null;
 for(const o of G.shots)if(!o.trap&&o.m===m&&o.x<hx()+330&&(!best||o.x<best.x))best=o;
 const e0=all.filter(e=>!e.sh&&e.seq[e.i]===m&&e.x<W+10).sort((a,b)=>(b.i>0)-(a.i>0)||a.x-b.x)[0];if(!best&&e0)best=e0;
 if(!best)for(const o of G.frags)if(o.m===m&&o.x<W&&o.x>hx()-20)best=o;
 if(!best){ev.n.st='pend';const q=focus();if(q&&q.fk&&q.fk[q.i]===m)ev.n.fake=1;return}
 if(best.beat&&!onBeat(.14,1)){pop(best,'踩準拍子','#ffb0a0');G.miss=Math.min(4.9,G.miss+.4);ev.n.st='ok';return}
 ev.n.st='ok';if(ev.resolve){excuse(ev.use);if(best.seq&&best.seq.length>1)say3('緊張 → 解決','#ffd0dc')}
 const beat=onBeat();if(beat){G.stat.beat++;gain(1.5);G.pops.push({x:hx()+4,y:gy-92,s:'合拍',c:'#ffe9a8',t:.5,z:12})}
 good();const p={x:hx()+30,y:gy-32,o:best,t:0,m,c:RPG.inst()?Isles.colors[RPG.gear()[0]]:'#ffe48a',weapon:RPG.inst()?RPG.gear()[0]:null,weak:1};G.notes.push(p);G.stat.weak++;if(!RPG.inst())Snd.play('cel',m+12,{v:.4,d:1,rev:.6});
 if(best.shot){best.hitBy=1;gain(3);return}if(best.frag)return;
 let k=1+(ev.resolve?1:0)+(f==='mendelssohn'&&beat?1:0);k=RPG.strike(best,k,beat);best.i+=k;if(f==='beethoven'&&best.seq.length>1&&best.i===best.seq.length-1)best.i++;
 p.k=k;if(best.i>=best.seq.length){best.done=1;p.fin=1}gain(4);
}
function good(){rec(1);G.idle=0;G.combo++;G.comboT=6;G.maxCombo=Math.max(G.maxCombo,G.combo);G.miss=Math.max(0,G.miss-.5);G.score+=10+Math.min(40,G.combo)}
function addMiss(){if(G.pure>0)return;rec(0);G.miss++;G.combo=0;G.stat.miss=(G.stat.miss||0)+1;if(G.miss>=5)jam()}
function miss(n){n.st='miss';
 const tr=G.shots.find(s=>s.trap&&!s.dead&&s.m===n.m&&s.x<W);if(tr){tr.dead=1;burst(tr.x,tr.y,'#c890ff',18);pop({x:tr.x,y:tr.y,k:''},'踩到雜音','#e0b0ff');hurt(1)}else if(n.fake){pop({x:hx()+60,y:gy-40,k:''},'那是雜音','#e0b0ff');G.miss+=.6}
 G.pops.push({x:hx()-6,y:gy-96,s:'走音',c:'#ffb0a0',t:.6,z:14});
 if(cfg().strict&&G.form!=='bach'){const e=foes().filter(e=>e.i>0).sort((a,b)=>a.x-b.x)[0];if(e){e.i=0;pop(e,'樂句中斷','#ffb0a0')}}addMiss()}
function jam(){G.jams=G.t-(G.jt||-99)<14?Math.min(4,(G.jams||1)+1):1;G.jt=G.t;G.miss=0;G.jam=1.7;G.mp=Math.max(0,G.mp-25);G.hist.length=0;Snd.fx('jam');say3('音準大亂','#ff9a9a');G.hurt=0;hurt(G.jams,1);if(G.jams===2)toast('亂彈會越傷越重。先看敵人頭上的音，再彈一個就好')}
function adv(e,n){if(e.dead||e.done||e.sh)return;e.i+=RPG.strength(n);e.hit=.12;gain(3);burst(e.x,mid(e),'#ffe9b0',8);if(e.i>=e.seq.length){e.done=1;round(e)}}
function land(p){const o=p.o;if(!o)return;if(o.frag){if(!o.got)takeFrag(o);return}if(o.shot){if(!o.dead){o.dead=1;burst(o.x,o.y,'#ff9ab0',8)}return}
 if(o.dead||o.gone)return;if(p.weapon!=null)G.fx.push({k:'musicHit',weapon:p.weapon,x:o.x,y:mid(o),T:.44,t:.44});o.hit=.12;burst(o.x,mid(o),'#ffe48a',p.fin?16:7);if(!o.air&&o.k!=='boss'&&o.k!=='golem')o.x+=7;if(p.fin)round(o)}
// 一段樂句彈完
function round(e){
 G.score+=60*e.seq.length;gain(4);
 if(e.k==='boss'){bossDmg(e,6+e.seq.length*1.6);if(!e.fin)bossPhrase(e);return}
 if(e.k==='golem'&&--e.lives>0){e.done=0;e.i=0;e.seq=phrase(e.len);e.fk=fakes(e.seq);if(e.ch0||e.lives===1){e.sh=1;e.ch=pick(Object.keys(CHQ).filter(k=>/hark|grace/.test(cfg().song)||k!=='Bb'));e.any=!e.ch0}pop(e,'下一段旋律','#ffe08a');e.x+=40;G.shake=5;return}
 e.dead=1;G.kills++;if(G.form==='gruber'&&G.kills%5===0)heal(1);for(let i=0;i<16;i++)G.fx.push({k:'n',x:e.x+(Math.random()-.5)*30,y:mid(e),vx:(Math.random()-.3)*120,vy:-60-Math.random()*120,t:.9+Math.random()*.4,c:pick(['#ffe9a8','#fff','#bfe0ff','#ffc8c8']),r:5+Math.random()*4})}
/* 休止符：此時彈奏會受傷 */
function startRest(){if(G.m!=='play')return;if(G.seq||G.card||G.gate||G.jam>0){setAfter(1,startRest);return}G.rest={t:-1.2,d:cfg().id==='cathedral'?2.6:2.1};Snd.play('tim',36,{v:.8,d:.8});say3('休止符！停手','#ffffff')}
function restHit(){G.rest=null;pop({x:W*.5,y:gy-60,k:''},'打破了寧靜','#ff9a9a');G.hurt=0;hurt(2,1)}
const accR=()=>{const r=G.rec||[];return r.length<5?.86:r.reduce((a,b)=>a+b,0)/r.length};
const mulR=()=>{const a=accR();return a>=.95?1.5:a>=.85?1.1:a>=.7?.65:.3};
const rec=v=>{(G.rec=G.rec||[]).push(v);if(G.rec.length>16)G.rec.shift()};
const gain=n=>{G.mp=Math.min(200,G.mp+n*.82*mulR())};   // 100 可放樂句絕招，200 可演奏整份樂譜
function heal(n){if(G.hp<HP){G.hp=Math.min(HP,G.hp+n);Snd.fx('heal');for(let i=0;i<10;i++)G.fx.push({k:'p',x:hx()+(Math.random()-.5)*40,y:gy-20-Math.random()*60,vx:0,vy:-50,t:.8,c:'#ffb3c0',r:3})}}
function hurt(n,force){if(G.hurt>0||G.m!=='play')return;if(G.shield>0&&!force){Snd.play('cel',88,{v:.6,d:.6,rev:.5});return}if(!(G.teach&&sv.god))G.hp-=RPG.damage(n);G.hurt=1.3;if(G.form==='newton')gain(12);else G.combo=0;G.shake=9;Snd.fx('hurt');burst(hx(),gy-45,'#ff7a8c',12);if(G.hp<=0){if(G.revive){G.revive=0;G.hp=HP;G.flash=1;G.hurt=3;Snd.fx('morph');say3('我曾失喪，今被尋回','#d8ffe4')}else die()}}
const burst=(x,y,c,n)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=40+Math.random()*150;G.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.35+Math.random()*.35,c,r:1.5+Math.random()*2.5})}};
const ring=(x,y,c,r)=>G.fx.push({k:'r',x,y,t:.55,T:.55,c,r});
const pop=(e,s,c)=>{if(s)G.pops.push({x:e.x,y:mid(e)-46,s,c,t:.9,z:15})};
const say3=(s,c)=>{G.pops=G.pops.filter(p=>!p.big);G.pops.push({x:hx()+70,y:gy-150,s,c,t:1.1,z:24,big:1})};

/* ---------- 樂句：絕招、樂譜門、魔王對奏、終曲 ---------- */
function ult(){if(RPG.lock())return;
 if(G.m!=='play'||G.card||G.seq)return;const L=G.forms.filter(f=>FORMS[f].ult);if(!L.length){toast('喚醒一位作曲家，就能使出絕招');return}if(G.mp<100){toast('旋律還沒蓄滿。彈得越準，集氣越快');return}
 const full=f=>{const s=FORMS[f].ult;return !G.bt||pct(s)>=60},O=[];for(const f of L.sort((a,b)=>(b===G.form)-(a===G.form))){if(G.mp>=200&&full(f))O.push([f,2]);O.push([f,1])}
 card({cls:'quiz ultm',t:'選擇絕招',b:`<div class="opts">${O.map(([f,k],i)=>`<button data-o="${i}" class="${k>1?'f':''}"><b>${k>1?'完整演奏　《'+SONGS[FORMS[f].ult].name+'》':FORMS[f].ultName}</b><small>${FORMS[f].name}　${k>1?FULLTEXT[f]:FORMS[f].ultText}</small></button>`).join('')}</div>`,go:G.mp>=200?'能量全滿，可以演奏整份樂譜':'能量再滿一倍，可以演奏整份樂譜',skip:'取消',pick(i){G.card=null;$('card').className='';doUlt(...O[i])}});
}
const FULLTEXT={gruber:'全體冰凍 15 秒，生命全滿',handel:'破除所有護盾，威力加倍',mendelssohn:'20 秒護盾與高速集氣',bach:'20 秒內沒有走音與雜音',beethoven:'對魔王造成最大傷害',newton:'生命全滿，倒下時可以再站起來一次',hero:'自己寫的旋律，威力最強'};
function doUlt(f,k){
 G.form=f;hud(1);G.mp-=k*100;const s=FORMS[f].ult,F=FORMS[f];if(k<2){startSeq('ult',s,F.ultName,{tier:1});return}
 const have=G.bt&&s!=='own'?SCORE[s].map((_,i)=>i).filter(i=>S.frag[s].includes(i)):SCORE[s].map((_,i)=>i),notes=[],ch={};for(const i of have){ch[notes.length]=SCCH[s][i]||'C';notes.push(...SCORE[s][i].filter(n=>n[0]<=76))}
 startSeq('ult',s,'完整演奏　'+SONGS[s].name,{tier:2,notes,ch,flat:!!SONGS[s].flat,limit:35+notes.length*1.5,help:()=>`共 ${notes.length} 個音，彈完整份樂譜`});
}
function startSeq(kind,song,title,o={}){
 const S=SONGS[song],notes=o.notes||S.notes;G.jam=0;G.rest=null;G.seq=Object.assign({kind,song,title,notes,ch:o.notes?{}:S.ch,i:0,ts:[],err:0,bad3:0,t0:G.t,demo:kind==='echo'?0:-1,dt:G.t+.6,limit:kind==='ult'?24:kind==='echo'?16:1e9,again:()=>startSeq(kind,song,title,o)},o);
 FLAT=o.flat!==undefined?o.flat:o.notes&&kind!=='echo'?false:!!S.flat;
 $('scorebox').classList.add('on');$('stage').classList.add('sq');size();$('scoret').textContent=title;if(!$('toast').querySelector('b').textContent)$('toast').classList.remove('on');Snd.duck=kind==='ult'?.35:.15;
 $('scoreh').textContent=o.help?o.help():(kind==='echo'?'先聽，再彈一次。錯三個音就輸了這回合':kind==='gate'?`準確率要到 ${cfg().pass*100}% 門才會開`:'依序彈出旋律，節奏越準威力越強');
}
function seqNote(m,last){
 const q=G.seq;if(!q||q.end||q.demo>=0)return;const n=q.notes[q.i],mash=last&&G.t-last.t<.07;
 if(m===n[0]&&!mash){if(q.hint){$('scoreh').textContent=q.hint;q.hint=''}q.bad3=0;q.ts.push(G.t);if(q.ch[q.i])Snd.chord(q.ch[q.i],.42+.3*q.i/q.notes.length,1.8);q.i++;q.ok=G.t;
  G.fx.push({k:'n',x:hx()+40,y:gy-60,vx:120+Math.random()*120,vy:-120,t:1,c:FORMS[G.form].col,r:9});
  if(G.bridge)G.bridge.lit=q.i;
  if(q.i>=q.notes.length){q.end=G.t;setAfter(.55,()=>endSeq(true))}
 }else{q.err++;q.bad=G.t;
 if(!q.hint)q.hint=$('scoreh').textContent;
 $('scoreh').textContent=mash?'太接近了。先放開，再彈下一個音。':(m<n[0]?'偏低，往高音找':'偏高，往低音找')+(q.bad3>0?' · 相差 '+Math.abs(m-n[0])+' 個半音':'');
 if(++q.bad3>=3&&q.i>0){q.bad3=0;q.i=Math.max(0,q.i-2);q.ts.length=Math.min(q.ts.length,q.i);if(G.bridge)G.bridge.lit=q.i;$('scoreh').textContent='連錯三次，倒退兩個音'}if(q.kind==='echo'&&q.err>=3)endSeq(false)}
}
function rhythm(q){const r=[];for(let i=0;i<q.ts.length-1;i++)r.push((q.ts[i+1]-q.ts[i])/q.notes[i][1]);if(r.length<2)return .5;const med=[...r].sort((a,b)=>a-b)[r.length>>1];return r.reduce((s,x)=>s+Math.max(0,1-Math.abs(x/med-1)/.7),0)/r.length}
function endSeq(ok){
 const q=G.seq;if(!q)return;G.seq=null;FLAT=!!SONGS[cfg().song].flat;$('scorebox').classList.remove('on');$('stage').classList.remove('sq');Snd.duck=1;G.hist.length=0;
 const rh=rhythm(q),acc=q.notes.length/(q.notes.length+q.err);
 if(q.kind==='gate'||q.kind==='bridge'||q.kind==='final'){if(q.kind!=='final'&&acc<(G.passOv||cfg().pass)){toast(`準確率 ${Math.round(acc*100)}%，還差一點。看著樂譜，慢慢來就好`,'再彈一次',4);if(G.bridge)G.bridge.lit=0;q.again();return}q.done(rh,acc);return}
 if(q.kind==='echo'){const b=G.boss;if(ok){say3('對奏成功','#ffe48a');bossDmg(b,9);b.stun=4;b.hit=.4;burst(b.x,mid(b),'#ffe48a',40);heal(1);G.score+=400}else{say3('換他搶拍了','#ff9ab0');G.hurt=0;hurt(2,1)}return}
 const part=q.i/q.notes.length,f=G.form,pw=Math.max(ok?1:0,Math.round((1+acc*acc*1.6+rh*1.6)*part*(sv.hint?1:1.3)))+(ok&&f==='handel'?1:0)+(ok&&G.bt&&pct(q.song)>=100?1:0)+(q.tier>1&&ok?5:0),big=q.tier>1&&ok;
 if(ok){toast(`節奏 ${Math.round(rh*100)}%　準確 ${Math.round(acc*100)}%　推進 ${pw} 個音`);Snd.chord('C',.8,2.4);Snd.fx('bell')}else toast('樂句沒有完成，威力減弱了');
 G.shake=ok?14:4;G.flash=ok?1:.3;G.fx.push({k:'ult',f,t:big?3.2:2,T:big?3.2:2});if(big)Snd.perform(q.song,false);
 for(const e of [...G.en]){if((f==='handel'||big)&&ok)e.sh=0;if(f==='gruber')e.slow=big?15:8;adv(e,pw)}
 if(G.boss&&!G.boss.gone&&!G.boss.fin){const b=G.boss;if(f==='handel'||big)b.sh=0;if(!b.sh||f==='beethoven')bossDmg(b,pw*(f==='beethoven'||f==='hero'?4.5:f==='handel'&&big?4:2.8));else pop(b,'護盾擋住了絕招','#ffb0a0')}
 G.shots=[];if(ok){if(f==='gruber')heal(4);if(f==='mendelssohn')G.shield=big?20:8;if(f==='bach'){G.miss=0;G.pure=big?20:6}if(f==='newton'){heal(big?HP:4);if(big)G.revive=1}if(f==='gruber'&&big)heal(HP);if(f==='mendelssohn'&&big)G.rec=Array(16).fill(1)}
}
const timers=[];const setAfter=(s,fn)=>timers.push({t:G.t+s,fn});

/* ---------- 卡片：樂理小課、變身、問答、岔路 ---------- */
function cardStaff(o){const st=$('cs');const c=st.getContext('2d'),w=st.width=560,h=st.height=190,g=22,bot=138;c.clearRect(0,0,w,h);Art.staff(c,10,bot,w-20,g,'#6d5b4b',1);const n=o.staff.length;o.staff.forEach((m,i)=>{const x=o.chord?320:n===1?320:170+i*(330/(n-1));const fk=o.fake&&o.fake.includes(i);Art.head(c,x,m,bot,g,fk?'#9a94a0':'#2a1c38',1);if(fk){c.font='900 44px sans-serif';c.fillStyle='#7a3aa8';c.textAlign='center';c.textBaseline='alphabetic';c.fillText('✕',x,h-4);return}if(!o.chord||i===0||i===n-1){c.font='700 22px "Noto Sans TC",sans-serif';c.fillStyle='#a4263a';c.textAlign='center';c.textBaseline='alphabetic'}if(!o.chord)putNm(c,m,x,h-6,20);else putNm(c,m,390+i*52,h-6,20)})}
function cardText(o){if(o.fixed)return;const v=x=>typeof x==='function'?x():x||'';if(typeof o.b==='function'||!o.shown){$('cb').innerHTML=v(o.b);$('cg').textContent=v(o.go)}if(o.staff&&o.shown)cardStaff(o);o.shown=1}
function card(o){
 G.card=o;o.at=G.t;const b=$('card');b.className='on '+(o.cls||'');$('ct').textContent=o.t;G.rest=null;G.jam=0;cardText(o);$('cskip').textContent=o.skip||'';$('cskip').hidden=!o.skip;
 const st=$('cs');st.hidden=!o.staff;const po=$('cp');po.hidden=!o.face;
 if(o.staff)cardStaff(o);
 if(o.face){po.width=300;po.height=360;const pc=po.getContext('2d');if(!(/talk/.test(o.cls||'')&&$('app').classList.contains('map')&&HD.face(pc,300,360,o.face)))Art.portrait(pc,300,360,o.face)}
}
function closeCard(){const o=G.card;G.card=null;$('card').className='';if(o&&o.done)o.done()}
$('cskip').onclick=()=>{Snd.wake();if(G.card&&G.card.onskip)G.card.onskip();else closeCard()};
function lesson(id){
 const L=LESSON[id];if(!sv.les.includes(id)){sv.les.push(id);save()}const got={};let fin=0,q=0,cnt=0,cl=G.t+.5;
 card({need:L.need,t:L.t,b:()=>JP&&L.jb||word(L.b),go:()=>JP&&L.jg||word(L.go),staff:L.staff,chord:L.chord,hint:L.key,skip:'略過',cls:L.staff?'lesson':'quiz',win(){fin=1;this.fixed=1;$('cg').textContent='就是這樣！';Snd.fx('frag');const me=G.card;setAfter(.9,()=>{if(G.card===me)closeCard()})},
 tick(){if(fin)return;if(L.ear&&G.t>cl){cl=G.t+2;Snd.play('cho',L.m,{v:1,d:.9,rev:.5});Snd.play('cel',L.m+12,{v:.6,d:.9,rev:.5})}
  if(L.need==='rest'){const r=2.5-(G.t-cl);$('cg').textContent=r>0?`安靜…… ${r.toFixed(1)}`:'';if(r<=0)this.win()}},
 key(m,ev){if(fin)return;let ok=false;const N=L.need;
  if(N==='both'){got[m<=(JP?64:67)?0:1]=1;ok=got[0]&&got[1]}if(N==='note')ok=m===L.m;if(N==='scale')ok=ev.scale>=4;if(N==='triad')ok=!!ev.triad;if(N==='minor')ok=ev.triad&&ev.triad.r===2&&ev.triad.q==='minor';if(N==='arp')ok=!!ev.arp;if(N==='resolve')ok=ev.resolve;if(N==='trill')ok=ev.trill;
  if(N==='seq'){q=m===L.seq[q]?q+1:m===L.seq[0]?1:0;ok=q>=L.seq.length}
  if(N==='beat'){if(onBeat(.15,1))cnt++;else cnt=0;$('cg').textContent=cnt?`踩準 ${cnt} / 4`:'差一點，跟著閃光';ok=cnt>=4}
  if(N==='rest'){cl=G.t}
  if(ok)this.win()},done:next});
}
function talk(lines,end){let i=0;const show=()=>{const[f,x]=lines[i];card({cls:'talk',face:f,t:FORMS[f].name,b:'<p></p>',go:'點一下或彈琴鍵繼續',skip:'略過',key(){this.adv()},adv(){if(G.t-this.at<.45)return;if(++i<lines.length)show();else closeCard()},onskip(){closeCard()},done:end||next});$('cb').firstChild.textContent=x};show()}
$('card').addEventListener('click',e=>{if(e.target.id!=='cskip'&&G.card&&G.card.adv){Snd.wake();G.card.adv()}});
function takeFrag(o){
 o.got=1;G.frags=G.frags.filter(x=>x!==o);Snd.fx('frag');burst(o.x,o.y,'#ffe48a',26);const l=sv.bio[o.f]=sv.bio[o.f]||[];const i=o.i;if(!l.includes(i)){l.push(i);save()}
 toast(BIO[o.f][i],FORMS[o.f].name+' 生平碎片 '+(i+1)+' / 3',7);G.score+=200;
}
function morph(f){
 const F=FORMS[f];if(!G.forms.includes(f))G.forms.push(f);if(!G.teach&&!sv.forms.includes(f)){sv.forms.push(f);save()}G.form=f;G.mp=100;heal(HP);Snd.fx('morph');G.flash=1;hud(1);
 card({cls:'morph',face:f,t:'變身：'+F.name,b:`<i>${F.en}　${F.life}</i><p><b>專長</b>　${F.perk}</p><p><b>絕招</b>　${F.ultName}<br>${F.ultText}</p><p class="n">${NOTE[f]}</p>`,go:'彈任一琴鍵繼續',key(){if(G.t-this.at>1.2)closeCard()},done(){toast('旋律已蓄滿，按右下角的「絕招」試試看','',5);next()}});
}
function quiz(f){
 const Q=QUIZ[f],K=[60,64,67];let done=0;
 card({cls:'quiz',t:'守門人的問題',b:()=>`<p>${Q.q}</p><ol>${Q.a.map((a,i)=>`<li><b>${word(SOL[K[i]%12])}</b>${a}</li>`).join('')}</ol>`,go:'用琴鍵回答',hint:K,key(m){
  if(done){if(G.t-done>1)closeCard();return}const i=K.indexOf(m);if(i<0)return;done=G.t;this.fixed=1;const ok=i===Q.ok;$('cb').innerHTML=`<p><b>${ok?'答對了！':'差一點，答案是「'+Q.a[Q.ok]+'」。'}</b></p><p>${Q.ex}</p>`;$('cg').textContent='彈任一琴鍵繼續';this.hint=[];if(ok){Snd.fx('heal');heal(4);G.mp=100;G.score+=300}
 },done:next});
}
function fork(){card({cls:'quiz',t:'岔路',b:()=>`<p>鐘樓在這裡分成兩條路，琴聲會決定方向。</p><ol><li><b>${JP?'左側按鈕':'左邊五鍵'}</b>石階，地面敵人較多</li><li><b>${JP?'右側按鈕':'右邊五鍵'}</b>鐘塔頂端，飛行敵人較多</li></ol>`,go:'用左邊或右邊的琴鍵選路',key(m){if(G.t-this.at<.5)return;G.route=m<=(JP?64:67)?0:1;toast(G.route?'你走上了鐘塔':'你沿著石階前進');closeCard()},done:next})}

/* ---------- 關卡流程 ---------- */
function start(lv,pc=0,teach=false){
 Snd.init();Snd.wake();G.teach=teach;$('app').classList.remove('tt');$('title').classList.remove('on');G.lv=lv;G.forms=['hero'];ORDER.forEach((f,i)=>{if(teach||i<lv||(sv.forms.includes(f)&&sv.lv>lv))G.forms.push(f)});
 G.form=teach&&lv<4?G.forms[lv]:G.forms[G.forms.length-1];G.score=0;G.stat={n:0,weak:0,chord:0,beat:0,miss:0};G.maxCombo=0;G.route=0;enter(pc);
}
function enter(pc){RPG.reset();
 Object.assign(G,{m:'play',en:[],shots:[],fx:[],pops:[],notes:[],frags:[],boss:null,seq:null,card:null,hp:HP,mp:Math.max(G.mp,30),combo:0,hurt:0,shield:0,left:0,miss:0,jam:0,idle:0,rest:null,gate:null,bridge:null,cd:{},rec:[],pure:0,revive:0,nt:undefined,ft:undefined,cp:pc,mel:0,dist:pc?G.dist:0,fade:1});
 timers.length=0;if(!pc)G.ease=0;$('card').className='';$('scorebox').classList.remove('on');$('stage').classList.remove('sq');Snd.duck=1;FLAT=!!SONGS[cfg().song].flat;G.hist.length=0;buildScene();const L=cfg();Snd.setMode(L.id);if(!pc||G.teach)banner(L.name,L.sub);
 if(!G.teach&&!G.bt&&sv.lv<G.lv){sv.lv=G.lv;save()}if(!cfg().script.slice(0,pc+1).some(x=>x[0]==='boss'))$('bossbar').classList.remove('on');G.pc=pc-1;next();hud(1);
}
function next(){
 G.pc++;const s=cfg().script[G.pc];G.wait=null;if(!s)return;const[k,...a]=s;
 if(k==='say'){toast(a[0],'',6);next()}
 else if(k==='go')G.left=a[0];
 else if(k==='wave'){a.forEach((e,i)=>spawn(e.replace(/^F/,G.route?'bat':'shade'),i));next()}
 else if(k==='frag'){const f=a[0],n=cfg().script.slice(0,G.pc).filter(x=>x[0]==='frag').length;G.frags.push({frag:1,f,i:n,x:W+60,y:gy-96,m:melody()});next()}
 else if(k==='clear')G.wait='clear';
 else if(k==='win')setAfter(.9,battleWon);
 else if(k==='lesson'&&G.bt){if(F('L_'+a[0]))next();else{setF('L_'+a[0]);lesson(a[0])}}
 else if(k==='lesson')!G.teach&&sv.les.includes(a[0])&&sv.lv>G.lv?next():lesson(a[0]);
 else if(k==='morph')morph(a[0]);
 else if(k==='quiz')quiz(a[0]);
 else if(k==='fork')fork();
 else if(k==='talk')talk(a);
 else if(k==='rest'){setAfter(3.2,startRest);next()}
 else if(k==='bridge'){G.bridge={x:W+70,n:a[1].length,lit:0,a};G.wait='bridge'}
 else if(k==='gate'){G.gate={x:W+80,open:0,song:a[0]};G.wait='gate'}
 else if(k==='boss')bossIn(a[0]);
}
function melody(){const n=SONGS[cfg().song].notes;let m;do{m=n[G.mel++%n.length][0]}while(m>76);return m}
let uid=0;
const phrase=n=>Array.from({length:n},melody);
const fakes=q=>{const p=(cfg().fake||0)*[.5,1,1.5][sv.diff];return q.map((m,i)=>Math.random()<p&&q.length<6?pick(WHITE.filter(w=>w!==m&&Math.abs(stepOf(w)-stepOf(m))<=4)):0)};
function spawn(code,i){const[k,r='1']=code.split(':'),len=parseInt(r)+(sv.diff>1&&parseInt(r)>1?1:0),F=r.replace(/\d/g,''),air=k==='bat'||k==='wisp'||k==='page',sh=k==='armor'?1:0;
 const e={k,id:uid++,air,x:W+44+i*92,y:air?gy-112:gy,gy,len,seq:phrase(len),i:0,sh,any:!F.includes('c'),ch:'C',ch0:F.includes('c'),beat:F.includes('b')||k==='drum',ear:F.includes('e'),lives:k==='golem'?3:1,age:0,st:'in',cd:1+Math.random(),wind:0,hit:0,slow:0,stun:0,vy:0,ph:Math.random()*6};
 e.fk=e.ear?0:fakes(e.seq);if(e.ch0){const P=/hark|grace/.test(cfg().song)?['F','C','Dm','Am','Bb']:cfg().song==='jesu'?['C','F','G','Am','Em']:['C','G','F','Am','Dm'];e.ch=P[e.id%P.length]}G.en.push(e)}
function die(){G.m='dead';G.ease=Math.min(3,(G.ease||0)+1);card({cls:'quiz dead',t:'琴聲暫歇',b:`<p>休息符也是音樂的一部分。</p><p><b>${G.jam>0?'這次是走音太多。':'這次是被敵人碰到。'}</b>${G.jam>0?'先看敵人頭上的音，再彈一個就好。':'最靠近的敵人先彈。'}</p>`,go:'彈琴鍵也可以',skip:'從這段再來',onskip(){if(G.t-this.at>.4)this.again()},again(){G.card=null;$('card').className='';enter(G.cp)},key(){if(G.t-this.at>.9)this.again()}})}

/* 魔王 */
const BOSSES={
 count:{name:'失音伯爵',sub:'忘記旋律的人',hp:170,song:'ode',len:[3,4,5],trait:['','cx','cxb'],tip:'他頭上的樂句就是《歡樂頌》，一句一句彈給他聽。',pal:['#2b1744','#6b2f8e'],fin:'<p>「這首曲子……我好像聽過。」</p><p>他停下了指揮棒。他不是敵人，只是忘了怎麼唱歌。把整段《歡樂頌》彈給他聽吧。</p>'},
 baron:{name:'噪音男爵',sub:'把世界變吵的人',hp:135,song:'joy',len:[3,3,4],trait:['x','x','cx'],add:['page:2','page:2','page:3'],tip:'他的樂句混滿了雜音。打叉的音不要彈！',pal:['#5a2418','#c8582a']},
 echo:{name:'回聲夫人',sub:'只會重複別人聲音的人',hp:145,song:'hark',len:[2,3,4],trait:['e','ex','ec'],add:['bat:1e','bat:2','bat:2e'],tip:'藍框的時候看不到樂譜，用耳朵聽她唱什麼。',pal:['#1c3a5a','#4a90b8']},
 clock:{name:'靜滯鐘匠',sub:'讓時間停下來的人',hp:155,song:'jesu',len:[3,4,5],trait:['b','bx','bc'],add:['drum:2','drum:2','drum:3'],tip:'他活在拍子裡。紅框亮起來的時候再彈。',pal:['#3a3420','#a88a3a']},
 shadow:{name:'船長的影子',sub:'不肯被想起的過去',hp:160,song:'grace',len:[3,4,5],trait:['','cx','ce'],add:['shade:2','shade:3','shade:3'],tip:'不要逃開。把這首歌好好彈完。',pal:['#0e1a24','#38586a']},
 void:{name:'無響',sub:'被遺忘的寂靜',hp:260,song:'grace',len:[4,5,6],trait:['x','ecx','bcx'],add:['page:3','wisp:3','drum:3'],tip:'過去的歌，現在的歌。全部彈給牠聽。',pal:['#0a0a18','#3a3a6a'],kind:'void'}
};
function bossIn(id='count'){const D=BOSSES[id];G.mel=0;G.boss={k:'boss',D,id,x:W+140,y:gy,gy,hp:D.hp,max:D.hp,sh:0,any:0,ch:'C',i:0,seq:[],cd:4,wind:0,hit:0,slow:0,stun:0,duel:.75,n:0,c:0};bossPhrase(G.boss);Snd.setMode('boss');banner(D.name,D.sub);$('bossn').textContent=D.name;$('bossbar').classList.add('on');$('stage').classList.add('bs');toast(D.tip,'',6)}
const bossPhase=b=>b.hp>b.max*.66?0:b.hp>b.max*.33?1:2;
function bossPhrase(b){const p=bossPhase(b);b.np=(b.np||0)+1;b.done=0;b.i=0;b.seq=phrase(b.D.len[p]+(sv.diff>1?1:0));const T=b.D.trait[p];b.beat=T.includes('b')&&b.np%2===0;b.ear=T.includes('e')&&b.np%2===1;b.eage=0;b.fk=b.ear?0:T.includes('x')?b.seq.map((m,i)=>Math.random()<.38?pick(WHITE.filter(w=>w!==m&&Math.abs(stepOf(w)-stepOf(m))<=4)):0):fakes(b.seq);if((p>0||T.includes('c'))&&b.np%3===0){b.sh=1;b.any=0;b.ch=pick(/hark|grace/.test(cfg().song)?['F','C','Dm','Am','Bb']:['C','G','F','Am','Dm']);pop(b,'護盾','#ffd98a')}}
function bossDmg(b,d){if(b.fin||b.gone)return;b.hp-=d*RPG.power();b.hit=.16;
 if(b.hp<=0){b.hp=0;b.fin=1;b.sh=0;G.en=[];G.shots=[];G.notes=[];G.rest=null;Snd.setMode(null);
  if(!b.D.fin){b.gone=1;b.freed=G.t;setAfter(2.4,()=>{G.boss=null;$('bossbar').classList.remove('on');$('stage').classList.remove('bs');battleWon()});return}
  setAfter(1,()=>card({cls:'talk',face:b.D.face||'boss',t:b.D.name,b:b.D.fin,go:'點一下或彈琴鍵開始',key(){this.adv()},adv(){if(G.t-this.at>1)closeCard()},done(){startSeq('final',b.D.song,'終曲　'+SONGS[b.D.song].name,{done:finale})}}));return}
 if(b.hp<=b.duel*b.max){b.duel-=.25;G.shots=[];const o=SONGS[b.D.song].notes,n=b.n++,k=[0,3,7][Math.min(2,n)],l=[4,5,6][Math.min(2,n)];const go=()=>{if(G.m!=='play'||b.fin)return;if(G.seq||G.card){setAfter(.5,go);return}startSeq('echo',b.D.song,'對奏',{notes:o.slice(k,k+l)})};setAfter(.5,go)}
}
function finale(){
 const b=G.boss;b.gone=1;b.freed=G.t;$('bossbar').classList.remove('on');$('stage').classList.remove('bs');G.flash=1;if(G.bt){Snd.fx('morph');setAfter(3,()=>{G.boss=null;battleWon()});return}const d=Snd.perform(b.D.song,true);G.sing=G.t+d;
 setAfter(d*.97+1,()=>{G.boss=null;ending()});
}
function ending(){
 if(G.bt){battleWon();return}
 G.m='end';Snd.setMode('title');if(!G.teach){sv.lv=LEVELS.length-1;sv.done=1;save()}const s=G.stat;
 card({cls:'morph end',t:'聲音回到了城裡',b:`<p>鐘聲、詩歌和笑聲，在聖誕夜重新響起。</p><div class="st"><span><b>${G.score}</b>分數</span><span><b>${G.maxCombo}</b>最高連擊</span><span><b>${s.weak}</b>彈對的音</span><span><b>${s.miss}</b>走音</span><span><b>${s.chord}</b>和弦破盾</span></div><p class="n">五首樂曲已收進圖鑑，可以隨時聆聽。</p>`,go:'',skip:'回到標題',onskip(){G.card=null;$('card').className='';toTitle()}});
}
function openGate(rh,acc){
 const g=G.gate;g.open=.001;const d=Snd.perform(g.song,true);toast(`《${SONGS[g.song].name}》　${SONGS[g.song].by}，${SONGS[g.song].year}`,`樂譜門打開了　準確 ${Math.round(acc*100)}%　節奏 ${Math.round(rh*100)}%`,Math.min(d,9));
 G.speed=0;setAfter(Math.min(d,g.song==='silent'?13:9)+.6,()=>{G.gate=null;G.lv++;G.mp=100;G.dist=0;enter(0)});
}
function toTitle(){G.m='title';G.bt=null;G.passOv=0;cv.style.filter='';$('app').classList.remove('map');$('mhud').classList.remove('on');G.boss=null;G.gate=null;G.bridge=null;G.rest=null;FLAT=false;G.en=[];G.shots=[];G.frags=[];G.seq=null;G.lv=0;timers.length=0;$('bossbar').classList.remove('on');$('scorebox').classList.remove('on');$('stage').classList.remove('sq','bs');buildScene();Snd.setMode('title');$('title').classList.add('on');$('app').classList.add('tt');levels();titleText();control()}

/* ---------- 每幀更新 ---------- */
function step(dt){if(window.RPG&&RPG.tick(dt))return;
 G.t+=dt;for(let i=timers.length-1;i>=0;i--)if(G.t>=timers[i].t){const f=timers.splice(i,1)[0].fn;f()}
 for(const k in G.glow)G.glow[k]=Math.max(0,G.glow[k]-dt*3.2);
 G.atk=Math.max(0,G.atk-dt);G.shake=Math.max(0,G.shake-dt*22);G.flash=Math.max(0,G.flash-dt*1.4);G.fade=Math.max(0,G.fade-dt*1.3);
 const q=G.seq;if(q){if(q.demo>=0&&G.t>q.dt){if(q.demo<q.notes.length){const[m,b]=q.notes[q.demo];Snd.play('hrn',m,{d:.4,v:.9,rev:.5});Snd.play('str',m-12,{d:.4,v:.7,rev:.4});G.glow[m]=.8;q.ok=G.t;q.demo++;q.dt=G.t+b*.5}else{q.demo=-1;q.t0=G.t;$('scoreh').textContent='換你了'}}if(!q.end&&G.t-q.t0>q.limit)endSeq(false)}
 if(G.card&&G.card.tick)G.card.tick();
 const paused=G.card||G.m==='pause',w=paused?0:q?(q.kind==='ult'?dt*.05:0):dt;
 fxStep(paused?dt*.3:dt);
 if(G.m==='title'){G.dist+=dt*26;return}
 if(G.m==='map'){mapStep(dt);return}
 if(G.hold>0){G.hold-=dt;for(const e of G.en)e.hit=Math.max(0,e.hit-dt)}else if(w>0&&G.m==='play')world(w*(Snd.tempo||1));
 Snd.heat=clamp(G.combo/24,0,1);
}
function world(dt){
 const X=hx();
 for(const n of G.hist)if(n.st==='pend'&&G.t-n.t>(JP&&rollOK()?.8:.55))miss(n);G.jam=Math.max(0,G.jam-dt);G.pure=Math.max(0,(G.pure||0)-dt);if(G.pure>0)G.shots=G.shots.filter(s=>!s.trap);G.miss=Math.max(0,G.miss-dt*.4);G.idle+=dt;
 if(G.m!=='play')return;
 if(G.rest){const r=G.rest,o=r.t;r.t+=dt;if(o<0&&r.t>=0)Snd.duck=0;if(r.t>=r.d){G.rest=null;Snd.duck=1;gain(18);heal(1);say3('守住了安靜','#d4f8e0')}if(r.t>0){G.speed*=.9;return}}else if(Snd.duck===0)Snd.duck=1;
 G.hurt=Math.max(0,G.hurt-dt);G.shield=Math.max(0,G.shield-dt);if(G.comboT>0&&(G.comboT-=dt)<=0)G.combo=0;
 let v=96;if(G.en.some(e=>e.x<X+300))v=30;if(G.boss)v=0;const br=G.bridge;if(br){br.x-=G.speed*dt;if(!br.ok&&br.x<X+34){v=0;if(!br.on){br.on=1;G.speed=0;setAfter(.4,()=>startSeq('bridge',cfg().song,br.a[0],{notes:br.a[1].map(m=>[m,1]),help:()=>JP&&br.a[1].includes(66)?'D 大調有 ♯4 和高音 ♯1，按住 ♯ 再彈':br.a[3],done(){br.ok=1;br.lit=br.n;G.score+=300;heal(1);next()}}))}}if(br.x<-br.n*34-80)G.bridge=null}if(G.gate){const g=G.gate;if(g.open){v=g.open>.8?70:0;g.open=Math.min(1,g.open+dt*.25)}else if(g.x<X+210){v=0;if(!g.on){g.on=1;setAfter(.5,()=>startSeq('gate',g.song,'樂譜門　'+SONGS[g.song].name,{done:openGate}))}}g.x-=G.speed*dt}
 G.speed+=(v-G.speed)*Math.min(1,dt*5);const ds=G.speed*dt;G.dist+=ds;
 if(G.left>0&&(G.left-=ds)<=0){G.left=0;next()}
 if(G.wait==='clear'&&!G.seq&&!G.en.length&&!G.frags.length){G.cp=G.pc+1;next()}
 for(const f of G.frags){f.x-=Math.max(ds,40*dt);if(f.x<X-60){f.x=W+60;f.m=melody()}}
 for(const e of G.en)enemy(e,dt,ds,X);
 if(G.boss)boss(G.boss,dt);
 G.en=G.en.filter(e=>!e.dead);
 const Z=cfg(),nz=DIFF.nz[sv.diff];if(foes().length&&!G.gate){if(Z.noise){G.nt=(G.nt??Z.noise*.6)-dt;if(G.nt<0){G.nt=Z.noise*nz*(.7+Math.random()*.6);trap()}}if(Z.flash){G.ft=(G.ft??Z.flash)-dt;if(G.ft<0){G.ft=Z.flash*nz*(.8+Math.random()*.5);shoot(W+20,gy-34,0,205);Snd.play('cel',91,{v:.4,d:.3,rev:.3})}}}
 for(const s of G.shots){s.x-=s.v*dt;s.t+=dt;if(s.trap){s.y+=Math.sin(s.t*3)*14*dt;if(s.x<X-10){s.dead=1;gain(3)}continue}if(s.b)s.y=lerp(s.y,gy-62,dt*(s.x<X+160?2.6:0));if(s.x<X+(G.shield>0?54:14)&&!s.dead){s.dead=1;if(G.shield>0){burst(s.x,s.y,FORMS[G.form].col,10);const o=G.boss&&!G.boss.gone?G.boss:G.en[0];if(o){if(o.k==='boss')bossDmg(o,4);else adv(o,1)}Snd.play('cel',88,{v:.5,d:.5,rev:.5})}else if(!s.hitBy)hurt(1)}}
 G.shots=G.shots.filter(s=>!s.dead);
}
// 陷阱音：飄過來，不去彈就會消失。刻意挑和正確音相鄰的音
function trap(){const f=focus();if(!f||f.sh)return;const no=new Set(foes().map(e=>e.seq[e.i])),n=f.seq[f.i],c=WHITE.filter(m=>!no.has(m)&&m!==f.seq[f.i+1]&&Math.abs(stepOf(m)-stepOf(n))<=3);if(!c.length)return;G.shots.push({shot:1,trap:1,x:W+20,y:gy-pick([44,96,150]),b:0,v:105*spdx(),t:0,m:pick(c)})}
function shoot(x,y,b,v=150){const f=focus(),no=f&&!f.sh?f.seq[f.i]:0;let m;do m=pick(WHITE.slice(0,9));while(m===no);G.shots.push({shot:1,x,y,b,v:v*spdx(),t:0,m})}
function enemy(e,dt,ds,X){
 e.hit=Math.max(0,e.hit-dt);if(e.x<W){e.age+=dt;if(e.ear){if(G.t>(e.sing||0)&&e===focus()){e.sing=G.t+2.4;e.seq.forEach((m,i)=>Snd.play('cho',m,{t:Snd.ctx?Snd.ctx.currentTime+i*.5:0,v:1,d:.45,rev:.5}));e.seq.forEach((m,i)=>Snd.play('cel',m+12,{t:Snd.ctx?Snd.ctx.currentTime+i*.5:0,v:.5,d:.45,rev:.5}))}if(e.age>9)e.ear=false}}if(e.done)return;e.slow=Math.max(0,e.slow-dt);if(e.stun>0){e.stun-=dt;return}const s=(e.slow>0?.4:1)*(1-.15*(G.ease||0))*spdx(),d=dt*s;e.ph+=d;e.x-=ds*.6;
 if(e.k==='wisp'){e.y=gy-108+Math.sin(e.ph*2)*12;const tx=W*.72+(e.id%3)*42;e.x+=(tx-e.x)*d*1.6;e.cd-=d;if(e.cd<.6&&e.x<W-10)e.wind=.1;if(e.cd<0){e.cd=3+Math.random();e.wind=0;shoot(e.x-14,gy-34,0,140)}return}
 e.cd-=d;
 if(e.k==='hopper'&&!e.vy&&e.cd<.4&&e.st!=='wind'){e.vy=-330;e.cd=1.5+Math.random()}
 if(e.vy||(!e.air&&e.y<gy)){e.vy+=760*d;e.y+=e.vy*d;if(e.y>=gy){e.y=gy;e.vy=0}}
 if(e.st==='in'){e.x-=(e.air?80:e.k==='golem'?30:e.k==='armor'?44:58)*d;if(e.air)e.y=gy-108+Math.sin(e.ph*2.4)*18;
  if(!e.air&&e.k==='shade'&&e.cd<0){e.cd=1.6+Math.random()*2;const r=Math.random();if(r<.4){e.vy=-250}else if(r<.7){e.st='back';e.bt=.5}}
  if(e.x<X+(e.air?80:e.k==='golem'?84:56)){e.st='wind';e.wind=e.k==='golem'?1.5:e.k==='armor'?1.2:1}}
 else if(e.st==='wind'){e.wind-=d;if(e.air)e.y=lerp(e.y,gy-100,d*4);if(e.wind<=0){e.wind=0;e.st='hit';e.bt=.22}}
 else if(e.st==='hit'){e.x-=230*d;if(e.air)e.y+=230*d;if((e.bt-=d)<0){hurt(e.k==='armor'||e.k==='golem'?2:1);e.st='back';e.bt=1.8+Math.random()}}
 else{e.x+=130*d;if(e.air)e.y=lerp(e.y,gy-112,d*4);if((e.bt-=d)<0)e.st='in'}
 if(e.st!=='hit')e.x=Math.min(e.x,Math.max(W-50,X+200)+(e.st==='in'?400:0));e.x=Math.max(X+18,e.x);
}
function boss(b,dt){
 b.hit=Math.max(0,b.hit-dt);const tx=W*.77;b.x+=(tx-b.x)*dt*1.8;if(b.gone||b.fin)return;if(b.stun>0){b.stun-=dt;return}if(b.slow>0){b.slow-=dt;dt*=.5}
 dt*=[.85,1.05,1.3][sv.diff];if(b.ear){b.eage+=dt;if(b.eage>10)b.ear=false;else if(G.t>(b.sing||0)){b.sing=G.t+3.2;const c=Snd.ctx?Snd.ctx.currentTime:0;b.seq.forEach((m,i)=>{if(i>=b.i){Snd.play('cho',m,{t:c+(i-b.i)*.45,v:1,d:.4,rev:.5});Snd.play('cel',m+12,{t:c+(i-b.i)*.45,v:.5,d:.4,rev:.5})}})}}
 b.cd-=dt;b.wind=b.cd<.7?1:0;if(b.cd<0){const p=bossPhase(b),r=b.c++%6;b.cd=[4.6,4.2,3.8][p];
  if(r===0||r===3)shoot(b.x-80,gy-34,0,120);else if(r===1){shoot(b.x-80,gy-118,1,120);if(p)setAfter(1.4,()=>G.boss&&!G.boss.fin&&shoot(G.boss.x-80,gy-34,0,120))}
  else if(r===2&&p&&!G.rest)startRest();else if(r===4&&G.en.length<2)spawn(b.D.add?b.D.add[p]:p?'bat:2e':'bat:2',0);else shoot(b.x-80,gy-34,0,120)}
}
function fxStep(dt){
 if(G.seq||G.card)for(const e of G.boss?G.en.concat(G.boss):G.en)e.hit=Math.max(0,e.hit-dt);
 for(const p of G.fx){p.t-=dt;p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;if(p.k==='p'||p.k==='n')p.vy=(p.vy||0)+(p.k==='n'?90:120)*dt}G.fx=G.fx.filter(p=>p.t>0);if(G.fx.length>260)G.fx.splice(0,G.fx.length-260);
 for(const p of G.pops){p.t-=dt;p.y-=26*dt}G.pops=G.pops.filter(p=>p.t>0);
 if(G.m!=='title')for(const n of G.notes){n.t+=dt*5.2;if(n.t>=1&&!n.done){n.done=1;land(n)}}G.notes=G.notes.filter(n=>!n.done);
 const v=G.speed||(G.m==='title'?26:0);if(G.snow.length<90)G.snow.push({x:Math.random()*W*1.3,y:Math.random()*H,r:.8+Math.random()*2.4,s:Math.random()*6});
 for(const s of G.snow){s.y+=(14+s.r*15)*dt;s.x-=(v*.5*s.r*.5+Math.sin(G.t+s.s)*10)*dt;if(s.y>H){s.y=-5;s.x=Math.random()*W*1.3}if(s.x<-5)s.x=W+Math.random()*60}
}

/* ---------- 繪製 ---------- */
function draw(){
 if(G.m==='map'){if(S.map&&S.bake)mapDraw();return}HD.show(false);
 let c=lx;const t=G.t,sid=sceneId();c.setTransform(U,0,0,U,0,0);c.save();if(G.shake>0)c.translate((Math.random()-.5)*G.shake,(Math.random()-.5)*G.shake);
 Art.background(c,sid,W,H,gy,G.dist,t);
 const saved=G.boss&&G.boss.gone;if(saved){G.boss.saved=clamp((t-G.boss.freed)/4,0,1);glow(c,W*.5,gy*.35,W*.7,'rgba(255,205,120,.85)',G.boss.saved*.75)}
 if(G.bridge)bridge(c,G.bridge,t);if(G.gate)gate(c,G.gate,t);
 for(const f of G.frags){glow(c,f.x,f.y,60,'rgba(255,225,140,.9)',.75);Art.put(c,Art.sprite('frag',60,64,30,32,k=>Art.frag(k,0,0,0)),f.x,f.y+Math.sin(t*3)*5)}
 const near=focus();
 if(G.boss)Art.boss(c,G.boss,t);
 for(const e of [...G.en].sort((a,b)=>b.x-a.x))Art.enemy(c,e,t);
 const X=G.m==='title'?-200:hx();Art.hero(c,X,gy,G.form,{t,run:G.speed>12&&G.m==='play'&&!G.card&&!G.seq,atk:G.atk,hurt:G.hurt,shield:G.shield,lit:G.lit,jam:G.jam});
 for(const s of G.shots){glow(c,s.x,s.y,34,s.trap?'rgba(170,90,255,.9)':'rgba(255,70,110,.9)');c.save();c.translate(s.x,s.y);c.rotate(-s.t*5);c.strokeStyle=s.trap?'#dcb8ff':'#ffd3dc';c.lineWidth=3;c.beginPath();c.moveTo(-6,-7);c.lineTo(6,7);c.moveTo(6,-7);c.lineTo(-6,7);c.stroke();c.restore()}
 for(const n of G.notes){const o=n.o,k=n.t,tx=o?o.x:W+40,ty=o?(o.shot||o.frag?o.y:mid(o)):n.ty,x=lerp(n.x,tx,k),y=lerp(n.y,ty,k)-Math.sin(k*Math.PI)*26;const g=c.createLinearGradient(lerp(n.x,tx,Math.max(0,k-.35)),0,x,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,n.c);c.strokeStyle=g;c.lineWidth=1.6;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(lerp(n.x,tx,Math.max(0,k-.35)),lerp(n.y,ty,Math.max(0,k-.35))+i*4);c.quadraticCurveTo(lerp(n.x,tx,Math.max(0,k-.17)),lerp(n.y,ty,Math.max(0,k-.17))-14+i*4,x,y+i*3);c.stroke()}glow(c,x,y,28,n.c);Art.note(c,x,y+6,n.weak?13:10,'#fff',1)}
 for(const p of G.fx){const a=clamp(p.t*2,0,1);if(p.k==='p'){c.globalAlpha=a;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill();c.globalAlpha=1}else if(p.k==='n'){c.globalAlpha=a;Art.note(c,p.x,p.y,p.r,p.c,1);c.globalAlpha=1}
  else if(p.k==='r'){const k=1-p.t/p.T;c.globalAlpha=1-k;c.strokeStyle=p.c;for(let i=0;i<5;i++){c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,Math.max(1,k*p.r-i*9),-1.1,1.1);c.stroke()}c.globalAlpha=1}
  else if(p.k==='dash'){c.save();c.globalAlpha=p.t/.3;c.globalCompositeOperation='lighter';const g=c.createLinearGradient(p.x,0,p.x+p.w,0);g.addColorStop(0,p.c);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;for(let i=0;i<5;i++)c.fillRect(p.x,p.y+i*9-18,p.w,2.4);c.restore()}
  else if(p.k==='musicHit')Stage.impact(c,p);else if(p.k==='ult')ultFx(c,p,t)}
 if(!SCENE[sid].inside){c.fillStyle='#fff';for(const s of G.snow){if(sid==='tower'&&s.r>2)continue;c.globalAlpha=.35+s.r*.2;c.beginPath();c.arc(s.x,s.y,s.r,0,TAU);c.fill()}c.globalAlpha=1}
 Art.vignette(c,W,H);c.restore();
 // 放大成點陣畫面，文字與樂譜牌用原生解析度疊上去
 c=cx;c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(lo,0,0,lo.width*PX,lo.height*PX);c.setTransform(scale*dpr,0,0,scale*dpr,0,0);c.save();
 const nmz=sv.names&&cfg().names,bp=Snd.beatPhase(),on=bp&&(bp.ph<.16||bp.ph>.84),inPlay=G.m!=='title'&&(!G.seq||G.seq.kind==='ult');
 if(inPlay){const L=[...G.en].filter(e=>!e.done&&!e.dead&&e.x<W+40).sort((a,b)=>b.x-a.x),used=G.frags.filter(f=>f.x<W).map(f=>({x:f.x,y:f.y-52,w:47*TS})).concat(G.shots.map(s=>({x:s.x,y:s.y-44,w:47*TS})));
  for(const e of L.reverse()){const w=(e.sh?64:26+(e.seq.length+nfk(e))*21)*TS;let x=clamp(e.x,w/2+4,W-w/2-4),y=e.y-(e.air?62:e.k==='golem'?122:e.k==='armor'?112:92);for(let z=0;z<4;z++)if(used.some(q=>Math.abs(q.x-x)<(q.w+w)/2+12&&Math.abs(q.y-y)<62*TS))y-=63*TS;y=Math.max(30,y);if(y<66)x=Math.min(x,W-w/2-150);used.push({x,y,w});e.tx=x;e.ty=y}
  c.strokeStyle='rgba(255,240,200,.6)';c.lineWidth=2;for(const e of L)if(e.ty<e.y-150){c.beginPath();c.moveTo(e.tx,e.ty+20);c.lineTo(e.x,mid(e)-26);c.stroke()}
  for(const e of L)Art.tag(c,e.tx,e.ty,{seq:e.seq,fk:e.fk,i:e.i,ch:e.sh?e.ch:0,any:e.any,ear:e.ear&&!e.sh,beat:e.beat&&!e.sh,on,near:e===near,label:nmz||e.sh})
  for(const f of G.frags)Art.tag(c,clamp(f.x,30,W-30),f.y-52,{seq:[f.m],i:0,near:1,label:nmz});for(const s of G.shots)Art.tag(c,s.x,s.y-44,{seq:[s.m],i:0,label:1,trap:s.trap});
  if(G.boss&&!G.boss.fin&&!G.boss.gone){const b=G.boss,w=(26+(b.seq.length+nfk(b))*21)*TS;Art.tag(c,Math.min(b.x,W-w/2-8),Math.max(64,gy-226),{seq:b.seq,fk:b.fk,i:b.i,ear:b.ear&&!b.sh,ch:b.sh?b.ch:0,beat:b.beat&&!b.sh,on,near:near===b,label:nmz||b.sh})}}
 if(G.rest&&!G.card){const r=G.rest,k=r.t<0?(r.t+1.2)/1.2:1;c.globalAlpha=k*.6;c.fillStyle='#2a1e50';c.fillRect(0,0,W,H);c.globalAlpha=k;c.fillStyle='#fff';c.font='150px "Noto Music","Segoe UI Symbol",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('\u{1D13D}',W/2,H*.42);c.font='900 20px "Noto Serif TC",serif';c.fillText(r.t<0?'準備停手……':'安靜',W/2,H*.7);if(r.t>0){c.fillRect(W/2-90,H*.76,180*(1-r.t/r.d),5)}c.globalAlpha=1}
 c.textAlign='center';c.textBaseline='middle';for(const p of G.pops){c.globalAlpha=clamp(p.t*2.5,0,1);c.font=`900 ${p.z}px "Noto Serif TC",serif`;c.lineWidth=5;c.lineJoin='round';c.strokeStyle='rgba(20,10,40,.85)';const x=clamp(p.x,p.s.length*p.z*.55,W-p.s.length*p.z*.55);c.strokeText(p.s,x,p.y);c.fillStyle=p.c;c.fillText(p.s,x,p.y)}c.globalAlpha=1;
 c.restore();
 if(G.flash>0){c.fillStyle=`rgba(255,246,220,${G.flash*.7})`;c.fillRect(0,0,W,H)}if(G.fade>0){c.fillStyle=`rgba(10,8,28,${G.fade})`;c.fillRect(0,0,W,H)}
 if(G.seq||G.card&&G.m!=='title'){c.fillStyle='rgba(12,8,34,.42)';c.fillRect(0,0,W,H)}
 if(G.seq)drawScore();keys();
}
function bridge(c,b,t){const w=34,L=b.n*w;c.fillStyle=grad(c,gy-2,H,'#3a4a7a','#141a38');c.fillRect(b.x,gy-6,L,H-gy+8);c.fillStyle='#8a5a38';for(const x of[b.x-8,b.x+L]){c.fillRect(x,gy-48,8,60);c.fillStyle='#fff3da';c.fillRect(x-1,gy-52,10,5);c.fillStyle='#8a5a38'}c.strokeStyle='#d8b078';c.lineWidth=2.5;c.beginPath();c.moveTo(b.x-4,gy-44);c.quadraticCurveTo(b.x+L/2,gy-14,b.x+L+4,gy-44);c.stroke();for(let i=0;i<b.n;i++){const on=i<b.lit,x=b.x+i*w;if(on){glow(c,x+w/2,gy+4,30,'rgba(255,220,130,.7)',.6);c.fillStyle='#fff6e4';c.fillRect(x+1,gy-3,w-2,11);c.fillStyle='#d8a868';c.fillRect(x+1,gy+5,w-2,5)}else{c.globalAlpha=.3+.15*Math.sin(t*3+i);c.strokeStyle='#ffe9b0';c.lineWidth=1.5;c.strokeRect(x+3,gy-2,w-6,8);c.globalAlpha=1}}}
function gate(c,g,t){const x=g.x+60,o=g.open,w=170,h=250;c.save();c.translate(x,gy+2);glow(c,0,-120,200,'rgba(255,215,140,.8)',.3+o*.7);c.fillStyle='#1b1638';arch(c,0,0,w+44,h+44);c.fill();c.fillStyle='#3a3270';arch(c,0,0,w+26,h+26);c.fill();arch(c,0,0,w,h);c.save();c.clip();c.fillStyle=grad(c,-h,0,'#fff3c8','#ffb765');c.fillRect(-w/2,-h,w,h);[-1,1].forEach(s=>{c.save();c.translate(s*w/2,0);c.scale(1-o*.86,1);c.fillStyle='#5a2f2a';c.fillRect(s>0?-w/2:0,-h,w/2,h);c.strokeStyle='#e9b64a';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,-150+i*13);c.lineTo(-s*w/2,-150+i*13);c.stroke()}c.strokeRect(s>0?-w/2+6:6,-h+20,w/2-12,h-30);c.fillStyle='#ffd98a';c.beginPath();c.arc(-s*(w/2-12),-86,5,0,TAU);c.fill();c.restore()});if(o<.1)[-50,-18,20,52].forEach((q,i)=>Art.note(c,q,-110-i%3*14,9,'#ffe9b0',i%2));c.restore();c.restore()}
function ultFx(c,p,t){const k=1-p.t/p.T,a=Math.min(1,p.t*1.4);c.save();c.globalCompositeOperation='lighter';
 if(p.f==='handel')for(let i=0;i<9;i++){c.save();c.translate(hx(),gy-50);c.rotate(-.9+i*.2+k*.12);c.globalAlpha=a*.5;const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#ffe48a');g.addColorStop(1,'rgba(255,190,60,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(W,-26);c.lineTo(W,26);c.fill();c.restore()}
 else if(p.f==='beethoven')for(let i=0;i<5;i++){const r=(k*1.6-i*.13)*W;if(r>0){c.globalAlpha=a*.7;c.strokeStyle=i%2?'#ffb27a':'#fff0c4';c.lineWidth=10-i;c.beginPath();c.arc(hx(),gy-50,r,0,TAU);c.stroke()}}
 else for(let i=0;i<46;i++){const x=((i*137)%100/100)*W,y=((i*61%100)/100+k*.5)%1*gy;c.globalAlpha=a*.85;star(c,x,y,4+i%5*2,'#d9f3ff')}
 c.restore()}
function drawScore(){
 const q=G.seq,c=sx,w=sc.width/dpr,h=sc.height/dpr;if(!w)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 const n0=q.notes.length,off=n0>18?Math.floor(Math.min(q.i,n0-1)/16)*16:0,N=n0>18?q.notes.slice(off,off+16):q.notes,qi=q.i-off,n=N.length,two=w<600&&n>8,rows=two?[[0,8],[8,n]]:[[0,n]],rh=h/rows.length,S0=SONGS[q.song],own=q.notes===S0.notes,bt=own?S0.beat:0,sig=S0.sig||[S0.beat,4],pre=own&&S0.pre||0,show=q.demo>=0?q.demo:n;
 const g=Math.min(rh/8.8,w/(two?26:44),19);let acc=pre;
 rows.forEach(([a,b],r)=>{const top=r*rh,bot=top+rh*.47+g*2.1,x0=g*(bt&&!r?6:4.4);let tb=pre&&!r?.8:0,ac=acc;const br=(i,v)=>bt&&i>a&&Math.abs(v%bt)<.01;for(let i=a;i<b;i++){if(br(i,ac))tb+=.7;tb+=Math.max(N[i][1],.8);ac+=N[i][1]}const sp=(w-x0-g*1.4)/tb;let x=x0+g*.6;if(pre&&!r){c.fillStyle='#3a2030';c.font=g*3.4+'px "Noto Music",serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillText('\u{1D13E}',x,bot);x+=.8*sp}
  Art.staff(c,4,bot,w-8,g,'#8a745c',1);if(bt&&!r){c.fillStyle='#6d5b4b';c.font=`900 ${g*2.2}px "Noto Serif TC",serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(sig[0],g*4.3,bot-g*2.95);c.fillText(sig[1],g*4.3,bot-g*.95)}
  for(let i=a;i<b;i++){const[m,be]=N[i],cur=i===qi&&q.demo<0,dn=i<qi;
   if(br(i,acc)){x+=.7*sp;c.strokeStyle='#8a745c';c.lineWidth=Math.max(1,g*.1);c.beginPath();c.moveTo(x-g*1.25,bot);c.lineTo(x-g*1.25,bot-g*4);c.stroke()}
   if(i<show){if(cur){c.fillStyle=`rgba(230,150,40,${.25+.15*Math.sin(G.t*7)})`;c.beginPath();c.roundRect(x-g*.95,bot-g*5.9,g*1.9,g*8.2,6);c.fill()}Art.head(c,x,m,bot,g,q.bad>G.t-.25&&cur?'#d6203a':dn?'#c98a1e':'#2a1c38',be);
    if(sv.names){c.fillStyle=dn?'#a86f10':cur?'#b01e34':'#6d5b4b';c.font=`700 ${clamp(g*1.1,10,18)}px "Noto Sans TC",sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';putNm(c,m,x,top+rh-3,clamp(g*1.05,10,17))}}
   x+=Math.max(be,.8)*sp;acc+=be}
 });if(n0>18){c.fillStyle='#a4303a';c.font='700 14px "Noto Sans TC",sans-serif';c.textAlign='right';c.textBaseline='top';c.fillText(`第 ${off/16+1} 頁，共 ${Math.ceil(n0/16)} 頁`,w-6,0)}
}
function keys(){
 const c=kx,w=kw(),t=G.t;
 const hint=new Set();if(G.card&&G.card.hint)G.card.hint.forEach(m=>hint.add(m));if(G.seq&&G.seq.demo<0&&!G.seq.end&&(sv.hint||G.seq.i===0)){hint.add(G.seq.notes[G.seq.i][0])}
 else if(!G.card&&!G.seq&&sv.hint&&G.m==='play'&&!G.rest&&G.jam<=0&&G.idle>=cfg().hd+(cfg().hd||sv.diff>1?DIFF.hd[sv.diff]:0)){const n=focus(),s=G.shots.filter(s=>s.x<hx()+260).sort((a,b)=>a.x-b.x)[0],f=G.frags.find(f=>f.x<W-20&&f.x>hx());if(s)hint.add(s.m);else if(n&&n.x<W){if(n.sh)CHK[n.ch].forEach(m=>hint.add(m));else if(!n.ear)hint.add(n.seq[n.i])}else if(f)hint.add(f.m)}
 if(JP){padDraw(hint);return}
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#1a0f16';c.fillRect(0,0,KW,KH);
 const held=new Set(G.down.values()),pl=.5+.5*Math.sin(t*6);
 WHITE.forEach((m,i)=>{const x=i*w,p=held.has(m)||G.glow[m]>.7,y=p?5:0,gl=G.glow[m]||0;const g=c.createLinearGradient(0,0,0,KH);g.addColorStop(0,'#d9cfbf');g.addColorStop(.12,'#fbf6ea');g.addColorStop(.9,p?'#eadfca':'#fffaf0');g.addColorStop(1,'#cdbfa8');c.fillStyle=g;c.beginPath();c.roundRect(x+1.5,-8,w-3,KH+y-1,[0,0,9,9]);c.fill();
  const col=G.jam>0?'120,100,110':'232,150,60';if(gl>0){const a=c.createLinearGradient(0,0,0,KH);a.addColorStop(0,`rgba(${col},0)`);a.addColorStop(1,`rgba(${col},${gl*.75})`);c.fillStyle=a;c.beginPath();c.roundRect(x+1.5,-8,w-3,KH+y-1,[0,0,9,9]);c.fill()}
  if(hint.has(m)){c.fillStyle=`rgba(255,190,60,${.3+pl*.4})`;c.beginPath();c.roundRect(x+1.5,-8,w-3,KH+y-1,[0,0,9,9]);c.fill()}
  if(sv.names){const z=clamp(w*.24,12,24);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#3b2a3a';c.font=`700 ${z}px "Noto Sans TC",sans-serif`;c.fillText(SOL[m%12]+(m>71?'\u0307':''),x+w/2,KH-20+y*.5);if(KH>150){c.fillStyle='#9a8878';c.font=`500 ${z*.62}px "Noto Sans TC",sans-serif`;c.fillText(ABC[m%12],x+w/2,KH-24-z+y*.5)}}});
 for(const m of BLACK){const x=blackX(m),bw=w*.56,p=held.has(m)||G.glow[m]>.7,h=KH*.56+(p?4:0);c.fillStyle='rgba(20,10,20,.4)';c.beginPath();c.roundRect(x-bw/2+3,-6,bw,h+7,[0,0,7,7]);c.fill();const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2d2430');g.addColorStop(.8,'#120c16');g.addColorStop(1,'#3c3040');c.fillStyle=g;c.beginPath();c.roundRect(x-bw/2,-6,bw,h,[0,0,7,7]);c.fill();c.fillStyle='rgba(255,255,255,.09)';c.fillRect(x-bw/2+4,0,bw*.18,h-18);if(G.glow[m]>0||hint.has(m)){c.fillStyle=hint.has(m)?`rgba(255,190,60,${.35+pl*.4})`:`rgba(230,110,170,${G.glow[m]*.7})`;c.beginPath();c.roundRect(x-bw/2,-6,bw,h,[0,0,7,7]);c.fill()}}
 // 紅絨布與節拍燈
 c.fillStyle='#8a1f30';c.fillRect(0,0,KW,4);const b=G.m==='play'&&Snd.beatPhase();if(b){const a=Math.pow(1-b.ph,2.5);c.fillStyle=`rgba(255,220,130,${a})`;c.fillRect(0,0,KW,4)}
}

/* ---------- 抬頭顯示 ---------- */
const nfk=e=>e.fk?e.fk.filter((m,i)=>m&&i>=e.i).length:0;
let hc='';
function hud(force){
 const s=[G.hp,Math.round(G.mp),G.combo,G.form,G.forms.length,G.boss?Math.ceil(G.boss.hp):0,G.m,mulR(),Math.ceil(G.miss),G.jam>0].join();if(s===hc&&!force)return;hc=s;
 $('stage').classList.toggle('low',G.m==='play'&&G.hp>0&&G.hp<=3);if(G.combo>2&&G.combo>(G.cbo||0)&&$('combo').animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('combo').animate([{transform:'scale(1.28)'},{transform:'none'}],{duration:180,easing:'ease-out'});G.cbo=G.combo;$('hud').classList.toggle('on',G.m!=='title'&&(G.m!=='map'||!!G.seq));$('hearts').innerHTML=Array.from({length:6},(_,i)=>{const v=clamp(G.hp-i*2,0,2);return`<svg viewBox="0 0 24 22"><path d="M12 21C3 14 1 10 1 6.500 1 3 4 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20 1 23 3 23 6.500 23 10 21 14 12 21Z" fill="#2b1c3a" stroke="#fff2d8" stroke-width="1.6"/>${v?`<path d="M12 21C3 14 1 10 1 6.500 1 3 4 1 6.500 1 9 1 11 2.500 12 4.500${v>1?' 13 2.500 15 1 17.500 1 20 1 23 3 23 6.500 23 10 21 14 12 21':''}Z" fill="#e8455c"/>`:''}</svg>`}).join('');
 $('hearts').setAttribute('aria-label','生命 '+G.hp/2);$('miss').innerHTML='走音 '+[0,1,2,3,4].map(i=>`<i class="${G.jam>0||i<Math.ceil(G.miss)?'x':''}"></i>`).join('');$('miss').classList.toggle('on',G.miss>.05||G.jam>0);$('combo').textContent=G.m==='play'&&(G.combo>2||G.rec&&G.rec.length>4)?(G.combo>2?G.combo+' 連擊　':'')+'集氣 ×'+mulR():'';
 const F=FORMS[G.form],u=$('ult');u.hidden=!G.forms.some(f=>FORMS[f].ult);u.style.setProperty('--p',(G.mp>=100?G.mp-100:G.mp)+'%');u.classList.toggle('full',G.mp>=100);u.classList.toggle('max',G.mp>=200);const ul=G.mp>=200?'全曲':'絕招';if(u.firstChild.textContent!==ul)u.firstChild.textContent=ul;$('bosshp').style.width=(G.boss?G.boss.hp/G.boss.max*100:0)+'%';
 if(force){$('forms').innerHTML=G.forms.length>1?G.forms.map(f=>`<button data-f="${f}" class="${f===G.form?'sel':''}" aria-label="變身${FORMS[f].name}"><canvas width="88" height="88"></canvas><span>${FORMS[f].name}</span></button>`).join(''):'';$('forms').querySelectorAll('button').forEach(b=>{Art.portrait(b.firstChild.getContext('2d'),88,88,b.dataset.f)})}
}
$('forms').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.f!==G.form&&!G.seq&&!G.card){G.form=b.dataset.f;ring(hx(),gy-44,FORMS[G.form].col,120);Snd.fx('frag');hud(1)}};
$('ult').onclick=ult;
let tt;function toast(s,h='',d=4){const b=$('toast');b.querySelector('b').textContent=h;b.querySelector('span').textContent=s;b.classList.add('on');DeckTime.clear(tt);tt=DeckTime.after(()=>b.classList.remove('on'),d*1000)}
function banner(a,b){const e=$('banner');e.innerHTML='<h2></h2><p></p>';e.children[0].textContent=a;e.children[1].textContent=b;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
let prev;function pause(){if(G.m==='map'||G.m==='title'||G.m==='end'||$('sheet').open)return;prev=G.m;G.m='pause';sheet('pause')}
$('pause').onclick=pause;
// 試聽：同時只播一首。點另一首就換歌，點同一首就停止；播完、停止或關閉視窗後恢復原本的背景音樂
let PV=null;
function endPreview(stop){const p=PV;if(!p)return;PV=null;DeckTime.clear(p.t);p.b.classList.remove('playing');if(p.txt)p.b.firstChild.nodeValue=p.txt;if(stop)Snd.stopSong();if(Snd.mode===null)Snd.setMode(p.mode)}
function preview(b,play){const same=PV&&PV.b===b;endPreview(true);if(same||!Snd.on)return;const p=PV={b,mode:Snd.mode,txt:b.firstChild.nodeType===3?b.firstChild.nodeValue:''};Snd.setMode(null);if(Snd.music)Snd.music.gain.setTargetAtTime(0,Snd.ctx.currentTime,.05);b.classList.add('playing');
 const nm=p.txt.replace(/^(聆聽|試奏)/,''),go=()=>{if(PV!==p)return;if(Snd.ready<Snd.total){if(p.txt)b.firstChild.nodeValue='載入中'+nm;p.t=DeckTime.after(go,150);return}const d=play();if(p.txt)b.firstChild.nodeValue='停止'+nm;p.t=DeckTime.after(()=>{if(PV===p)endPreview(false)},d*1000+600)};go()}
$('sheet').addEventListener('close',()=>{endPreview(true);if(G.m==='pause')G.m=prev||'play';if(G.m==='map')hud(1)});
// 每一關可以直接進入的段落
function sections(i){const o=[[0,'從頭開始']];LEVELS[i].script.forEach((s,pc)=>{const n=s[0]==='lesson'?'樂理：'+LESSON[s[1]].t:s[0]==='bridge'?s[3]:s[0]==='morph'?'變身：'+FORMS[s[1]].name:s[0]==='quiz'?'問答':s[0]==='gate'?'樂譜門':s[0]==='boss'?'魔王':s[0]==='wave'&&s.some(x=>/^golem/.test(x))?'音樂盒巨人':'';if(n)o.push([pc,n])});return o}
function skip(){const s=sections(G.lv).find(x=>x[0]>G.pc);if(s)enter(s[0]);else if(G.lv<LEVELS.length-1){G.lv++;G.dist=0;enter(0)}}
function sheet(k){
 endPreview(true);
 const b=$('shb');$('sht').textContent=k==='book'?'樂譜冊':k==='teach'?'老師模式':k==='pause'?'暫停':k==='codex'?'圖鑑':'怎麼玩';
 if(k==='pause')b.innerHTML=`<div class="col"><button class="big" data-a="close">繼續</button><button data-a="names">音名：${sv.names?'顯示':'隱藏'}</button><button data-a="hint">亮鍵提示：${sv.hint?'開':'關（絕招威力 1.3 倍）'}</button><button data-a="snd">聲音：${Snd.on?'開':'關'}</button><button data-a="ctl">操作方式：${JP?'簡譜按鈕（手機）':'鋼琴鍵（平板、電腦）'}</button>${G.bt?'<button data-a="flee">離開戰鬥，回到地圖</button>':''}${G.teach?`<button data-a="skip">跳到下一段</button><button data-a="teach">老師模式選關</button>`:''}<button data-a="codex">圖鑑</button><button data-a="title">回到標題</button></div>`;
 if(k==='codex')b.innerHTML='<h3>作曲家</h3><div class="ppl">'+ORDER.map(f=>{const F=FORMS[f],l=sv.bio[f]||[];return`<article><canvas data-p="${f}" width="180" height="200"></canvas><div><h4>${F.full}</h4><small>${F.life}</small>${BIO[f].map((x,i)=>l.includes(i)?`<p>${x}</p>`:'<p class="lock">尚未找到的生平碎片</p>').join('')}${sv.forms.includes(f)?`<p class="n">${NOTE[f]}</p>`:''}</div></article>`}).join('')+'</div><h3>樂譜</h3><div class="col row">'+Object.keys(SONGS).map(k=>`<button data-s="${k}">聆聽《${SONGS[k].name}》<small>${SONGS[k].by}，${SONGS[k].year}</small></button>`).join('')+'</div><h3>學過的樂理</h3>'+(sv.les.length?'<dl>'+sv.les.filter(i=>LESSON[i]).map(i=>`<dt>${LESSON[i].t}</dt><dd>${LESSON[i].b}</dd>`).join('')+'</dl>':'<p class="lock">開始闖關後會收錄在這裡。</p>')+'<h3>音色來源</h3><p class="n">鋼琴：Salamander Grand Piano，Alexander Holm，CC BY 3.0。其他樂器：FluidR3 GM SoundFont。</p>';
 if(k==='book'){b.innerHTML=bookHTML();bookDraw(b)}
 if(k==='teach')b.innerHTML=`<p>可以直接進入劇情或任何一關的任何段落。這裡的進度不會改動平常的存檔。</p><div class="col row"><button data-a="god">不扣血：${sv.god?'開':'關'}</button><button data-a="thint">亮鍵提示：${sv.hint?'開':'關'}</button></div><h3>劇情</h3><div class="chips">${PRESETS.map((p,i)=>`<button data-story="${i}">${p.n}</button>`).join('')}</div>`+LEVELS.map((l,i)=>`<h3>${i+1}　${l.name}<small>${l.sub}</small></h3><div class="chips">${sections(i).map(([pc,n])=>`<button data-g="${i},${pc}">${n}</button>`).join('')}</div>`).join('');
 if(k==='how')b.innerHTML='<h3>地圖</h3><dl><dt>走路</dt><dd>左下搖桿，或直接在畫面上拖曳。電腦用方向鍵。</dd><dt>對話、調查</dt><dd>靠近人物或物品，按右下的按鈕，或輕點畫面。電腦按 Z 或 Enter。</dd><dt>樂譜冊</dt><dd>看碎片收集率、夥伴和目前目標。進度會自動存檔。</dd></dl><h3>戰鬥</h3><dl><dt>攻擊</dt><dd>彈出敵人頭上的音。有好幾個音時，由左到右依序彈完。</dd><dt>走音</dt><dd>彈錯會累積走音，滿五格就會反傷自己。滑過琴鍵只有聲音，不會攻擊。</dd><dt>和弦</dt><dd>三個音同時按，打破護盾。第三關起要彈指定的和弦。</dd><dt>音階與分解和弦</dt><dd>依序彈四個相鄰的鍵，或把和弦拆開彈，可以推進多個敵人的樂句。</dd><dt>顫音</dt><dd>兩個相鄰的音快速輪流，張開護盾。</dd><dt>紅框、藍框</dt><dd>紅框要踩在拍子上彈；藍框只能靠耳朵聽。</dd><dt>休止符</dt><dd>看到巨大的休止符就停手。</dd><dt>絕招</dt><dd>能量滿一圈可以彈一段旋律；滿兩圈可以「完整演奏」整份樂譜，效果最強。按「絕招」後選一招。故事模式要先收集該曲六成以上的碎片，才能完整演奏。</dd><dt>集氣</dt><dd>彈得越準，集氣越快；連續彈錯會變慢。戰鬥結束時準確率 70% 以上會掉落樂譜碎片，90% 以上掉兩片。</dd><dt>雜音與陷阱</dt><dd>打叉的灰色音符直接跳過。飄過來的紫色 ✕ 音符不要彈，它會自己消失。</dd><dt>難度</dt><dd>在樂譜冊裡可以隨時調整。</dd></dl><p class="n">平板橫放最好玩。手機會自動改用簡譜按鈕：左手 1 2 3 和高音，右手 4 5 6 7，遇到升降音就按住 ♯♭ 再彈；三和弦可以很快地接連按。電腦可用 A 到 ; 彈白鍵，W E T Y U O P 彈黑鍵，空白鍵放絕招。沒聲音時請檢查靜音與音量。</p>';
 b.querySelectorAll('[data-p]').forEach(c=>Art.portrait(c.getContext('2d'),180,200,c.dataset.p));const d=$('sheet');if(!d.open)d.showModal();b.scrollTop=0;
}
$('shb').onclick=e=>{const b=e.target.closest('button');if(!b)return;Snd.init();Snd.wake();const a=b.dataset.a;if(b.dataset.g){const[l,p]=b.dataset.g.split(',').map(Number);b.textContent='載入中';begin(l,p,true);return}if(a==='ctl'){swap();sheet('pause')}if(a==='teach')sheet('teach');if(a==='god'){sv.god=!sv.god;save();sheet('teach')}if(a==='thint'){sv.hint^=1;save();sheet('teach')}if(a==='skip'){$('sheet').close();G.m='play';skip()}if(b.dataset.s){preview(b,()=>Snd.perform(b.dataset.s,true));return}
 if(a==='close')$('sheet').close();if(a==='names'){sv.names^=1;save();sheet('pause')}if(a==='hint'){sv.hint^=1;save();sheet('pause')}if(a==='snd'){Snd.on=!Snd.on;sheet('pause')}if(a==='codex')sheet('codex');if(a==='title'){G.m='title';$('sheet').close();G.card=null;$('card').className='';toTitle()}};
$('shx').onclick=()=>$('sheet').close();
$('bcodex').onclick=()=>sheet('codex');$('bhow').onclick=()=>sheet('how');$('bteach').onclick=()=>sheet('teach');$('bctl').onclick=$('swap').onclick=swap;
function levels(){$('lvs').innerHTML=LEVELS.map((l,i)=>`<button data-l="${i}" ${i>sv.lv?'disabled':''}><b>${l.name}</b><small>${i>sv.lv?'尚未抵達':l.sub}</small></button>`).join('')}
let loading=0;
async function loadSnd(){if(loading)return false;loading=1;Snd.init();Snd.wake();const b=$('go'),h=b.textContent;const t0=Date.now();while(Snd.ready<Snd.total&&Date.now()-t0<20000){b.textContent=`調音中 ${Math.round(Snd.ready/Snd.total*100)}%`;await new Promise(r=>DeckTime.after(r,80))}if(sv.gfx!==0){b.textContent='點亮燈火';await Promise.race([HD.load(),new Promise(r=>DeckTime.after(r,25000))])}b.textContent=h;loading=0;return true}
async function begin(lv,pc,teach){if(!await loadSnd())return;G.bt=null;$('sheet').close();start(lv,pc,teach)}
$('lvs').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)begin(+b.dataset.l)};
addEventListener('deck-menu',()=>{G.down.clear();S.keys={};S.stick=null});
addEventListener('pointerup',()=>Snd.wake());

let lt=0;function loop(n){const dt=Math.min(.05,(n-lt)/1000||0);lt=n;if(!G.manual){step(dt);draw();hud()}DeckTime.frame(loop)}
G.step=step;G.draw=()=>{draw();hud()};G.press=press;G.start=start;G.ultGo=ult;
levels();control();addEventListener('resize',()=>{if(!sv.ctl)control()});document.fonts&&document.fonts.ready.then(size);size.on=1;DeckTime.frame(loop);
