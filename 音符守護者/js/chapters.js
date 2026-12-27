'use strict';
/* 第二章到終章。每章用 addChapter 描述：城鎮、迷宮、會堂與劇本；地圖骨架共用，外觀與內容各自不同。 */
const P_=(name,style,coat,hair,trim='#f0d8a0',scarf='#fff')=>({name,style,coat,trim,hair,scarf,col:'#cfe3ff'});
Object.assign(FORMS,{
 neal:P_('尼爾先生','cap','#4a6a5a','#8a5a3a'),nurse:P_('護士瑪莉','bonnet','#e8e0d8','#a87038','#b84a5a'),lady:P_('撐裙的夫人','long','#8a5aa8','#e0c070'),sword:P_('佩劍的紳士','','#8a3a3a','#4a3020','#f0c860','#f6efe2'),tom:P_('欠債的湯姆','beard','#6a6058','#8a6a4a'),lost2:P_('大個子旅客','','#7a7a76','#d8d0c0','#a8a498','#d8d4c8'),
 devrient:P_('德夫里恩特','','#3a5a7a','#5a3a24','#e0c890','#f0e8d8'),fanny:P_('芬妮','long','#7a9a8a','#4a2f28'),zelter:P_('策爾特老師','beard','#4a4a5a','#d8d4d0'),lib:P_('書庫管理員','old','#7a5a4a','#c8c0b8'),lost3:P_('抱著包裹的青年','','#7a807a','#4a2f28','#a8a498','#d0ccc0'),
 magda:P_('安娜．瑪格達萊娜','bonnet','#5a78a8','#a87038'),choir:P_('唱詩班男孩','cap','#34344a','#c89a50','#fff'),coffee:P_('咖啡館老闆','beard','#8a5a34','#5a3a24'),florist:P_('賣花的女孩','long','#d8788a','#8a5230'),lost4:P_('修風琴的人','','#76766e','#d8ccb8','#a8a498','#d0ccc0'),
 unger:P_('卡洛琳．翁格爾','long','#c84a6a','#6a3a24','#fff0d0'),umlauf:P_('烏姆勞夫','','#2a3a5a','#6a5a4a','#f0c860','#fff'),copyist:P_('抄譜員','cap','#6a6a4a','#8a7a6a'),waiter:P_('咖啡侍者','','#3a3a3a','#4a3020','#fff','#fff'),lost5:P_('寫筆記的老人','','#5a5a5a','#a09aa0','#8a8478','#a8a098'),
 cowper:P_('詩人古柏','cap','#7a6a8a','#a88a6a'),lacew:P_('蕾絲女工','bonnet','#6a8aa8','#c8a070'),oldsail:P_('老水手','beard','#3a5a7a','#d8d8d8'),kid6:P_('雪地裡的孩子','cap','#a85a3a','#6a4a30'),lost6:P_('不敢回頭的牧師','priest','#3a3a44','#c8bca8','#3a3a44'),
 baron:{...P_('噪音男爵','','#8a3a1e','#c8682a','#f0c860','#5a2418'),face:1},echo:P_('回聲夫人','long','#2a5a80','#a8d0e8'),clock:P_('靜滯鐘匠','cap','#6a5a2a','#d8d0b0'),shadow:P_('船長的影子','','#14222e','#24384a','#38586a','#0e1a24'),void:P_('無響','','#1a1a3a','#0a0a18','#5a5aa0','#3a3a6a'),
 citizen:P_('未來的人','long','#8a8aa8','#b0b0c8'),robot:P_('清潔員','cap','#7a7a98','#9a9ab8')
});
Object.assign(EYE,{newton:'#4a6a7a',baron:'#c84a1e',echo:'#2a7ab0',clock:'#a8801e',shadow:'#6ab0c8',void:'#c8c8ff'});
const scr=t=>t.split('|').flatMap(p=>p.startsWith('L:')?[['lesson',p.slice(2)]]:p==='REST'?[['rest']]:p.startsWith('B:')?[['boss',p.slice(2)]]:[['wave',...p.split(',')],['clear']]);
const talkL=l=>{const o=[];for(const[a,b]of l)o.push(a,b);return say(...o)};
/* 沒有雪的建築 */
const hallSpr=(w,h,wall,rf,n=6)=>c=>{const R=rng(9);stones(c,-w/2,-h,w,h,wall,R,17);c.fillStyle='rgba(70,40,90,.16)';c.fillRect(w*.24,-h,w*.26,h);c.fillStyle=hx2(rf,-24);poly(c,[[-w/2-12,-h],[0,-h-46],[w/2+12,-h]]);c.fill();c.fillStyle=rf;poly(c,[[-w/2-4,-h-3],[0,-h-40],[w/2+4,-h-3]]);c.fill();Art.note(c,-4,-h-12,11,'#fff3cf',1);c.fillStyle=hx2(wall,28);c.fillRect(-w/2-8,-h-4,w+16,9);for(let i=0;i<n;i++){const x=-w/2+12+i*(w-24)/(n-1);if(Math.abs(x)<16)continue;c.fillStyle=hx2(wall,20);c.fillRect(x-6,-h+5,12,h-9);c.fillStyle='rgba(255,255,240,.4)';c.fillRect(x-5,-h+5,3,h-9);c.fillStyle=hx2(wall,-24);c.fillRect(x+3,-h+5,3,h-9);c.fillStyle=hx2(wall,30);c.fillRect(x-9,-7,18,8)}for(let i=0;i<n-1;i++){const x=-w/2+12+(i+.5)*(w-24)/(n-1);if(Math.abs(x)<22)continue;c.fillStyle='#5a3322';c.fillRect(x-8,-h+20,16,32);c.fillStyle=grad(c,-h+20,-h+52,'#fff0a8','#ffb04e');c.fillRect(x-6,-h+22,12,28);c.fillStyle='#7a4a2c';c.fillRect(x-1,-h+22,2,28)}c.fillStyle='#5a3322';arch(c,0,1,42,64);c.fill();c.fillStyle='#a5503a';arch(c,0,1,34,57);c.fill();c.fillStyle='#5a3322';c.fillRect(-1,-52,2,53)};
const futSpr=(w,h,k)=>c=>{const R=rng(k);const g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#4a4a86');g.addColorStop(.4,'#8a8ac8');g.addColorStop(1,'#2a2a5a');c.fillStyle=g;c.fillRect(-w/2,-h,w,h);c.fillStyle='#6a6aa8';poly(c,[[-w/2,-h],[-w/4,-h-20],[w/2,-h-8],[w/2,-h]]);c.fill();for(let j=0;j<h/16-1;j++)for(let i=0;i<w/13-1;i++){c.fillStyle=R()<.16?'#c8c8ff':'#2a2a56';c.fillRect(-w/2+6+i*13,-h+10+j*16,8,9)}c.fillStyle='#1a1a3a';c.fillRect(-9,-24,18,24)};

function addChapter(C){
 const n=C.n,f=k=>'c'+n+k,done='ch'+n,song=C.song,cn=['','一','二','三','四','五','六'][n],T1='t'+n,D1='x'+n,H1='h'+n,comp=C.comp;
 const sat=()=>F(done)?1.12:F(f('w'))?.75:C.sat||.32,bgm=()=>F(done)?'town':'hush';
 const bat=(name,s,o={})=>Object.assign({id:C.scene,name,sub:'',song,spd:C.spd,hd:C.hd,names:n<4?1:0,noise:C.noise,flash:C.flash,fake:C.fake,strict:n>2?1:0,xp:20+n*8,script:scr(s)},o);
 const quizN=(id,look,x,y,q)=>({id,look,x,y,run:async()=>{if(F(id)){await talkL(F(done)?q.end||q.after:q.after);return}await talkL(q.pre);const i=await choose(look,q.q,...q.a);if(i===q.ok){await talkL(q.yes);setF(id);await getFrag(song,0,q.why||'答對了，對方送你一疊樂譜。',2)}else await talkL(q.no)}});
 const earN=(id,look,x,y,q)=>({id,look,x,y,run:async()=>{if(F(id)){await talkL(F(done)?q.end||q.after:q.after);return}await talkL(q.pre);await perform(song,q.title,{notes:q.notes,demo:0,pass:.7,flat:!!SONGS[song].flat,help:()=>'先聽，再把它彈回來'});await talkL(q.yes);setF(id);await getFrag(song,0,q.why||'對方想起了一段旋律。',2)}});
 const fetchN=(id,item,look,x,y,q)=>({id,look,x,y,run:async()=>{if(F(id)){await talkL(F(done)?q.end||q.after:q.after);return}if(F(item)){await talkL(q.yes);setF(id);await getFrag(song,0,q.why||'作為謝禮，你收到一疊樂譜。',2);return}await talkL(q.pre)}});
 const mk1=(k,q)=>q.type==='quiz'?quizN(f(k),q.look,q.x,q.y,q):q.type==='ear'?earN(f(k),q.look,q.x,q.y,q):q.type==='fetch'?fetchN(f(k),f('item'),q.look,q.x,q.y,q):{id:f(k),look:q.look,x:q.x,y:q.y,run:()=>talkL(F(done)?q.end||q.pre:q.pre)};
 /* 城鎮 */
 const HS=[[4.6,10.6],[9.2,10.6],[27.2,10.6],[31.8,10.6],[5.6,19.3],[10.6,19.3],[25.6,19.3],[30.6,19.3]],t=C.town;
 const keep=(x,y)=>(x>0&&y>10&&y<16)||(x>10&&x<25&&y>7&&y<18)||(x>15&&x<21&&y>3)||(t.water&&t.water.some(r=>x>=r[1]&&x<r[1]+r[3]&&y>=r[2]&&y<r[2]+r[4]))||HS.some(h=>Math.abs(x+.5-h[0])<2.4&&y>h[1]-4&&y<h[1]+1);
 MAPS[T1]={name:t.name,sub:`第${cn}章　${C.title}　${t.date}`,song,w:36,h:22,base:t.base||'.',snow:t.base===',',leaf:t.leaf,grass:t.grass,road:t.road,plaza:t.plaza,sat,bgm,paint:[['p',11,8,14,10],['=',1,12,34,3],['=',17,6,2,15],...(t.water||[])],trees:wall(36,22,30+n,.09,keep),
  blds:[{k:'hall',x:18,y:7.4,w:t.hallw||6,d:2.6,size:[230,310],fn:t.hall,glow:[[0,-50,90]]},...HS.map((h,i)=>({k:'h'+i,x:h[0],y:h[1],w:3.2,size:[140,170],fn:houseSpr(98,82+(i*7)%20,t.walls[i%t.walls.length],t.roofs[(i*2+1)%t.roofs.length],60+n*9+i),glow:[[0,-50,60]]}))],
  exits:[{x:17.4,y:7.4,w:1.2,h:.65,to:[H1,7.5,13.4,'u']},{x:35.2,y:11,w:1,h:5,bx:-1.2,if:()=>F(f('k')),no:()=>say('tick',C.wait),to:[D1,3.4,11,'r']}],
  enter:async()=>{if(F(f('a')))return;await wait(1.8);await talkL(C.arrive);setF(f('a'))},
  ents:()=>[{id:'back',kind:'door',open:1,x:18,y:20.9,w:1.5,size:[70,96],tall:90,verb:'進入',glow:[-34,70],run:async()=>{setAfter(0,()=>warp('hub',2.5+(n-1)*3.33,5.6,'d'))}},
   !C.keyHall&&keyNpc(),...t.npcs.map((q,i)=>mk1('n'+i,q)),
   {id:'pr',kind:t.prop,x:21.4,y:16.2,w:t.prop==='tree'?1.2:2,size:[90,134],run:()=>say('hero',t.propSay)},
   ...[[12.4,9.4],[23.6,9.4],[12.4,17.2],[23.6,17.2]].map(([x,y],i)=>({id:'lp'+i,kind:'lamp',x,y,w:.6,size:[40,110],glow:[-70,56]})),
   chest(f('c1'),2.4,16.6,song,0,C.chest[0]),chest(f('c2'),33.4,17,song,0,C.chest[1]),...sparks(f('s'),[14,11],[2.6,11.4],[28.6,16.8],[20.4,18.6]),
   {id:'sg',kind:'sign',x:32.6,y:11.5,w:.8,size:[40,40],run:()=>say('hero',t.sign)}]};
 function keyNpc(){return{id:'key',look:C.key.look,x:C.key.x,y:C.key.y,run:async()=>{if(!F(f('k'))){await talkL(C.key.say);setF(f('k'));await getFrag(song,0,C.key.why,2);await talkL(C.key.then);return}await talkL(F(done)?C.key.end:F(f('b'))?C.key.ready:C.key.again)}}}
 /* 迷宮 */
 const w=46,fl=C.flip,X=x=>fl?w-x:x,RX=(c,x,y,ww,h)=>[c,fl?w-x-ww:x,y,ww,h],d=C.dun,G_=d.floor||'s';
 MAPS[D1]={name:d.name,sub:'',song,w,h:20,base:'W',wall:d.wall,void:'#14101c',sat,bgm,dark:d.dark,paint:[RX(G_,1,8,7,6),RX(G_,8,10,5,2),RX(G_,13,5,8,10),RX(G_,15,2,4,2),RX(G_,16,4,2,1),RX(G_,21,9,4,2),RX(G_,25,4,8,11),RX(G_,27,16,5,3),RX(G_,28,15,2,1),RX(G_,33,9,4,2),RX(G_,37,5,8,10),...(d.extra||[]).map(r=>RX(...r))],
  exits:[{x:fl?44.4:1,y:9,w:.6,h:4,to:[T1,33.8,13.6,'l']}],
  enter:async()=>{if(F(f('d')))return;await wait(1.4);await talkL(d.enter);setF(f('d'))},
  ents:()=>[...d.mons.map((m,i)=>mon(f('m'+i),m[0],X([10.6,17,28,30.4][i]),[11,9.4,7.6,12.6][i],bat(d.foe,m[1]),()=>getFrag(song,0,d.drop[i%d.drop.length]))),
   ...d.npcs.map((q,i)=>({id:'dn'+i,look:q[0],x:X(q[1]),y:q[2],run:()=>talkL(F(f('w'))&&q[4]?q[4]:q[3])})),
   ...(d.props||[]).map((q,i)=>({id:'dp'+i,kind:q[0],x:X(q[1]),y:q[2],w:q[3]||1.8,size:[90,90],run:q[4]?()=>say('hero',q[4]):undefined})),
   !F(f('p'))&&{id:'bars',kind:'bars',x:X(23),y:10.5,blk:[.9,1.7],w:1.6,size:[80,80],verb:'彈奏',run:async()=>{await talkL(d.puz.pre);await perform(song,d.puz.title,Object.assign({pass:.72,help:()=>d.puz.help},d.puz.o));setF(f('p'));G.flash=.6;Snd.fx('morph');refresh(true);await talkL(d.puz.yes)}},
   !F(f('g'))&&{id:'golem',kind:'mon',look:'golem',big:1,still:1,x:X(35),y:10,run:async()=>{if(!F(f('gt'))){setF(f('gt'));await talkL(d.golem.pre)}const ok=await battle(bat(d.golem.name,d.golem.s,{sub:'擋路的巨人',xp:40+n*10}));if(!ok)return false;setF(f('g'));refresh(true);await talkL(d.golem.yes);await getFrag(song,0,'巨人倒下的地方，留下了一片樂譜。',1);await drop();return true}},
   !F(f('item'))&&{id:'item',kind:d.item.kind,x:X(18.6),y:13.6,shine:1,size:[60,60],verb:'撿起',run:async()=>{setF(f('item'));Snd.fx('heal');refresh(true);await say('hero',d.item.say)}},
   chest(f('c3'),X(16.8),3,song,0,C.chest[2]),chest(f('c4'),X(29.6),18,song,0,C.chest[3]),chest(f('c5'),X(43.6),14,song,0,C.chest[0]),...sparks(f('t'),[X(5),9.4],[X(14),13.8],[X(26.4),13.6],[X(38.4),13.4]),
   !F(f('w'))&&{id:'comp',look:C.lost,x:X(41),y:8.4,run:wake},
   F(f('w'))&&!F(f('b'))&&{id:'boss',look:C.boss.look,x:X(39.4),y:9.6,verb:'迎戰',run:fightBoss}]};
 async function wake(){
  const p=pct(song);if(!F(f('m'))){await talkL(C.wake.meet);setF(f('m'))}if(p<60){await talkL(C.wake.low);await say('tick',`碎片只有 ${p}%，至少要 60%。戰鬥彈得準一點，會掉更多。`);return}
  const need=needAcc(song),i=await choose('tick',`碎片有 ${p}%。這次要彈到 ${Math.round(need*100)}% 的準確率。`,'現在就彈','再準備一下');if(i)return;await talkL(C.wake.pre);
  await perform(song,'喚醒'+FORMS[comp].name+'　'+SONGS[song].name,{pass:need,help:()=>`準確率要到 ${Math.round(need*100)}%`});S.satTo=1;await talkL(C.wake.yes);setF(f('w'));await awakenCard(comp);refresh(true);await talkL(C.wake.after)}
 async function fightBoss(){if(!F(f('bt'))){setF(f('bt'));await talkL(C.boss.pre)}const ok=await battle(bat(FORMS[C.boss.look].name,C.boss.s,{id:C.boss.scene,sub:`第${cn}章　決戰`,xp:90+n*20}));if(!ok)return;setF(f('b'));refresh(true);await talkL(C.boss.yes);if(C.boss.join){setF('count_join')}}
 /* 會堂 */
 const H=C.hall;
 MAPS[H1]={name:H.name,sub:'',song,w:15,h:15,base:H.floor||'s',wall:H.wall,void:'#1c1420',sat,bgm,paint:[['W',0,0,15,3],[' ',0,0,1,15],[' ',14,0,1,15],[' ',0,14,15,1],[H.floor||'s',7,14,1,1],['r',7,4,1,11],...(H.stage?[['w',2,3,11,3]]:[])],
  exits:[{x:7,y:14.35,w:1,h:1,to:[T1,18,8.4,'d']}],enter:async()=>{if(F(f('b'))&&!F(done))await fin()},
  ents:()=>[...H.props.map((q,i)=>({id:'hp'+i,kind:q[0],x:q[1],y:q[2],w:q[3]||2,size:q[4]||[124,146],glow:q[6],run:q[5]?()=>say('hero',q[5]):undefined})),...[8.4,10.2,12].flatMap((y,i)=>[{id:'pl'+i,kind:'pew',x:4,y,w:2.7,size:[92,36]},{id:'pr'+i,kind:'pew',x:11,y,w:2.7,size:[92,36]}]),
   C.keyHall&&keyNpc(),...(S.crowd?C.crowd.map((k,i)=>({id:'cr'+i,look:k,x:[3.2,4.6,10.4,11.8,3.6,11.2][i],y:i<4?8.9:10.7,dir:'u',solid:0})):[]),S.crowd&&{id:'cp',look:comp,x:6,y:5.6}]};
 async function fin(){S.crowd=1;refresh(true);await wait(1);await talkL(C.fin.pre);S.satTo=1.12;Snd.setMode(null);G.flash=.6;const L=Snd.perform(song,true),t0=G.t;await wait(3.5);await talkL(C.fin.mid);await wait(Math.max(.2,Math.min(22,L-(G.t-t0))));G.flash=1;Snd.fx('bell');setF(done);refresh(true);bgm2();await talkL(C.fin.post);
  await new Promise(ok=>card({cls:'morph end',t:`第${cn}章　${C.title}　完`,b:`<p>《${SONGS[song].name}》收集率 <b>${pct(song)}%</b>，琴藝 <b>${S.lv}</b> 級。</p><p class="n">${C.fact}</p><p>${C.nextl}</p>`,go:'點一下繼續',key(){this.adv()},adv(){if(G.t-this.at>1)closeCard()},done:ok}))}
 const bgm2=()=>Snd.setMode('town');
 CHAPS[n]={song,t:T1,goal:()=>!F(f('a'))?`進入${t.date.slice(0,6)}的門`:!F(f('k'))?C.goal[0]:!F(f('g'))?C.goal[1]:!F(f('w'))?(pct(song)<60?`收集更多《${SONGS[song].name}》碎片（要 60%）`:C.goal[2]):!F(f('b'))?'擊退'+FORMS[C.boss.look].name:C.goal[3]};
 const flags=k=>['a','k','d','p','g','gt','m','w','bt','b'].slice(0,k).map(f);
 PRESETS.push({n:`第${cn}章：${t.name}`,ch:n,make:()=>preset(n,T1,18,19.6,'u',[])},{n:`第${cn}章：喚醒${FORMS[comp].name}`,ch:n,make:()=>preset(n,D1,X(39),10,fl?'l':'r',flags(6),1)},{n:`第${cn}章：決戰`,ch:n,make:()=>preset(n,D1,X(38),10.5,fl?'l':'r',flags(8),2)});
}
const CHAPS={};
const PARTY=['gruber','handel','mendelssohn','bach','beethoven','newton'],SONGL=['silent','joy','hark','jesu','ode','grace'];
const all=s=>SCORE[s].map((_,i)=>i);
// 老師模式：跳到第 n 章時，前面各章視為完成
function preset(n,map,x,y,dir,extra,lvl=0){const fl=[..._all,..._m,'gmeet','awake','ctalk','count','ch1'],frag={silent:R12};for(let i=2;i<n;i++){fl.push(...['a','k','d','p','g','gt','m','w','bt','b'].map(k=>'c'+i+k),'ch'+i);frag[SONGL[i-1]]=all(SONGL[i-1])}if(lvl)frag[SONGL[n-1]]=all(SONGL[n-1]);if(n>5)fl.push('count_join');return{map,x,y,dir,flags:Object.fromEntries([...fl,...extra].map(k=>[k,1])),frag,party:PARTY.slice(0,n-1+(lvl>1?1:0)),lv:2+n*2,exp:0}}
const DOORS=[['1818 年','奧本多夫',['ober',15,19.6,'u']],['1742 年','都柏林',['t2',18,19.8,'u']],['1829 年','柏林',['t3',18,19.8,'u']],['1723 年','萊比錫',['t4',18,19.8,'u']],['1824 年','維也納',['t5',18,19.8,'u']],['1773 年','奧爾尼',['t6',18,19.8,'u']],['未來','沒有名字的城市',['fut',18,21.4,'u']]];
const opened=()=>{let n=1;while(n<7&&F('ch'+n))n++;return n};
const HUBSAY={2:'第二扇門亮了！1742 年的都柏林。門縫裡聽得到……好吵。',3:'1829 年，柏林。這扇門後面，有人抱著一個不敢打開的包裹。',4:'1723 年，萊比錫。這扇門的光一閃一閃，像停住的鐘。',5:'1824 年，維也納。小奏，這扇門後面，是伯爵的氣息。',6:'1773 年，奧爾尼。這扇門……很輕，可是後面的人好像不希望我們進去。',7:'最後一扇門。未來。那裡，連「沒有音樂」這件事都沒有人記得了。'};
function goal2(){for(let n=2;n<7;n++)if(!F('ch'+n))return CHAPS[n].goal();if(!F('f_a'))return'進入未來的門';if(!F('f_g'))return'登上靜默之塔';if(!F('f_v'))return'面對無響';if(!F('end'))return'把音樂帶回鈴蘭鎮';return'旅程完成。可以回到任何時代，找齊剩下的碎片'}

/* ===== 第二章　都柏林 ===== */
addChapter({n:2,title:'自由的號角',song:'joy',comp:'handel',lost:'lost2',scene:'works',spd:.95,hd:.8,noise:8,flash:13,fake:.16,flip:0,wait:'先問問音樂廳前面那位先生，他好像在等人。',
 goal:['找音樂廳的尼爾先生談談','到東邊的債務人監獄找那位旅客','喚醒大個子旅客','回音樂廳，完成慈善首演'],
 arrive:[['hero','好吵！這裡到處都是聲音，可是……沒有一個是音樂。'],['tick','這裡是 1742 年的都柏林。無響的部下「噪音男爵」把歌打碎，混進雜音裡去了。'],['gruber','聲音太多，跟沒有聲音一樣，都會讓人聽不見彼此。']],
 key:{look:'neal',x:19.6,y:9.4,why:'尼爾先生翻出一疊被踩過的紙，上面全是腳印和音符。',say:[['neal','別擠別擠！啊，你不是來看表演的？'],['neal','我是這間新音樂廳的主人。明天有一場慈善演出，收入要捐給醫院，還有替還不起錢的人還債。'],['neal','問題是，寫曲子的那位客人不見了！'],['hero','他長什麼樣子？'],['neal','很高，很壯，很會吃。脾氣大，心腸軟。最後有人看到他，是走進東邊那座債務人監獄。']],then:[['tick','寫曲子的人……是韓德爾！'],['neal','拜託你了。票已經賣到七百張，可是座位只有六百個。']],again:[['neal','監獄在東邊大路的盡頭。小心，那裡最近吵得不像話。']],ready:[['neal','他回來了！快進去，大家都在等。']],end:[['neal','那天晚上以後，有一百四十二個人走出了監獄。我開音樂廳開對了。']]},
 town:{name:'都柏林',date:'1742 年 4 月',grass:'#7ab05e',road:'#b8a890',plaza:'#c8bca8',walls:['#c88a6a','#d8c0a0','#b87a5e','#e0ceb0'],roofs:['#5a6a7a','#7a5a5a','#4a6a6a'],hall:hallSpr(190,104,'#d8c8b0','#5a7a6a'),water:[['~',0,19,14,3],['~',22,20,14,2]],prop:'fount',propSay:'噴泉的水聲，被街上的吵鬧蓋過去了。',sign:'「往債務人監獄」',
  npcs:[{type:'quiz',look:'lady',x:13.6,y:13.4,pre:[['lady','真氣人！報紙上說，請女士們明天不要穿撐裙來聽音樂會。'],['lady','你說說看，這是為什麼？']],q:'為什麼請女士不要穿撐裙？',a:['怕弄髒裙子','騰出空間，讓更多人進場','撐裙太貴了'],ok:1,yes:[['lady','原來如此……多一個座位，就能多幫一個人。好吧，我明天穿最瘦的那件。']],no:[['lady','才不是呢。你再想想，明天的收入是要做什麼用的？']],after:[['lady','我還說服了三位朋友一起不穿。']],end:[['lady','擠是擠了點，可是最後大家都站起來了。我一輩子都忘不了。']]},
   {type:'fetch',look:'sword',x:22.4,y:13.2,pre:[['sword','我的懷錶掉在監獄裡了。我去探望一位欠債的老朋友，太吵，一慌就跑了出來。'],['sword','沒有錶，我連自己的心跳都數不清。']],yes:[['sword','我的錶！還在走呢。'],['sword','對了，明天的演出請紳士別佩劍。我把劍留在家裡，這疊紙留給你。']],after:[['sword','一秒，一秒。這就是拍子吧？']],end:[['sword','我用錶數了，掌聲足足響了好幾分鐘。']]},
   {type:'ear',look:'nurse',x:14.4,y:16.4,title:'護士記得的旋律',notes:[[72,1],[71,.75],[69,.25],[67,1.5]],pre:[['nurse','我在默瑟醫院照顧病人。以前我會哼一段下樓梯一樣的旋律，病人聽了就睡得著。'],['nurse','你幫我聽聽，是不是這樣？']],yes:[['nurse','就是它！從高高的地方，一階一階走下來。']],after:[['nurse','今晚病房會安靜一點了。是好的那種安靜。']]}]},
 chest:['箱子上貼著一張節目單，背面寫滿了音符。','木箱裡塞著被揉成一團的樂譜。','牢房的牆縫裡，藏著捲起來的紙。','獄卒的櫃子底下，壓著好幾頁樂譜。'],
 dun:{name:'債務人監獄',wall:'#8a7a86',floor:'s',dark:'rgba(30,14,40,.12)',foe:'喧鬧的默靈',drop:['雜音散去之後，地上留下了一張乾淨的樂譜。','默靈身上掉出一片碎片。'],
  enter:[['tick','關在這裡的人，不是壞人，只是還不起錢。'],['tick','聽到了嗎？雜音變多了。打叉的音符和紫色的陷阱音，都不要去彈！']],
  mons:[['shade','L:noise|page:2,shade:2|hopper:3,bat:2'],['bat','L:minor|armor:2,page:2|bat:3,shade:3'],['shade','page:3,hopper:3|armor:3,wisp:2'],['hopper','shade:3,page:3|drum:2,bat:3']],
  npcs:[['tom',15,7.4,[['tom','我欠了三鎊，在這裡住了兩年。'],['tom','最近來了一個大個子，把自己的麵包分給大家。可是他說，他不記得自己是誰。']],[['tom','他想起來了？那就好。他分給我的麵包，是我這兩年吃過最好的。']]],['kid',26.6,6.4,[['kid','我爸爸在這裡。外面好吵，裡面也好吵，我都聽不到他說話。']],[['kid','安靜下來了！爸爸剛剛叫了我的名字。']]]],
  props:[['crate',19.6,6.6],['crate',31.6,6]],
  item:{kind:'bell',say:'一只還在走的懷錶。錶蓋裡刻著一行小字：「不要遲到。」'},
  puz:{title:'號角之門　C 大三和弦',help:'把和弦拆開，像號角一樣往上吹',o:{notes:[60,64,67,72,67,64,60].map(m=>[m,1])},pre:[['hero','鐵門鎖死了。鎖上刻著一支號角。'],['tick','號角吹的，通常都是分解和弦。試試看！']],yes:[['tick','鎖彈開了！號角的聲音，連鐵門都會讓路。']]},
  golem:{name:'鎖鏈音樂盒',s:'page:3,shade:3|golem:4c,page:2',pre:[['tick','又是音樂盒巨人！這一個纏滿了鎖鏈，護盾要彈指定的和弦才能打破。']],yes:[['hero','鎖鏈斷了。']]}},
 wake:{meet:[['lost2','坐，坐。吃麵包嗎？只剩半條了。'],['hero','韓德爾先生，大家都在找您！'],['lost2','韓德爾？沒聽過。我只知道這裡的人餓著肚子，而我剛好有麵包。'],['lost2','不過啊，每次分完麵包，我的胸口就會響起號角。很大聲。可是一張嘴，就只剩雜音了。']],low:[['lost2','你手上那些紙，再多一點就好了。我好像快要認出來了。']],pre:[['hero','請您聽聽看，這是從高處往下走的旋律。']],
  yes:[['lost2','從 Do，到 Do。一整個音階，從天上走到地上。'],['lost2','哈！對，就是這樣！我寫過一部曲子，整整二十四天沒有好好睡覺。寫完的時候，我覺得我看見了天。'],['lost2','我是喬治．弗里德里希．韓德爾。你們誰，把我的麵包吃完了？']],after:[['handel','明天的演出，錢要拿來替這些人還債。走，去把門打開！'],['baron','吵死了！吵死了！不對——還不夠吵！'],['tick','噪音男爵！']]},
 boss:{look:'baron',scene:'stage',s:'page:3,shade:3|B:baron',pre:[['baron','音樂？那種整整齊齊的東西，最無聊了！'],['baron','大家一起大叫，誰都不必聽誰的，多自由啊！'],['handel','那不是自由，先生。這裡關著的人喊了兩年，沒有一個人聽見。'],['handel','合唱，是每個人都唱自己的聲部，還聽得見旁邊的人。']],yes:[['baron','奇怪……安靜下來以後，我好像聽見有人在叫我的名字。'],['hero','他的盔甲掉在地上，裡面是一個很小很小的人。'],['handel','來吧，小傢伙。合唱團還缺一個人。']]},
 hall:{name:'菲許安柏街音樂廳',wall:'#b89a8a',floor:'w',stage:1,props:[['piano',4.4,4.8,2.6,[90,62],'大鍵琴已經調好音了。'],['desk',10.6,4.8,1.8,[70,60],'指揮台上的樂譜，封面寫著《彌賽亞》。']]},
 crowd:['lady','sword','nurse','tom','kid','neal'],
 fin:{pre:[['neal','坐滿了！不對，是擠滿了！沒有人穿撐裙，也沒有人佩劍。'],['handel','今天會演我的《彌賽亞》。不過開場之前，先奏這首給門外的人聽。'],['hero','門外？'],['handel','監獄的窗戶，正對著這條街。']],mid:[['hero','（號角響起來的時候，全場的人都站了起來。）'],['hero','（遠遠的，鐵門打開的聲音，也落在拍子上。）']],post:[['tom','我可以回家了。孩子，我可以回家了！'],['handel','今天的收入，一毛錢都不進我的口袋。這筆錢，永遠屬於他們。'],['tick','第二個時代，回來了！'],['handel','我跟你們走。不過，路上要有人負責準備吃的。']]},
 fact:'史實：《彌賽亞》1742 年 4 月 13 日在都柏林首演，約七百人擠進六百人的音樂廳，主辦單位請女士不穿撐裙、男士不佩劍。收入讓 142 位債務人獲釋。《普世歡騰》是 1836 年梅森編曲，讓韓德爾演奏它是遊戲改編。',nextl:'下一章：1829 年，柏林。一個青年抱著包裹，不敢打開。'});

/* ===== 第三章　柏林 ===== */
addChapter({n:3,title:'重新演奏的人',song:'hark',comp:'mendelssohn',lost:'lost3',scene:'pass',spd:1,hd:1.8,noise:7,flash:12,fake:.2,flip:1,wait:'那個人急得團團轉，先去問問他吧。',
 goal:['和歌唱學院前的德夫里恩特談談','到被遺忘的書庫找那位青年','喚醒抱著包裹的青年','回歌唱學院，完成三月的音樂會'],
 arrive:[['hero','這裡好安靜。可是每次我說話，都會有人小聲地重複一次。'],['tick','1829 年的柏林。這是「回聲夫人」的地盤。她沒有自己的聲音，只會重複別人的。'],['handel','哼，連我的肚子叫，都有回音。']],
 key:{look:'devrient',x:19.6,y:9.4,why:'德夫里恩特把口袋裡的筆記交給你，上面是一段沒寫完的旋律。',say:[['devrient','你看到一個二十歲的青年嗎？捲頭髮，抱著一個包裹。'],['devrient','我是唱歌的，叫德夫里恩特。我們約好要一起演出一部很老很老的曲子，老到全世界都忘了。'],['devrient','結果前幾天，他忽然問我：「我們約了什麼？」'],['hero','包裹裡是什麼？'],['devrient','他祖母送他的生日禮物。他一直抱著，卻說不敢打開。']],then:[['devrient','他往東邊那座舊書庫去了。那裡放的，都是沒有人要看的樂譜。'],['tick','二十歲、捲頭髮……是孟德爾頌！']],again:[['devrient','書庫在東邊。進去以後別大聲說話，她會學你。']],ready:[['devrient','大家都到了。今天是三月十一日，我們等了好久的日子。']],end:[['devrient','那天有將近一千個人買不到票，站在門外不肯走。']]},
 town:{name:'柏林',date:'1829 年 3 月',base:',',road:'#a8a0b0',plaza:'#c0b8c4',walls:['#e8dcc8','#d8c8d0','#e0d0b0','#c8d0d8'],roofs:['#6a4a5a','#4a5a7a','#7a5a4a'],hall:hallSpr(196,110,'#e8dcc0','#6a5a7a'),prop:'fount',propSay:'水面結了薄冰。敲一下，回音響了三次。',sign:'「舊書庫。無人借閱，不必歸還。」',
  npcs:[{type:'ear',look:'fanny',x:13.6,y:13.4,title:'芬妮記得的旋律',notes:[[60,1],[65,1],[65,1.5],[64,.5],[65,1],[69,1]],pre:[['fanny','我是芬妮，菲利克斯的姊姊。我們從小一起彈琴。'],['fanny','昨天我坐在鋼琴前，手指自己動了。可是只動了六個音，就停下來了。']],yes:[['fanny','對！我們小時候，總是搶著彈下一句。'],['fanny','我也寫歌，寫了好多好多。只是很少有人知道。']],after:[['fanny','請告訴我弟弟，姊姊的琴沒有鎖。']],end:[['fanny','我站在合唱團裡唱了整場。那是我這輩子最好的一天。']]},
   {type:'quiz',look:'zelter',x:22.4,y:13.2,pre:[['zelter','我教作曲，教了一輩子。年輕人想演那部老曲子，我本來不答應。'],['zelter','考考你。那部《馬太受難曲》，是誰寫的？']],q:'《馬太受難曲》是誰的作品？',a:['莫札特','巴赫','韓德爾'],ok:1,yes:[['zelter','不錯。他過世以後，那部曲子就沒有人演了。快要八十年了。']],no:[['zelter','不對。提示：他住在萊比錫，樂譜最後常寫 S.D.G.。']],after:[['zelter','我最後答應借他們合唱團。看著他們的眼睛，誰說得出「不」呢？']],end:[['zelter','老師最大的快樂，就是發現學生是對的。']]},
   {type:'fetch',look:'lib',x:14.4,y:16.4,pre:[['lib','我管書庫管了四十年。前幾天跑出來的時候，把眼鏡掉在裡面了。'],['lib','沒有眼鏡，我連哪些書被人忘記都看不清楚。']],yes:[['lib','啊，看清楚了。你看，這疊夾在《雜項》裡的，根本不是雜項。']],after:[['lib','沒有書是沒人要的。只是還沒遇到那個人。']],end:[['lib','最近來借樂譜的人，要排隊了。']]}]},
 chest:['箱子裡是一疊用緞帶綁好的樂譜。','雪地裡的箱子，紙張還是乾的。','書架後面的暗格，塞著泛黃的樂譜。','標著「無人借閱」的箱子裡，躺著幾頁樂譜。'],
 dun:{name:'被遺忘的書庫',wall:'#9a7a6a',floor:'w',dark:'rgba(20,16,50,.14)',foe:'書頁裡的默靈',drop:['夾在書頁裡的碎片掉了出來。','默靈化成灰塵，留下一張樂譜。'],
  enter:[['tick','好多樂譜。全都沒有人記得。'],['tick','她的部下不會讓你看樂譜，要用耳朵聽。藍框的敵人，會唱出自己的音。']],
  mons:[['bat','L:flat|page:2,bat:3|shade:3,hopper:3'],['shade','L:ear|shade:1e|bat:2e,shade:3'],['bat','L:beat|drum:2|page:3,drum:3'],['hopper','armor:3c,page:3|wisp:3,bat:2e']],
  npcs:[['kid6',15,7.4,[['kid6','我在找我爺爺寫的歌。'],['kid6','他說過，寫歌的人走了以後，歌要靠別人彈，才會繼續活著。']],[['kid6','找到了！在最底層。我要把它彈給我弟弟聽。']]]],
  props:[['shelf',19.6,6.4,1.5,'《巴赫作品，雜》。書背上積了厚厚的灰。'],['shelf',26.2,5.2,1.5,'《已遺忘》。整整一櫃。'],['shelf',31.6,5.2,1.5,'空的。被吃掉了。'],['desk',42.6,6.8,1.8,'攤開的樂譜，最後一頁寫著：「請再演奏一次。」']],
  item:{kind:'bell',say:'一副小小的圓眼鏡。鏡片上有一個音符形狀的指紋。'},
  puz:{title:'回聲之門',help:'聽完再彈，和回聲一模一樣',o:{notes:[[72,1],[72,1],[72,1],[65,1],[70,1],[69,1],[69,1],[67,1]],demo:0,flat:true},pre:[['hero','門上沒有鎖，只有一個耳朵形狀的洞。'],['echo','（——彈給我聽。彈給我聽。）'],['tick','聽好了，這段有 Si♭。']],yes:[['hero','門後面傳來一聲很輕的嘆息。'],['tick','她好像……很久沒有聽別人把一段旋律彈完了。']]},
  golem:{name:'書架巨人',s:'page:3,bat:2e|golem:4c,bat:3',pre:[['tick','書架站起來了！牠把別人的歌全部鎖在肚子裡。']],yes:[['hero','書本散落一地。每一本，都露出了書名。']]}},
 wake:{meet:[['lost3','噓。你聽，書在呼吸。'],['hero','菲利克斯，德夫里恩特先生在找你。'],['lost3','我知道我答應過什麼。可是我想不起來，又不敢打開這個包裹。'],['lost3','萬一打開以後，我還是什麼都聽不見呢？']],low:[['lost3','再多一點點。我想先聽見，再打開它。']],pre:[['hero','那我先彈。你再決定要不要打開。']],
  yes:[['lost3','……是一整隊天使，跑著下山。'],['hero','他解開了包裹的繩子。裡面是一本厚厚的手抄譜。'],['lost3','祖母請人抄的《馬太受難曲》。我那時候十五歲。'],['lost3','我想起來了。我是菲利克斯．孟德爾頌。我答應過，要讓一個被忘記的人，再被聽見一次。']],after:[['hero','也是手抄的……'],['mendelssohn','嗯。沒有人抄，它就不在了。你也是抄譜的人吧？'],['echo','不在了……不在了……不在了……'],['tick','回聲夫人！']]},
 boss:{look:'echo',scene:'cathedral',s:'bat:2e,page:3|B:echo',pre:[['echo','被忘記的，就該安靜。就該安靜。'],['mendelssohn','夫人，您唱的每一句，都是別人的歌。'],['echo','我沒有自己的歌。沒有自己的歌。'],['mendelssohn','那也沒關係。把別人的歌好好唱完，也是一種守護。']],yes:[['echo','……這一句，是我第一次，自己接下去的。'],['hero','她的聲音很小，可是沒有重複。'],['mendelssohn','很好聽。請留在合唱團裡吧。']]},
 hall:{name:'柏林歌唱學院',wall:'#c8b8a8',floor:'w',stage:1,props:[['piano',4.4,4.8,2.6,[90,62],'鋼琴上放著一本翻得很舊的手抄譜。'],['desk',10.6,4.8,1.8,[70,60],'指揮用的小棒子，放在譜架上。']]},
 crowd:['fanny','zelter','devrient','lib','kid6','echo'],
 fin:{pre:[['zelter','位子全滿了。外面還有將近一千個人不肯走。'],['mendelssohn','今天晚上，主角不是我。是一個八十年沒有人記得的人。'],['fanny','彈吧，菲利克斯。我接下一句。']],mid:[['hero','（一個二十歲的人，站在台上，替另一個人把門打開。）'],['hero','（每一盞燭火，都像在跟著唱。）']],post:[['devrient','你聽，他們還在鼓掌！'],['mendelssohn','小奏，我想見他。寫這部曲子的人。'],['tick','下一扇門，剛好就是 1723 年的萊比錫！'],['mendelssohn','那我來帶路。我認得他的每一個音符。']]},
 fact:'史實：1829 年 3 月 11 日，20 歲的孟德爾頌在柏林歌唱學院指揮《馬太受難曲》，巴赫的作品從此重新受到重視；樂譜抄本是祖母貝拉送他的生日禮物。《聽啊，天使高聲唱》的曲調寫於 1840 年，在這裡演奏是遊戲改編。',nextl:'下一章：1723 年，萊比錫。所有的鐘，都停在同一個時刻。'});

/* ===== 第四章　萊比錫 ===== */
addChapter({n:4,title:'安靜的榮耀',song:'jesu',comp:'bach',lost:'lost4',scene:'works',spd:1.05,hd:2.6,noise:6.5,flash:11,fake:.22,flip:0,wait:'那位太太抄譜抄得好認真，先跟她打個招呼吧。',
 goal:['和抄譜的安娜．瑪格達萊娜談談','走進大管風琴的內部','喚醒修風琴的人','回聖多馬教堂，參加節日崇拜'],
 arrive:[['hero','鐘停了。鴿子停在半空中，連噴泉的水都不動。'],['tick','1723 年的萊比錫。「靜滯鐘匠」把時間停住了。沒有時間，就沒有拍子。'],['mendelssohn','這裡是他工作的地方。你看，那扇窗戶還亮著。']],
 key:{look:'magda',x:19.6,y:9.4,why:'她把剛抄好的一頁吹乾，折起來交給你。',say:[['magda','請等一下，讓我把這一行抄完。'],['magda','好了。我是安娜．瑪格達萊娜。我先生要在七月二日的節日用新的清唱劇，樂手和歌手每個人都需要一份譜。'],['hero','全部用手抄？'],['magda','全部用手抄。孩子們也一起幫忙。抄久了，我的字跟他的字，連朋友都分不出來。'],['magda','可是前天，他抬頭問我：「我們在抄什麼？」然後就走進管風琴裡，沒有再出來。']],then:[['magda','你也抄譜，對吧？你的手指上，有跟我一樣的墨水印。'],['hero','……嗯。'],['magda','那你一定懂。抄譜的人，是最早聽見那首歌的人。']],again:[['magda','管風琴的入口在東邊。裡面很大，不要迷路了。']],ready:[['magda','譜都抄好了，每個人都有一份。就等你們了。']],end:[['magda','抄完最後一頁，他在底下寫了三個字母。S.D.G.。他每次都寫。']]},
 town:{name:'萊比錫',date:'1723 年 7 月',leaf:'lime',grass:'#8abc5a',road:'#c8b490',plaza:'#d8c8a8',walls:['#f0e0b8','#e8c8a0','#d8d0b8','#f0d8c8'],roofs:['#b8543c','#a8483c','#8a4a3a'],hall:c=>PROP.church(c),hallw:5.8,prop:'fount',propSay:'水珠停在半空中，一動也不動。',sign:'「管風琴維修中，請勿入內」',
  npcs:[{type:'quiz',look:'choir',x:13.6,y:13.4,pre:[['choir','我是聖多馬學校的學生。我們要唱歌、上課，還要自己洗衣服。'],['choir','老師在譜上寫了一個奇怪的符號，說這裡最重要。可是我不知道要唱什麼。']],q:'譜上的「休止符」要怎麼唱？',a:['唱得特別大聲','安靜，心裡繼續數拍子','隨便唱一個音'],ok:1,yes:[['choir','不唱？可是還是要數？'],['choir','……喔！所以安靜也是有長度的！']],no:[['choir','老師說不是耶。再想想看？']],after:[['choir','一、二、休、四。一、二、休、四。']],end:[['choir','我今天休息得最準！老師還對我點頭了。']]},
   {type:'fetch',look:'coffee',x:22.4,y:13.2,pre:[['coffee','我開咖啡館的。鐘停了以後，客人的咖啡怎麼喝都不會少，生意沒辦法做啦。'],['coffee','我那支量咖啡的小銅勺，被風琴的風箱吸進去了。沒有它，味道就不對。']],yes:[['coffee','我的銅勺！一匙咖啡，剛好四拍的水。'],['coffee','這疊紙是客人留下來墊杯子的。你看，杯印底下有音符。']],after:[['coffee','等時間動起來，第一杯請你。……你還小？那請你喝熱牛奶。']],end:[['coffee','下次請他寫一首咖啡的歌吧！']]},
   {type:'ear',look:'florist',x:14.4,y:16.4,title:'賣花女孩記得的旋律',notes:[60,62,64,67,65,65,69,67].map(m=>[m,.5]),pre:[['florist','時間停下來的前一刻，我聽見教堂裡有很多小小的音，三個三個手牽手。'],['florist','我把它記在花瓣上了。你聽。']],yes:[['florist','三個，三個，三個。就像三片葉子的草。']],after:[['florist','三連音？原來它有名字啊。']]}]},
 chest:['箱子裡整整齊齊，每一頁右下角都寫著 S.D.G.。','花叢後面的箱子，樂譜上沾著花粉。','音管裡面，塞著一捲樂譜。','風箱底下的箱子，隨著呼吸一開一合。'],
 dun:{name:'大管風琴的內部',wall:'#a87a4a',floor:'w',dark:'rgba(40,20,10,.1)',foe:'齒輪裡的默靈',drop:['齒輪轉了一格，吐出一片樂譜。','停住的音符落到了地上。'],
  enter:[['hero','（——嗡——）好低、好長的聲音。'],['mendelssohn','是風琴在呼吸。他一定在裡面。'],['tick','看到巨大的休止符，就停手。忍住，會得到力量。']],
  mons:[['hopper','L:rest|drum:3,page:3|REST|shade:4,bat:3'],['shade','armor:3c,drum:2|REST|page:3,hopper:4'],['bat','L:trill|wisp:3,wisp:3|bat:4,drum:3'],['shade','REST|armor:4c,page:3|bat:2e,shade:4']],
  npcs:[['choir',15,7.4,[['choir','我偷偷跑進來找老師的。'],['choir','他在最裡面。他說這座風琴少了一個音，他要一直修到找到為止。']],[['choir','老師想起來了！他剛剛糾正了我的發音！']]]],
  props:[['organ',28.6,5.6,3.4,'音管比人還高。每一根，都等著輪到自己。'],['crate',19.6,6.6]],
  item:{kind:'bell',say:'一支小銅勺。舀起來的空氣，會發出 Sol 的聲音。'},
  puz:{title:'賦格鎖',help:'聽完主題，再自己接著彈一次',o:{notes:[60,62,64,65,62,64,60,67].map(m=>[m,.5]),demo:0},pre:[['hero','門上有四個一模一樣的鎖孔，排成一列。'],['mendelssohn','是賦格。一個人先唱主題，第二個人再用同樣的主題追上來。你來當第二個人。']],yes:[['mendelssohn','四個聲部，互相追逐，誰也沒有踩到誰。這就是他。']]},
  golem:{name:'風箱巨人',s:'drum:3,page:3|REST|golem:5c,bat:3',pre:[['tick','風箱動起來了！牠深深吸了一口氣，把所有的音都吸進去！']],yes:[['hero','巨人慢慢呼出最後一口氣。整座風琴，跟著輕輕嘆息。']]}},
 wake:{meet:[['lost4','別踩那根管子。它還在睡。'],['hero','巴赫老師，您太太在等您。'],['lost4','等我？我還沒修好。這座琴少了一個音。每一根管子我都試過了，都不是。'],['lost4','沒有那個音，就算彈得再好，也只是空氣。']],low:[['lost4','聽見了一點點。可是還不夠。再多找幾片來。']],pre:[['hero','老師，會不會少的不是音，是要彈給誰聽？']],
  yes:[['lost4','……'],['lost4','三個音，三個音，三個音。流水一樣，永遠不急。底下那首聖詩，是很久以前就有的。'],['lost4','我不是在找少掉的音。我是忘了把它獻給誰。'],['lost4','我是約翰．塞巴斯提安．巴赫。我的工作，是在星期天以前把曲子寫完。']],after:[['mendelssohn','巴赫先生！我……我認得您的每一個音符。'],['bach','那麼，你一定花了很多時間。謝謝你。'],['clock','時間？時間已經停了。'],['tick','靜滯鐘匠！']]},
 boss:{look:'clock',scene:'cathedral',s:'drum:3,drum:3|REST|B:clock',pre:[['clock','我把世界停在最完美的一刻。不會變老，不會離別，不會彈錯。'],['bach','先生，您做鐘，應該知道。停住的鐘，一天只對兩次。'],['clock','停住，就不會失去！'],['bach','我失去過很多人。可是曲子要往前走，下一個和弦才會來。']],yes:[['clock','滴……答。'],['clock','啊。我忘了，我最喜歡的，就是這個聲音。'],['hero','全城的鐘，一起響了起來。鴿子拍拍翅膀，飛過了廣場。']]},
 hall:{name:'聖多馬教堂',wall:'#d8d0c8',props:[['altar',7.5,4.5,2.4,[84,70],'蠟燭的火焰，又開始搖晃了。',[-46,80]],['organ',3.4,3.7,3.4,[124,146],'風箱輕輕地吸了一口氣。']]},
 crowd:['magda','choir','coffee','florist','clock','kid'],
 fin:{pre:[['bach','今天是七月二日。譜都到了，人也到了。'],['magda','每一份，我都檢查過兩次。'],['bach','那麼，開始吧。不必快。水流到哪裡，就到哪裡。']],mid:[['hero','（三個音，三個音，三個音。沒有人急著鼓掌。）'],['hero','（原來安靜和音樂，可以同時存在。）']],post:[['bach','抄譜的孩子，你過來看。'],['hero','他在樂譜最後，寫下三個字母。S.D.G.。'],['bach','唯獨榮耀歸於神。這樣，我就不必擔心有沒有人記得我了。'],['mendelssohn','會有人記得的。我保證。'],['tick','下一扇門……是伯爵的味道。大家小心。']]},
 fact:'史實：巴赫 1723 年到萊比錫擔任樂長，清唱劇 BWV 147 於同年 7 月 2 日演出，《耶穌，吾民仰望的喜樂》出自其中。妻子安娜．瑪格達萊娜是重要的抄譜者，筆跡和他非常相似。聖詩旋律原為約翰．邵普所作，遊戲中的樂譜經過簡化。',nextl:'下一章：1824 年，維也納。失音伯爵在那裡等著。'});

/* ===== 第五章　維也納 ===== */
addChapter({n:5,title:'聽不見的歡樂',song:'ode',comp:'beethoven',lost:'lost5',scene:'stage',spd:1.1,hd:3.4,noise:6,flash:10,fake:.26,flip:1,wait:'那位小姐一直看著劇院的門口，去問問她吧。',
 goal:['和歌手翁格爾小姐談談','到劇院的地下機關室找貝多芬','喚醒寫筆記的老人','回劇院，完成第九號交響曲首演'],
 arrive:[['hero','春天的維也納。花都開了，可是所有人都低著頭走路。'],['tick','1824 年 5 月 7 日。失音伯爵就在這座城裡。'],['bach','他以前是指揮。指揮的手如果停下來，整個樂團都不知道要去哪裡。']],
 key:{look:'unger',x:19.6,y:9.4,why:'翁格爾小姐把自己的分譜撕下一角。上面用鉛筆寫著「這裡要笑」。',say:[['unger','你們也是來聽今晚的音樂會嗎？恐怕……不會有了。'],['unger','我是唱女低音的翁格爾，今年二十歲。我們排練了好幾個星期，今天早上，大家忽然都忘了要唱什麼。'],['hero','貝多芬先生呢？'],['unger','他本來就聽不見。現在，連心裡的聲音也不見了。他拿著筆記本，走到劇院底下的機關室，就不肯上來。'],['unger','我想對他說話，可是他聽不見我。你有辦法嗎？']],then:[['hero','我也不知道。可是我會彈給他「看」。'],['tick','機關室的入口在東邊。']],again:[['unger','跟他說話要用寫的。他的筆記本從不離身。']],ready:[['unger','他上來了！他對我點頭了！快進去，觀眾都坐好了。']],end:[['unger','我牽著他的袖子，讓他轉過身。他的眼睛睜得好大。那一刻，我一輩子都不會忘。']]},
 town:{name:'維也納',date:'1824 年 5 月 7 日',leaf:'pink',grass:'#8ab868',road:'#d8c8b0',plaza:'#e0d4c4',walls:['#f0e4cc','#f0d0c0','#e0dcc8','#d8d8e0'],roofs:['#5a7a6a','#7a4a4a','#5a5a7a'],hall:hallSpr(200,116,'#f0e4d0','#8a3a4a',7),prop:'fount',propSay:'水聲叮叮咚咚。貝多芬先生最後一次聽見水聲，是什麼時候呢？',sign:'「舞台機關室。閒人勿入」',
  npcs:[{type:'fetch',look:'umlauf',x:13.6,y:13.4,pre:[['umlauf','我是今晚的指揮，烏姆勞夫。說起來有點失禮，我請樂團不要看貝多芬先生打拍子，看我就好。'],['umlauf','可是我的指揮棒，掉到機關室裡去了。沒有它，我也不知道該往哪裡指。']],yes:[['umlauf','就是這一支！謝謝你。'],['umlauf','今晚他會站在我旁邊。他聽不見，可是整首曲子，早就在他心裡響完了。']],after:[['umlauf','兩次排練，一次演出。上天保佑。']],end:[['umlauf','樂團看著我的手。可是全場的人，都在看他。']]},
   {type:'quiz',look:'copyist',x:22.4,y:13.2,pre:[['copyist','我替貝多芬先生抄譜。他的字啊，像颱風吹過的樹枝。'],['copyist','這部交響曲最奇怪的地方，你知道是什麼嗎？']],q:'第九號交響曲做了什麼前所未有的事？',a:['演奏了一整天','在交響曲裡加入合唱','只用一種樂器'],ok:1,yes:[['copyist','沒錯！他覺得光是樂器還不夠，最後一定要有人唱出來。']],no:[['copyist','不是喔。想想看，那位小姐在這裡做什麼？']],after:[['copyist','抄到最後一個樂章的時候，我的手一直在發抖。不是因為累。']],end:[['copyist','我抄過幾百份譜。只有這一份，我多抄了一份留給自己。']]},
   {type:'ear',look:'waiter',x:14.4,y:16.4,title:'侍者哼的旋律',notes:[[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1]],pre:[['waiter','有個客人每天來喝咖啡，一邊敲桌子，一邊哼同一段。'],['waiter','他自己聽不見自己走音了。可是我覺得，那是全維也納最高興的聲音。']],yes:[['waiter','就是這段！連小孩子都學得會。這就是它厲害的地方吧。']],after:[['waiter','他每次都把咖啡豆數成六十顆。一顆都不能少。']]}]},
 chest:['箱子裡是一疊寫滿刪改痕跡的草稿。','長椅下的箱子，藏著揉皺又攤平的樂譜。','舞台吊索的滑輪旁，卡著幾頁樂譜。','道具箱的最底層，有一疊用紅筆圈過的譜。'],
 dun:{name:'劇院的機關室',wall:'#7a6a7a',floor:'w',dark:'rgba(30,10,30,.14)',foe:'後台的默靈',drop:['布幕後面飄下一片樂譜。','燈光一閃，默靈消失了，留下一張譜。'],
  enter:[['hero','好多繩子和齒輪。上面就是舞台。'],['bach','他在最裡面。你聽——不，你摸摸這塊地板。'],['hero','……在震動。咚、咚、咚、咚。']],
  mons:[['shade','L:resolve|shade:4,page:3|drum:3,bat:4'],['bat','armor:4c,page:3|REST|bat:3e,hopper:4'],['hopper','drum:3,drum:3|armor:4c,wisp:3,page:3'],['shade','page:4,bat:4|REST|armor:4c,shade:3b']],
  npcs:[['copyist',15,7.4,[['copyist','我來送最後一份譜，可是他不看。'],['copyist','他一直用拳頭敲地板。三短，一長。']],[['copyist','他看了！還罵我這裡抄錯一個音。太好了！']]]],
  props:[['wheel',19.6,6.8,1.4,'吊布幕用的大轉輪。'],['crate',26.4,5.6],['wheel',31.6,6.4,1.4,'轉動它，月亮就會升起來。紙做的月亮。']],
  item:{kind:'bell',say:'一支象牙白的指揮棒，握柄磨得發亮。'},
  puz:{title:'命運的敲門聲',help:'三短一長，敲兩次',o:{notes:[[67,.5],[67,.5],[67,.5],[63,2],[65,.5],[65,.5],[65,.5],[62,2]],demo:0,flat:true},pre:[['hero','這扇門沒有把手。門板在震動。'],['bach','三短，一長。有人說那是命運在敲門。這次，換你敲回去。']],yes:[['hero','門的另一邊，也傳來了三短一長。'],['tick','他感覺到了！']]},
  golem:{name:'舞台機關巨人',s:'drum:3,page:4|golem:5c,bat:4,page:3',pre:[['tick','整個舞台的機關都站起來了！這是最大的一隻！']],yes:[['hero','繩索一條一條鬆開。紙做的月亮，慢慢升了起來。']]}},
 wake:{meet:[['hero','貝多芬先生？'],['tick','他聽不見。看，他把筆記本推過來了。'],['lost5','（紙上寫著：「走開。我什麼都沒有了。」）'],['hero','（我在底下寫：「我可以彈給您看嗎？」）'],['lost5','（他看了很久，寫下：「你彈，我也聽不見。」）']],low:[['lost5','（「還不夠。你的手，也還不確定。」）']],pre:[['hero','（「那請把手放在琴上。」）'],['hero','他把手掌貼在琴板上，閉上了眼睛。']],
  yes:[['lost5','Mi、Mi、Fa、Sol……'],['lost5','我摸得到。每一個音，我都摸得到！'],['lost5','我三十年前就想為這首詩譜曲。我聾了，病了，吵架了，搬了幾十次家。可是我還是寫完了！'],['lost5','我是貝多芬！歡樂不是因為我什麼都沒失去。是失去了那麼多，它還在！']],after:[['beethoven','走吧，小子。上面有一群人，等著一起唱歌。'],['boss','……貝多芬先生。'],['hero','失音伯爵！他站在樓梯上，擋住了光。']]},
 boss:{look:'boss',scene:'stage',join:1,s:'armor:4c,page:3|B:count',pre:[['boss','我以前，也站在那個舞台上。'],['boss','有一天，樂團散了，觀眾走了，連我的名字都沒有人記得。無響對我說：「忘記，就不會痛了。」'],['beethoven','（他讀著伯爵的嘴唇。）你，站直！指揮怎麼可以背對樂團！'],['boss','……您聽得見我？'],['beethoven','聽不見。可是你的手在打拍子。從剛才到現在，一直沒有停。']],yes:[['boss','四拍子。我想起來了。這一段，左手要抬起來，請合唱進來。'],['boss','我不叫失音伯爵。我是一個指揮。我只是……太久沒有人看著我的手了。'],['hero','那請您看著我們。'],['tick','伯爵……不，指揮先生加入了我們！'],['boss','還有一件事。無響真正的家，不在過去，在未來。可是在那之前，牠還留著一扇門，不想讓任何人打開。']]},
 hall:{name:'克恩頓門劇院',wall:'#a84a5a',floor:'w',stage:1,props:[['piano',4,4.8,2.6,[90,62],'琴蓋上有好幾道指甲的刻痕。'],['desk',7.5,4.8,1.8,[70,60],'指揮台旁邊，多放了一把椅子。'],['piano',11.4,4.8,2.6,[90,62],'第二架鋼琴，是給合唱團排練用的。']]},
 crowd:['unger','umlauf','copyist','waiter','boss','kid'],
 fin:{pre:[['umlauf','貝多芬先生，請站在我旁邊。'],['beethoven','我會打拍子。你們看他，不要看我！'],['unger','最後一個樂章，換我們唱。小奏，你也一起。']],mid:[['hero','（曲子結束了，他還在打拍子。他不知道已經結束了。）'],['hero','（翁格爾小姐走過去，輕輕拉了拉他的袖子，讓他轉過身。）'],['hero','（帽子、手帕，全部飛到了空中。他終於看見了。）']],post:[['beethoven','……'],['beethoven','（他在筆記本上寫：「很大聲嗎？」）'],['hero','（我寫：「全世界都聽見了。」）'],['tick','第五個時代，回來了。只剩下……那扇很輕的門。'],['boss','那扇門後面的人，不是忘記了。是不敢想起來。']]},
 fact:'史實：第九號交響曲於 1824 年 5 月 7 日在維也納克恩頓門劇院首演，由烏姆勞夫指揮，貝多芬站在一旁。演出結束後，20 歲的女低音翁格爾讓他轉過身，看見觀眾揮舞手帕喝采。他與人溝通時常使用筆談簿。',nextl:'下一章：1773 年，奧爾尼。一個不敢回頭的人。'});

/* ===== 第六章　奧爾尼 ===== */
addChapter({n:6,title:'奇異恩典',song:'grace',comp:'newton',lost:'lost6',scene:'pass',spd:1.12,hd:4,noise:5.5,flash:9,fake:.28,flip:0,sat:.26,wait:'先問問教堂前的那位詩人吧。',
 goal:['和詩人古柏談談','走進牛頓記憶中的船','喚醒不敢回頭的牧師','回奧爾尼的教堂，參加元旦聚會'],
 arrive:[['hero','又是雪。可是這裡的安靜，跟奧本多夫不一樣。'],['tick','1773 年 1 月 1 日，英國的小鎮奧爾尼。'],['boss','這裡沒有誰把歌搶走。是他自己，把歌關起來的。']],
 key:{look:'cowper',x:19.6,y:9.4,why:'古柏從詩集裡抽出一頁。墨水寫到一半，被水滴暈開了。',say:[['cowper','你們是來聽元旦講道的嗎？牧師今天……恐怕不會出來。'],['cowper','我叫古柏，寫詩的。他是我的朋友，約翰．牛頓。我生病最難受的時候，是他每天來陪我。'],['cowper','他為今天寫了一首詩。可是昨天晚上，他把詩撕了，說：「我這樣的人，不配寫這個。」'],['hero','他做過什麼？'],['cowper','他年輕的時候，是船長。那種船，載的不是貨物。'],['cowper','是人。被鎖起來、被賣掉的人。']],then:[['hero','……'],['newton','（——不要進來。）'],['cowper','他把自己關在記憶裡的那艘船上了。入口在東邊。請你們……不要太快原諒他，也不要丟下他。']],again:[['cowper','他需要的不是有人說「沒關係」。他需要有人聽他說完。']],ready:[['cowper','他說，他要自己站上講台。我替他把燈點好了。']],end:[['cowper','我們後來一起寫了三百多首聖詩。最難的日子，也是這樣一首一首走過來的。']]},
 town:{name:'奧爾尼',date:'1773 年 1 月 1 日',base:',',road:'#a8a0a0',plaza:'#b8b0b0',walls:['#d8c8b0','#c8b8a8','#e0d4c0','#c0b4a8'],roofs:['#6a5a4a','#7a5a4a','#5a5a5a'],hall:c=>PROP.church(c),hallw:5.8,prop:'tree',propSay:'聖誕節剛過，樹上的裝飾還沒有拿下來。',sign:'路牌被海水泡過，字都糊了。這裡明明離海很遠。',
  npcs:[{type:'quiz',look:'lacew',x:13.6,y:13.4,pre:[['lacew','我們鎮上的女人，大部分都在做蕾絲。眼睛壞了，手指彎了，賺的錢只夠買麵包。'],['lacew','牧師講道，都用我們聽得懂的話。他教的歌只用很少的音，不識字也學得會。你知道是哪幾個音嗎？']],q:'五聲音階是哪五個音？',a:['Do Re Mi Sol La','Do Re Mi Fa Sol','Mi Fa Sol La Si'],ok:0,yes:[['lacew','對，就是這五個。像蕾絲的五根線，怎麼編都好看。']],no:[['lacew','好像不太一樣。少了 Fa 和 Si 的那一種。']],after:[['lacew','編一針，唱一個音。這樣就不累了。']],end:[['lacew','今天早上那首歌，我一聽就會了。好像本來就認識它。']]},
   {type:'fetch',look:'oldsail',x:22.4,y:13.2,pre:[['oldsail','我跟他待過同一艘船，「灰狗號」。1748 年那場風暴，船身破了一個大洞，我們抽水抽了好幾個鐘頭。'],['oldsail','我把船上的銅鈴弄丟了。沒有聽見它響，我總覺得船還沒有靠岸。']],yes:[['oldsail','噹。……噹。'],['oldsail','啊。靠岸了。二十五年了，總算靠岸了。']],after:[['oldsail','風暴過後他沒有馬上變成好人。他又跑了好幾年那種船。人啊，是慢慢醒過來的。']],end:[['oldsail','他今天說了實話。那比掌舵穿過風暴還要難。']]},
   {type:'ear',look:'kid6',x:14.4,y:16.4,title:'孩子聽見的旋律',notes:[[60,1],[65,2],[69,.5],[65,.5],[69,2],[67,1]],pre:[['kid6','我半夜聽見牧師在哭。哭完以後，他哼了這個。']],yes:[['kid6','對，就是這個！聽起來有點難過，又有點暖暖的。']],after:[['kid6','難過的歌，也可以是暖的嗎？']],end:[['kid6','我知道了，因為唱的人已經回家了。']]}]},
 chest:['箱子裡有一張撕成兩半又黏起來的紙。','雪堆裡的箱子，傳出淡淡的海水味。','船長室的抽屜裡，鎖著一疊紙。','貨艙最深處，有人在木板上刻了幾個音符。'],
 dun:{name:'記憶中的船艙',wall:'#5a4a44',floor:'b',dark:'rgba(6,16,34,.26)',foe:'潮水裡的默靈',drop:['海水退去，留下一張濕透的樂譜。','默靈沉進地板裡，浮上來一片碎片。'],
  enter:[['hero','地板在搖。這裡好暗，好擠。'],['handel','……有鎖鏈。'],['bach','安靜走。這裡有很多人，沒有留下名字。']],
  mons:[['shade','L:penta|shade:4,page:3|hopper:4,bat:4'],['shade','armor:4c,shade:3|REST|page:4,bat:3e'],['bat','wisp:4,page:3|drum:3,shade:4,bat:3'],['hopper','armor:4c,armor:3c|REST|shade:4b,page:4']],
  npcs:[['shadow',15,7.4,[['shadow','（牆上刻著很多很多條線，五條一組。有人在數日子。）'],['hero','（我不知道他們的名字。可是我會記得，這裡有過他們。）']],[['hero','（牆上的刻痕旁邊，多了一行很小的字：「我看見了。」）']]]],
  props:[['wheel',19.6,6.8,1.4,'船舵。輕輕一碰，整艘船都在搖。'],['crate',26.4,5.6],['crate',31.4,13.6]],
  item:{kind:'bell',say:'船上的銅鈴，側面刻著「Greyhound」，灰狗號。'},
  puz:{title:'五聲音階之門',help:'Do Re Mi Sol La，再走回來',o:{notes:[60,62,64,67,69,72,69,67,64,62,60].map(m=>[m,1])},pre:[['hero','一扇被水泡脹的門。門上有五根琴弦。'],['tick','只有五個音，沒有 Fa，也沒有 Si。']],yes:[['hero','水從門縫流走了。']]},
  golem:{name:'鎖鏈巨人',s:'shade:4,page:4|golem:5c,shade:3,bat:3',pre:[['hero','用鎖鏈做成的巨人。每一條，都很重。'],['beethoven','打斷它。']],yes:[['hero','鎖鏈一條一條落到地上。沒有人說話。']]}},
 wake:{meet:[['lost6','請回去吧。這裡沒有你要找的歌。'],['hero','牛頓先生，大家在教堂等您。'],['lost6','他們等的，是一個牧師。可是你看看這艘船。這才是我。'],['lost6','我聽過他們在甲板底下唱歌。我聽見了。我卻把艙門關上。']],low:[['lost6','我的手抖得太厲害，看不清楚。……再讓我看看其他幾頁。']],pre:[['hero','我不知道該對您說什麼。可是這首歌，是您寫的。'],['hero','歌詞裡沒有說您是好人。']],
  yes:[['lost6','……「像我這樣的人」。'],['lost6','我寫的時候，沒有替自己找藉口。我只是寫，我瞎了眼，後來看見了。'],['lost6','看見，不是忘記。看見，是從今以後，不能再假裝沒看見。'],['lost6','我是約翰．牛頓。我當過販奴船的船長。有一天，我會把我看到的，全部寫出來給所有人看。']],after:[['newton','謝謝你們陪我走到這裡。'],['shadow','你走不掉的。'],['newton','……是我。是那個時候的我。']]},
 boss:{look:'shadow',scene:'void',s:'shade:4,page:3|B:shadow',pre:[['shadow','把門關上。忘了吧。忘了就不必負責。'],['newton','我不會再關上任何一扇門了。'],['shadow','他們不會原諒你。'],['newton','那是他們的權利。我該做的，是說實話，然後用剩下的日子，讓這種船不再出航。']],yes:[['hero','影子沒有消失。它變得很小，走回他的腳邊，跟著他。'],['newton','我會帶著它走。這樣我才不會忘記。']]},
 hall:{name:'奧爾尼教堂',wall:'#c8c0b8',props:[['altar',7.5,4.5,2.4,[84,70],'兩支新的蠟燭。',[-46,80]],['desk',4,4.8,1.8,[70,60],'講台上放著一張黏好的紙。']]},
 crowd:['cowper','lacew','oldsail','kid6','boss','anna'].slice(0,5),
 fin:{pre:[['newton','今天是新年的第一天。我想請大家往前看，也往後看。'],['newton','往後看，很難。可是我發現，是恩典帶我走到這裡的。'],['cowper','唱吧，約翰。']],mid:[['hero','（只有五個音。每個人都會唱。）'],['hero','（有人在哭，有人握著旁邊的人的手。）'],['hero','（我想起鈴蘭鎮。想起師父說，記不住，就用手抄。）']],post:[['newton','這首詩，要過六十幾年，才會遇到它真正的旋律。你們讓我先聽見了。'],['tick','小奏，最後一扇門亮了。'],['boss','那是無響的地方。未來。'],['gruber','走吧。這次，我們一起。']]},
 fact:'史實：牛頓曾是販奴船船長。1748 年風暴中他搭乘「灰狗號」，之後仍從事販奴數年，後來成為牧師。他為 1773 年元旦的聚會寫下這首詩，1788 年公開出書揭露販奴，1807 年英國廢除奴隸貿易。今日的曲調「New Britain」1835 年才與歌詞配在一起。',nextl:'終章：未來。那裡的人，連「忘記」都忘記了。'});

/* ===== 終章　未來 ===== */
const futBat=(name,s,o={})=>Object.assign({id:'void',name,sub:'',song:'grace',spd:1.15,hd:4,names:0,noise:5,flash:8,fake:.3,strict:1,xp:90,script:scr(s)},o);
const SAYF={gruber:'記得嗎？只有一把吉他，也夠了。',handel:'號角準備好了。吃的也準備好了。',mendelssohn:'要是有一天你被忘記了，我會去把你找回來。',bach:'安靜的地方，也有祂在。不用怕。',beethoven:'我聽不見。所以你要彈得讓我看得見！',newton:'往後看，然後往前走。'};
Object.assign(MAPS,{
 fut:{name:'沒有名字的城市',sub:'終章　未來',w:36,h:24,base:'k',leaf:'grey',void:'#0a0a1e',road:'#5a5a98',plaza:'#6a6aa0',sat:()=>F('f_v')?1:.12,bgm:()=>F('f_v')?'title':'hush',paint:[['p',10,10,16,10],['=',17,4,2,19],['=',4,14,28,2]],trees:wall(36,24,77,.05,(x,y)=>(x>9&&x<26&&y>8&&y<21)||(x>15&&x<20)||(y>12&&y<17)||x%5===2),
  blds:[{k:'sp',x:18,y:5,w:5,d:3,size:[190,330],fn:futSpr(120,290,3)},...[[5,9,90,170],[10,8,80,130],[26,8,80,150],[31,9,96,190],[5,21,90,120],[31,21,90,140]].map((b,i)=>({k:'b'+i,x:b[0],y:b[1],w:2.9,size:[130,230],fn:futSpr(b[2],b[3],20+i)}))],
  exits:[{x:17.4,y:5,w:1.2,h:.45,if:()=>F('f_t'),no:()=>say('tick','先聽聽大家要說的話吧。'),by:1.2,to:['spire',3.4,11,'r']}],
  enter:async()=>{if(F('f_a'))return;await wait(2);await say('hero','……沒有顏色了。','tick','這裡是未來。音樂被吃掉以後，再過很久、很久的地方。','hero','那些人在走路。可是沒有腳步聲。','boss','無響就在那座塔裡。牠吃完了過去和現在，只剩下這裡。','tick','未來的音樂，還沒有人寫。所以牠最餓。');setF('f_a')},
  ents:()=>[{id:'back',kind:'door',open:1,x:18,y:22.8,w:1.5,size:[70,96],tall:90,verb:'進入',glow:[-34,70],run:async()=>{setAfter(0,()=>warp('hub',22.4,5.6,'d'))}},
   ...PARTY.map((f,i)=>({id:'pp'+i,look:f,x:[12,14.4,21.6,24,13,23][i],y:[12,11.4,11.4,12,18,18][i],run:()=>say(f,SAYF[f])})),
   {id:'cond',look:'boss',x:19.4,y:12.6,run:async()=>{await say('boss','這次，請讓我來指揮。','boss','無響會用過去每一種招式：雜音、回聲、停住的時間。可是你們都贏過了。','boss','能量全滿的時候，把整首歌彈完。那是牠最怕，也最想聽見的東西。');setF('f_t')}},
   {id:'ct1',look:'citizen',x:9,y:14.8,run:()=>F('f_v')?say('citizen','我的腳，自己在動。這叫什麼？','hero','跳舞。'):say('citizen','……','hero','（她張開嘴，又閉上。她連「想說什麼」都忘了。）')},
   {id:'ct2',look:'robot',x:27.4,y:15.2,run:()=>F('f_v')?say('robot','今日清掃報告：地上全是音符。決定不掃。'):say('robot','今日噪音：零。昨日噪音：零。明日噪音：零。')},
   chest('fc1',2.6,15.6,'grace',0,'箱子裡只有一張空白的五線譜。摸起來卻是溫的。')]},
 spire:{name:'靜默之塔',sub:'',song:'grace',w:46,h:20,base:'W',wall:'#5a5a98',void:'#0a0a1e',sat:()=>.3,bgm:()=>'void',paint:[['k',1,8,7,6],['k',8,10,5,2],['k',13,5,8,10],['k',21,9,4,2],['k',25,4,8,11],['k',33,9,4,2],['k',37,5,8,10],['r',37,9,6,2]],
  exits:[{x:1,y:9,w:.6,h:4,to:['fut',18,6.4,'d']}],enter:async()=>{if(F('f_d'))return;await wait(1.2);await say('tick','牆上……全部都是空白的樂譜。');setF('f_d')},
  ents:()=>[mon('fm0','shade',10.6,11,futBat('過去的默靈','shade:4,page:4|armor:4c,bat:4')),mon('fm1','bat',17,9.4,futBat('現在的默靈','bat:3e,drum:3|REST|page:4,hopper:4',{noise:4})),mon('fm2','hopper',28.6,9,futBat('未來的默靈','armor:4c,wisp:4,page:4|REST|drum:4,shade:4b,bat:3e',{noise:4})),
   ...[[15,7],[19,13],[27,6],[31,13]].map(([x,y],i)=>({id:'co'+i,kind:'console',x,y,w:1.3,size:[60,60],run:()=>say('hero',['螢幕上寫著：「1818 年。已吞食。」後面被劃掉了，改成：「歸還。」','「1742 年，1829 年，1723 年。已吞食。」全部劃掉了。','「1824 年，1773 年。」也劃掉了。','「未來。作者：未定。」游標一閃一閃，像在等人輸入。'][i])})),
   !F('f_p')&&{id:'bars',kind:'bars',x:23,y:10.5,blk:[.9,1.7],w:1.6,size:[80,80],verb:'彈奏',run:async()=>{await say('hero','這扇門上，刻著五個日期。','tick','把每一首歌的開頭，依序彈一次！平安夜、普世歡騰、歡樂頌。');await perform('silent','記憶之門',{notes:[67,69,67,64,72,71,69,67,64,64,65,67].map(m=>[m,1]),pass:.75,help:()=>'平安夜四個音，普世歡騰四個音，歡樂頌四個音'});setF('f_p');G.flash=.6;Snd.fx('morph');refresh(true);await say('gruber','門認得我們。')}},
   !F('f_g')&&{id:'golem',kind:'mon',look:'golem',big:1,still:1,x:35,y:10,run:async()=>{const ok=await battle(futBat('寂靜的守門人','golem:5c,page:4|REST|golem:4c,drum:3',{sub:'最後的巨人',xp:160}));if(!ok)return false;setF('f_g');refresh(true);await say('hero','門開了。裡面沒有聲音，也沒有回音。');return true}},
   {id:'voidn',look:'void',x:42.4,y:9.6,verb:'面對',run:voidScene}]}
});
async function voidScene(){
 if(F('f_v')){await say('void','……還在喔。我還在聽。');return}
 if(!F('f_vt')){setF('f_vt');await say('void','又有人來了。','void','你們會彈琴。然後，你們會走。每一個人，都會走。','hero','你就是無響？','void','我沒有名字。沒有人記得。','boss','牠曾經也是一首歌。很久以前，有人哼過牠。後來，最後一個記得牠的人也不在了。','void','被忘記，很冷。所以我把會被忘記的東西，都先吃掉。這樣，就不會再有誰被丟下。')}
 if(!F('f_v1')){const ok=await battle(futBat('無響','shade:4,page:4|B:void',{sub:'被遺忘的寂靜',spd:1.12,noise:4.5,flash:8,xp:260}));if(!ok)return;setF('f_v1');await say('void','為什麼……還有？你們彈了那麼多，為什麼還有？','handel','再來一次！把牠趕出去！','hero','等一下。','hero','大家先不要彈。')}
 await say('bach','……小奏？','hero','巴赫老師說過，安靜也有長度。牠一直在這裡，可是從來沒有人，好好聽過牠。');
 await new Promise(done=>{let t0=0;card({cls:'quiz',t:'休止符',b:()=>'<p>把手放下。陪牠安靜八秒鐘。</p>',go:'',tick(){if(!t0)t0=G.t;const r=8-(G.t-t0);$('cg').textContent=r>0?`安靜…… ${Math.ceil(r)}`:'';if(r<=0&&!this.ok){this.ok=1;closeCard()}},key(){t0=G.t},done})});
 await say('void','……','void','你為什麼不彈了？','hero','因為現在輪到你。音樂裡面，有一個位置，是留給安靜的。它叫做休止符。','bach','沒有它，音樂就喘不過氣。','void','留給……我的？','hero','嗯。可是要有一首歌，你才有地方可以待。過去的歌，都有自己的休止符了。','tick','所以，要寫一首新的！','hero','（我只會抄譜。我從來沒有寫過自己的歌。）','master','（記不住，就用手抄。抄到有一天，你的手會自己想往下走。）','hero','……我來寫。');
 const a=await compose(8);setOwn(a);G.form='hero';if(!F('f_own'))setF('f_own');ssave();await say('mendelssohn','這是誰的曲子？我從來沒聽過。','hero','是我的。','beethoven','哈！難聽的地方，就是好聽的開始！','void','那個旋律……中間空了一格。','hero','那一格，是你的。');
 for(;;){const ok=await battle(futBat('無響','B:void2',{sub:'想被聽見的歌',song:'own',noise:6,flash:10,fake:.15,spd:1,xp:300,full:1}));if(ok)break;if(await choose('tick','要再試一次嗎？','再彈一次','先休息一下'))return}
 setF('f_v');S.satTo=1;G.flash=1;Snd.setMode(null);const L=Snd.perform('own',true);await wait(2);
 await say('void','我聽見了。','void','我在第四拍。大家都停下來等我。','newton','失喪的，尋回了。','void','我不餓了。','hero','無響沒有消失。牠變得很輕，很小，坐在五線譜的正中間。');await wait(Math.max(.1,Math.min(8,L-4)));
 await say('tick','小奏，你看外面！','hero','顏色回來了。有人在走路。有腳步聲。','gruber','回去吧。你師父一定在等你。');setAfter(.2,()=>warp('town',13,7.4,'d'))}
BOSSES.void2={name:'無響',sub:'想被聽見的歌',hp:130,song:'own',len:[4,4,5],trait:['','x','c'],add:['page:3','page:3','shade:3'],tip:'牠頭上的，是你剛剛寫的旋律。彈給牠聽。能量已經全滿，可以使出「未來之歌」！',pal:['#2a2a5a','#8a7ac8'],kind:'void'};

/* 結局：回到鈴蘭鎮 */
{const M=MAPS.town,e0=M.ents;M.sat=()=>F('end')||F('f_v')?1.15:F('ch6')?.95:F('ch3')?.85:F('ch1')?.7:.42;M.bgm=()=>F('f_v')?'village':F('ch1')?'title':'hush';
 M.enter=async()=>{if(!F('f_v')||F('end'))return;await wait(1.6);
  await say('hero','鐘聲。','hero','是鐘聲！麵包店老闆娘在揉麵團，揉出了節奏。米娜在唱歌！','master','小奏！你跑到哪裡去了？','hero','師父……您知道我是誰嗎？您知道這裡是什麼店嗎？','master','說什麼傻話。這裡是琴行，你是我徒弟。','master','我做了一個好長的夢。夢裡什麼聲音都沒有。後來有人，一個音一個音，把它們抄了回來。');
  S.crowd=1;refresh(true);Snd.setMode(null);G.flash=.7;const L=Snd.perform('grace',true),t0=G.t;await wait(3);
  await say('hero','（那天晚上，廣場上來了好多人。有些人的衣服，看起來像兩三百年前的。）','hero','（葛路伯先生彈吉他。韓德爾先生吃了四個麵包。貝多芬先生把手貼在鋼琴上，笑得很大聲。）','hero','（指揮先生舉起手的時候，所有人都看著他。）','hero','（然後，在第四拍，大家一起停了下來。）','hero','（那一拍很安靜。我知道牠在那裡。）');
  await wait(Math.max(.2,Math.min(20,L-(G.t-t0))));Snd.fx('bell');G.flash=1;setF('end');refresh(true);
  await say('master','那本手抄譜，借我看看。','master','……最後一頁，這首我沒教過你。是誰寫的？','hero','是我。','master','好。那明天開始，換你教我。');
  const tot=SONGL.reduce((s,k)=>s+fragN(k),0),mx=SONGL.reduce((s,k)=>s+parts(k),0);
  await new Promise(done=>card({cls:'morph end',t:'音符守護者　全劇終',b:`<div class="st"><span><b>${Math.round(tot/mx*100)}%</b>樂譜總收集率</span><span><b>${S.lv}</b>琴藝等級</span><span><b>6</b>喚醒的夥伴</span></div><p>曲目：平安夜、普世歡騰、聽啊天使高聲唱、耶穌吾民仰望的喜樂、歡樂頌、奇異恩典，以及你寫的那一首。</p><p class="n">鋼琴音色：Salamander Grand Piano（Alexander Holm，CC BY 3.0）；其他樂器：FluidR3 GM。人物失憶與戰鬥情節皆為遊戲改編。</p><p>旅程還可以繼續。每個時代的門都開著，去把樂譜找齊吧。</p>`,go:'點一下繼續',key(){this.adv()},adv(){if(G.t-this.at>1.5)closeCard()},done}));bgm()};
 M.ents=()=>{let l=e0();if(F('f_v')){const over={master:[['master','今天想學哪一首？……不對，今天是你教我。']],mina:[['mina','我想起來了！我每天放學，都來這裡聽琴！']],baker:[['baker','揉、二、三、揉、二、三。今天的麵包是三拍子的！']]};l=l.filter(Boolean).map(e=>over[e.id]?{...e,run:()=>talkL(over[e.id])}:e)}
  if(S.crowd)l=l.concat([...PARTY,'boss'].map((f,i)=>({id:'e'+i,look:f,x:8.9+i*1.35,y:i%2?9.7:10.5,solid:0})));return l}}
PRESETS.push({n:'終章：未來的城市',ch:7,make:()=>preset(7,'fut',18,21.4,'u',[])},{n:'終章：面對無響',ch:7,make:()=>preset(7,'spire',40,10,'r',['f_a','f_t','f_d','f_p','f_g'])},{n:'結局：回到鈴蘭鎮',ch:7,make:()=>({...preset(7,'town',13,7.4,'d',['f_a','f_t','f_d','f_p','f_g','f_vt','f_v1','f_v','f_own']),own:[60,64,67,72,71,67,65,64]})});
titleText();
