export const TYPES = {
 crowd:{name:"動線壅塞",icon:"↔",color:"#ffb85b",hp:28,speed:43,desc:"入口集中、找不到座位，需要招待引導"},
 flow:{name:"流程異動",icon:"◷",color:"#b5a8ff",hp:34,speed:38,desc:"程序延誤、講員交接或時程調整"},
 tech:{name:"設備故障",icon:"⚡",color:"#f88884",hp:42,speed:34,desc:"無聲、回授、字幕不同步"},
 worship:{name:"敬拜銜接",icon:"♫",color:"#8ee1ed",hp:35,speed:39,desc:"樂手、主領與配唱銜接不穩"},
 kids:{name:"兒主突發",icon:"✿",color:"#f6a7d9",hp:32,speed:50,desc:"孩子需陪伴、活動轉換與分流"},
 supply:{name:"物資短缺",icon:"▣",color:"#f6de80",hp:38,speed:39,desc:"聖餐、奉獻用品補充與交接"},
 meal:{name:"愛宴壓力",icon:"♨",color:"#f8b396",hp:44,speed:36,desc:"備餐、分配及食物供應延誤"},
 weather:{name:"天候變化",icon:"☂",color:"#9ed3ff",hp:44,speed:45,desc:"戶外陣雨、風勢與場地變動"},
 coordination:{name:"跨堂協調",icon:"⇄",color:"#bcdf95",hp:47,speed:38,desc:"各教會到場、節目與資訊不一致"},
 boss:{name:"綜合突發",icon:"!",color:"#ffdb7f",hp:125,speed:30,desc:"多項事件同時出現，需多組聯手"}
};
export const UNITS=[
 {id:"welcome",name:"招待組",short:"招",icon:"↔",color:"#ffbb64",cost:65,range:138,power:18,interval:.85,match:["crowd","weather"],desc:"入口分流、協助就座",roles:"招待"},
 {id:"program",name:"司會／講台",short:"司",icon:"◷",color:"#bcabff",cost:75,range:156,power:18,interval:.95,match:["flow","coordination"],desc:"穩定流程、報告與交接",roles:"會前禱告與消息報告、講員"},
 {id:"worship",name:"敬拜團",short:"敬",icon:"♫",color:"#83dce2",cost:80,range:145,power:23,interval:1.08,match:["worship","flow"],desc:"主領與樂手協同；強化鄰近司會",roles:"主領、配唱、鋼琴、吉他、鼓、貝斯"},
 {id:"tech",name:"控台組",short:"控",icon:"⚡",color:"#fb8980",cost:90,range:180,power:26,interval:1.12,match:["tech","worship"],desc:"遠距處理音訊及投影突發",roles:"音控、成人主日字幕、控台字幕"},
 {id:"kids",name:"兒主組",short:"兒",icon:"✿",color:"#f4a8ce",cost:70,range:115,power:21,interval:.78,match:["kids","crowd"],desc:"快速安頓兒童活動和分流",roles:"主責、副手、破冰詩歌、聖經主題"},
 {id:"supply",name:"聖餐／奉獻",short:"聖",icon:"▣",color:"#ebd77b",cost:70,range:132,power:22,interval:.98,match:["supply","flow"],desc:"聖餐與物資配置",roles:"會前聖餐、會前奉獻"},
 {id:"meal",name:"愛宴組",short:"宴",icon:"♨",color:"#f6af91",cost:75,range:128,power:25,interval:1.05,match:["meal","supply"],desc:"以家庭為單位準備與分配餐點",roles:"愛宴（餐點，家庭為單位）"},
 {id:"support",name:"機動支援",short:"援",icon:"+",color:"#a8d99c",cost:95,range:150,power:13,interval:.9,match:["weather","coordination"],desc:"減輕附近隊伍疲勞，補位支援",roles:"遊戲擴充：跨組協調與臨時調度"},
 {id:"pastor",name:"牧師",short:"牧",icon:"✝",color:"#f7d585",cost:105,range:150,power:14,interval:1.12,match:["coordination","flow"],desc:"同心禱告：場上達五件或出現綜合突發時，全場減速四秒",roles:"牧養、禱告與跨堂聯繫（遊戲角色）"}
];
const P=(...a)=>a.reduce((r,_,i)=>i%2?r:[...r,[a[i],a[i+1]]],[]);
export const MAPS={
 chapel:{name:"溫馨小禮堂",theme:"indoor",routes:[P(0,402,190,402,190,270,400,270,400,390,650,390,650,170,900,170)],slots:P(90,332,105,470,270,325,333,205,327,447,475,315,535,460,585,230,720,325,775,100,825,245,720,485)},
 hall:{name:"主堂與兒主教室",theme:"hall",routes:[P(0,390,180,390,180,240,430,240,430,400,680,400,680,155,900,155),P(0,100,120,100,120,170,300,170,300,240,430,240,430,400,680,400,680,155,900,155)],slots:P(75,320,110,470,238,315,220,80,335,95,370,310,360,480,492,335,575,457,574,180,745,325,760,90,824,235,790,480)},
 outdoor:{name:"河濱草地露天廣場",theme:"outdoor",routes:[P(0,460,180,460,180,280,365,280,365,130,575,130,575,330,745,330,745,190,900,190),P(0,100,120,100,120,180,240,180,240,280,365,280,365,130,575,130,575,330,745,330,745,190,900,190)],slots:P(80,365,95,510,250,405,300,205,300,78,430,210,470,66,505,370,640,240,640,420,784,400,815,105,820,260,400,490)},
 festival:{name:"節慶會堂",theme:"festival",routes:[P(0,460,140,460,140,305,310,305,310,150,520,150,520,380,725,380,725,180,900,180),P(0,85,200,85,200,210,310,210,310,150,520,150,520,380,725,380,725,180,900,180)],slots:P(70,385,75,515,205,390,225,265,255,100,375,220,430,90,448,326,460,465,595,310,630,455,660,135,790,300,800,106,840,470)},
 joint:{name:"多教會會議中心",theme:"joint",routes:[P(0,475,165,475,165,310,325,310,325,140,560,140,560,385,740,385,740,185,900,185),P(0,85,100,85,100,210,325,210,325,140,560,140,560,385,740,385,740,185,900,185),P(450,560,450,455,325,455,325,310,325,140,560,140,560,385,740,385,740,185,900,185)],slots:P(66,400,65,510,240,392,220,254,225,95,390,220,410,80,420,350,510,480,628,310,650,445,670,115,802,325,805,105,840,460,300,510)},
 arena:{name:"全縣體育館",theme:"arena",routes:[P(0,465,150,465,150,310,330,310,330,135,570,135,570,390,740,390,740,175,900,175),P(0,75,120,75,120,205,330,205,330,135,570,135,570,390,740,390,740,175,900,175),P(450,560,450,460,330,460,330,310,330,135,570,135,570,390,740,390,740,175,900,175)],slots:P(65,390,70,520,225,395,215,257,210,87,390,218,435,72,425,342,505,505,630,310,650,460,660,105,808,320,810,94,840,470,275,510)},
 centennial:{name:"百週年主場館",theme:"centennial",routes:[P(0,480,155,480,155,330,330,330,330,150,570,150,570,400,745,400,745,190,900,190),P(0,90,110,90,110,220,330,220,330,150,570,150,570,400,745,400,745,190,900,190),P(450,560,450,465,330,465,330,330,330,150,570,150,570,400,745,400,745,190,900,190),P(900,510,810,510,810,400,745,400,745,190,900,190)],slots:P(62,402,70,520,220,405,235,275,215,93,395,230,435,76,425,350,515,505,630,330,650,470,665,115,800,315,808,100,860,445,275,515,620,65)}
};
export const CHAPTERS=[
 {name:"主日新手村",sub:"從迎賓到完整主日",icon:"⌂",color:"#efbe78"},
 {name:"節期特別任務",sub:"節慶帶來不同服事需求",icon:"✦",color:"#eea58b"},
 {name:"走出禮拜堂",sub:"戶外場地與天候考驗",icon:"♧",color:"#a6c68f"},
 {name:"多教會聯合",sub:"跨教會協調與共同敬拜",icon:"⇄",color:"#8bc8d5"},
 {name:"全縣聯合禮拜",sub:"大人流、高密度、多入口",icon:"▦",color:"#a9a8ed"},
 {name:"百週年終極挑戰",sub:"所有服事組共同接力",icon:"✺",color:"#eecb79"}
];
const L=(name,map,tag,desc,types,waves,attendance)=>({name,map,tag,desc,types:types.split(" "),waves,attendance});
export const LEVELS=[
 L("第一個主日","chapel","新手","練習招待、司會與簡單的流程變動。","crowd flow",3,45),
 L("敬拜小隊集合","chapel","室內","崇拜流程與敬拜銜接交錯出現。","worship flow crowd",3,70),
 L("兒主開學日","hall","室內","兩個入口與兒童主日學同時運轉。","kids crowd worship flow",4,90),
 L("聖餐與愛宴主日","hall","室內","聖餐、音控、家庭愛宴全面登場。","supply meal tech crowd flow",4,110),
 L("復活節清晨","festival","復活節","訪客增加，敬拜與節期流程必須順暢。","crowd worship flow tech",4,130),
 L("母親節感恩禮拜","festival","母親節","家庭訪客多、兒主與招待須分流。","kids crowd meal flow",4,150),
 L("感恩節愛宴","hall","感恩節","物資與餐點連續到來，不能只守入口。","meal supply crowd kids",5,180),
 L("聖誕平安夜","festival","聖誕節","節目、字幕、敬拜、訪客高峰同時發生。","crowd worship tech flow kids",5,220),
 L("公園戶外禮拜","outdoor","戶外","戶外動線拉長，隊伍需彼此支援。","crowd weather worship flow",4,120),
 L("野外親子同樂日","outdoor","戶外","兒童活動、愛宴與天氣變化交錯。","kids meal supply weather crowd",5,180),
 L("戶外敬拜之夜","outdoor","戶外","技術設備、天候及敬拜異動需要備援。","weather tech worship crowd",5,260),
 L("雨中臨時轉場","outdoor","天候","連續陣雨與改場壓力，善用機動協調。","weather coordination crowd tech flow",5,300),
 L("兩堂聯合主日","joint","聯合崇拜","三個入口，兩個教會的流程必須統一。","coordination flow worship crowd",5,320),
 L("聯合詩歌節","joint","敬拜","多隊敬拜交接，控台與司會緊密連動。","worship tech coordination flow",5,420),
 L("跨堂親子嘉年華","joint","家庭","兒主、物資、愛宴及活動動線齊發。","kids meal supply crowd coordination",5,540),
 L("多教會聯合感恩","joint","聯合崇拜","人力有限，跨組任務密集、疲勞提高。","crowd tech meal coordination weather flow",6,650),
 L("全縣同心禮拜","arena","全縣","大場館三路人流，建立多層支援。","crowd coordination flow tech worship",5,900),
 L("全縣青年敬拜","arena","全縣","敬拜與聲音投影故障在高峰連發。","worship tech flow crowd coordination",6,1200),
 L("全縣家庭聯合禮拜","arena","全縣","家庭、長輩、兒主與餐點多重需求。","kids meal supply crowd coordination",6,1600),
 L("全縣跨堂特會","arena","全縣","天候與臨時異動疊加，考驗備援調度。","weather coordination tech crowd flow kids",6,2000),
 L("百週年籌備演練","centennial","100週年","四個入口，節目、設備與服務都需到位。","coordination flow tech worship crowd",6,2500),
 L("百週年戶外前夜","outdoor","100週年","風雨中的技術與物資準備考驗。","weather tech meal supply worship crowd",6,2800),
 L("百週年聯合感恩","centennial","100週年","大規模跨堂合作，所有組別輪流承壓。","crowd tech kids supply meal weather coordination worship flow",7,3500),
 L("世代接力：百週年","centennial","100週年","從迎賓到散會，全種類事件與綜合突發。","crowd flow tech worship kids supply meal weather coordination",8,5000)
].map((l,i)=>({...l,id:i+1,chapter:Math.floor(i/4),budget:Math.round(215+i*12+(i>=12?60:0)),scale:1+i*.035,maxHealth:100}));
export function guideFor(level){
 const found=UNITS.filter(u=>u.match.some(t=>level.types.includes(t)));
 return found.map(u=>u.id);
}
export function phaseName(w,total){return w<=Math.ceil(total/3)?"會前準備":w<=Math.ceil(total*2/3)?"崇拜進行":"散會與收尾"}
