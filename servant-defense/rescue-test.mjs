// node rescue-test.mjs 0 12 [--afford [--early] | --wait]
// Default: one immediate attempt. --afford: wait for price. --early: allow earlier waves.
// --wait: wait until all fees are affordable. Each run is a deterministic scenario, not a player.
// CSV: level, seed, fee (0=none,10/15/25=loan,35/45/60=extra), order, dispatch wave,
// cash at attempt, loan possible before fee, attempted, misses.
import {Game} from './engine.js';import {LEVELS,UNITS} from './data.js';
function sim(l,lead=0,mode,seed,variant){const g=new Game(l),units=UNITS.filter(u=>u.match.some(t=>l.types.includes(t)));
let rng=seed*73+l.id;
Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);

let tried=false,used=0,at=0,eligible=false;
units.push(...units.splice(0,lead));
function invest(){let go=true;while(go){go=false;const have=new Set(g.units.map(t=>t.type));const u=[...units].sort((a,b)=>(have.has(a.id)?1:0)-(have.has(b.id)?1:0)).find(u=>g.money>=u.cost);
let slot=g.map.slots.map((p,i)=>({i,s:g.map.routes.reduce((sum,r)=>sum+r.slice(1).reduce((n,b,j)=>{const a=r[j],dx=b[0]-a[0],dy=b[1]-a[1],proj=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return n+(Math.hypot(p[0]-a[0]-proj*dx,p[1]-a[1]-proj*dy)<115?1:0)},0),0)})).filter(x=>!g.units.some(t=>t.slot===x.i)).sort((a,b)=>b.s-a.s)[seed>=6&&g.units.length<2?1:0];
const target=g.units.find(t=>t.lv<3);
if(target&&g.units.length>=(mode==='集中'?2:mode==='混合'?Math.ceil(g.limit*.6):99)&&!g.direct){go=g.upgrade(target.slot)}
else if(u&&slot&&g.units.length<Math.min(g.limit,units.length+3)){go=g.build(slot.i,u.id)}else{const t=g.units.find(t=>t.lv<3&&g.money>=g.price(t));if(t)go=g.upgrade(t.slot)}}}
// One attempt at the first pressured moment of the final or penultimate wave.
// Compare alternate prices without changing the production dispatch rules.
function attempt(){
 tried=true;at=g.money;
 const active=g.units.filter(t=>g.active(t)&&!g.pairs.has(t));
 const jobs=[...g.enemies,...g.remaining.slice(0,6)];
 const score=(p,u,lv)=>jobs.reduce((sum,e)=>{
 const path=g.map.routes[e.route].slice(e.node||0);
 const hits=path.filter(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<=u.range+20*(lv-1)).length;
 return sum+hits*(u.match.includes(e.type)?3:1)*u.power
 },0)*(1+.62*(lv-1));
 const picks=[];
 for(const [slot,p] of g.map.slots.entries()){
  if(g.units.some(t=>t.slot===slot))continue;
  for(const peer of active.filter(t=>g.near(t,{slot},210))){
   for(const t of active.filter(t=>t!==peer)){
    const u=g.unitInfo(t);
    picks.push({slot,peer,src:t,weight:score(p,u,t.lv)-score(g.map.slots[t.slot],u,t.lv),add:false})
   }
   for(const u of UNITS)picks.push({slot,peer,src:u.id,weight:score(p,u,1),add:true})
  }
 }
 eligible=picks.some(p=>!p.add);
 if(!variant)return;
 const add=variant>=35,pick=picks.filter(p=>p.add===add).sort((a,b)=>b.weight-a.weight)[0];
 if(!pick||at<variant)return;
 g.money+= (add?45:15)-variant;
 if(!g.dispatch(pick.slot,pick.src,pick.peer)||g.money!==at-variant)throw Error('dispatch');
 used=g.wave
}
invest();
while(!g.finished()){
 for(const t of g.units)if(t.offers&&!t.skill)g.train(t,t.offers[0]);
 // Keep two responders free; other teams use normal pair bonuses.
 for(const t of g.units.slice(2)){
  if(!g.pairs.has(t)){const b=g.units.slice(2).find(b=>b!==t&&!g.pairs.has(b)&&g.near(t,b,210));if(b)g.pair(t,b)}
 }
 if(!g.start())throw Error('start failed');
 let n=0;
 while(g.state==='running'&&n++<30000){
  if((!process.argv.includes("--afford")||g.money>=variant)&&(!process.argv.includes("--wait")||g.money>=60)&&!tried&&g.direct&&(process.argv.includes("--early")||g.wave>=l.waves-(seed%2))&&g.enemies.length>=(seed%4<2?1:4))attempt();
  if(g.skillCD===0&&g.enemies.length>6)g.skill();
  for(const t of g.units)if(t.fatigue>=76&&(!t.bench||t.bench.fatigue<25))g.rotate(t);
  g.tick(.06)
 }
 if(n>=30000)throw Error('loop');
 if(!g.finished())invest()
}
return [l.id,seed,variant,g.health,used,at,+eligible,+tried,g.totalMiss]
}
const start=Number(process.argv[2]||0),end=Number(process.argv[3]||12);
for(let i=start;i<end;i++)for(const l of LEVELS)for(const v of [0,10,15,25,35,45,60])
 console.log(sim(l,i%5,['集中','分散','混合'][i%3],i,v).join(','))
