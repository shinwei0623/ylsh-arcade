// ===== 掃區大作戰：規則（不碰畫面） =====
// 每區放四種東西：n 紙、w 沒清的容器、c 清好的容器、t 一般垃圾
const Z_CAP=10,Z_LIFE=20;
const ZTEAM={wash:{name:'清洗隊',pow:6,does:'把沒清的容器洗乾淨，一次 6 件'},sort:{name:'分類隊',pow:8,does:'收走紙和清好的容器，一次 8 件'},haul:{name:'清運隊',pow:6,does:'載走一般垃圾，一次 6 件'},talk:{name:'宣導隊',pow:0,does:'這區接下來兩節的新垃圾減半'}};
const ZLEVEL={
 9:{names:['教室棟','圖書館','合作社','校門口','操場'],xy:[[80,92],[320,92],[200,216],[80,346],[320,346]],out:[3,4],edge:[[0,1],[0,2],[1,2],[2,3],[2,4],[0,3],[1,4]],
  start:{wash:2,sort:0,haul:4},rain:[5],
  // 每節開始後送來：[區, 紙, 沒清容器, 一般垃圾]
  come:[[[0,4,0,1],[2,0,3,0]],[[1,4,0,1],[2,0,3,1]],[[3,3,0,2],[4,0,3,1]],[[2,0,5,2],[0,2,0,1]],[[4,3,3,1],[1,2,0,1]],[[0,3,2,2],[3,0,3,1]],[[2,0,5,1],[4,0,2,2]],[]],
  init:[[2,0,1],[2,0,0],[0,3,1],[0,0,1],[1,2,0]]},
 10:{names:['教室棟','圖書館','實驗大樓','合作社','中庭','校門口','操場'],xy:[[67,92],[200,74],[333,92],[122,222],[280,222],[72,356],[326,356]],out:[4,5,6],edge:[[0,1],[1,2],[0,3],[1,3],[1,4],[2,4],[3,4],[3,5],[4,6],[5,6]],
  start:{wash:3,sort:1,haul:4,talk:3},rain:[4,8],
  come:[[[0,4,0,1],[3,0,4,1]],[[4,3,2,1],[2,2,0,2]],[[3,0,5,1],[5,3,0,2]],[[1,4,0,1],[6,2,3,1]],[[3,0,6,2],[0,3,0,1]],[[4,2,6,3],[6,2,5,2]],[[4,2,6,3],[5,2,3,2]],[[3,0,5,1],[2,3,0,1],[6,3,2,1]],[[0,3,2,1],[1,2,0,1]],[]],
  init:[[2,0,1],[2,0,0],[1,0,1],[0,3,1],[2,1,0],[1,0,1],[0,2,1]],fair:[5,6]}};
function zNew(id){const L=ZLEVEL[id];return{id,turn:0,life:Z_LIFE,z:L.init.map(([n,w,t],i)=>({n,w,c:0,t,talk:0})),team:{...L.start},ok:0,lost:0,trash:0,over:'',log:[]}}
const zTurns=g=>ZLEVEL[g.id].come.length;
const zNear=(g,a,b)=>a===b||ZLEVEL[g.id].edge.some(([x,y])=>x===a&&y===b||x===b&&y===a);
const zSum=q=>q.n+q.w+q.c+q.t;
const zCome=(q,a)=>q.talk>0?a.map(v=>Math.floor(v/2)):a;
// plan：{隊伍: 區}，沒寫就留在原地。順序固定：移動 → 宣導 → 清洗 → 分類 → 清運 → 新垃圾 → 下雨 → 檢查滿出
function zStep(g0,plan){const g=JSON.parse(JSON.stringify(g0)),L=ZLEVEL[g.id];g.log=[];if(g.over)return g;
  for(const k in g.team){const to=plan[k];if(to!==undefined&&zNear(g,g.team[k],to))g.team[k]=to}
  const at=k=>g.z[g.team[k]];
  if('talk'in g.team)at('talk').talk=Math.max(at('talk').talk,2);
  let q=at('wash'),n=Math.min(ZTEAM.wash.pow,q.w);q.w-=n;q.c+=n;if(n)g.log.push(['wash',g.team.wash,n]);
  q=at('sort');let r=ZTEAM.sort.pow;const cc=Math.min(r,q.c);q.c-=cc;r-=cc;const pp=Math.min(r,q.n);q.n-=pp;g.ok+=cc+pp;if(cc+pp)g.log.push(['sort',g.team.sort,cc+pp]);
  q=at('haul');n=Math.min(ZTEAM.haul.pow,q.t);q.t-=n;g.trash+=n;if(n)g.log.push(['haul',g.team.haul,n]);
  g.turn++;
  for(const[i,...a]of L.come[g.turn-1]){const[p,w,t]=zCome(g.z[i],a);g.z[i].n+=p;g.z[i].w+=w;g.z[i].t+=t;g.log.push(['come',i,p+w+t])}
  if(L.rain.includes(g.turn))for(const i of L.out){const m=g.z[i].n;if(m){g.z[i].n=0;g.z[i].t+=m;g.lost+=m;g.log.push(['rain',i,m])}}
  g.z.forEach((q,i)=>{if(q.talk>0)q.talk--;const o=zSum(q)-Z_CAP;if(o>0){g.life-=o;g.log.push(['over',i,o])}});
  if(g.life<=0){g.life=0;g.over='lose'}else if(g.turn>=zTurns(g))g.over='win';return g}
function zLeft(g){return g.z.reduce((a,q)=>a+q.n+q.w+q.c,0)}
function zRate(g){const all=g.ok+g.lost+(g.over?zLeft(g):0);return all?g.ok/all:1}
const Z_STAR={9:[.55,.66,.7],10:[.5,.62,.68]};
const zStars=g=>{if(g.over!=='win')return 0;const r=zRate(g),s=Z_STAR[g.id];return r>=s[2]&&g.life>=12?3:r>=s[1]?2:r>=s[0]?1:0};
