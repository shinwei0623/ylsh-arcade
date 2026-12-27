let role;
import {Game} from './engine.js';import {LEVELS,UNITS} from './data.js';
function sim(l,lead,key,place){const g=new Game(l);let units=UNITS.filter(u=>u.id!=="pastor"&&u.match.some(t=>l.types.includes(t)));
units.push(...units.splice(0,lead));units=units.filter(u=>u!==role);units.splice(place,0,role);let learned=false;
function invest(){let go=true;while(go){go=false;
const p=g.units.find(t=>t.type===role.id);
if(p&&g.units.length>=Math.min(g.limit,place+2)){
 if(p.lv<3){go=g.upgrade(p.slot);continue}
 // Hold the selected skill constant to isolate the effect; charge normal cost.
 if(key!=='none'&&!p.skill){p.offers=[key];go=g.train(p,key);learned=go;continue}
}
const have=new Set(g.units.map(t=>t.type));const u=[...units].sort((a,b)=>(have.has(a.id)?1:0)-(have.has(b.id)?1:0)).find(u=>g.money>=u.cost);
let slot=g.map.slots.map((p,i)=>({i,s:g.map.routes.reduce((sum,r)=>sum+r.slice(1).reduce((n,b,j)=>{const a=r[j],dx=b[0]-a[0],dy=b[1]-a[1],proj=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return n+(Math.hypot(p[0]-a[0]-proj*dx,p[1]-a[1]-proj*dy)<115?1:0)},0),0)})).filter(x=>!g.units.some(t=>t.slot===x.i)).sort((a,b)=>b.s-a.s)[0];
if(u&&slot&&g.units.length<Math.min(g.limit,units.length+3)){go=g.build(slot.i,u.id)}else{const t=g.units.find(t=>t.lv<3&&g.money>=g.price(t));if(t)go=g.upgrade(t.slot)}}}
invest();while(!g.finished()){if(!g.start())throw Error('start failed');let n=0;while(g.state==='running'&&n++<30000){if(g.skillCD===0&&g.enemies.length>6)g.skill();for(const t of g.units)if(t.fatigue>=76&&(!t.bench||t.bench.fatigue<25))g.rotate(t);g.tick(.05)}if(n>=30000)throw Error('loop');if(!g.finished())invest()}const p=g.units.find(t=>t.type===role.id);return [l.id,place,key,g.health,Number(p?.lv===3),Number(learned),p?.triggers||0];}


import {pools} from './talents.js';
for(const roleIndex of (process.argv[2]?[+process.argv[2]]:[0,1,2,3,4,5,6,7])){
 role=UNITS[roleIndex];
 for(const l of LEVELS)for(const key of ['none',...pools[role.id]]){
 const result=sim(l,(l.id+(process.argv[3]?1:0))%3,key,Number(process.argv[3]||1));
 console.log(role.id+','+result.join(','))
 }}
