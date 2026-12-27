{
const $=i=>document.getElementById(i),ids=Object.keys(HERO),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('mocai-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('mocai-'+k,JSON.stringify(v))}catch{}}};
const okTeam=t=>Array.isArray(t)&&t.length<4&&t.every(i=>HERO[i])&&new Set(t).size===t.length;
const sel=Object.assign({me:['sushi','hanyu','ouyang'],foe:[],lv:0},store.get('team3',{}));if(!okTeam(sel.me))sel.me=[];if(!okTeam(sel.foe))sel.foe=[];if(!(sel.lv in[0,0,0]))sel.lv=0;
const seen=new Set(store.get('seen',[]));let mute=store.get('mute',false),edit=0;
const X={v:1}; // 時間倍率（正常為 1）
// ---------- 音效（ZzFX） ----------
const SND={move:[.4,0,300,,.01,.02,1],rot:[.5,0,420,,.02,.04,1],lock:[.7,.05,110,,.02,.08,2],line:[1,0,520,.01,.08,.22,1,1.5,,,180,.06],hit:[1.3,.1,90,,.06,.25,4,1,-2],ult:[1.4,0,160,.05,.3,.6,1,1.6,3,,220,.12],ok:[1,0,660,.01,.1,.3,1,1.6,,,220,.08],no:[1,0,200,.02,.14,.25,2,1,-3],win:[1.3,0,523,.02,.3,.6,1,1.5,,,262,.12,.2],ko:[1.6,.05,70,.02,.25,.7,3,1.5,-1]};
const last={};const sfx=n=>{if(mute||X.v>1)return;const t=DeckTime.now();if(t-(last[n]||0)<40)return;last[n]=t;try{zzfxX.resume();zzfx(...SND[n])}catch{}};
const TUNE=[0,2,4,2,7,4,2,0,-3,0,2,4,2,0,-3,-5];let beat=0;DeckTime.every(()=>{if(mute||X.v>1||S?.ph!=='play'||document.hidden)return;try{zzfx(.2,0,294*2**(TUNE[beat++%16]/12),.01,.06,.35,1,1.4)}catch{}},430);

// ---------- 規則 ----------
const R=24,V=R-2,C=10,HP=60,ROUND=99,LV=[{n:'學徒',t:4000,bad:.4,en:.75,act:.22,sw:.1},{n:'名家',t:2300,bad:.2,en:.95,act:.5,sw:.35},{n:'宗師',t:1350,bad:.04,en:1.05,act:.8,sw:.7}];
const good=new AI({heightWeight:.510066,linesWeight:.760666,holesWeight:.35663,bumpinessWeight:.184483}),sloppy=new AI({heightWeight:.5,linesWeight:.2,holesWeight:.06,bumpinessWeight:.02});
const DMG=[0,5,12,20,30],BEAT={攻:'擾',擾:'守',守:'攻'};
let S=null,scene=null;
const bonds=t=>Object.keys(BOND).map(b=>[b,t.filter(i=>HERO[i].tags.includes(b)).length]).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]);
const bonus=t=>{const b=bonds(t)[0];return b?(b[1]===3?100:50):0};
const team=(list,cpu)=>({cpu,m:list.map(id=>({id,h:HERO[id],hp:HP,ko:false})),i:0,en:bonus(list),g:new Grid(R,C),bag:new RandomPieceGenerator(),cur:null,next:null,fall:0,lock:0,think:0,plan:null,combo:0,fx:{},flash:[],cdA:0,cdS:0,skill:0,mull:0,ver:0,as:1});
const act=t=>t.m[t.i],foe=t=>t===S.a?S.b:S.a,bench=t=>t.m.filter((f,i)=>!f.ko&&i!==t.i),mate=t=>{const b=bench(t);return b.length?b[t.as%b.length]:null};
function spawn(t){t.turned=false;t.cur=t.next||t.bag.nextPiece();t.next=t.skill>0?(t.skill--,Piece.fromIndex(6)):t.bag.nextPiece();t.fall=t.lock=t.think=0;t.plan=null;
 if(!t.g.valid(t.cur)){t.g=new Grid(R,C);t.ver++;scene.say(t,'畫布滿了！');hit(t,12,{raw:1})}}
const shiftP=(t,d)=>{const ok=d<0?t.cur.moveLeft(t.g):t.cur.moveRight(t.g);if(ok){t.lock=0;if(!t.cpu)sfx('move')}};
function slam(t){while(t.cur.moveDown(t.g));place(t)}
function place(t){t.g.addPiece(t.cur);const rows=[];for(let r=0;r<R;r++)if(t.g.isLine(r))rows.push(r);
 const n=t.g.clearLines(),f=foe(t);t.ver++;if(!t.cpu||n)sfx(n?'line':'lock');
 let extra=0
 if(n&&!t.cpu&&S.path>=0){
  if(Poetry.trigger(S.path,n,S.prevLines,t.turned)){
   S.triggers++
   if(S.path===0)extra=6
   if(S.path===1)t.en=Math.min(300,t.en+35)
   if(S.path===2)t.fx.shield=Math.max(4000,t.fx.shield||0)
   scene.say(t,Poetry.paths[S.path][0]+' · '+['傷害 +6','靈感 +35','護盾 4 秒'][S.path])
  }else if(S.path===1)scene.say(t,'再消 '+n+' 行，疊字！')
  S.prevLines=n
 }
 if(n){t.combo++;t.flash=rows.map(r=>({r,t:220}));t.en=Math.min(300,t.en+(n*22+(n>1?10:0))*(t.fx.bloom>0?2:1)*(t.cpu?LV[S.lv].en:1));
  scene.attack(t);if(n>1)garbage(f,n-1);if(t.combo>1&&(t.cpu||S.path<0))scene.say(t,t.combo+' 連擊！');spawn(t);hit(f,DMG[n]+extra+(t.combo-1)*2,{by:t})}
 else{t.combo=0;spawn(t);if(Math.random()<.04)scene.say(t,act(t).h.taunt[Math.random()*3|0])}
 dirty=true}
// 傷害統一由這裡結算；屬性相剋 ×1.25／×0.85
function hit(t,d,{by=null,raw=0}={}){if(S.ph!=='play')return;const f=act(t);let k=1;
 if(by){const a=act(by).h.role,b=f.h.role;if(BEAT[a]===b)k=1.25;else if(BEAT[b]===a)k=.85;if(by.fx.focus>0)k*=1.6}
 if(!raw&&t.fx.shield>0)k*=.5;d=Math.max(1,Math.round(d*k));f.hp=Math.max(0,f.hp-d);scene.hurt(t,d,by&&BEAT[act(by).h.role]===f.h.role);dirty=true;if(f.hp<=0)ko(t)}
const heal=(t,n,f=act(t))=>{f.hp=Math.min(HP,f.hp+n);dirty=true};
function lift(t){t.ver++;if(!t.cur)return;while(!t.g.valid(t.cur)&&t.cur.row>0)t.cur.row--;if(!t.g.valid(t.cur)){t.cur=t.cur.clone();t.cur.row=0;for(let r=0;r<5;r++)t.g.cells[r].fill(0);let n=0;while(!t.g.valid(t.cur)&&n++<12)t.cur.column+=t.cur.column>4?-1:1;if(!t.g.valid(t.cur))t.cur=t.bag.nextPiece()}t.plan=null;t.think=0}
function garbage(t,n){const hole=Math.random()*C|0;for(;n--;){t.g.cells.shift();t.g.cells.push(Array.from({length:C},(_,c)=>c===hole?0:0x8a8f99))}lift(t)}
function cut(t,n){for(;n--;){t.g.cells.pop();t.g.cells.unshift(Array(C).fill(0))}lift(t)}
const BAD=['fog','spin','lost','tiny','haste'],cleanse=t=>{for(const k of BAD)delete t.fx[k];t.ver++};
const curse=(t,k,ms)=>{if(t.fx.calm>0)return scene.say(t,'不受干擾！');t.fx[k]=ms;t.ver++};
// k=1 完整效果；k=.5 被破招
const FX={
 flood(t,f,k){for(let i=0;i<12*k;i++){const c=Math.random()*C|0,h=f.g.columnHeight(c);if(h<R-5)f.g.cells[R-1-h][c]=0xc98b3a}f.g.clearLines();lift(f)},
 heal(t,f,k){heal(t,12*k);cut(t,k<1?1:2)},fog(t,f,k){curse(f,'fog',9000*k)},spin(t,f,k){curse(f,'spin',9000*k)},lost(t,f,k){curse(f,'lost',8000*k)},tiny(t,f,k){curse(f,'tiny',9000*k)},haste(t,f,k){curse(f,'haste',9000*k)},
 shift(t,f,k){f.g.cells.forEach((row,r)=>{if(r>R-1-(k<1?6:15)){const n=1+Math.random()*(C-1)|0;row.push(...row.splice(0,n))}});lift(f)},
 bloom(t,f,k){heal(t,9*k);t.fx.bloom=10000*k},wave(t,f,k){cut(t,k<1?1:3);garbage(f,k<1?1:3)},wall(t,f,k){garbage(f,k<1?1:2)},
 shield(t,f,k){t.fx.shield=8000*k},team(t,f,k){t.fx.shield=5000*k;for(const m of bench(t))heal(t,10*k,m)},recruit(t,f,k){t.fx.shield=4000*k;t.en=Math.min(300,t.en+50*k)},calm(t,f,k){cleanse(t);t.fx.calm=10000*k},
 snipe(){},clean(t,f,k){cut(t,k<1?1:3)},escape(t,f,k){cut(t,k<1?1:2);cleanse(t)},
 tidy(t){let n=10;for(let r=R-1;r>1&&n;r--)for(let c=0;c<C&&n;c++)if(!t.g.cells[r][c]&&R-r<t.g.columnHeight(c)){t.g.cells[r][c]=0xf4bf2a;n--}t.g.clearLines();cleanse(t);lift(t)},
 focus(t,f,k){t.fx.focus=8000*k},skill(t){t.skill=2;t.next=Piece.fromIndex(6)},grow(t,f,k){t.fx.grow=10000*k},drain(t,f,k){const n=Math.min(f.en,70*k);f.en-=n;t.en=Math.min(300,t.en+n)},
 phase(t,f,k){cut(t,1)},pile(){},brave(){}};
const POW=(t,w)=>({snipe:17,phase:13,flood:8,haste:8,wall:8,pile:7+Math.min(12,t.g.height()),brave:7+Math.round((1-act(t).hp/HP)*16)}[w.fx]??6);

// ---------- 招式指令 ----------
const wait=ms=>new Promise(r=>{let done=()=>{DeckTime.clear(id);skip=null;r()};const id=DeckTime.after(done,ms/X.v);skip=done});let skip=null;
const can=(t,k)=>k==='s0'||k==='s1'?t.en>=100:k==='su'?t.en>=300:k==='as'?t.en>=100&&t.cdA<=0&&!!mate(t):k==='sw'?t.cdS<=0&&bench(t).length>0:false;
async function cast(t,k){const g=S;if(g?.ph!=='play'||!can(t,k))return;
 if(k==='sw'){const n=t.m.findIndex((m,i)=>i!==t.i&&m===mate(t));t.i=n;t.cdS=12000;t.as=0;scene.dress(t);scene.say(t,'換我上場！');sfx('rot');dirty=true;return}
 g.ph='hold';keys.clear();sfx('ult');const who=k==='as'?mate(t):act(t),ws=k==='su'?who.h.works:[who.h.works[k==='s1'?1:0]],f=foe(t);
 t.en-=k==='su'?300:100;if(k==='as'){t.cdA=14000;t.as++}
 for(const w of ws){seen.add(w.id);if(!g.used.has(w.id))g.used.set(w.id,null)}
 let p=1;const q=ws[Math.random()*ws.length|0];
 if(t.cpu&&g.time-g.lastQ>22000){g.lastQ=g.time;const right=await quiz(t,who,q);if(S!==g)return;g.used.set(q.id,right);if(right)p=.5}
 else{banner(t,who,ws,k);await wait(k==='su'?2100:1500)}
 if(S!==g)return;$('ban').hidden=true;$('ov').hidden=true;g.ph='play';if(k==='as')scene.assist(t,who);scene.special(t,k==='su');scene.say(t,ws.map(w=>w.move).join('＋')+'！');
 let d=0;for(const w of ws){d+=POW(t,w);FX[w.fx](t,f,p)}if(k==='su')d+=8;if(p<1)scene.say(f,'看穿了！');hit(f,d*p,{by:t,raw:ws.some(w=>w.fx==='phase')});dirty=true}
async function ko(t){const g=S;g.ph='ko';keys.clear();const f=act(t),o=foe(t);f.ko=true;scene.fall(t);sfx('ko');dirty=true;await wait(1200);if(S!==g)return;
 if(!t.m.some(m=>!m.ko))return finish(o===g.a);
 t.i=t.m.findIndex(m=>!m.ko);t.g=new Grid(R,C);t.next=null;t.combo=0;t.skill=0;t.fx={};o.fx={};t.ver++;o.ver++;t.cdS=t.cdA=0;spawn(t);heal(o,10);g.clock=ROUND;g.round++;scene.dress(t);dirty=true;
 banner(t,act(t),null,'第 '+g.round+' 回合');await wait(1700);if(S!==g)return;$('ban').hidden=true;g.ph='play'}
function cpu(t,dt){const L=LV[S.lv],dizzy=t.fx.fog>0||t.fx.spin>0||t.fx.lost>0||t.fx.tiny>0;
 if(!t.plan){const ai=Math.random()<(dizzy?.75:L.bad)?sloppy:good;t.plan=ai.best(t.g,[t.cur])||t.cur.clone();t.from=t.cur.column;t.think=0}
 t.think+=dt*(t.fx.haste>0?.7:1);const p=t.think/L.t;
 if(p>.25&&t.cur.cells!==t.plan.cells){t.cur.cells=t.plan.cells;t.cur.row=t.plan.row}
 if(p>.3)t.cur.column=Math.round(t.from+(t.plan.column-t.from)*Math.min(1,(p-.3)/.4));
 if(p<.95&&t.g.height()<R-8)t.cur.row=Math.max(t.cur.row,Math.min(3,p*4|0));
 if(p>=1){t.cur=t.plan;slam(t);if(S.ph!=='play')return}
 t.mull+=dt;if(t.mull>900){t.mull=0;if(Math.random()>L.act)return;const r=act(t),o=act(foe(t)),low=r.hp<HP*.4;
  if(can(t,'sw')&&BEAT[o.h.role]===r.h.role&&Math.random()<L.sw&&BEAT[o.h.role]!==mate(t).h.role)return cast(t,'sw');
  if(can(t,'su')&&Math.random()<.6)return cast(t,'su');
  if(t.en>=100&&(t.en>=200||low||Math.random()<.5)){const c=['s0','s1'];if(can(t,'as'))c.push('as');cast(t,c[Math.random()*c.length|0])}}}
const keys=new Map();
function human(t,dt){for(const[k,v]of keys){v.t+=dt;if(v.t>v.n){v.n=v.t+(k==='down'?45:55);if(k==='down'){if(t.cur.moveDown(t.g))t.fall=0}else shiftP(t,(k==='left'?-1:1)*(t.fx.lost>0?-1:1))}}
 const sp=Math.max(300,680-S.time/900)/(t.fx.haste>0?3.5:1);t.fall+=dt;while(t.fall>sp){t.fall-=sp;if(t.cur.moveDown(t.g))t.lock=0}
 if(!t.cur.canMoveDown(t.g)){t.lock+=dt;if(t.lock>520)place(t)}}
function tick(dt){if(S.clock>10&&S.clock-dt/1000<=10){$('view').animate?.([{filter:'brightness(1)'},{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:600});}S.time+=dt;S.clock-=dt/1000;
 for(const t of[S.a,S.b]){for(const k in t.fx){const v=t.fx[k];t.fx[k]-=dt;if(k==='grow'&&v>0&&Math.floor(v/1000)!==Math.floor(t.fx[k]/1000))heal(t,1.4);if(t.fx[k]<=0){delete t.fx[k];t.ver++}}
  for(const x of t.flash)x.t-=dt;t.flash=t.flash.filter(x=>x.t>0);const a=t.cdA>0,s=t.cdS>0;t.cdA-=dt;t.cdS-=dt;if(a!==t.cdA>0||s!==t.cdS>0)dirty=true}
 if(S.clock<=0){S.clock=0;const a=act(S.a).hp,b=act(S.b).hp;scene.say(a<b?S.a:S.b,'時間到！');act(a<b?S.a:S.b).hp=0;ko(a<b?S.a:S.b);return}
 human(S.a,dt);if(S.ph==='play')cpu(S.b,dt)}
function cmd(k){const t=S?.a;if(S?.ph==='hold'||S?.ph==='ko'){if($('ov').hidden)skip?.();return}if(S?.ph!=='play')return;const d=t.fx.lost>0?-1:1;
 if(k==='left')shiftP(t,-d);else if(k==='right')shiftP(t,d);else if(k==='rot'){const before=JSON.stringify(t.cur.cells);t.cur.rotate(t.g);if(JSON.stringify(t.cur.cells)!==before)t.turned=true;t.lock=0;sfx('rot')}else if(k==='down'){if(t.cur.moveDown(t.g))t.fall=0}else if(k==='drop')slam(t);else cast(t,k)}

// ---------- 畫面（Phaser） ----------
const PIG={0x0000AA:0xf4bf2a,0xC0C0C0:0x3f7fd0,0xAA00AA:0xe8792b,0x00AAAA:0xd8402c,0x00AA00:0x3f9c63,0xAA5500:0xa86bc4,0xAA0000:0x58c1cf};
const hex=c=>parseInt(c.slice(1),16);
class Battle extends Phaser.Scene{
 constructor(){super('battle')}
 create(){this.bg=this.add.image(0,0,'__DEFAULT');this.bn=[0,1,2,3].map(()=>this.add.image(0,0,'__DEFAULT').setOrigin(.5,1).setVisible(false));this.f=[0,1].map(()=>this.add.image(0,0,'__DEFAULT').setOrigin(.5,1));this.hp=this.add.image(0,0,'__DEFAULT').setOrigin(.5,1).setVisible(false).setDepth(5);this.frame=this.add.graphics();
  const d=this.make.graphics({add:false});d.fillStyle(0xffffff).fillCircle(8,8,8);d.generateTexture('dot',16,16);d.destroy();
  this.box=[0,1].map(()=>{const c=this.add.container(0,0);c.st=this.add.graphics();c.dy=this.add.graphics();c.add([c.st,c.dy]);c.key='';return c});this.nx=this.add.graphics();
  const T={fontFamily:'"Noto Sans TC",sans-serif',fontSize:'24px',fontStyle:'bold',color:'#f6edd8'};this.lab=[this.add.text(0,0,'下一塊',T),this.add.text(0,0,'電腦的畫布',T)];this.st1=[0,1].map(()=>this.add.text(0,0,'',{...T,fontSize:'22px',color:'#f4bf2a'}).setDepth(7));
  this.talk=[0,1].map(()=>this.add.text(0,0,'',{...T,fontSize:'23px',color:'#1c1a22',backgroundColor:'#f6edd8',padding:{x:12,y:8},wordWrap:{width:280,useAdvancedWrap:true}}).setOrigin(.5,0).setDepth(9).setAlpha(0));
  this.nums=Array.from({length:6},()=>this.add.text(0,0,'',{fontFamily:'"Noto Serif TC",serif',fontSize:'48px',fontStyle:'900',color:'#fff',stroke:'#d8402c',strokeThickness:8}).setOrigin(.5).setDepth(10).setAlpha(0));this.nn=0;
  this.em=this.add.particles(0,0,'dot',{speed:{min:80,max:420},lifespan:650,scale:{start:1,end:0},gravityY:500,emitting:false}).setDepth(8);
  scene=this;this.layout();new ResizeObserver(()=>this.layout()).observe($('view'))}
 reset(){this.tweens.killAll();this.time.removeAllEvents();this.cameras.main.resetFX();this.em.killAll();this.hp.setVisible(false);for(const x of[...this.talk,...this.nums])x.setAlpha(0);this.box.forEach(b=>b.key='');this.last='';this.layout();this.dress(S.a);this.dress(S.b)}
 dress(t){const i=this.idx(t),f=this.f[i];this.tweens.killTweensOf(f);f.setTexture('fig-'+act(t).id).setFlipX(i===1).setAngle(0).setAlpha(1).setScale(this.fs).clearTint().setPosition(this.home[i],this.st.y+this.st.h-6);
  bench(t).concat(null,null).slice(0,2).forEach((m,j)=>{const b=this.bn[i*2+j];b.setVisible(!!m&&!this.wide||!!m);if(m)b.setTexture('fig-'+m.id).setFlipX(i===1).setScale(this.fs*.46).setTint(0xb8c0d0).setPosition(this.st.x+(i?this.st.w-34-j*(this.wide?46:62):34+j*(this.wide?46:62)),this.st.y+this.st.h*(this.wide?.5:.62))});
  if(!calm)this.tweens.add({targets:f,scaleY:this.fs*1.025,duration:650+i*90,yoyo:true,repeat:-1});
  if(i===1){this.bg.setTexture('art-'+act(t).h.stage);this.cover()}}
 cover(){const t=this.st,b=this.bg,k=Math.max(t.w/b.width,t.h/b.height),cw=t.w/k,ch=t.h/k,ox=(b.width-cw)/2,oy=(b.height-ch)*.4;b.setOrigin(0).setScale(k).setCrop(ox,oy,cw,ch).setPosition(t.x-ox*k,t.y-oy*k)}
 layout(){const v=$('view');if(!v.clientWidth||!v.clientHeight)return;const wide=v.clientWidth>v.clientHeight*1.15,W=wide?1200:720,H=wide?660:Math.round(Math.max(740,Math.min(1200,720*v.clientHeight/v.clientWidth)));
  if(this.scale.gameSize.width!==W||this.scale.gameSize.height!==H)this.scale.setGameSize(W,H);this.scale.getParentBounds();this.scale.refresh();
  this.wide=wide;let nx,cx,cy;
  if(wide){this.st={x:410,y:36,w:380,h:450};this.B=[{x:100,y:36,c:28},{x:820,y:36,c:28}];this.N={x:540,y:548};nx=[410,512];cx=820;cy=2}
  else{// 直式：依螢幕高度分配舞台與棋盤，格子盡量大、列數固定
   const sh=Math.round(Math.max(196,Math.min(350,H*.27))),y=sh+16,c=Math.min(36,Math.floor((H-y-6)/V)),c2=Math.min(22,Math.floor((c*V-200)/V)),w=Math.max(10*c2,170),x=Math.round((720-10*c-56-w)/2),x2=x+10*c+56;
   this.st={x:0,y:0,w:720,h:sh};this.B=[{x,y,c},{x:x2,y:y+c*V-c2*V,c:c2}];this.N={x:x2+4,y:y+48};nx=[x2,y];cx=x2;cy=y+c*V-c2*V-38}
  this.fs=wide?.64:.84*this.st.h/356;this.lab[0].setPosition(...nx);this.lab[1].setPosition(cx,cy);
  const t=this.st;this.home=wide?[t.x+96,t.x+t.w-96]:[214,506];this.cover();
  this.talk.forEach((x,i)=>x.setPosition(wide?t.x+t.w/2:this.home[i]+(i?40:-40),t.y+10+(wide?i*70:0)));this.st1.forEach((x,i)=>x.setPosition(t.x+(i?t.w-10:10),t.y+t.h-34).setOrigin(i,0));
  this.box.forEach((c,i)=>{c.setPosition(this.B[i].x+5*this.B[i].c,this.B[i].y+V/2*this.B[i].c);c.key=''});this.last='';this.frame.clear().lineStyle(5,0xf6edd8).strokeRect(t.x+2,t.y+2,t.w-4,t.h-4);if(S){this.dress(S.a);this.dress(S.b)}}
 update(_,dt){if(!S||DeckTime.paused)return;dt=Math.min(dt,50);if(S.ph==='play')for(let i=0;i<X.v&&S?.ph==='play';i++)tick(dt);if(!S)return;this.board(S.a,0);this.board(S.b,1);
  const c=Math.ceil(S.clock);if(c!==this.ck){this.ck=c;$('clock').textContent=c}if(dirty){dirty=false;hud()}}
 cell(g,x,y,c,col,a=1){g.fillStyle(col,a).fillRect(x+1,y+1,c-2,c-2);g.fillStyle(0xffffff,.28*a).fillRect(x+1,y+1,c-2,c*.16);g.fillStyle(0,.25*a).fillRect(x+1,y+c-1-c*.14,c-2,c*.14)}
 board(t,i){const{c}=this.B[i],b=this.box[i],Q=-5*c,Y=-V/2*c,fog=t.fx.fog>0,key=t.ver+'|'+fog+(t.fx.haste>0)+(t.fx.shield>0);
  b.setAngle(t.fx.spin>0?(calm?8:Math.sin(S.time/650)*24):0).setScale(t.fx.tiny>0?.5:t.fx.spin>0?.82:1);
  if(b.key!==key){b.key=key;const g=b.st.clear();g.fillStyle(0x0a1e3f,.96).fillRect(Q,Y,10*c,V*c);g.lineStyle(1,0xf6edd8,.1);for(let x=1;x<10;x++)g.lineBetween(Q+x*c,Y,Q+x*c,-Y);for(let y=1;y<V;y++)g.lineBetween(Q,Y+y*c,-Q,Y+y*c);
   for(let r=2;r<R;r++)for(let q=0;q<C;q++){const v=t.g.cells[r][q];if(v)this.cell(g,Q+q*c,Y+(r-2)*c,c,fog?0x7f8aa0:PIG[v]||v,fog?.22:1)}
   g.lineStyle(4,t.fx.haste>0?0xd8402c:t.fx.shield>0?0x58c1cf:0xf6edd8).strokeRect(Q,Y,10*c,V*c)}
  const g=b.dy.clear();if(t.cur){const dr=(p,gh)=>{for(let r=0;r<p.cells.length;r++)for(let q=0;q<p.cells.length;q++){const v=p.cells[r][q],y=p.row+r-2;if(!v||y<0)continue;if(gh)g.lineStyle(2,PIG[v],.75).strokeRect(Q+(p.column+q)*c+2,Y+y*c+2,c-4,c-4);else this.cell(g,Q+(p.column+q)*c,Y+y*c,c,PIG[v])}};
   if(!t.cpu&&!fog){const h=t.cur.clone();while(h.moveDown(t.g));dr(h,true)}dr(t.cur)}
  for(const f of t.flash)g.fillStyle(0xfff3c4,f.t/220).fillRect(Q,Y+(f.r-2)*c,10*c,c);
  if(i===0){const k=fog?'':t.next;if(k!==this.last){this.last=k;const n=this.nx.clear();if(k)k.cells.forEach((row,r)=>row.forEach((v,q)=>v&&this.cell(n,this.N.x+q*32,this.N.y+r*32,32,PIG[v])))}}}
 idx(t){return t===S.a?0:1}
 attack(t){const i=this.idx(t),f=this.f[i],B=this.B[i];this.em.setParticleTint(hex(act(t).h.tone));for(const x of t.flash)this.em.explode(6,B.x+5*B.c,B.y+(x.r-1.5)*B.c);this.lunge(f,i,this.home[i])}
 lunge(f,i,x){if(this.lg?.[i])this.lg[i].remove();f.x=x;f.angle=0;(this.lg??=[])[i]=this.tweens.add({targets:f,x:this.home[1-i]+(i?110:-110),angle:i?-14:14,duration:120,yoyo:true,ease:'Quad.In',onComplete:()=>{f.x=x;f.angle=0}})}
 hurt(t,d,crit){const i=this.idx(t),f=this.f[i],y=this.st.y+this.st.h*.55;sfx('hit');this.em.explode(Math.min(24,10+d),this.home[i],y);f.setTint(0xff8a7a);this.time.delayedCall(200,()=>f.clearTint());if(!calm&&d>9)this.cameras.main.shake(140,.002+Math.min(d,30)*.0002);
  const n=this.nums[this.nn++%6];this.tweens.killTweensOf(n);n.setText((crit?'剋制 ':'')+'-'+d).setPosition(this.home[i],y-30).setAlpha(1).setScale(.7+Math.min(d,30)*.02);this.tweens.add({targets:n,y:y-110,alpha:0,duration:850})}
 fall(t){const i=this.idx(t),f=this.f[i];this.tweens.killTweensOf(f);this.tweens.add({targets:f,angle:i?80:-80,alpha:.5,duration:500})}
 assist(t,m){const i=this.idx(t),h=this.hp;this.tweens.killTweensOf(h);h.setTexture('fig-'+m.id).setFlipX(i===1).setScale(this.fs).setVisible(true).setAlpha(1).setPosition(this.st.x+(i?this.st.w-60:60),this.st.y+this.st.h-6);this.tweens.add({targets:h,x:this.home[1-i]+(i?100:-100),duration:240,ease:'Quad.In',yoyo:true,hold:260,onComplete:()=>h.setVisible(false)})}
 special(t,big){const i=this.idx(t),s=this.st;this.lunge(this.f[i],i,this.home[i]);this.em.setParticleTint(hex(act(t).h.tone));if(!calm)this.cameras.main.flash(big?380:200,246,237,216);for(let k=0;k<(big?9:5);k++)this.time.delayedCall(k*60,()=>this.em.explode(9,s.x+s.w*(i?1-k/9:k/9),s.y+s.h*(.3+Math.random()*.5)))}
 say(t,m){const x=this.talk[this.idx(t)];this.tweens.killTweensOf(x);x.setText(m).setAlpha(1);this.tweens.add({targets:x,alpha:0,delay:1600,duration:300})}
}
let game=null;const loaded=new Set;
async function prepare(keys){if(!game)await new Promise((r,j)=>{if(!window.Phaser)return j('引擎沒有載入');game=new Phaser.Game({type:Phaser.AUTO,parent:'view',width:720,height:984,transparent:true,banner:false,audio:{noAudio:true},input:{mouse:false,touch:false,keyboard:false,gamepad:false},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[]});
  const add=()=>{game.scene.add('battle',Battle,true);const w=()=>scene?r():DeckTime.after(w,20);w()};game.isBooted?add():game.events.once('ready',add)});
 await Promise.all([...new Set(keys)].filter(k=>!loaded.has(k)).map(k=>new Promise((r,j)=>{const m=new Image;m.onload=()=>{game.textures.addImage(k,m);loaded.add(k);r()};m.onerror=()=>j(k);m.src=k.startsWith('fig-')?FIG[k.slice(4)]:ART[k.slice(4)]})))}

// ---------- 對戰介面 ----------
let dirty=false;const url=u=>`background-image:url(&quot;${u}&quot;)`,role=r=>`<span class="role ${r}">${r}</span>`;
for(const i of[0,1])$('sd'+i).innerHTML=`<div class="por"></div><div><div class="nm"></div><div class="bar"><i></i></div></div><div class="sub"><u></u><u></u><u></u><div class="stk"><s><i></i></s><s><i></i></s><s><i></i></s></div></div>`;
const D=[0,1].map(i=>{const r=$('sd'+i),q=s=>r.querySelector(s);return{por:q('.por'),nm:q('.nm'),bar:q('.bar'),hp:q('.bar i'),u:[...r.querySelectorAll('u')],s:[...r.querySelectorAll('.stk s')],id:''}});
function hud(){[S.a,S.b].forEach((t,i)=>{const d=D[i],f=act(t),key=f.id+t.m.map(m=>m.ko)+t.i;if(d.id!==key){d.id=key;d.por.style.backgroundImage=`url("${FIG[f.id]}")`;d.nm.innerHTML=role(f.h.role)+f.h.name;t.m.forEach((m,j)=>{d.u[j].style.backgroundImage=`url("${FIG[m.id]}")`;d.u[j].className=m.ko?'ko':j===t.i?'now':''})}
  d.hp.style.width=f.hp/HP*100+'%';d.bar.classList.toggle('lo',f.hp<HP*.3);d.s.forEach((s,j)=>{const v=Math.max(0,Math.min(100,t.en-j*100));s.firstChild.style.width=v+'%';s.className=v>=100?'full':''})});
 const t=S.a,h=act(t).h,m=mate(t),L={s0:[h.works[0].move,'1 格'],s1:[h.works[1].move,'1 格'],as:['援護',m?m.h.name:'無隊友'],sw:['換人',m?m.h.name:'無隊友'],su:['超必殺','3 格']};
 for(const k in L){const b=$('k-'+k),x=L[k][0]+'<small>'+L[k][1]+'</small>';if(b.h!==x){b.h=x;b.innerHTML=x}b.classList.toggle('on',can(t,k))}}
function banner(t,who,ws,k){const b=$('ban');b.hidden=true;void b.offsetWidth;b.className=t.cpu?'r':'';b.innerHTML=`<img src="${FIG[who.id]}" alt=""><div>${ws?`<h2>${k==='as'?'援護　':k==='su'?'超必殺　':''}${ws.map(w=>w.move).join('＋')}</h2>${ws.map(w=>`<p class="q">${w.quote}</p>`).join('')}<p>${who.h.name}${[...new Set(ws.map(w=>w.title))].join('')}｜${ws.map(w=>FXT[w.fx]).join('；')}</p>`:`<h2>${k}　${who.h.name}</h2><p class="q">${who.h.open}</p><p>改編台詞</p>`}</div>`;b.hidden=false}
$('ban').onclick=()=>skip?.();
const show=h=>{const o=$('ov');o.innerHTML=h;o.hidden=false;o.scrollTop=0;return o},click=b=>new Promise(r=>b.addEventListener('click',r,{once:true}));
async function quiz(t,who,w){const[q,a,why]=w.q[Math.random()*w.q.length|0],mix=a.map((x,i)=>({x,i})).sort(()=>Math.random()-.5);
 const o=show(`<div class="box cut"><div class="pic" style="${url(ART[w.art])}"><img src="${FIG[who.id]}" alt="" style="right:0;transform:scaleX(-1)"><span style="right:auto;left:8px">${DRAWN[w.art]?'意境示意圖':'原作（公共領域）'}</span></div><div class="in"><span class="tag">對手絕招　${w.move}</span><p class="q">${w.quote}</p><h3>破招題：${q}</h3><div class="ans">${mix.map(m=>`<button data-i="${m.i}">${m.x}</button>`).join('')}</div><div id="why"></div></div></div>`);
 const i=await new Promise(r=>o.querySelectorAll('.ans button').forEach(b=>b.onclick=()=>r(+b.dataset.i))),right=i===0;sfx(right?'ok':'no');
 o.querySelectorAll('.ans button').forEach(b=>{b.disabled=true;if(b.dataset.i==='0')b.className='ok';else if(+b.dataset.i===i)b.className='no';else b.hidden=true});
 $('why').innerHTML=`<h3>${right?'破招成功，效果減半！':'這次沒看穿，下次就會了'}</h3><p>${why}</p><p class="sm">${who.h.name}${w.title}</p><div class="end"><button class="go">繼續對戰</button></div>`;const b=$('why').querySelector('button');b.scrollIntoView({block:'nearest'});b.focus({preventScroll:true});await click(b);return right}
const others=(ex,n)=>ids.filter(i=>!ex.includes(i)).sort(()=>Math.random()-.5).slice(0,n);
const literary=new URLSearchParams(location.search).has('poetry');
if(literary)document.querySelector('#menu h1').textContent='詩畫流派';
async function start(){if(start.busy)return;start.busy=true;const btn=$('start');btn.textContent='準備中…';
 try{const path=literary?await Poetry.choose():-1;
 if(sel.foe.length<3)sel.foe=[...sel.foe,...others([...sel.me,...sel.foe],3-sel.foe.length)];store.set('team3',sel);const all=[...sel.me,...sel.foe];
  $('menu').classList.add('off');await prepare([...all.map(i=>'fig-'+i),...sel.foe.map(i=>'art-'+HERO[i].stage)]);
  const g=S={path,triggers:0,prevLines:0,a:team(sel.me),b:team(sel.foe,true),lv:sel.lv,ph:'intro',time:0,lastQ:-1e9,clock:ROUND,round:1,used:new Map};$('ban').hidden=true;spawn(g.a);spawn(g.b);g.a.as=g.b.as=0;scene.reset();D[0].id=D[1].id='';hud();
  const side=(t,n)=>{const b=bonds(t.m.map(m=>m.id))[0];return`<div>${t.m.map(m=>`<img src="${FIG[m.id]}" alt="${m.h.name}">`).join('')}<h3>${n}</h3><p>${t.m.map(m=>role(m.h.role)+m.h.name).join(' ')}</p><p class="sm">${b?`羈絆「${b[0]}」：開場靈感 ${b[1]===3?'1 格':'半格'}`:'沒有羈絆'}</p><p>${act(t).h.name}：「${act(t).h.open}」</p></div>`};
  const o=show(`<div class="box"><span class="tag">改編台詞</span><div class="vsb">${side(g.a,'我方')}${side(g.b,'電腦')}</div><p class="sm">攻剋擾、擾剋守、守剋攻。被剋時記得換人。</p>${g.path>=0?'<p><b>'+Poetry.paths[g.path][0]+' · '+Poetry.paths[g.path][4]+'</b></p>':''}<div class="end"><button class="go">開戰！</button></div></div>`);
  start.busy=false;btn.textContent='出戰';const b=o.querySelector('.go');b.focus({preventScroll:true});await click(b);if(S!==g)return;$('ov').hidden=true;g.ph='play'}
 catch(e){console.error(e);start.busy=false;btn.textContent='載入失敗，再試一次';S=null;$('menu').classList.remove('off')}}
const key=w=>w.title.replace(/[〈〉《》]/g,'');
const wk=(h,w,x='')=>`<div class="wk"><div style="${url(ART[w.art])}"></div><div><h3 style="margin:0">${h.name}${w.title}</h3><p class="q">${w.quote}</p><p>${w.note}</p>${x}<button data-rd="${w.id}">${FULL[key(w)]?'讀全文與賞析':NOFULL[key(w)]?'原文連結與賞析':'看作品與賞析'}</button></div></div>`,all=ids.flatMap(i=>HERO[i].works.map(w=>[HERO[i],w]));
// 閱讀頁：全文、遊戲中出現的名句標色、教學網站連結
let rdBack=null;function read(id){const[h,w]=all.find(([,w])=>w.id===id),k=key(w),same=h.works.filter(x=>key(x)===k),T=FULL[k],R=$('rd'),pure=s=>s.replace(/[^\u4e00-\u9fff]/g,'');
 const marked=p=>{let hit=[];for(const x of same)for(const seg of x.quote.split('……')){const q=pure(seg);let map=[],s='';[...p].forEach((c,i)=>{if(/[\u4e00-\u9fff]/.test(c)){s+=c;map.push(i)}});const i=s.indexOf(q);if(q&&i>=0)hit.push([map[i],map[i+q.length-1]+1])}
  hit.sort((a,b)=>b[0]-a[0]);for(const[a,b]of hit)p=p.slice(0,a)+'<mark>'+p.slice(a,b)+'</mark>'+p.slice(b);return p};
 const paint=h.field==='繪畫',poem=h===HERO.libai;rdBack=document.activeElement;
 R.innerHTML=`<header><b>${w.title}</b>${T?'<button id="fz">字級</button>':''}<button id="rc">返回</button></header><div class="pg"><p><b>${h.name}</b>　${h.era}（${h.years}）　${w.src}</p>${paint?`<h3>${DRAWN[w.art]?'意境示意圖（非原作，原作請看下方連結）':'原作'}</h3><img class="art" src="${ART[w.art]}" alt="${w.title}">`:T?`<h3>全文</h3><div class="tx ${poem?'po':''}">${T.map(p=>`<p>${marked(p)}</p>`).join('')}</div><p class="sm">標色處是遊戲中的招式名句。各版本用字略有出入，考試請以課本為準。</p>`:`<h3>全文</h3><p>${NOFULL[k]||''}</p>`}
 <h3>${paint?'作品重點':'名句重點'}</h3>${same.map(x=>`<p><b>${x.quote}</b><br>${x.note}</p>`).join('')}<h3>賞析與教學網站</h3>${(LINKS[k]||[]).map(([t,s,u])=>`<a class="lk" href="${u}" target="_blank" rel="noopener"><span>${t}<small>${s}</small></span></a>`).join('')}</div>`;
 R.hidden=false;R.scrollTop=0;let z=store.get('fz',20);R.style.setProperty('--fs',z+'px');if(T)$('fz').onclick=()=>{z=z>=28?18:z+2;store.set('fz',z);R.style.setProperty('--fs',z+'px')};$('rc').onclick=shut;$('rc').focus({preventScroll:true})}
const shut=()=>{$('rd').hidden=true;$('rd').innerHTML='';rdBack?.focus?.({preventScroll:true})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-rd]');if(b)read(b.dataset.rd)});addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('rd').hidden)shut()});
window.addEventListener('deck-menu',()=>{keys.clear();g0=null});try{DeckTime.track(zzfxX)}catch{}

function finish(win){window.dispatchEvent(new CustomEvent('deck-result',{detail:win?'上場獲勝':'上場落敗'}));const g=S;g.ph='end';sfx('win');store.set('seen',[...seen]);const used=all.filter(([,w])=>g.used.has(w.id)).filter(([,w],i,a)=>a.findIndex(([,y])=>key(y)===key(w))===i),h=act(win?g.a:g.b).h,score=[...g.used.values()].filter(v=>v!==null);
 show(`<div class="box"><h2>${win?'我方獲勝！':'電腦獲勝'}</h2><p class="q">${h.name}：「${h.win}」</p>${g.path>=0?'<p>'+Poetry.paths[g.path][1]+' · '+Poetry.paths[g.path][0]+' 觸發 '+g.triggers+' 次</p>':''}<p class="sm">改編台詞${score.length?`　｜　破招題答對 ${score.filter(Boolean).length} / ${score.length}`:''}</p><div class="end"><button class="go" id="nx">${win?'迎戰下一隊':'再戰一場'}</button><button id="home">重新選人</button></div>${used.length?'<h3>這場遇到的作品</h3>'+used.map(([h,w])=>{const r=g.used.get(w.id);return wk(h,w,r===null?'':`<p class="sm">${r?'破招題答對了':'破招題答錯，再看一次說明'}</p>`)}).join(''):''}</div>`);
 $('nx').onclick=()=>{if(win)sel.foe=others([...sel.me,...sel.foe],3);start()};$('home').onclick=home}
function home(){S=null;skip?.();$('ov').hidden=true;$('ban').hidden=true;$('menu').classList.remove('off');menu()}
function pause(){if(S?.ph!=='play')return;const g=S;g.ph='pause';keys.clear();show(`<div class="box"><h2>暫停中</h2><p>鍵盤：← → 移動，↑ 旋轉，↓ 加速，空白鍵落底，1、2 絕招，3 援護，4 換人，5 超必殺，P 暫停。</p><p>觸控：左手三鍵移動（下方頂點是加速），右手大鍵旋轉；也可以在畫面上點一下旋轉、左右拖曳移動、快速下滑落底。</p><div class="end"><button class="go" id="res">繼續</button><button id="snd">${mute?'開啟':'關閉'}聲音</button><button id="quit">離開對戰</button></div></div>`);
 $('res').onclick=()=>{$('ov').hidden=true;if(S===g)g.ph='play'};$('snd').onclick=e=>{mute=!mute;store.set('mute',mute);e.target.textContent=(mute?'開啟':'關閉')+'聲音'};$('quit').onclick=home}

// ---------- 選角 ----------
let cur=sel.me[0]||'sushi';
function menu(){store.set('team3',sel);[sel.me,sel.foe].forEach((t,k)=>{const b=bonds(t)[0];$('tm'+k).className='team'+(edit===k?' on':'');$('tm'+k).innerHTML=`<h2>${k?'電腦':'我方'}<span>${b?b[0]:''}</span></h2>`+[0,1,2].map(i=>t[i]?`<button class="slot" data-i="${i}" aria-label="移除${HERO[t[i]].name}" style="${url(FIG[t[i]])}"></button>`:`<button class="slot no">${k?'隨機':'第'+(i+1)+'位'}</button>`).join('')});
 $('grid').innerHTML=ids.map(i=>`<button data-id="${i}" class="${i===cur?'on':''} ${sel.me.includes(i)||sel.foe.includes(i)?'used':''}" style="--c:${HERO[i].role==='攻'?'#a5392c':HERO[i].role==='守'?'#2b6f50':'#69438f'}"><i style="${url(FIG[i])}"></i><span>${HERO[i].name.length>3?HERO[i].name.slice(0,2)+'<wbr>'+HERO[i].name.slice(2):HERO[i].name}</span></button>`).join('');
 $('lv').textContent='難度：'+LV[sel.lv].n;const n=3-sel.me.length;$('start').textContent=n?`還要選 ${n} 位`:'出戰';$('start').disabled=!!n;$('start').style.opacity=n?.5:1;WorldMap.mark(sel.me,sel.foe);WorldMap.focus(cur)}
function pick(id){cur=id;const t=edit?sel.foe:sel.me,o=edit?sel.me:sel.foe;if(t.includes(id))t.splice(t.indexOf(id),1);else if(t.length<3){if(o.includes(id))o.splice(o.indexOf(id),1);t.push(id);sfx('ok')}menu()}
WorldMap.onPick(pick);$('grid').onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.id)};
for(const k of[0,1])$('tm'+k).onclick=e=>{const b=e.target.closest('.slot'),t=k?sel.foe:sel.me;if(b?.dataset.i&&edit===k){t.splice(+b.dataset.i,1)}edit=k;menu()};
$('lv').onclick=()=>{sel.lv=(sel.lv+1)%3;menu()};$('rand').onclick=()=>{if(edit)sel.foe=others(sel.me,3);else{sel.me=others([],3);sel.foe=sel.foe.filter(i=>!sel.me.includes(i))}cur=(edit?sel.foe:sel.me)[0];menu()};$('start').onclick=start;$('pause').onclick=pause;
$('how').onclick=()=>{show(`<div class="box"><h2>玩法</h2><h3>組隊</h3><p>選三位作者，照順序上場。三位都倒下就輸了。先點「電腦」欄，也能指定對手。</p><h3>攻擊</h3><p>排滿橫列就攻擊並累積靈感，最多 3 格。每回合 99 秒，時間到時體力少的一方倒下。</p><h3>戰術</h3><ul><li><b>絕招</b>（1 格）：每位作者有兩招，效果不同</li><li><b>援護</b>（1 格）：替補隊友衝出來放他的第一招</li><li><b>換人</b>（免費，需冷卻）：避開不利的屬性</li><li><b>超必殺</b>（3 格）：兩招一起放</li></ul><p>屬性：攻剋擾、擾剋守、守剋攻，剋制時傷害多四分之一。</p><h3>羈絆</h3><ul>${Object.entries(BOND).map(([k,v])=>`<li><b>${k}</b>：${v}</li>`).join('')}</ul><p>同隊兩位有羈絆，開場多半格靈感；三位多一格。</p><h3>破招</h3><p>電腦放絕招時可能出題，答對效果減半。</p><div class="end"><button class="go" id="cl">知道了</button></div></div>`);$('cl').onclick=()=>$('ov').hidden=true};
$('book').onclick=()=>{const G=new Map;for(const[h,w]of all){const k=key(w);G.has(k)?G.get(k)[1].push(w):G.set(k,[h,[w]])}const got=[...G.values()].filter(([,ws])=>ws.some(w=>seen.has(w.id))).length;
 show(`<div class="box"><h2>作品圖鑑</h2><p>共 ${G.size} 件作品，對戰中遇過 ${got} 件。</p>${[...G.values()].map(([h,ws])=>wk(h,ws[0],`<p class="sm">${ws[0].src}｜招式：${ws.map(w=>w.move).join('、')}${ws.some(w=>seen.has(w.id))?'｜已遇過':''}</p>`)).join('')}<div class="end" style="position:sticky;bottom:0"><button class="go" id="cl">關閉</button></div></div>`);$('cl').onclick=()=>$('ov').hidden=true};
// ---------- 輸入 ----------
const press=k=>{cmd(k);if(S?.ph==='play'&&['left','right','down'].includes(k))keys.set(k,{t:0,n:190})};
$('pad').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(b){e.preventDefault();press(b.dataset.k)}});
for(const t of['pointerup','pointercancel','blur'])addEventListener(t,()=>keys.clear());document.addEventListener('contextmenu',e=>{if(e.target.closest('#game'))e.preventDefault()});
const KEY={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rot',ArrowDown:'down',' ':'drop',1:'s0',2:'s1',3:'as',4:'sw',5:'su'};
addEventListener('keydown',e=>{if(!S||!$('ov').hidden)return;if(['p','P','Escape'].includes(e.key))return pause();const k=KEY[e.key];if(k){e.preventDefault();if(!e.repeat)press(k)}});addEventListener('keyup',e=>keys.delete(KEY[e.key]));
let g0=null;const view=$('view');view.addEventListener('pointerdown',e=>{g0={x:e.clientX,x0:e.clientX,y0:e.clientY,t:DeckTime.now(),m:0}});
view.addEventListener('pointermove',e=>{if(!g0||S?.ph!=='play')return;while(Math.abs(e.clientX-g0.x)>24){const d=Math.sign(e.clientX-g0.x);g0.x+=d*24;g0.m=1;cmd(d<0?'left':'right')}});
view.addEventListener('pointerup',e=>{if(!g0)return;const dy=e.clientY-g0.y0,q=DeckTime.now()-g0.t;if(!g0.m&&S?.ph==='play'){if(dy>50&&q<350)cmd('drop');else if(Math.hypot(dy,e.clientX-g0.x0)<12)cmd('rot')}g0=null});

menu();document.fonts?.ready.then(()=>{if(!S)menu()});

}
