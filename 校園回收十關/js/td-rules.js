// ===== 規則核心：不碰畫面，可單獨測試 =====
const W=400,H=540;
let ROUTES,PATHS,SPOTS,TAP,STAGE,WAVES,FLY,TD_KIT,TD_COIN,TD_ID;
// 把折線轉成等距取樣點，轉角稍微修圓
const mkPaths=()=>ROUTES.map((r,ri)=>{const c=[r[0]];for(let i=1;i<r.length-1;i++){const[a,b,d]=[r[i-1],r[i],r[i+1]],q=(p)=>{const l=Math.hypot(p[0]-b[0],p[1]-b[1]),k=Math.min(ri===FLY?70:22,l/2)/l;return[b[0]+(p[0]-b[0])*k,b[1]+(p[1]-b[1])*k]},s=q(a),e=q(d);
   for(let t=0;t<=1.001;t+=.125)c.push([(1-t)**2*s[0]+2*t*(1-t)*b[0]+t*t*e[0],(1-t)**2*s[1]+2*t*(1-t)*b[1]+t*t*e[1]])}c.push(r[r.length-1]);
  const o=[];let rest=0;for(let i=1;i<c.length;i++){const dx=c[i][0]-c[i-1][0],dy=c[i][1]-c[i-1][1],l=Math.hypot(dx,dy);let s=rest;for(;s<l;s+=2)o.push([c[i-1][0]+dx*s/l,c[i-1][1]+dy*s/l]);rest=s-l}return o});
const at=(p,d)=>{const a=PATHS[p];return a[Math.max(0,Math.min(a.length-1,d/2|0))]};
// cat：paper 紙類、bottle 瓶罐、box 紙餐盒、trash 一般垃圾、bat 電池
const KINDS={
 news:{name:'報紙',cat:'paper',hp:34,spd:36,coin:7,leak:1,tip:'乾淨的紙，直接進紙類桶。怕水，濕透就只能當垃圾。'},
 carton:{name:'貼膠帶紙箱',cat:'paper',hp:60,tape:50,spd:27,coin:11,leak:2,tip:'先拆掉膠帶，才能進紙類桶。也怕水。'},
 pet:{name:'沒喝完的寶特瓶',cat:'bottle',hp:40,grime:34,spd:38,coin:8,leak:1,tip:'先倒空沖洗，再進瓶罐桶。'},
 can:{name:'鋁罐',cat:'bottle',hp:22,grime:18,spd:68,coin:6,leak:1,tip:'滾得很快，一樣要先沖洗。'},
 glass:{name:'果醬玻璃罐',cat:'bottle',hp:90,grime:60,spd:25,coin:13,leak:2,tip:'又重又黏，沖洗要花時間。'},
 box:{name:'油膩紙餐盒',cat:'box',hp:42,grime:46,spd:33,coin:9,leak:1,tip:'有防水塑膠膜，不能進紙類桶。洗掉油污後進餐盒桶。'},
 cup:{name:'打翻的飲料杯',cat:'box',hp:40,grime:70,spd:30,coin:12,leak:2,tip:'邊走邊灑，會弄髒旁邊的東西。紙杯屬於紙餐盒這一類。'},
 tissue:{name:'用過衛生紙',cat:'trash',hp:26,spd:42,coin:5,leak:1,tip:'不能回收，交給垃圾夾。'},
 dbag:{name:'沾湯汁塑膠袋',cat:'trash',hp:34,spd:40,coin:8,leak:1,fly:1,tip:'會飛，不走走廊。髒塑膠袋不能回收，用垃圾夾或電風扇對付。'},
 bat:{name:'廢電池',cat:'bat',hp:1,spd:30,coin:18,leak:4,tip:'要單獨回收，只有環保股長能撿。碰到水花或壓扁機會冒煙，附近的站會停擺。'},
 sack:{name:'混合垃圾袋',cat:'trash',hp:260,tape:110,spd:22,coin:10,leak:5,tip:'拆解桌拆開後，裡面的東西才能分類。整袋夾走會浪費 4 件可回收物。'},
 boss:{name:'便當山大王',cat:'box',hp:620,grime:1000,spd:12.5,coin:120,leak:20,tip:'沿路掉紙餐盒，臭氣會讓附近的站停擺。先沖掉油污才收得動。'}};
const TOWERS={
 wash:{name:'沖洗站',cost:70,range:80,cd:.9,dmg:18,splash:26,does:'洗掉髒污。水花會弄濕旁邊的紙。',A:['高壓水柱','只沖一個目標，力道很強，沒有水花'],B:['泡泡噴灑','範圍加大，還會讓目標變慢']},
 cut:{name:'拆解桌',cost:70,range:78,cd:.7,dmg:17,does:'拆膠帶、開垃圾袋。',A:['電動拆箱','拆解力大增'],B:['拆袋高手','拆開時多賺 6 元，掉出來的東西會先停住']},
 paper:{name:'紙類桶',cost:60,range:76,cd:.6,dmg:15,does:'收乾淨的報紙和拆好的紙箱。',A:['打包機','一次收三件'],B:['集點加倍','收到的錢變兩倍']},
 bottle:{name:'瓶罐桶',cost:60,range:76,cd:.6,dmg:15,does:'收洗乾淨的寶特瓶、鋁罐、玻璃罐。',A:['壓扁機','範圍攻擊，但壓到電池會冒煙'],B:['集點加倍','收到的錢變兩倍']},
 box:{name:'餐盒桶',cost:60,range:76,cd:.6,dmg:15,does:'收洗乾淨的紙餐盒和紙杯。',A:['堆疊架','連續收就越收越快'],B:['集點加倍','收到的錢變兩倍']},
 grab:{name:'垃圾夾',cost:50,range:80,cd:.8,dmg:17,does:'夾走一般垃圾。也能硬夾可回收物，但沒錢又拉低回收率。',A:['超長夾','射程和力道大增'],B:['分類眼','專夾一般垃圾，力道三倍']},
 fan:{name:'電風扇',cost:80,range:72,cd:4,dmg:0,does:'讓範圍內的東西變慢。',A:['強風','每 4 秒把東西往回吹，飛的吹更遠'],B:['涼風','附近的站加快四分之一']}};
const COL={paper:'paper',bottle:'bottle',box:'box'};
function stat(t){const b=TOWERS[t.k],s={range:b.range,cd:b.cd,dmg:b.dmg*(t.lv>1?1.6:1),splash:b.splash||0,slow:t.k==='fan'?(t.lv>1?.5:.65):0};
 if(t.lv>1)s.range+=6;const A=t.br==='A',B=t.br==='B';
 if(t.k==='wash'){if(A){s.dmg*=2.6;s.splash=0}if(B){s.dmg*=1.25;s.splash=48;s.slow=.6}}
 if(t.k==='cut'){if(A)s.dmg*=2.4;if(B)s.dmg*=1.4}
 if(COL[t.k]){if(B)s.dmg*=1.5;if(A)s.dmg*=1.5;if(t.k==='paper'&&A)s.multi=3;if(t.k==='bottle'&&A)s.splash=42;if(t.k==='box'&&A)s.cd/=1+Math.min(8,t.chain||0)*.15}
 if(t.k==='grab'){if(A){s.dmg*=2;s.range+=40}if(B)s.dmg*=3}
 if(t.k==='fan'&&t.br)s.range+=14;
 if(t.s===TAP&&t.k==='wash')s.dmg*=1.4;if(t.s===STAGE)s.range*=1.25;return s}
const upCost=t=>t.lv===1?Math.round(TOWERS[t.k].cost*.8):t.lv===2?120:0;
const sellOf=t=>Math.round(t.paid*.7);
const LIFE=20,SKILL={call:{name:'全班動員',cd:34},rain:{name:'雷陣雨',cd:45},cheer:{name:'廣播加油',cd:40}};
// ===== 地圖 =====
// 一波：[種類, 數量, 間隔秒, 開始秒, 路線]
const W5=[
 {t:'早自習',g:[['news',6,1.5,0,0],['tissue',3,2.2,4,0]]},
 {t:'第一節下課',g:[['pet',7,1.5,0,0],['tissue',3,2,5,0]]},
 {t:'體育課後',g:[['can',9,.8,0,0],['pet',4,1.6,5,0],['news',5,1.4,9,0]]},
 {t:'午餐時間',g:[['box',9,1.3,0,0],['tissue',5,1.4,4,1],['bat',1,1,10,0]],n:'側門打開了，那條路很短'},
 {t:'起風了',g:[['dbag',7,1.4,0,2],['carton',6,2,2,0],['can',6,.8,10,1]],n:'塑膠袋會從空中飛過'},
 {t:'大掃除',g:[['sack',3,6,0,0],['glass',4,2.4,3,0],['bat',2,5,8,1],['news',5,1.2,14,1]]},
 {t:'午後點心',g:[['cup',4,3,0,0],['box',8,1.2,1,0],['carton',5,1.8,8,0],['dbag',6,1.3,10,2],['pet',6,1.2,14,1]]},
 {t:'便當山大王',g:[['boss',1,1,0,0],['can',10,.8,6,1],['news',6,1.3,14,0],['sack',2,8,18,0],['bat',2,7,20,1],['dbag',6,1.6,26,2]],n:'魔王來了'}];
const W4=[
 {t:'早自習',g:[['news',8,1.2,0,0],['tissue',4,1.8,4,0]]},
 {t:'第一節下課',g:[['pet',11,1.05,0,0],['tissue',5,1.4,5,0]]},
 {t:'體育課後',g:[['can',14,.6,0,0],['news',9,.95,4,0],['pet',5,1,11,0]]},
 {t:'午餐時間',g:[['box',14,.85,0,0],['pet',8,1,6,0],['tissue',7,.9,10,0]],n:'紙餐盒來了，不能進紙類桶'},
 {t:'午休鐘響',g:[['can',16,.45,0,0],['box',14,.75,4,0],['news',10,.8,7,0],['glass',6,1.5,9,0],['pet',10,.7,14,0],['tissue',6,.8,17,0]],n:'最後一波，全部一起來'}];
const TDMAP={
 4:{coin:240,kit:['wash','paper','bottle','box','grab'],fly:-1,gate:0,tap:4,stage:8,waves:W4,
  routes:[[[200,24],[200,112],[62,112],[62,232],[338,232],[338,352],[92,352],[92,452],[300,452],[300,508]]],
  spots:[[130,60],[270,82],[130,172],[200,172],[270,172],[130,292],[200,292],[270,292],[150,402],[220,402],[290,402],[190,508],[370,412]]},
 5:{coin:240,kit:['wash','cut','paper','bottle','box','grab','fan'],fly:2,gate:1,tap:5,stage:9,waves:W5,
  routes:[[[-24,72],[300,72],[300,182],[92,182],[92,300],[312,300],[312,420],[62,420],[62,508]],[[424,360],[312,360],[312,420],[62,420],[62,508]],[[400,-20],[250,150],[190,330],[62,508]]],
  spots:[[110,126],[180,126],[250,126],[354,126],[42,242],[150,242],[220,242],[290,242],[110,360],[180,360],[250,360],[130,474],[210,474]]}};
function loadMap(id){const m=TDMAP[id];TD_ID=id;ROUTES=m.routes;SPOTS=m.spots;TAP=m.tap;STAGE=m.stage;WAVES=m.waves;FLY=m.fly;TD_KIT=m.kit;TD_COIN=m.coin;PATHS=mkPaths()}
function newGame(bonus=0){return{map:TD_ID,t:0,coin:TD_COIN+bonus,life:LIFE,wave:0,on:false,spawn:[],en:[],tw:[],id:1,hero:{x:200,y:242,tx:200,ty:242,cd:0},sk:{call:0,rain:0,cheer:0},cheer:0,chain:0,
 ok:{},waste:{},leak:{},over:'',ev:[]}}
const inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
const pos=e=>at(e.p,e.d);const dist=(e,x,y)=>{const q=pos(e);return Math.hypot(q[0]-x,q[1]-y)};
const ready=e=>e.grime<=0&&e.tape<=0;
function addEnemy(g,k,p,d=0,o={}){const K=KINDS[k],mul=k==='boss'?1:1+Math.max(0,g.wave-1)*.09;const e={id:g.id++,k,cat:K.cat,p,d,hp:K.hp*mul,mh:K.hp*mul,grime:(K.grime||0)*mul,mg:Math.max(1,(K.grime||0)*mul),tape:(K.tape||0)*mul,mt:Math.max(1,(K.tape||0)*mul),wet:0,slow:0,sf:1,stop:0,a:0,b:0,...o};g.en.push(e);return e}
function startWave(g){if(g.over||g.wave>=WAVES.length||g.spawn.length)return false;const early=g.en.length;if(g.wave&&early){const b=Math.min(30,early*4);g.coin+=b;g.ev.push(['early',b])}
 for(const[k,n,gap,s,p]of WAVES[g.wave].g)for(let i=0;i<n;i++)g.spawn.push([g.t+s+i*gap,k,p]);g.spawn.sort((a,b)=>a[0]-b[0]);g.wave++;g.on=true;g.ev.push(['wave',g.wave]);return true}
function build(g,s,k){if(!TD_KIT.includes(k)||g.coin<TOWERS[k].cost||g.tw.some(t=>t.s===s))return false;g.coin-=TOWERS[k].cost;g.tw.push({s,k,lv:1,br:'',cd:0,off:0,paid:TOWERS[k].cost,all:false,chain:0,n:0});g.ev.push(['build',s]);return true}
function upgrade(g,s,br){const t=g.tw.find(t=>t.s===s);if(!t||t.lv>2)return false;const c=upCost(t);if(g.coin<c||(t.lv===2&&!br))return false;g.coin-=c;t.paid+=c;t.lv++;if(t.lv===3)t.br=br;g.ev.push(['build',s]);return true}
function sell(g,s){const i=g.tw.findIndex(t=>t.s===s);if(i<0)return;g.coin+=sellOf(g.tw[i]);g.tw.splice(i,1)}
const isRec=e=>e.cat==='paper'||e.cat==='bottle'||e.cat==='box';
function gone(g,e){e.dead=1}
function collect(g,e,mult=1){if(e.dead)return;const q=pos(e),c=Math.round(KINDS[e.k].coin*mult);g.coin+=c;inc(g.ok,e.k);g.chain++;g.ev.push(['got',q[0],q[1],c,e.cat,e.k]);if(g.chain%8===0){g.coin+=15;g.ev.push(['combo',q[0],q[1],g.chain])}gone(g,e)}
function waste(g,e){const q=pos(e);const n=e.k==='sack'?4:1;inc(g.waste,e.k,n);g.coin=Math.max(0,g.coin-3*n);g.chain=0;g.ev.push(['waste',q[0],q[1],e.k]);gone(g,e)}
function wetten(g,e,n){if(e.cat!=='paper'||e.dead)return;e.wet+=n;if(e.wet>=3){e.cat='trash';e.soggy=1;e.tape=0;e.hp=e.mh=26;inc(g.waste,e.k);g.chain=0;const q=pos(e);g.ev.push(['wet',q[0],q[1]])}}
function boom(g,e){if(e.dead)return;const q=pos(e);for(const t of g.tw){const s=SPOTS[t.s];if(Math.hypot(s[0]-q[0],s[1]-q[1])<82)t.off=4}inc(g.waste,'bat');g.chain=0;g.ev.push(['boom',q[0],q[1]]);gone(g,e)}
function openSack(g,e,stop=0){const set=['pet','news','box','can','tissue'];gone(g,e);inc(g.ok,'sack');const q=pos(e);g.ev.push(['open',q[0],q[1]]);set.forEach((k,i)=>addEnemy(g,k,e.p,Math.max(0,e.d-i*13+20),{stop:stop+.25*i}))}
function hitCut(g,e,d,B){if(e.tape<=0)return;e.tape-=d;if(e.tape<=0){if(B){g.coin+=6}if(e.k==='sack')openSack(g,e,B?1.6:0);else{const q=pos(e);g.ev.push(['open',q[0],q[1]])}}}
function hitWash(g,e,d){if(e.k==='bat')return boom(g,e);if(e.cat==='paper')return wetten(g,e,1);if(e.grime>0){e.grime-=d;if(e.grime<=0){const q=pos(e);g.ev.push(['clean',q[0],q[1]])}}}
function hitCol(g,e,d,m){e.hp-=d;if(e.hp<=0)collect(g,e,m)}
function hitGrab(g,e,d){if(e.k==='boss')d*=.35;e.hp-=d;if(e.hp<=0){if(e.cat==='trash'&&e.k!=='sack'){if(e.soggy){const q=pos(e);g.ev.push(['got',q[0],q[1],1,'trash',e.k]);g.coin++;gone(g,e)}else collect(g,e)}else waste(g,e)}}
function can(t,e){if(e.dead)return false;if(t.k==='wash')return e.grime>0;if(t.k==='cut')return e.tape>0;if(COL[t.k])return e.cat===t.k&&ready(e);
 if(t.k==='grab')return e.cat==='trash'&&e.k!=='sack'||(t.all&&t.br!=='B'&&e.cat!=='bat');return false}
function step(g,dt){if(g.over)return;g.t+=dt;while(g.spawn.length&&g.spawn[0][0]<=g.t){const[,k,p]=g.spawn.shift();addEnemy(g,k,p);if(k==='boss')g.ev.push(['boss'])}
 for(const k in g.sk)g.sk[k]=Math.max(0,g.sk[k]-dt);g.cheer=Math.max(0,g.cheer-dt);
 // 風扇
 for(const e of g.en)e.wind=1;
 const fans=g.tw.filter(t=>t.k==='fan'&&t.off<=0);
 for(const t of fans){const s=stat(t),[x,y]=SPOTS[t.s];for(const e of g.en)if(dist(e,x,y)<s.range)e.wind=Math.min(e.wind,e.k==='boss'?.8:s.slow)}
 // 移動
 for(const e of g.en){const K=KINDS[e.k];e.slow=Math.max(0,e.slow-dt);e.a+=dt;if(e.stop>0){e.stop-=dt;continue}
  e.d+=K.spd*(1+Math.max(0,g.wave-4)*.02)*e.wind*(e.slow>0?(e.k==='boss'?.85:e.sf):1)*dt;
  if(e.k==='cup'&&(e.b+=dt)>2.2){e.b=0;const[x,y]=pos(e);g.ev.push(['spill',x,y]);for(const o of g.en)if(o!==e&&!o.dead&&o.k!=='boss'&&o.k!=='bat'&&!KINDS[o.k].fly&&dist(o,x,y)<44){if(o.cat==='paper')wetten(g,o,1);else if(isRec(o)){o.grime=Math.min(60,Math.max(0,o.grime)+16);o.mg=Math.max(o.mg,o.grime)}}}
  if(e.k==='boss'){e.b+=dt;e.c=(e.c||0)+dt;if(e.b>5.5){e.b=0;addEnemy(g,'box',e.p,Math.max(0,e.d-16))}
   if(e.c>8){e.c=0;const[x,y]=pos(e);const n=g.tw.filter(t=>t.off<=0).map(t=>[Math.hypot(SPOTS[t.s][0]-x,SPOTS[t.s][1]-y),t]).filter(a=>a[0]<100).sort((a,b)=>a[0]-b[0])[0];if(n){n[1].off=3;g.ev.push(['stink',x,y,n[1].s])}}}
  if(e.d>=PATHS[e.p].length*2-4){g.life-=KINDS[e.k].leak;inc(g.leak,e.k);g.chain=0;gone(g,e);g.ev.push(['leak',KINDS[e.k].leak,e.k])}}
 // 站
 for(const t of g.tw){if(t.off>0){t.off-=dt;continue}const s=stat(t),[x,y]=SPOTS[t.s];let r=g.cheer>0?1.6:1;if(fans.some(f=>f.br==='B'&&f!==t&&Math.hypot(SPOTS[f.s][0]-x,SPOTS[f.s][1]-y)<stat(f).range+14))r*=1.25;
  t.cd-=dt*r;if(t.cd>0)continue;
  if(t.k==='fan'){if(t.br==='A'){let hit=0;for(const e of g.en)if(!e.dead&&dist(e,x,y)<s.range&&e.k!=='boss'){e.d=Math.max(0,e.d-(KINDS[e.k].fly?90:38));hit=1}if(hit){t.cd=s.cd;g.ev.push(['gust',x,y])}}continue}
  const c=g.en.filter(e=>can(t,e)&&dist(e,x,y)<=s.range+(e.k==='boss'?10:0));if(!c.length){t.cd=0;continue}
  // 先處理離終點最近的；垃圾夾優先夾真正的垃圾
  const left=e=>PATHS[e.p].length*2-e.d+(t.k==='grab'&&e.cat!=='trash'?9999:0);c.sort((a,b)=>left(a)-left(b));t.cd=s.cd;t.n++;const e=c[0],[ex,ey]=pos(e);g.ev.push(['shot',t.s,t.k,ex,ey,s.splash,t.br]);
  if(t.k==='wash'){for(const o of s.splash?g.en.filter(o=>!o.dead&&!KINDS[o.k].fly&&(o===e||dist(o,ex,ey)<s.splash)):[e]){hitWash(g,o,o===e?s.dmg:s.dmg*.7);if(s.slow){o.slow=1.6;o.sf=s.slow}}}
  else if(t.k==='cut')hitCut(g,e,s.dmg,t.br==='B');
  else if(t.k==='grab')hitGrab(g,e,s.dmg);
  else{const m=t.br==='B'?2:1;let L=s.multi?c.slice(0,s.multi):[e];if(s.splash){L=c.filter(o=>dist(o,ex,ey)<s.splash);for(const o of g.en.filter(o=>o.k==='bat'&&!o.dead&&dist(o,ex,ey)<s.splash))boom(g,o)}for(const o of L){hitCol(g,o,s.dmg,m);if(o.dead)t.chain++}}}
 // 環保股長：撿電池，也能慢慢用正確方式處理身邊的東西
 const h=g.hero,dx=h.tx-h.x,dy=h.ty-h.y,l=Math.hypot(dx,dy);if(l>1){const m=Math.min(l,105*dt);h.x+=dx/l*m;h.y+=dy/l*m;h.f=dx<0?-1:1}h.mv=l>2;h.cd-=dt;
 if(h.cd<=0){const c=g.en.filter(e=>!e.dead&&e.k!=='sack'&&dist(e,h.x,h.y)<(e.k==='bat'?34:40)).sort((a,b)=>(b.k==='bat')-(a.k==='bat')||b.d-a.d)[0];if(c){h.cd=.5;const[x,y]=pos(c);g.ev.push(['hero',x,y]);work(g,c,11)}}
 if(g.en.some(e=>e.dead))g.en=g.en.filter(e=>!e.dead);
 if(g.life<=0){g.life=0;g.over='lose';g.ev.push(['over'])}
 else if(g.on&&!g.spawn.length&&!g.en.length){g.on=false;const b=34+g.wave*9;g.coin+=b;g.ev.push(['clear',b]);if(g.wave>=WAVES.length){g.over='win';g.ev.push(['over'])}}}
function work(g,e,d){if(e.k==='bat')collect(g,e);else if(e.tape>0)hitCut(g,e,d);else if(e.grime>0)e.grime-=d;else if(e.cat==='trash')hitGrab(g,e,d);else hitCol(g,e,d,1)}
function skill(g,k,x,y){if(g.sk[k]>0||g.over)return false;g.sk[k]=SKILL[k].cd;g.ev.push(['skill',k,x,y]);
 if(k==='call')for(const e of g.en.slice())if(!e.dead&&dist(e,x,y)<72){e.stop=e.k==='boss'?1.2:3;work(g,e,e.k==='sack'?110:60)}
 if(k==='rain')for(const e of g.en.slice()){if(e.k==='bat'||KINDS[e.k].fly)continue;if(e.cat==='paper')wetten(g,e,2);else e.grime-=e.k==='boss'?120:70}
 if(k==='cheer')g.cheer=7;g.en=g.en.filter(e=>!e.dead);return true}
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
function tdRate(g){let ok=0,bad=0;for(const k in KINDS){const c=KINDS[k].cat;if(c==='trash')continue;ok+=g.ok[k]||0;bad+=(g.waste[k]||0)+(g.leak[k]||0)}bad+=(g.waste.sack||0)+(g.leak.sack||0)*4;return ok+bad?ok/(ok+bad):1}
const PASS=.6;const tdStars=g=>g.over!=='win'||tdRate(g)<PASS?0:tdRate(g)>=.9&&g.life>=15?3:tdRate(g)>=.75?2:1;
