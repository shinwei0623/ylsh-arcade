'use strict';
/* 音符守護者：劇本、地圖、人物。加新章節：在 SCORE 加樂譜、MAPS 加地圖、goal 加目標。 */
const _P=[[[67,1.5],[69,.5],[67,1]],[[64,3]]],_Q=[[[69,2],[69,1]],[[72,1.5],[71,.5],[69,1]]];
const _b=t=>t.split('|').map(b=>b.trim().split(/\s+/).map(n=>{const[p,l=1]=n.split(':');return[+p,+l]}));
// 樂譜：每一小節是一片碎片
const SCORE={
 silent:[..._P,..._P,[[74,2],[74,1]],[[71,3]],[[72,2],[72,1]],[[67,3]],..._Q,..._P,..._Q,..._P,[[74,2],[74,1]],[[77,1.5],[74,.5],[71,1]],[[72,3]],[[76,3]],[[72,1.5],[67,.5],[64,1]],[[67,1.5],[65,.5],[62,1]],[[60,3]],[[60,3]]],
 joy:_b('72 71:.75 69:.25|67:1.5 65:.5|64 62|60:1.5 67:.5|69:1.5 69:.5|71:1.5 71:.5|72:1.5 72:.5|72:.5 71:.5 69:.5 67:.5|67:.75 65:.25 64:.5 72:.5|72:.5 71:.5 69:.5 67:.5|67:.75 65:.25 64:.5 64:.5|64:.5 64:.5 64:.5 64:.25 65:.25|67:1.5 65:.25 64:.25|62:.5 62:.5 62:.5 62:.25 64:.25|65:1.5 64:.25 62:.25|60:.5 72 69:.5|67:.75 65:.25 64:.5 65:.5|64 62|60:2'),
 hark:_b('60 65 65:1.5 64:.5|65 69 69 67|72 72 72:1.5 70:.5|69 67 69:2|60 65 65:1.5 64:.5|65 69 69 67|72 67 67:1.5 64:.5|64 62 60:2|72 72 72 65|70 69 69 67|72 72 72 65|70 69 69 67|74 74 74 72|70 69 70:2|67 69:.5 70:.5 72:1.5 65:.5|65 67 69:2|74:1.5 74:.5 74 72|70 69 70:2|67 69:.5 70:.5 72:1.5 65:.5|65 67 65:2'),
 jesu:_b('60:.5 62:.5|64:.5 67:.5 65:.5|65:.5 69:.5 67:.5|67:.5 72:.5 71:.5|72:.5 67:.5 64:.5|60:.5 62:.5 64:.5|65:.5 67:.5 69:.5|67:.5 65:.5 64:.5|62:.5 64:.5 60:.5|64 64|65 67|67 65|64 62|60:.5 62:.5|64:.5 67:.5 65:.5|65:.5 69:.5 67:.5|67:.5 72:.5 71:.5|72:.5 67:.5 64:.5|60:.5 62:.5 64:.5|64 65|67 65|64 62|60:3'),
 ode:_b('64 64 65 67|67 65 64 62|60 60 62 64|64:1.5 62:.5 62:2|64 64 65 67|67 65 64 62|60 60 62 64|62:1.5 60:.5 60:2|62 62 64 60|62 64:.5 65:.5 64 60|62 64:.5 65:.5 64 62|60 62 67:2|64 64 65 67|67 65 64 62|60 60 62 64|62:1.5 60:.5 60:2'),
 grace:_b('60|65:2 69:.5 65:.5|69:2 67|65:2 62|60:2 60|65:2 69:.5 65:.5|69:2 67|72:3|72:2 69|72:2 69:.5 65:.5|69:2 67|65:2 62|60:2 60|65:2 69:.5 65:.5|69:2 67|65:3')
};
const _c=t=>t.split(' ');
const SCCH={silent:_c('C C C C G G C C F F C C F F C C G G C C C G C C'),joy:_c('C C C C F G C C C C C C C G G C C G C'),hark:_c('F F F F F F C C F F F F Bb Bb C F Bb Bb C F'),jesu:_c('C C F C C C F C G C F C G C C F C C C C C G C'),ode:_c('C G C G C G C G G C G G C G C G'),grace:_c('F F F Bb F F F C C F F Bb F F C F')};
Object.assign(FORMS.hero,{name:'小奏',full:'小奏',life:'音樂學徒'});
Object.assign(FORMS,{
 tick:{name:'蒂克',style:'tick',coat:'#a56c40',trim:'#f0c860',hair:'#7a4a2c',scarf:'#fff',col:'#ffd76a'},
 master:{name:'師父',style:'beard',coat:'#5a6a4a',trim:'#c8a060',hair:'#b8b0a8',scarf:'#8a4a3a',col:'#cfe3ff'},
 mina:{name:'米娜',style:'long',coat:'#d8788a',trim:'#fff0d0',hair:'#5a3a2a',scarf:'#fff',col:'#cfe3ff'},
 baker:{name:'麵包店老闆娘',style:'bonnet',coat:'#c8905a',trim:'#fff6e4',hair:'#8a5a3a',scarf:'#fff',col:'#cfe3ff'},
 mohr:{name:'莫爾神父',style:'priest',coat:'#34344a',trim:'#34344a',hair:'#5a4030',scarf:'#fff',col:'#cfe3ff'},
 anna:{name:'安娜',style:'long',coat:'#b84a5a',trim:'#f0d8a0',hair:'#c89a50',scarf:'#fff',col:'#cfe3ff'},
 granny:{name:'老奶奶',style:'bonnet',coat:'#7a6a9a',trim:'#e8dcf0',hair:'#d8d4d0',scarf:'#fff',col:'#cfe3ff'},
 boatman:{name:'船夫',style:'cap',coat:'#4a6a8a',trim:'#c8a878',hair:'#6a4a30',scarf:'#c8a060',col:'#cfe3ff'},
 kid:{name:'男孩',style:'cap',coat:'#6a8a4a',trim:'#e8d0a0',hair:'#a87038',scarf:'#fff',col:'#cfe3ff'},
 lost:{name:'葛路伯老師',coat:'#8a8a86',trim:'#a8a498',hair:'#a06a3a',scarf:'#c8c4b8',col:'#cfe3ff'}
});
const NEWGAME=['home',7.2,4.6,'u'];

function goal(){
 if(!F('intro'))return'';if(!F('master'))return'到街上找師父';if(!F('pro'))return'到廣場看看那道黑影';if(!F('hub'))return'走進廣場上的時之門';
 if(!F('ober'))return'進入 1818 年的門';if(!F('mohr'))return'到教堂找莫爾神父';if(!F('golem'))return'走東邊的雪路，到阿恩斯多夫找葛路伯';
 if(!F('awake'))return pct('silent')<60?'收集更多《平安夜》碎片（要 60%）':'喚醒學校前的葛路伯';if(!F('count'))return'擊退失音伯爵';if(!F('ch1'))return'回奧本多夫的教堂，完成首演';
 return goal2()}

const chest=(id,x,y,song,part,why)=>({id,kind:'chest',x,y,verb:'打開',open:F(id),shine:!F(id),run:async()=>{if(F(id)){await say('hero','裡面已經空了。');return}setF(id);refresh(true);await getFrag(song,part,why,song==='silent'?2:1)}});
// 打贏之後依準確率掉落碎片：九成以上兩片，七成以上一片
async function drop(){const s=S.map.song;if(!s||pct(s)>=100)return;const n=S.lastAcc>=.9?2:S.lastAcc>=.7?1:0;if(n)await getFrag(s,0,`準確率 ${Math.round(S.lastAcc*100)}%，默靈吐出了 ${n} 片樂譜。`,n);else toast('準確率 70% 以上才會掉落碎片，90% 以上掉兩片。','沒有找到碎片',5)}
const mon=(id,look,x,y,b,win,o={})=>Object.assign({id,kind:'mon',look,x,y,run:async()=>{const ok=await battle(b);if(ok){if(win&&!F(id)){setF(id);await win()}await drop()}return ok}},o);
// 地上的閃光點：走過去就能撿到一片
const sparks=(pre,...l)=>l.map(([x,y],i)=>{const id=pre+i;return !F(id)&&{id,kind:'spark',x,y,solid:0,size:[34,34],shine:1,run:async()=>{setF(id);refresh(true);await getFrag(S.map.song,0,'地上有一點微光，撿起來是半張樂譜。')}}});
const wall=(w,h,seed,den,keep)=>{const R=rng(seed),o=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=i<1||j<1||i>=w-1||j>=h-1,r=R(),v=Math.floor(R()*3);if(!keep(i,j)&&(e||r<den))o.push([i,j,v])}return o};
const FIELD={id:'pass',name:'雪路的默靈',sub:''};

async function awakenCard(f){
 const Q=FORMS[f];S.party.includes(f)||S.party.push(f);G.form=f;if(!sv.forms.includes(f)){sv.forms.push(f);save()}Snd.fx('morph');G.flash=1;ssave();
 await new Promise(done=>card({cls:'morph',face:f,t:Q.name+' 加入了隊伍',b:`<i>${Q.en}　${Q.life}</i><p><b>專長</b>　${Q.perk}</p><p><b>絕招</b>　${Q.ultName}<br>${Q.ultText}</p><p class="n">${NOTE[f]}</p>`,go:'點一下繼續',key(){this.adv()},adv(){if(G.t-this.at>1)closeCard()},done}));
}

const MAPS={
/* ===== 序章 ===== */
home:{name:'琴行二樓',sub:'序章　沒有聲音的早晨',w:13,h:10,base:'w',void:'#1c1420',paint:[['W',0,0,13,2],[' ',0,0,1,10],[' ',12,0,1,10],[' ',0,9,13,1],['w',6,9,1,1],['r',5,4,4,3]],sat:()=>F('ch1')?.8:.5,bgm:()=>F('ch1')?'title':'hush',
 exits:[{x:6,y:9.35,w:1,h:1,to:['town',6.5,7.6,'d']}],
 enter:async()=>{if(F('intro'))return;await wait(1.6);
  await say('hero','……好安靜。','hero','平常這個時間，師父的琴聲早就從樓下傳上來了。','hero','窗外沒有鐘聲，連鳥都不叫。整個世界，好像忘了怎麼發出聲音。');setF('intro')},
 ents:()=>[
  {id:'piano',kind:'piano',x:7,y:3.2,w:2.6,size:[90,62],run:async()=>{if(!F('piano')){setF('piano');Snd.play('pno',67,{v:.7,d:1.5,rev:.5});await say('hero','（Sol。）','hero','琴還會響。可是這個音一離開琴弦，就像被什麼東西吃掉一樣，消失了。');return}await say('hero','譜架上的樂譜全變成了白紙。只有我自己抄的那一本，字跡還在。')}},
  {id:'shelf',kind:'shelf',x:2.2,y:2.7,w:1.5,size:[60,68],run:()=>say('hero','每一本樂譜都是空白的，連封面的曲名都不見了。')},
  {id:'shelf2',kind:'shelf',x:4,y:2.7,w:1.5,size:[60,68],run:()=>say('hero','我沒有什麼天分。師父說，記不住就用手抄。','hero','所以我一首一首地抄，抄了好多年。')},
  {id:'bed',kind:'bed',x:10.8,y:4.4,w:1.2,size:[50,70],verb:'休息',run:()=>say('hero','現在不是睡覺的時候。')}]},
town:{name:'鈴蘭鎮',sub:'現代',w:26,h:18,base:',',snow:1,paint:[['=',5,7,3,9],['=',3,10,20,3],['=',11,4,4,9],['=',12,12,2,4]],sat:()=>F('ch1')?.85:.42,bgm:()=>F('ch1')?'title':'hush',
 trees:wall(26,18,3,.1,(x,y)=>x>1&&x<24&&y>1&&y<16&&!(x>16&&y>13)&&!(x<4&&y>12)),
 blds:[{k:'t1',x:6.5,y:7,w:3.2,size:[140,170],fn:houseSpr(100,92,'#ecd9d0','#8a4a6a',1)},{k:'t2',x:18.5,y:9,w:3.2,size:[140,170],fn:houseSpr(98,86,'#f0dcc0','#3f6d8c',2)},{k:'t3',x:21.8,y:9,w:2.6,size:[120,170],fn:houseSpr(80,100,'#f2e2b8','#5a7a4c',3)},{k:'t4',x:8.5,y:16.4,w:3,size:[130,160],fn:houseSpr(90,80,'#e6c9a8','#a8483c',4)}],
 exits:[{x:6,y:7,w:1,h:.45,to:['home',6.5,8.4,'u']}],
 ents:()=>[
  {id:'master',look:'master',x:9.6,y:9.6,run:async()=>{
   if(!F('master')){await say('hero','師父！您聽，整個鎮上都沒有聲音了！','master','聲音？你在說什麼啊，孩子。','hero','音樂啊！鋼琴、鐘聲、您每天早上彈的那首曲子……','master','鋼琴？你是說店裡那個佔位子的大木箱？','master','我開的是……是什麼店來著？奇怪，我怎麼會開一家沒有東西賣的店？','hero','（師父忘記了。不只是曲子，他連「音樂」是什麼都不記得了。）','master','對了，剛才廣場那邊有道黑影，大家都說沒看到。你要不要去瞧瞧？');setF('master')}
   else if(F('ch1'))await say('master','昨晚我做了一個夢，夢裡有很多人圍著燭光在……在做什麼呢？','master','醒來的時候，我的手指自己動了起來。');
   else await say('master','店裡的大木箱，你要是喜歡就搬走吧。')}},
  {id:'mina',look:'mina',x:16.2,y:11.6,run:()=>F('ch1')?say('mina','我今天走路的時候，嘴巴自己發出了聲音！高高低低的，好好玩。','hero','那叫做哼歌。'):say('mina','我以前好像很喜歡做一件事，每天放學都做。可是想不起來是什麼了。','mina','想到這個，胸口就空空的。')},
  {id:'baker',look:'baker',x:20.2,y:10.2,run:()=>say('baker','麵包照樣烤，日子照樣過。','baker','只是最近揉麵團的時候，老是揉不出節奏。……節奏是什麼？我剛剛說了什麼？')},
  {id:'stall',kind:'stall',x:21.6,y:11.8,w:2,size:[84,74],run:()=>say('hero','水果還是一樣漂亮，只是叫賣的人都不出聲了。')},
  {id:'well',kind:'well',x:3.8,y:13.6,w:1.2,size:[60,76],run:()=>say('hero','往井裡喊一聲，沒有回音。')},
  {id:'lp1',kind:'lamp',x:10.4,y:6.4,w:.6,size:[40,110],glow:[-70,56]},{id:'lp2',kind:'lamp',x:15.6,y:6.4,w:.6,size:[40,110],glow:[-70,56]},
  F('master')&&!F('pro')&&{id:'shade0',kind:'mon',look:'shade',still:1,x:13,y:6.2,run:async()=>{
   await say('hero','那是什麼？它正在吃……鐘樓剩下的回音！','tick','欸！你，就是你！你聽得見我嗎？','hero','……會說話的節拍器？','tick','我叫蒂克！時間緊迫，先說重點：那是「默靈」，專門吃音符。你手上那本手抄譜，是這個世界最後的樂譜了！','tick','把琴鍵召喚出來，彈出牠頭上的音！');
   const ok=await battle({id:'tower',name:'默靈',sub:'第一場戰鬥',xp:30,script:[['lesson','pitch'],['lesson','staff'],['wave','shade:1'],['clear'],['wave','bat:1','shade:1'],['clear']]});
   if(!ok)return false;setF('pro');refresh(true);
   await say('tick','彈得好！果然只有你還記得。','hero','到底發生了什麼事？為什麼大家都忘了？','tick','是「無響」，吞食音符的魔王。過去、現在、未來的音樂，都被牠一口一口吃掉了。','tick','被咬碎的曲子散落在不同的時空。曲子的作者，也都忘了自己是誰。','hero','那為什麼我還記得？','tick','因為你抄過啊。聽過的歌會被吃掉，可是親手抄過的，會留在手上。');
   await getFrag('silent',0,'你翻開手抄譜的第一頁。那是師父教你的第一首歌。');
   await say('tick','把碎片找回來，就能喚醒寫下它的人。找得越齊，他們就越容易醒來。','tick','我打開了「時之門」。準備好了，就走進去吧。');return true}},
  F('pro')&&{id:'gate',kind:'door',open:1,x:13,y:5.2,w:1.6,size:[70,96],tall:90,verb:'進入',glow:[-34,90],run:async()=>{setAfter(0,()=>warp('hub',12.5,10.6,'u'))}},
  F('pro')&&!F('hub')&&{id:'tick',look:'tick',x:14.6,y:6.2,run:()=>say('tick','時之門通往每一個時代。先去雪最安靜的那一夜看看。')}]},
/* ===== 時之間 ===== */
hub:{name:'時之間',sub:'所有時代交會的地方',w:25,h:14,base:' ',void:'#141236',paint:[['*',1,3,23,4],['*',6,7,13,3],['*',9,10,7,3],['r',12,4,1,9]],bgm:()=>'title',
 exits:[{x:11,y:12.4,w:3,h:1,to:['town',13,6.3,'d']}],
 enter:async()=>{if(!F('hub')){await wait(1);await say('tick','這裡是「時之間」。每一扇門，都通往一首被吃掉的歌誕生的時代。','tick','大部分的門還鎖著。目前有光的，只有最左邊那扇。','hero','上面寫著……1818 年 12 月 24 日。');setF('hub');return}
  const n=opened();if(n>1&&!F('hub'+n)){setF('hub'+n);await wait(.8);await say('tick',HUBSAY[n]||'又有一扇門亮起來了。')}},
 ents:()=>DOORS.map((d,i)=>({id:'d'+i,kind:'door',open:i<opened(),x:2.5+i*3.33,y:[4.5,4.2,4,3.9,4,4.2,4.5][i],w:1.4,size:[70,96],tall:90,verb:i<opened()?'進入':'查看',glow:i<opened()?[-34,80]:0,run:async()=>{if(i<opened()){setAfter(0,()=>warp(...d[2]));return}await say('tick',`${d[0]}，${d[1]}。門還鎖著。`,'tick','要先讓前一個時代的歌響起來。')}})).concat([{id:'tick',look:'tick',x:15,y:8,run:async()=>{const i=await choose('tick','想問什麼？','無響是誰？','碎片要收集多少？','戰鬥好難！');
   if(i===0)await say('tick','沒有人見過牠的樣子。只知道牠經過的地方，會變得很安靜。','tick','有個傳說，說牠很久以前也是一首歌。一首沒有人記得的歌。');
   if(i===1)await say('tick','一首曲子有十幾到二十幾片，每片一小節。找到六成，就可以試著喚醒作者，不過得彈得很準。','tick','找到八成會容易一些。全部找齊的話，他的絕招會變得更強。戰鬥彈得越準，掉的碎片越多。');
   if(i===2)await say('tick','打叉的灰色音符是雜音，跳過去就好。紫色的陷阱音，不要去彈它。','tick','彈得越準，集氣越快。能量全滿時按「全曲」，可以把收集到的樂譜整份彈完。','tick','還是太難的話，樂譜冊裡可以把難度改成「輕鬆」。')}}])},
/* ===== 第一章 ===== */
ober:{name:'奧本多夫',sub:'第一章　平安夜　1818 年 12 月 24 日',song:'silent',w:32,h:22,base:',',snow:1,paint:[['~',0,0,4,22],['~',4,17,1,5],['b',3,14,4,2],['=',14,7,3,14],['=',6,13,26,3],['=',9,10,2,4],['=',22,10,2,4]],sat:()=>F('ch1')?1.12:F('awake')?.7:.25,bgm:()=>F('ch1')?'village':'hush',
 trees:wall(32,22,7,.12,(x,y)=>(x<8&&y>11&&y<18)||x<5||(x>5&&x<30&&y>5&&y<19&&!(x>25&&y<9)&&!(x>18&&y>16&&x<21))||(y>11&&y<17)||(x>12&&x<18&&y>2)),
 blds:[{k:'church',x:15.5,y:7,w:5.8,d:2.4,size:[210,300],glow:[[0,-140,60],[-60,-46,50],[60,-46,50]]},{k:'o1',x:10,y:10,w:3.1,size:[136,166],fn:houseSpr(96,88,'#f0dcc0','#a8483c',11),glow:[[0,-50,70]]},{k:'o2',x:23,y:10,w:3.1,size:[136,166],fn:houseSpr(96,82,'#ecd9d0','#3f6d8c',12),glow:[[0,-50,70]]},{k:'o3',x:9.5,y:19,w:3,size:[130,160],fn:houseSpr(90,84,'#f2e2b8','#5a7a4c',13),glow:[[0,-50,70]]},{k:'o4',x:23.500,y:19,w:3.1,size:[136,166],fn:houseSpr(96,90,'#e6c9a8','#8a4a6a',14),glow:[[0,-50,70]]}],
 exits:[{x:15,y:7,w:1,h:.45,to:['church',6.5,12.4,'u']},{x:31.2,y:12,w:1,h:5,by:0,bx:-1.2,if:()=>F('mohr'),no:()=>say('tick','等等，先弄清楚我們要找誰。那座教堂的門開著，去問問看吧。'),to:['road',1.6,9,'r']}],
 enter:async()=>{if(F('ober'))return;await wait(1.8);await say('hero','好冷……連雪落下來都沒有聲音。','tick','這裡是奧地利的小鎮奧本多夫。今晚是平安夜，照理說，這裡會誕生一首傳遍世界的歌。','tick','可是你看，顏色都快不見了。音樂消失的地方，世界會慢慢褪色。');setF('ober')},
 ents:()=>[
  {id:'back',kind:'door',open:1,x:15.5,y:21,w:1.5,size:[70,96],tall:90,verb:'進入',glow:[-34,70],run:async()=>{setAfter(0,()=>warp('hub',2.6,5.4,'d'))}},
  chest('c_house',11.9,9.5,'silent',1,'木箱裡壓著一張結霜的紙。'),
  chest('c_pier',3.7,14.6,'silent',2,'碼頭盡頭的箱子裡，紙邊還沾著河水。'),
  {id:'boatman',look:'boatman',x:6.6,y:12.6,run:()=>F('ch1')?say('boatman','昨晚我把船綁好，聽見教堂傳出歌聲。河水好像也慢了下來。'):say('boatman','這條是薩爾察赫河。前陣子漲過水，鎮上的人都過得不容易。','boatman','我們船夫以前搖船的時候，會一起喊……喊什麼呢？沒有那個，划起船來特別累。','boatman','碼頭盡頭有個箱子，不是我的。你要就拿去吧。')},
  {id:'granny',look:'granny',x:21.2,y:11.6,run:async()=>{
   if(F('granny')){await say('granny',F('ch1')?'就是這首。我媽媽哄我睡覺的時候，也是這樣輕輕的。':'謝謝你陪我這個老太婆。那幾個音，又回到我心裡了。');return}
   await say('granny','孩子，你聽過這個嗎？我只記得四個音，其他全忘了。');
   await perform('silent','老奶奶記得的四個音',{notes:[[67,1.5],[69,.5],[67,1],[64,3]],demo:0,pass:.7,help:()=>'先聽，再把它彈回來'});
   await say('granny','對，對……就是這個。像有人把被子蓋好，然後把燈吹熄。');setF('granny');await getFrag('silent',3,'老奶奶從圍裙口袋裡拿出一張折得很小的紙。')}},
  {id:'anna',look:'anna',x:12,y:16.6,run:async()=>{
   if(F('annaok')){await say('anna',F('ch1')?'我把鈴鐺掛在門上了。風一吹，它就唱歌！':'叮鈴、叮鈴。你聽，它又會響了！');return}
   if(F('bell')){await say('hero','這個鈴鐺是你的嗎？','anna','是我的！我掉在往阿恩斯多夫的路上，一直不敢回去找。那裡有黑黑的東西……','anna','這個給你。我在雪地裡撿到的，上面有好多小蝌蚪。');setF('annaok');await getFrag('silent',4,'安娜遞給你一張皺巴巴的紙。上面的「小蝌蚪」，是音符。');return}
   await say('anna','我的小鈴鐺掉在東邊的雪路上了。沒有鈴鐺，就不像平安夜了。')}},
  {id:'kid',look:'kid',x:18.8,y:17.4,run:()=>F('ch1')?say('kid','我背起來了！我以後要教我的小孩唱。'):say('kid','神父今天一直盯著一張紙發呆。','kid','他說上面的字很美，可是不知道是要拿來做什麼的。')},
  {id:'tree',kind:'tree',x:18.6,y:10,w:1.2,size:[90,134],tall:120,glow:[-60,80],run:()=>say('hero',F('ch1')?'蠟燭的光一閃一閃，像在打拍子。':'樹上掛滿了裝飾，卻沒有人圍著它。')},
  {id:'well',kind:'well',x:12.8,y:11.6,w:1.2,size:[60,76],run:()=>say('hero','井水結了一層薄冰。')},
  ...sparks('so',[7,16.6],[27,17.2],[20.6,8.2],[26.6,10.4]),
  {id:'sg',kind:'sign',x:27.4,y:12.4,w:.8,size:[40,40],run:()=>say('hero','「往阿恩斯多夫，約三公里。」')},
  {id:'l1',kind:'lamp',x:13.2,y:9.2,w:.6,size:[40,110],glow:[-70,56]},{id:'l2',kind:'lamp',x:17.8,y:14.6,w:.6,size:[40,110],glow:[-70,56]}]},
church:{name:'聖尼古拉教堂',sub:'',song:'silent',w:13,h:14,base:'s',wall:'#d8c8c0',void:'#1c1628',paint:[['W',0,0,13,3],[' ',0,0,1,14],[' ',12,0,1,14],[' ',0,13,13,1],['s',6,13,1,1],['r',6,4,1,10]],sat:()=>F('ch1')?1.1:F('awake')?.75:.3,bgm:()=>F('ch1')?'village':'hush',
 exits:[{x:6,y:13.35,w:1,h:1,to:['ober',15.5,7.9,'d']}],
 enter:async()=>{if(F('count')&&!F('ch1'))await finale1()},
 ents:()=>[
  {id:'altar',kind:'altar',x:6.5,y:4.4,w:2.4,size:[84,70],glow:[-46,80],run:()=>say('hero','兩支蠟燭靜靜地燒著。')},
  {id:'organ',kind:'organ',x:3,y:3.6,w:3.4,size:[124,146],run:()=>say('hero',F('ch1')?'風箱輕輕地呼了一口氣。':'風琴一點聲音也沒有。','tick','很多人說是老鼠咬壞了它，不過那只是後來流傳的故事，沒有證據。')},
  ...[7.4,9.2,11].flatMap((y,i)=>[{id:'pl'+i,kind:'pew',x:3.4,y,w:2.7,size:[92,36]},{id:'pr'+i,kind:'pew',x:9.6,y,w:2.7,size:[92,36]}]),
  {id:'mohr',look:'mohr',x:8.2,y:5.3,run:async()=>{
   if(F('ch1')){await say('mohr','聽說這首歌已經傳到山的另一邊了。','mohr','我只是寫了幾行字，他只是配了幾個音。原來這樣就夠了。');return}
   if(F('mohr')){await say('mohr',F('awake')?'葛路伯想起來了？太好了，我去把吉他拿出來。':'葛路伯在東邊的阿恩斯多夫教書。沿著雪路走，過了河就到了。');return}
   await say('mohr','歡迎。外面很冷吧？','mohr','我是這裡的助理神父，約瑟夫．莫爾。你來得正好，幫我看看這張紙。','hero','這是……一首詩？','mohr','是我兩年前在馬利亞普法爾寫的。今天早上我把它翻出來，總覺得今晚非用到它不可。','mohr','可是它是要拿來做什麼的呢？唸出來嗎？好像還少了什麼。','hero','少了旋律。它應該要被唱出來。','mohr','唱……？','mohr','這個字讓我想起一個朋友。法蘭茲．葛路伯，他在鄰村阿恩斯多夫教書。他以前好像……很會這個。','tick','就是他！《平安夜》的作曲者！');
   setF('mohr');await getFrag('silent',5,'莫爾神父把夾在詩稿裡的一張紙交給你。他說不知道那些黑點是什麼。');await say('tick','往東走，穿過雪路就是阿恩斯多夫。路上會有默靈，小心一點。')}},
  ...(S.crowd?[['anna',3,7.9],['granny',4.2,7.9],['boatman',9,7.9],['kid',10.2,7.9],['baker',3.6,9.7],['mina',9.6,9.7]].slice(0,4).map(([k,x,y])=>({id:'cr'+k,look:k,x,y,dir:'u',solid:0})):[]),
  S.crowd&&{id:'grs',look:'gruber',x:4.8,y:5.4},
  F('ch1')&&{id:'gr',look:'gruber',x:4.8,y:5.4,run:()=>say('gruber','隨時可以出發。不過先讓我把這個和弦聽完。')}].filter(e=>!(e&&e.id==='gr'&&S.party.includes('gruber')))},
road:{name:'往阿恩斯多夫的雪路',sub:'',song:'silent',w:48,h:18,base:',',snow:1,paint:[['=',0,8,9,2],['=',7,6,2,4],['=',7,5,9,2],['=',14,5,2,5],['=',14,8,8,2],['~',21,0,3,18],['=',24,8,6,2],['=',28,8,2,5],['=',28,11,8,2],['#',35,0,1,11],['#',35,13,1,5],['=',35,11,1,2],['=',36,11,5,2],['=',39,8,2,5],['=',39,8,6,2]],
 ver:()=>F('bridge')?'b':'a',open:(i,j)=>F('bridge')&&i>20&&i<24&&(j===8||j===9),deco:c=>{if(!F('bridge'))return;const R=rng(3);for(let i=21;i<24;i++)for(const j of[8,9])GROUND.b(c,i*T,j*T,R);c.fillStyle='#8a5632';for(const y of[8*T-3,10*T])c.fillRect(21*T-4,y,3*T+8,4)},
 sat:()=>F('ch1')?1.1:F('awake')?.75:.27,bgm:()=>F('ch1')?'village':'hush',
 trees:wall(48,18,21,.62,(x,y)=>{const P=[[0,7,10,4],[6,4,11,4],[13,4,4,7],[13,7,8,4],[20,0,5,18],[24,7,7,4],[27,7,4,7],[27,10,8,4],[34,0,3,18],[36,10,6,4],[38,6,9,6],[2,11,6,4],[10,8,3,4],[16,10,4,5],[25,3,4,5],[31,13,4,3]];return P.some(p=>x>=p[0]&&x<p[0]+p[2]&&y>=p[1]&&y<p[1]+p[3])}),
 blds:[{k:'school',x:42.5,y:8,w:4,size:[160,190],glow:[[0,-46,80]]}],
 exits:[{x:0,y:7,w:.45,h:4,to:['ober',30.2,14.4,'l']}],
 enter:async()=>{if(F('road'))return;await wait(1.4);await say('tick','森林裡的默靈看到你就會追過來。碰到牠們就會開始戰鬥。','tick','打贏了，有時候能拿回被牠們吞掉的碎片。');setF('road')},
 ents:()=>[
  mon('m1','shade',8,6.6,Object.assign({},FIELD,{xp:20,script:[['lesson','phrase'],['wave','shade:2'],['clear'],['wave','bat:1','hopper:2'],['clear']]}),()=>getFrag('silent',6,'默靈散成一陣煙，吐出一張紙。')),
  mon('m2','bat',15,7,Object.assign({},FIELD,{xp:24,script:[['wave','shade:2','bat:2'],['clear'],['lesson','major'],['wave','armor:2','bat:2'],['clear'],['wave','hopper:2','shade:3'],['clear']]}),()=>getFrag('silent',7,'最後一隻默靈掉下了牠咬在嘴裡的樂譜。')),
  mon('m3','hopper',29,10,Object.assign({},FIELD,{xp:28,noise:8,fake:.15,script:[['lesson','noise'],['lesson','scale'],['wave','hopper:3','shade:2'],['clear'],['wave','armor:2','bat:2','shade:2'],['clear']]}),()=>getFrag('silent',8,'雪地上留下了一張完整的碎片。')),
  mon('m4','shade',32.4,14,Object.assign({},FIELD,{xp:26,noise:7,fake:.2,script:[['wave','shade:3','bat:2'],['clear'],['lesson','arp'],['wave','bat:3','bat:3'],['clear']]}),null),
  !F('golem')&&{id:'golem0',kind:'mon',look:'golem',big:1,still:1,x:35.5,y:12,run:async()=>{
   if(!F('gtalk')){setF('gtalk');await say('hero','有個大東西擋住了路。','tick','那是被默靈佔據的音樂盒！牠每換一段旋律，就會架起護盾。要用和弦打破！')}
   const ok=await battle({id:'pass',name:'結冰的音樂盒',sub:'擋路的巨人',xp:50,noise:9,script:[['wave','shade:2','bat:3'],['clear'],['wave','golem:3','bat:2'],['clear']]});if(!ok)return false;
   setF('golem');refresh(true);await say('hero','音樂盒轉完最後一圈，安靜地合上了蓋子。');await getFrag('silent',9,'盒子的底層，藏著一片閃著光的碎片。');return true}},
  chest('c_nook',3.6,13,'silent',10,'樹洞旁的箱子裡，有一張捲起來的紙。'),
  chest('c_north',26.6,4.2,'silent',11,'繞過樹林才看得到的箱子。最後一個長音，就寫在這裡。'),
  !F('bell')&&{id:'bell',kind:'bell',x:17.8,y:13,shine:1,size:[30,36],verb:'撿起',run:async()=>{setF('bell');Snd.fx('heal');refresh(true);await say('hero','雪地裡有個小鈴鐺。搖一搖，它還會響。')}},
  !F('bridge')&&{id:'br',kind:'sign',x:20.2,y:7.6,w:.8,size:[40,40],verb:'彈奏',run:async()=>{await say('hero','橋斷了，河水很急。','tick','你看水面上那些光，一格一格，由低到高。是音階！彈出來試試看。');
    await perform('silent','斷橋　C 大調音階',{notes:[60,62,64,65,67,69,71,72].map(m=>[m,1]),pass:.7,help:()=>'由低到高彈完一個八度，橋就會出現'});setF('bridge');G.flash=.7;Snd.fx('morph');bake();refresh(true);await say('tick','每一個音，都變成了一塊橋板！')}},
  ...sparks('sr',[11.6,10.4],[18.8,12.4],[33,15.6],[43.8,11.4]),
  {id:'sg',kind:'sign',x:38,y:10.5,w:.8,size:[40,40],run:()=>say('hero','「阿恩斯多夫小學」')},
  !F('awake')&&{id:'gruber',look:'lost',x:42.5,y:9,run:awaken1},
  F('awake')&&!F('count')&&{id:'countz',look:'boss',x:40.4,y:9.4,verb:'迎戰',run:count1}]}
};

/* 喚醒葛路伯 */
async function awaken1(){
 const p=pct('silent');
 if(!F('gmeet')){await say('lost','下課了，孩子。你不是這裡的學生吧？','hero','葛路伯老師！莫爾神父請您幫他的詩譜曲。','lost','譜曲？我只是個教寫字和算術的老師。','lost','不過我的手指最近很奇怪。一閒下來，就在桌上敲個不停。');setF('gmeet')}
 if(p<60){await say('lost','你手上那幾張紙……不，我想不起來。','tick',`碎片只有 ${p}%，還太少了，至少要 60%。`,'tick','回去找找寶箱、幫幫鎮上的人，路上的默靈身上也有。');return}
 const need=needAcc('silent');const i=await choose('tick',`碎片有 ${p}%。這次要彈到 ${Math.round(need*100)}% 的準確率才能喚醒他。${p<100?'再多找幾片會比較容易。':'樂譜完整，他一定聽得見！'}`,'現在就彈給他聽','再準備一下');if(i)return;
 await say('hero','老師，請您聽一下。這是您寫的歌。');
 await perform('silent','喚醒葛路伯　平安夜',{pass:need,help:()=>`準確率要到 ${Math.round(need*100)}%。慢慢彈，每個音都彈清楚`});
 S.satTo=1;await say('lost','……這個旋律。','lost','雪、燭光、船夫們濕透的外套。那天晚上大家都很累，莫爾拿著一張紙來敲我的門。','lost','我想起來了。我是法蘭茲．葛路伯。我教書，我彈風琴，而且——我寫歌。');
 setF('awake');await awakenCard('gruber');refresh(true);
 await say('gruber','謝謝你把它帶回來。一首這麼小的歌，竟然有人一直抄在本子裡。','boss','多餘的聲音。','tick','那個人是……失音伯爵！無響的部下！');
}
async function count1(){
 if(!F('ctalk')){setF('ctalk');await say('boss','我好不容易讓這個夜晚安靜下來。','boss','歌會結束，唱歌的人會離開。既然如此，一開始就不要有，不是更好嗎？','gruber','先生，今晚鎮上有很多人又冷又累。他們需要的，不是更安靜。','boss','……那就讓我看看，你們的小曲子能撐多久。')}
 const ok=await battle({id:'pass',name:'失音伯爵的部下',sub:'第一章　決戰',xp:80,spd:1,noise:7,flash:12,fake:.15,script:[['talk',['gruber','旋律蓄滿之後，按「絕招」。我們一起彈《平安夜》！']],['wave','shade:2','bat:2'],['clear'],['wave','armor:2','wisp:2'],['clear'],['wave','hopper:3','shade:3','bat:2'],['clear'],['wave','golem:4'],['clear']]});
 if(!ok)return;setF('count');refresh(true);await say('boss','這旋律……為什麼我的指揮棒，會想跟著它動？','boss','不，我不記得。我什麼都不記得。','hero','他走了。','tick','他剛才的表情，好像很難過。','gruber','天快黑了。莫爾還在教堂等我們，今晚還有一場首演呢。');
}
/* 平安夜首演 */
async function finale1(){
 S.crowd=1;refresh(true);await wait(1);await say('mohr','你們來了！大家都到了，可是風琴不能用。','gruber','沒關係，用你的吉他吧。你唱高音，我唱低音。','mohr','就我們兩個人？','gruber','還有這位抄譜的朋友。最後的副歌，大家會跟上來的。');
 S.satTo=1.12;Snd.setMode(null);G.flash=.6;const d=Snd.perform('silent',true),t0=G.t;await wait(4);
 await say('hero','（琴聲很小，歌聲也很小。可是沒有一個人說話。）','hero','（窗外的雪，慢慢有了顏色。）','hero','（老奶奶閉著眼睛。安娜的鈴鐺，在最後一句輕輕響了一下。）');
 await wait(Math.max(.2,Math.min(26,d-(G.t-t0))));G.flash=1;Snd.fx('bell');setF('ch1');refresh(true);bgm();
 await say('mohr','謝謝你。以後每年的今天，我都會想起這個晚上。','gruber','我跟你走吧。還有很多人，等著想起自己寫過的歌。','tick','第一個時代的音樂回來了！時之間應該有新的門亮了，我們回去看看。');
 await new Promise(done=>card({cls:'morph end',t:'第一章　平安夜　完',b:`<p>《平安夜》收集率 <b>${pct('silent')}%</b>，琴藝 <b>${S.lv}</b> 級。</p><p class="n">史實：1818 年平安夜，莫爾與葛路伯在奧本多夫的聖尼古拉教堂首唱這首歌，由莫爾彈吉他伴奏。兩人失去記憶、與默靈戰鬥等情節是遊戲改編。</p><p>下一章：1742 年，都柏林。欠債的人被關在牢裡，城裡有一位忘了號角聲的音樂家。</p>`,go:'點一下繼續',key(){this.adv()},adv(){if(G.t-this.at>1)closeCard()},done}));
}
/* 老師模式的故事起點 */

const _all=['intro','master','pro','hub','ober','mohr','road'];
const mk=(map,x,y,dir,fl,frag,party=[],lv=2)=>()=>({map,x,y,dir,flags:Object.fromEntries(fl.map(k=>[k,1])),frag:{silent:frag},party:[...party],lv,exp:0});
const R12=[...Array(24).keys()],_m=['m1','m2','m3','c_house','c_pier','c_nook','c_north','granny','annaok','bell','bridge','golem','gtalk'];
const PRESETS=[
 {n:'序章：鈴蘭鎮',make:mk('home',7.2,4.6,'d',[],[],[],1)},{n:'時之間',make:mk('hub',12.5,10.6,'u',['intro','master','pro'],[0],[],1)},{n:'第一章：奧本多夫',make:mk('ober',15,19.6,'u',_all.slice(0,4),[0],[],1)},
 {n:'雪路',make:mk('road',1.6,9,'r',_all.slice(0,6),[0,5])},{n:'喚醒葛路伯（碎片 100%）',make:mk('road',39.6,9.6,'r',[..._all,..._m],R12,[],3)},{n:'決戰失音伯爵',make:mk('road',38.4,9.8,'r',[..._all,..._m,'gmeet','awake'],R12,['gruber'],4)},{n:'平安夜首演',make:mk('ober',15.500,9,'u',[..._all,..._m,'gmeet','awake','ctalk','count'],R12,['gruber'],5)}];
