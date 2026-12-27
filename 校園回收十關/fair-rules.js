const Fair=(()=>{
 const days=[['試營運',12,0],['社團擺攤',18,0],['午後雷雨',20,1],['親子市集',26,0],['雨中園遊會',34,1],['閉幕日',24,0]]
 const fresh=()=>({day:0,cash:6,cover:false,cups:false,clean:0,dirty:0,total:0,reused:0,collected:0,lost:0,log:[]})
 const costs=[0,3,4,1]
 function step(s,plan,[promo,wash,haul]){
  const d=days[s.day]
  if(!d||costs[plan]==null||costs[plan]>s.cash||plan===1&&s.cover||plan===2&&s.cups||![promo,wash,haul].every(x=>Number.isInteger(x)&&x>=0)||promo+wash+haul!==5)throw Error('無法執行這項配置')
  const [name,n,rain]=d,cover=s.cover||plan===1,cups=s.cups||plan===2
  const saved=Math.min(n,Math.floor(n*(cups ? .25 : 0))+promo*2)
  const items=n-saved,paper=Math.floor(items/2),wet=rain&&!cover?Math.ceil(paper/2):0
  const dirty=s.dirty+items-paper,washed=Math.min(dirty,wash*5),clean=s.clean+paper-wet+washed
  const taken=Math.min(clean,haul*6+(plan===3?7:0))
  const msg=name+'｜減量 '+saved+'、洗淨 '+washed+'、收走 '+taken+'、退收 '+wet+'。'+(wet?'紙類淋濕，沖洗也救不回來。':dirty>washed?'還有髒容器，明天多派人沖洗。':clean>taken?'物品都乾淨了，但車位不夠。':'全部清空！')
  return {day:s.day+1,cash:s.cash-costs[plan],cover,cups,dirty:dirty-washed,clean:clean-taken,total:s.total+n,reused:s.reused+saved,collected:s.collected+taken,lost:s.lost+wet,log:[...s.log,msg]}
 }
 return {fresh,days,costs,step}
})()
