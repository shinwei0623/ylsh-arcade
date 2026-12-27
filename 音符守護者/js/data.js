'use strict';
/* 樂曲、樂理、生平與關卡資料。要加新曲子：在 SONGS 加一首，再到 LEVELS 使用。 */
const WHITE=[60,62,64,65,67,69,71,72,74,76], BLACK=[61,63,66,68,70,73,75];
const SOL={0:'Do',2:'Re',4:'Mi',5:'Fa',7:'Sol',9:'La',11:'Si'}, ABC={0:'C',2:'D',4:'E',5:'F',7:'G',9:'A',11:'B'};
const isW=m=>SOL[((m%12)+12)%12]!==undefined;
const STEP={0:0,2:1,4:2,5:3,7:4,9:5,11:6};
let FLAT=false;                                                      // 目前的調使用降記號
const stepOf=m=>{const n=isW(m)?m:FLAT?m+1:m-1;return(Math.floor(n/12)-5)*7+STEP[n%12]};   // 距離中央 Do 幾個線間
const bandOf=m=>m<=67?0:1;                                            // 0 地面 1 空中
const CH={C:[48,60,64,67],G:[43,59,62,67],F:[41,57,60,65],Am:[45,57,60,64],Em:[40,59,64,67],Dm:[50,57,62,65],Bb:[46,58,62,65],D:[50,57,62,66],A:[45,57,61,64]};
let JP=false;                                                        // 簡譜按鈕模式：畫面上的唱名改用 1–7
const jp=m=>{const w=isW(m)?m:FLAT?m+1:m-1;return{d:STEP[w%12]+1,hi:w>71,ac:isW(m)?'':FLAT?'♭':'♯'}};
// 在畫布上寫音名；簡譜的高音點自己畫，不靠字型
const putNm=(c,m,x,y,z)=>{if(!JP){c.fillText(nm(m),x,y);return}const o=jp(m);c.save();c.font=c.font.replace(/[\d.]+px/,z*1.25+'px');c.fillText(o.ac+o.d,x,y);if(o.hi){const base=c.textBaseline==='middle'?y-z*.66:y-z*1.12;c.beginPath();c.arc(x+(o.ac?z*.3:0),base,Math.max(1.4,z*.13),0,Math.PI*2);c.fill()}c.restore()};
const word=s=>JP?s.replace(/(Do|Re|Mi|Fa|Sol|La|Si)([♭♯]?)(?![a-z])/g,(_,n,a)=>a+(['Do','Re','Mi','Fa','Sol','La','Si'].indexOf(n)+1)):s;
const nm=m=>isW(m)?SOL[m%12]+(m>71?'\u0307':''):FLAT?SOL[(m+1)%12]+'♭':SOL[(m-1)%12]+'♯';
// 指定和弦：琴鍵、根音、性質、名稱
const CHK={C:[60,64,67],F:[65,69,72],G:[67,71,74],Am:[69,72,76],Dm:[62,65,69],Em:[64,67,71],Bb:[62,65,70]};
const CHQ={C:[0,'major'],F:[5,'major'],G:[7,'major'],Bb:[10,'major'],Am:[9,'minor'],Dm:[2,'minor'],Em:[4,'minor']};
const CHN={C:'C 大三和弦',F:'F 大三和弦',G:'G 大三和弦',Bb:'B♭ 大三和弦',Am:'A 小三和弦',Dm:'D 小三和弦',Em:'E 小三和弦'};
const ORDER=['gruber','handel','mendelssohn','bach','beethoven','newton'];

// notes: [音高, 拍數]；ch: 第幾個音換到哪個和弦
const SONGS={
 silent:{name:'平安夜',by:'葛路伯',year:'1818',beat:3,bpm:92,
  notes:[[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3]],
  ch:{0:'C',4:'C',8:'G',11:'C'},
  tail:[[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1.5],[67,.5],[64,1],[67,1.5],[65,.5],[62,1],[60,6]],
  tch:{0:'F',5:'C',9:'G',14:'C',16:'C',19:'G',22:'C'}},
 joy:{name:'普世歡騰',by:'梅森編曲',year:'1836',beat:2,bpm:104,
  notes:[[72,1],[71,.75],[69,.25],[67,1.5],[65,.5],[64,1],[62,1],[60,1.5],[67,.5],[69,1.5],[69,.5],[71,1.5],[71,.5],[72,2]],
  ch:{0:'C',4:'C',5:'G',6:'C',8:'F',10:'G',12:'C'},tail:[],tch:{}},
 hark:{name:'聽啊，天使高聲唱',by:'孟德爾頌',year:'1840',beat:4,bpm:112,flat:true,
  notes:[[60,1],[65,1],[65,1.5],[64,.5],[65,1],[69,1],[69,1],[67,1],[72,1],[72,1],[72,1.5],[70,.5],[69,1],[67,1],[69,2]],
  ch:{0:'C',1:'F',3:'C',4:'F',7:'C',8:'F',11:'Bb',12:'F',13:'C',14:'F'},tail:[],tch:{}},
 jesu:{name:'耶穌，吾民仰望的喜樂',by:'巴赫',year:'1723',beat:4.5,sig:[9,8],pre:.5,bpm:96,
  notes:[60,62,64,67,65,65,69,67,67,72,71,72,67,64,60,62,64].map(m=>[m,.5]),
  ch:{0:'C',5:'F',8:'C',11:'Am',14:'F'},tail:[],tch:{}},
 grace:{name:'奇異恩典',by:'牛頓作詞',year:'1773',beat:3,pre:2,bpm:84,flat:true,
  notes:[[60,1],[65,2],[69,.5],[65,.5],[69,2],[67,1],[65,2],[62,1],[60,2],[60,1],[65,2],[69,.5],[65,.5],[69,2],[67,1],[72,3]],
  ch:{0:'F',5:'F',6:'Bb',8:'F',14:'C'},tail:[],tch:{}},
 ode:{name:'歡樂頌',by:'貝多芬',year:'1824',beat:4,bpm:108,
  notes:[[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[64,1.5],[62,.5],[62,2]],
  ch:{0:'C',4:'G',8:'C',12:'G'},
  tail:[[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[62,1.5],[60,.5],[60,2]],
  tch:{0:'C',4:'G',8:'C',12:'G',13:'C'}}
};

const FORMS={
 hero:{name:'小琴師',ult:null,inst:null,col:'#cfe3ff',coat:'#3f6db0',trim:'#f0c860',hair:'#8a5230',scarf:'#f0a83a',perk:'均衡'},
 boss:{name:'失音伯爵',col:'#d8a0f0',coat:'#4a2a68',trim:'#c89ae0',hair:'#3a2450',scarf:'#8a3a8a'},
 gruber:{name:'葛路伯',full:'弗朗茨·葛路伯',en:'Franz Xaver Gruber',life:'1787–1863 · 奧地利',ult:'silent',inst:'gtr',col:'#9fe0ff',coat:'#6f8a4a',trim:'#c9b68a',hair:'#a06a3a',scarf:'#e8c878',
  perk:'每擊倒 5 個敵人，回復半顆心',ultName:'平安夜．雪落無聲',ultText:'推進全體樂句並冰凍敵人，回復 2 顆心'},
 handel:{name:'韓德爾',full:'喬治·弗里德里希·韓德爾',en:'George Frideric Handel',life:'1685–1759 · 德國出生，定居英國',ult:'joy',inst:'hpd',col:'#ffd76a',coat:'#b8343f',trim:'#ffd76a',hair:'#ece4d6',scarf:'#fff',
  perk:'任何三和弦都能破盾，不必指定',ultName:'普世歡騰．金光號角',ultText:'擊碎所有護盾，大幅推進全體樂句'},
 mendelssohn:{name:'孟德爾頌',full:'費利克斯·孟德爾頌',en:'Felix Mendelssohn',life:'1809–1847 · 德國',ult:'hark',inst:'cel',col:'#ffc0d8',coat:'#3f7a78',trim:'#f0d8a0',hair:'#4a2f28',scarf:'#fff4e0',
  perk:'踩在拍子上時，樂句多推進一個音',ultName:'天使高聲唱．羽翼',ultText:'推進全體樂句，並張開 8 秒護盾'},
 bach:{name:'巴赫',full:'約翰·塞巴斯提安·巴赫',en:'Johann Sebastian Bach',life:'1685–1750 · 德國',ult:'jesu',inst:'org',col:'#b8b0ff',coat:'#4a4a78',trim:'#e0c070',hair:'#e8dcc8',scarf:'#fff',
  perk:'走音不會打斷樂句',ultName:'仰望的喜樂．賦格',ultText:'三連音連續推進全體樂句，走音全部歸零'},
 newton:{name:'牛頓',full:'約翰·牛頓',en:'John Newton',life:'1725–1807 · 英國',ult:'grace',inst:'gtr',col:'#c8ffd8',coat:'#3a4a5a',trim:'#e8e0c8',hair:'#c8bca8',scarf:'#fff',
  perk:'受傷時連擊不會中斷，並得到旋律能量',ultName:'奇異恩典．尋回',ultText:'回復生命，清除所有雜音，全體樂句前進'},
 beethoven:{name:'貝多芬',full:'路德維希·范·貝多芬',en:'Ludwig van Beethoven',life:'1770–1827 · 德國出生，活躍於維也納',ult:'ode',inst:'low',col:'#ff9a76',coat:'#3f4a6a',trim:'#c8a060',hair:'#a09aa0',scarf:'#c8202c',
  perk:'樂句最後一個音可以省略',ultName:'歡樂頌．萬人合唱',ultText:'威力最強，對魔王特別有效'}
};

const BIO={
 gruber:['1818 年他在鄉間當小學老師，也兼任教堂的風琴師。','平安夜當天，助理神父莫爾帶著自己 1816 年寫的詩，請他譜成歌曲。','當晚兩人在奧本多夫的聖尼古拉教堂首次演唱，莫爾彈吉他伴奏，葛路伯唱低音。'],
 handel:['他 1685 年生於德國哈雷，後來定居倫敦，寫了許多歌劇與神劇。','1741 年夏天，他只用大約 24 天就完成神劇《彌賽亞》。','1742 年《彌賽亞》在都柏林首演，慈善收入讓 142 位因欠債入獄的人重獲自由。'],
 mendelssohn:['他 1809 年生於德國漢堡，從小就是音樂神童。','1829 年，20 歲的他指揮巴赫《馬太受難曲》，讓沉寂多年的巴赫作品重新受到重視。','1840 年他寫了一部慶典歌，紀念古騰堡發明活字印刷四百年。'],
 bach:['他 1685 年生於艾森納赫，10 歲就成了孤兒，由大哥照顧。','1723 年他到萊比錫擔任聖多馬教堂的樂長，為主日崇拜寫下大量清唱劇。','他常在樂譜末尾寫上 S.D.G.，意思是「唯獨榮耀歸於神」。'],
 newton:['他年輕時當水手，後來成為販奴船的船長，運送被迫為奴的人。','1748 年，他搭的商船在大風暴中幾乎沉沒，他開始尋求信仰。不過之後幾年，他仍然在販奴船上工作。','後來他成為牧師，在 1788 年公開寫下販奴的真相，支持廢除奴隸貿易。'],
 beethoven:['他 1770 年生於德國波昂，後來到維也納發展。','他的聽力逐漸喪失，寫《第九號交響曲》時幾乎已經聽不見。','1824 年首演時他聽不到掌聲，女低音溫格爾輕輕將他轉過身，他才看見滿場喝采。']
};
const NOTE={
 gruber:'「管風琴被老鼠咬壞，才改用吉他」是流傳很廣的故事，但沒有證據支持。',
 handel:'《普世歡騰》的歌詞是華滋 1719 年所寫，根據詩篇 98 篇。曲調由梅森在 1836 年編成，他標註取自韓德爾；今日學者多認為只是局部相似。所以遊戲讓韓德爾使用這首曲子，是「遊戲改編」。',
 mendelssohn:'今天唱的聖誕歌，是 1855 年肯明斯把衛斯理 1739 年的詩，配上這部慶典歌的旋律。孟德爾頌本人原本認為這段旋律不適合宗教歌詞。',
 bach:'流動的三連音是巴赫寫的，但底下的聖詩旋律出自更早的作曲家約翰·邵普。',
 newton:'歌詞是牛頓為 1773 年元旦的聚會寫的。今天熟悉的曲調叫「New Britain」，原作者不詳，到 1835 年才和這首詩配在一起。',
 beethoven:'《歡樂頌》原本的歌詞是席勒的詩。1907 年范戴克為這段旋律寫了新詞，從此成為教會常唱的聖詩。'
};
const QUIZ={
 gruber:{q:'《平安夜》第一次演唱時，用什麼樂器伴奏？',a:['吉他','管風琴','小提琴'],ok:0,ex:'莫爾彈吉他，和葛路伯一起演唱。'},
 handel:{q:'《彌賽亞》都柏林首演的收入，幫助了哪些人？',a:['皇室貴族','因欠債入獄的人','歌劇院老闆'],ok:1,ex:'那場演出讓 142 位欠債入獄的人重獲自由。'},
 mendelssohn:{q:'《聽啊，天使高聲唱》的旋律，原本是為了紀念什麼？',a:['國王登基','活字印刷術','教堂落成'],ok:1,ex:'那是 1840 年紀念古騰堡的慶典歌，1855 年才配上聖誕歌詞。'},
 bach:{q:'巴赫常在樂譜末尾寫的 S.D.G. 是什麼意思？',a:['請彈快一點','送給國王','唯獨榮耀歸於神'],ok:2,ex:'拉丁文 Soli Deo Gloria。對他來說，寫音樂也是敬拜。'},
 newton:{q:'《奇異恩典》的曲調是誰寫的？',a:['牛頓自己','原作者不詳','貝多芬'],ok:1,ex:'曲調「New Britain」作者不詳，1835 年才和歌詞配在一起。'},
 beethoven:{q:'第九號交響曲首演後，貝多芬為什麼要別人幫他轉身？',a:['他睡著了','他在生氣','他聽不到掌聲'],ok:2,ex:'他幾乎全聾，轉過身才看見觀眾正在喝采。'}
};

// 樂理小課：need 是要玩家親手彈出的指法
const LESSON={
 pitch:{t:'音高',jb:'數字越大，聲音越高。左手彈 1 2 3，右手彈 4 5 6 7。<b>數字上面有一點，是高八度的音。</b>',b:'琴鍵越往右，聲音越高。左邊低沉，右邊明亮。',go:'試試看：左邊彈一個，右邊也彈一個',need:'both',key:[60,62,64,65,67,69,71,72,74,76],staff:[60,76]},
 staff:{t:'五線譜',b:'音符位置越高，聲音越高。敵人頭上的音符是牠的弱點，<b>只有彈對同一個音才打得中。</b>亂彈或滑過琴鍵會「走音」，走音太多會反傷自己。',go:'試試看：彈出譜上的 Sol',need:'note',m:67,key:[67],staff:[67]},
 phrase:{t:'樂句',b:'幾個音連在一起，就像說一句話。<b>頭上有兩個以上音符的敵人，要由左到右依序彈完。</b>',go:'試試看：依序彈 Sol La Sol',need:'seq',seq:[67,69,67],key:[67,69],staff:[67,69,67]},
 major:{t:'大三和弦',b:'隔一個鍵彈一個，三個音同時響，就是三和弦。Do Mi Sol 聽起來明亮穩定。<b>只有和弦能打破護盾。</b>',jg:'試試看：1 3 5 一起按，或很快地接連按',go:'試試看：三根手指同時按 Do Mi Sol',need:'triad',key:[60,64,67],staff:[60,64,67],chord:1},
 scale:{t:'音階',b:'音符像樓梯，一階一階往上或往下走，就是音階。<b>用手指依序彈四個相鄰的鍵，會讓前方所有敵人的樂句推進一個音。</b>滑過去不算。',go:'試試看：依序彈 Do Re Mi Fa',need:'scale',key:[60,62,64,65],staff:[60,62,64,65]},
 arp:{t:'分解和弦',b:'把和弦的音拆開，一個接一個彈，像竪琴流動。<b>分解和弦會掃過天空，推進所有飛行敵人的樂句。</b>',go:'試試看：依序彈 Do Mi Sol，不要同時按',need:'arp',key:[60,64,67],staff:[60,64,67]},
 flat:{t:'降記號',b:'這一關是 F 大調，要用到 Si♭。看到 ♭，就彈那個白鍵<b>左邊的黑鍵</b>。',go:'試試看：彈 Si♭',jb:'這一關是 F 大調，要用到 ♭7。看到 ♭，就<b>按住「♭」再彈那個數字</b>；先點一下「♭」再彈也可以。',jg:'試試看：按住 ♭，再彈 7',need:'note',m:70,key:[70],staff:[70]},
 beat:{t:'拍子',b:'音樂有心跳，就是拍子。<b>紅框敵人只有踩在拍子上才打得中</b>，牠的框亮起來，就是下手的時候。',jg:'跟著按鈕的閃光，連續踩準 4 次',go:'跟著琴鍵上方的閃光，連續踩準 4 次',need:'beat',key:[]},
 minor:{t:'小三和弦',b:'Re Fa La 中間的音近了半步，聲音變得柔和憂傷。從這裡開始，<b>護盾會指定和弦，要彈對那一個才能打破。</b>',jg:'試試看：2 4 6 一起按，或很快地接連按',go:'試試看：同時按 Re Fa La',need:'minor',key:[62,65,69],staff:[62,65,69],chord:1},
 rest:{t:'休止符',b:'安靜也是音樂的一部分。<b>看到巨大的休止符，雙手離開琴鍵，</b>忍住就能得到旋律能量，忍不住就會受傷。',go:'試試看：不要彈，等它走完',need:'rest',key:[]},
 ear:{t:'聽音',b:'藍框敵人不讓你看樂譜，只會唱出自己的音。<b>仔細聽，再找出同一個鍵。</b>聽不出來也別急，過一會兒牠就會現形。',go:'聽聽看，是 Do、Mi 還是 Sol？',need:'note',m:64,key:[60,64,67],ear:1},
 trill:{t:'顫音',b:'兩個相鄰的音快速輪流彈，叫做顫音。<b>顫音會張開護盾，把飛來的攻擊彈回去。</b>',go:'試試看：快速輪流彈 Mi Fa Mi Fa Mi',need:'trill',key:[64,65],staff:[64,65,64,65]},
 noise:{t:'雜音',b:'從這裡開始，敵人會混進雜音。<b>打叉的灰色音符不要彈，直接跳過去。</b>飄過來的紫色音符也是陷阱，只要不彈那個音，它就會自己消失。',jg:'試試看：跳過打叉的音，彈 5 6',go:'試試看：跳過打叉的音，彈 Sol La',need:'seq',seq:[67,69],key:[67,69],staff:[67,65,69],fake:[1]},
 penta:{t:'五聲音階',b:'只用五個音：Do Re Mi Sol La，沒有 Fa 和 Si。世界各地的民謠都用它，《奇異恩典》也是。<b>怎麼彈都好聽。</b>',go:'試試看：依序彈 Do Re Mi Sol La',need:'seq',seq:[60,62,64,67,69],key:[60,62,64,67,69],staff:[60,62,64,67,69]},
 resolve:{t:'緊張與解決',b:'黑鍵聽起來不安定，像話只說了一半。接著彈旁邊的白鍵，耳朵就放鬆了，這叫「解決」。<b>先彈黑鍵，再彈中弱點，樂句會多推進一個音。</b>',go:'試試看：先彈亮起的黑鍵，再彈右邊的 Sol',jb:'升降音聽起來不安定，像話只說了一半。接著彈旁邊的音，耳朵就放鬆了，這叫「解決」。<b>先彈升降音，再彈中弱點，樂句會多推進一個音。</b>',jg:'試試看：按住 ♯ 彈 4，放開後彈 5',need:'resolve',key:[66,67],staff:[67]}
};

/* 關卡腳本依序執行。
   敵人寫法「種類:樂句長度+標記」：b 要踩拍、e 聽音、c 指定和弦護盾。例：armor:3c 是三個音、有指定和弦護盾的騎士。
   設定：spd 敵人速度、hd 幾秒沒彈對才亮鍵提示、names 樂譜牌是否附唱名、pass 樂譜門要求的準確率、strict 走音會打斷樂句 */
const LEVELS=[
 {id:'village',name:'雪夜海港',sub:'第一樂章　平安夜',song:'silent',spd:.8,hd:0,names:1,pass:.6,script:[
  ['talk',['hero','鐘不響了，海浪也沒有聲音……整座城像被蓋上了一床棉被。'],['gruber','年輕人，你聽得見嗎？「失音伯爵」把城裡的旋律都收走了。'],['gruber','我只剩下這把吉他。拜託你，把我的歌找回來。']],
  ['go',90],['lesson','pitch'],['lesson','staff'],['wave','shade:1'],['clear'],['wave','bat:1','shade:1'],['clear'],
  ['wave','shade:1','shade:1'],['go',170],['frag','gruber'],['wave','bat:1','shade:1'],['clear'],['lesson','phrase'],
  ['wave','shade:2'],['go',170],['wave','bat:1','hopper:2'],['go',190],['frag','gruber'],['wave','shade:2','bat:2'],['clear'],
  ['wave','hopper:2','shade:1','bat:1'],['go',190],['frag','gruber'],['clear'],['morph','gruber'],
  ['wave','shade:2','bat:2','hopper:2'],['clear'],['quiz','gruber'],['go',60],['gate','silent']]},
 {id:'tower',name:'鐘樓岔路',sub:'第二樂章　普世歡騰',song:'joy',noise:9,spd:.95,hd:1.2,names:1,pass:.65,script:[
  ['talk',['hero','從這裡看得到整片海。鐘還在，只是沒有人敲得響。'],['handel','哈！要讓鐘響，得先有和弦。一個音是獨白，三個音才是合唱。']],
  ['go',80],['fork'],['lesson','major'],['wave','armor:1'],['clear'],
  ['wave','F:2','F:2'],['go',170],['frag','handel'],['wave','armor:2','F:2'],['clear'],['lesson','noise'],['lesson','scale'],
  ['wave','F:3','hopper:2','F:3'],['go',190],['frag','handel'],['wave','wisp:2','F:2'],['clear'],['lesson','arp'],
  ['wave','bat:3','bat:3','bat:3'],['go',200],['wave','armor:2','wisp:2'],['go',170],['frag','handel'],['clear'],
  ['morph','handel'],['wave','armor:3','F:3','wisp:2'],['clear'],['talk',['handel','小心，前面那個大傢伙是音樂盒做的。牠每換一段旋律，就會重新架起護盾。']],['wave','golem:3'],['clear'],
  ['quiz','handel'],['go',60],['gate','joy']]},
 {id:'pass',name:'風雪山道',sub:'第三樂章　天使高聲唱',song:'hark',noise:7,flash:13,fake:.2,spd:1,hd:3,names:1,pass:.7,strict:1,script:[
  ['talk',['hero','風好大……可是仔細聽，山谷裡好像有人在唱歌。'],['mendelssohn','那是回聲。被遺忘的音樂不會消失，只是在等人重新演奏。'],['mendelssohn','從這裡開始，走音會打斷你的樂句。看清楚，再下手。']],
  ['go',80],['lesson','flat'],['wave','shade:3','bat:2'],['clear'],['bridge','C 大調音階',[60,62,64,65,67,69,71,72],'斷橋','彈出 C 大調音階，一個音鋪一塊橋板'],
  ['lesson','minor'],['wave','armor:2c','shade:2'],['go',190],['frag','mendelssohn'],['wave','bat:3','wisp:2'],['clear'],
  ['lesson','beat'],['wave','hopper:2b'],['clear'],['wave','shade:2b','bat:3','shade:2b'],['go',190],['frag','mendelssohn'],['wave','armor:3c','wisp:3'],['clear'],
  ['wave','hopper:3b','bat:3','armor:2c'],['go',200],['frag','mendelssohn'],['clear'],['morph','mendelssohn'],
  ['wave','armor:3c','shade:3b','bat:4'],['clear'],['wave','golem:4c','bat:2'],['clear'],['quiz','mendelssohn'],['go',60],['gate','hark']]},
 {id:'works',name:'管風琴工坊',sub:'第四樂章　仰望的喜樂',song:'jesu',noise:6,flash:11,fake:.25,spd:1.08,hd:4.5,names:0,pass:.75,strict:1,script:[
  ['talk',['hero','這裡的樂譜都沒有寫唱名……'],['bach','那就讀譜。眼睛看線，手指找鍵，耳朵確認。'],['bach','還有，別忘了安靜。沒有休止符，音樂就喘不過氣。']],
  ['go',80],['lesson','rest'],['wave','shade:3','hopper:3'],['rest'],['clear'],['wave','armor:3c','bat:3'],['go',190],['frag','bach'],['clear'],
  ['lesson','ear'],['wave','shade:1e'],['clear'],['wave','bat:1e','shade:3'],['clear'],['bridge','D 大調音階',[62,64,66,67,69,71,73,74],'齒輪橋','D 大調有兩個升記號：Fa♯ 和 Do♯，都是黑鍵'],
  ['lesson','trill'],['wave','wisp:3','wisp:3','shade:2b'],['go',200],['frag','bach'],['rest'],['clear'],['wave','hopper:3b','armor:3c','bat:1e'],['go',200],['frag','bach'],['clear'],
  ['morph','bach'],['wave','shade:4','armor:4c','wisp:3'],['rest'],['clear'],['wave','golem:5c','bat:2e'],['clear'],['quiz','bach'],['go',60],['gate','jesu']]},
 {id:'cathedral',name:'靜默大教堂',sub:'終樂章　歡樂頌',song:'ode',noise:5,flash:9,fake:.3,spd:1.15,hd:6,names:0,pass:.8,strict:1,script:[
  ['talk',['beethoven','我聽不見掌聲，也聽不見自己的琴。但旋律一直在這裡。'],['hero','伯爵就在最裡面。這次，我想讓他聽見。']],
  ['go',80],['lesson','resolve'],['wave','shade:4','bat:3','hopper:3b'],['go',190],['frag','beethoven'],['clear'],['wave','armor:4c','wisp:3','bat:2e'],['rest'],['clear'],
  ['wave','golem:4c','wisp:3'],['go',150],['frag','beethoven'],['clear'],['wave','shade:4b','hopper:4','bat:4','armor:3c'],['rest'],['go',210],['frag','beethoven'],['clear'],
  ['morph','beethoven'],['wave','golem:5c','armor:4c','bat:2e'],['rest'],['clear'],['quiz','beethoven'],['go',80],
  ['talk',['boss','安靜。音樂只會讓人想起失去的東西。'],['hero','也會讓人想起，自己還會唱歌。']],['boss','count'],['end']]}
];
