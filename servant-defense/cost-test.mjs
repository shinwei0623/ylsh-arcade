// Run with node cost-test.mjs. Columns: rate, strategy, clears, 3 stars, mean order, last 8 mean order, mean max-level teams, no unlock, early losses. 72 runs per row.
import {Game} from './engine.js';import {LEVELS,UNITS} from './data.js';
function sim(l,lead=0,mode,rate,seed){const g=new Game(l),units=UNITS.filter(u=>u.match.some(t=>l.types.includes(t)));
let rng=seed*73+l.id;
Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);
const base=g.price.bind(g);g.price=t=>t.lv===2?Math.round(g.unitInfo(t).cost*rate):base(t);
let first=0;
units.push(...units.splice(0,lead));
function invest(){let go=true;while(go){go=false;const have=new Set(g.units.map(t=>t.type));const u=[...units].sort((a,b)=>(have.has(a.id)?1:0)-(have.has(b.id)?1:0)).find(u=>g.money>=u.cost);
let slot=g.map.slots.map((p,i)=>({i,s:g.map.routes.reduce((sum,r)=>sum+r.slice(1).reduce((n,b,j)=>{const a=r[j],dx=b[0]-a[0],dy=b[1]-a[1],proj=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return n+(Math.hypot(p[0]-a[0]-proj*dx,p[1]-a[1]-proj*dy)<115?1:0)},0),0)})).filter(x=>!g.units.some(t=>t.slot===x.i)).sort((a,b)=>b.s-a.s)[0];
const target=g.units.find(t=>t.lv<3);
if(target&&g.units.length>=(mode==='集中'?2:mode==='混合'?Math.ceil(g.limit*.6):99)&&!g.direct){go=g.upgrade(target.slot)}
else if(u&&slot&&g.units.length<Math.min(g.limit,units.length+3)){go=g.build(slot.i,u.id)}else{const t=g.units.find(t=>t.lv<3&&g.money>=g.price(t));if(t)go=g.upgrade(t.slot)}}}
invest();while(!g.finished()){if(g.direct&&!first)first=g.wave+1;
for(const t of g.units){
 if(t.offers&&!t.skill)g.train(t,t.offers[0]);
 if(!g.pairs.has(t)){const b=g.units.find(b=>b!==t&&!g.pairs.has(b)&&g.near(t,b,210));if(b)g.pair(t,b)}
}
if(!g.start())throw Error('start failed');let n=0;while(g.state==='running'&&n++<30000){if(g.skillCD===0&&g.enemies.length>6)g.skill();for(const t of g.units)if(t.fatigue>=76&&(!t.bench||t.bench.fatigue<25))g.rotate(t);g.tick(.05)}if(n>=30000)throw Error('loop');invest()}return [l.id,g.health,first,g.units.filter(t=>t.lv===3).length];}

for(const rate of [1.2,1.35,1.5,1.65,1.8]){
 for(const mode of ['分散','混合','集中']){
 const results=[];
 for(let i=0;i<3;i++)for(const l of LEVELS)results.push(sim(l,(l.id===24?7:l.id===21?1:0)+i,mode,rate,i));
 const mean=(k,rows=results)=>(rows.reduce((a,r)=>a+r[k],0)/rows.length).toFixed(2);
 console.log(rate,mode,results.filter(r=>r[1]>0).length,results.filter(r=>r[1]>=90).length,mean(1),mean(1,results.filter(r=>r[0]>16)),mean(3),results.filter(r=>!r[2]).length,results.filter(r=>r[0]<=8&&r[1]<=0).length)
 }}
