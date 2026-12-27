import {Game} from './engine.js';import {LEVELS,UNITS} from './data.js';
function sim(l,lead=0){const g=new Game(l),units=UNITS.filter(u=>u.id!=="pastor"&&u.match.some(t=>l.types.includes(t)));
units.push(...units.splice(0,lead));
function invest(){let go=true;while(go){go=false;const have=new Set(g.units.map(t=>t.type));const u=[...units].sort((a,b)=>(have.has(a.id)?1:0)-(have.has(b.id)?1:0)).find(u=>g.money>=u.cost);
let slot=g.map.slots.map((p,i)=>({i,s:g.map.routes.reduce((sum,r)=>sum+r.slice(1).reduce((n,b,j)=>{const a=r[j],dx=b[0]-a[0],dy=b[1]-a[1],proj=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return n+(Math.hypot(p[0]-a[0]-proj*dx,p[1]-a[1]-proj*dy)<115?1:0)},0),0)})).filter(x=>!g.units.some(t=>t.slot===x.i)).sort((a,b)=>b.s-a.s)[0];
if(u&&slot&&g.units.length<Math.min(g.limit,units.length+3)){go=g.build(slot.i,u.id)}else{const t=g.units.find(t=>t.lv<3&&g.money>=g.price(t));if(t)go=g.upgrade(t.slot)}}}
invest();while(!g.finished()){if(!g.start())throw Error('start failed');let n=0;while(g.state==='running'&&n++<30000){if(g.skillCD===0&&g.enemies.length>6)g.skill();for(const t of g.units)if(t.fatigue>=76&&(!t.bench||t.bench.fatigue<25))g.rotate(t);g.tick(.05)}if(n>=30000)throw Error('loop');invest()}return [l.id,g.state,g.health,g.totalDone,g.totalMiss,g.units.length,Math.round(g.elapsed)];}
const all=LEVELS.map(l=>sim(l,l.id===24?7:l.id===21?1:0));
console.table(all);
if(all.some(l=>l[1]!=='won'))throw Error('mission failed with planned deployment');
const first=new Game(LEVELS[0]);if(first.start())throw new Error('wave started without deployment');
if(!first.build(0,'welcome')||first.money!==150)throw new Error('deployment debit failed');
if(first.build(0,'welcome'))throw new Error('duplicate slot accepted');
if(!first.upgrade(0)||first.units[0].lv!==2)throw new Error('upgrade failed');
if(!first.relocate(0,1)||first.units[0].slot!==1)throw new Error('redeploy failed');
if(!first.sell(1)||first.units.length!==0)throw new Error('recall failed');
console.log('24 missions and deployment controls passed planned simulation');
import {scene,moment} from './moments.js';
import assert from 'node:assert/strict';
const lines=new Set();
for(const level of LEVELS){
 const g=new Game(level);
 const [kind,joke,verse,ref]=scene(g);
 assert(joke&&verse&&ref);lines.add(joke);
 assert.equal(moment(g)[0],joke);
 for(let wave=1;wave<=level.waves;wave++){
  const preview=g.wavePreview(wave);
  assert(preview.some(e=>e.type===kind),'missing focus '+level.id+' '+wave);
  const group=preview.filter(e=>e.rush);
  if(group.length)assert(group.every(e=>e.type===kind&&e.route===group[0].route));
  for(const event of preview)assert(g.map.routes[event.route]);
 }
}
assert.equal(lines.size,24);
console.log('24 unique scene lines, focus rewards and gate forecasts OK');
import {multiplier} from './engine.js';
for(const u of UNITS){
 const demo=new Game(LEVELS[0]);demo.money=500;
 assert(demo.build(0,u.id));demo.visualTime=312;
 assert(demo.upgrade(0));assert.equal(demo.units[0].promotion,312);
 assert.equal(multiplier(u,u.match[0],1),1.9);
 assert.equal(multiplier(u,u.match[1],1),1.6);
 assert.equal(multiplier(u,'boss',24),.77);
 demo.start();demo.remaining=[];demo.spawnEnemy({route:0,type:u.match[0]});
 const e=demo.enemies[0];[e.x,e.y]=demo.map.slots[0];e.hp=1000;demo.tick(.1);
 assert(Math.abs(1000-e.hp-u.power*1.62*1.9)<.001);assert.equal(demo.units[0].work,.1);
}
console.log('9 teams: action triggers and power verified')

const paths=new Set();
for(const l of LEVELS.slice(4)){
 const {routes,slots}=new Game(l).map;
 paths.add(JSON.stringify(routes));
 for(const r of routes){
 assert.equal(r.at(-1)[0],900);
 for(let i=1;i<r.length;i++){
 const [x,y]=r[i-1],[u,v]=r[i];
 assert((x===u)!==(y===v));
 for(const [a,b] of slots){
 const d=Math.hypot(a-Math.min(Math.max(x,u),Math.max(a,Math.min(x,u))),b-Math.min(Math.max(y,v),Math.max(b,Math.min(y,v))));
 assert(d>48);
 }
 }
 }
}
assert.equal(paths.size,20);
console.log('20 distinct route layouts verified');
{
 const g=new Game(LEVELS[0]);g.money=1000;
 g.build(0,'welcome');g.build(1,'meal');g.build(2,'support');
 const [a,b,d]=g.units;
 assert(g.pair(a,b));assert.equal(g.care(a).rate,3.45);
 assert(!g.pair(d,b));g.start();
 g.remaining=[];g.spawnEnemy({route:0,type:'crowd'});const e=g.enemies[0];e.hp=5000;
 [e.x,e.y]=g.map.slots[0];b.cd=d.cd=3;g.tick(.1);
 assert(Math.abs(a.fatigue/b.fatigue-7/3)<.001);
 b.fatigue=60;assert(g.rest(b));assert(!g.care(a).linked);assert(!g.care(a).meal);
 g.recover(b,1);assert.equal(b.fatigue,46);assert(g.rest(b));assert(g.care(a).linked);
 const cash=g.money;g.burden(a,100);assert.equal(a.off,5);assert(!g.active(a));
 assert(g.rotate(a));assert.equal(g.money,cash-25);assert.equal(a.fatigue,0);assert.equal(a.bench.off,5);
 a.fatigue=40;assert(!g.rotate(a));g.recover(a,5);assert(g.rotate(a));assert.equal(a.fatigue,50);assert.equal(g.money,cash-25);
 g.burden(a,100);g.recover(a,5);assert.equal(a.fatigue,40);assert(g.active(a));
 g.sell(b.slot);assert(!g.pairs.size);
 console.log('Care tests passed: sharing, meals, rest, overload, reserve swap and recall')
}
import {book,combo,handbook} from './bonds.js';
assert.equal(new Set(book.map(b=>b.name)).size,45);
assert.equal(new Set(book.map(b=>b.line[0])).size,45);
assert(!handbook().includes('undefined'));
function sample(x,y,event,paired){
 const g=new Game(LEVELS[0]);g.money=300;
 g.build(0,x);g.build(1,y);const [a,b]=g.units;
 const bond=combo(a,b);assert(bond);assert.equal(combo(b,a),bond);
 assert(g.pair(a,b));assert.deepEqual(moment(g),bond.line);
 if(!paired)g.pair(a,null);
 g.start();g.remaining=[];g.spawnEnemy({route:0,type:event});const e=g.enemies[0];
 e.hp=5000;[e.x,e.y]=g.map.slots[0];b.cd=3;g.tick(.1);
 const obs=[5000-e.hp,a.cd,e.slow,a.fatigue+b.fatigue];
 assert.equal(a.proc||0,Number(paired&&bond.events.includes(event)));
 if(paired){
  b.fatigue=50;b.resting=true;a.cd=0;const old=a.proc;g.tick(.1);assert.equal(a.proc,old);
  b.resting=false;b.off=1;a.cd=0;g.tick(.1);assert.equal(a.proc,old);
  g.unpair(a);assert(!g.pairs.size);
 }
 return obs
}
for(const x of UNITS)for(const y of UNITS){
 const bond=combo({type:x.id},{type:y.id});
 for(const ev of [...bond.events,'none']){
  const event=ev==='none'?['tech','kids','flow'].find(k=>!bond.events.includes(k)):ev;
  const expect=sample(x.id,y.id,event,false),got=sample(x.id,y.id,event,true);
  if(ev!=='none'){
   if(bond.kind==='power')expect[0]*=1+bond.n/100;
   if(bond.kind==='speed')expect[1]*=1-bond.n/100;
   if(bond.kind==='slow')expect[2]=bond.n;
   if(bond.kind==='load')expect[3]*=1-bond.n/100;
  }
  got.forEach((v,i)=>assert(Math.abs(v-expect[i])<1e-7,bond.name+ev+' '+i))
 }
}
console.log('45 combos: all 81 orders, matches, nonmatches, offline states and lines passed')
import {skills} from './engine.js';
{
 const g=new Game(LEVELS[0]);g.money=500;g.build(0,'welcome');const t=g.units[0];
 assert(!g.deploy(1,'tech',t));g.upgrade(0);g.upgrade(0);
 assert.equal(new Set(t.offers).size,3);
 assert(!g.train(t,Object.keys(skills).find(k=>!t.offers.includes(k))));
 const cash=g.money;assert(g.train(t,t.offers[0]));assert.equal(g.money,cash);assert(!g.train(t,t.offers[1]));
 assert(g.deploy(1,'kids',t));assert.equal(g.pairs.get(t),g.units[1]);
 const paid=g.money;assert(!g.deploy(2,'meal',t));assert.equal(g.money,paid);
 assert(g.deploy(2,'meal'));assert(!g.pairs.has(g.units[2]));
}
console.log('Direct pairing, solo, locked offers, payment and exclusions passed')
for(const u of UNITS){
 const g=new Game(LEVELS[0]);g.money=1000;g.build(0,u.id);const t=g.units[0];
 assert.equal(g.price(t),Math.round(u.cost*.95));g.upgrade(0);
 assert.equal(g.price(t),Math.round(u.cost*135/100));assert(!g.direct);
 g.money=g.price(t)-1;assert(!g.upgrade(0));g.money++;assert(g.upgrade(0));assert.equal(g.money,0);
 assert(g.direct&&t.offers.length===3);g.sell(0);assert(g.direct);
}
console.log('9 teams: unchanged early price, level 3 threshold, command skill and 3 choices passed')
for(const add of [true,false]){
 const g=new Game(LEVELS[0]);g.money=2000;
 for(const slot of [0,2,3,4])assert(g.build(slot,'welcome'));
 g.upgrade(2);g.upgrade(2);const [p,t]=g.units,src=add?'kids':t;
 assert(!g.dispatch(1,src,p));g.start();
 const price=add?45:15;
 g.money=price-1;assert(!g.dispatch(1,src,p));assert(!g.rescueUsed);assert.equal(g.money,price-1);
 g.money++;assert(g.dispatch(1,src,p));assert.equal(g.money,0);assert.equal(g.regular,g.limit);assert.equal(g.units.length,4+Number(add));
 assert.equal(g.pairs.get(p),g.rescue.unit);assert(!g.sell(1));g.money=1000;assert(!g.relocate(1,6));
 if(add){assert(!g.upgrade(1));assert(!g.build(6,'kids'))}else{assert.equal(t.lv,3);assert(!g.build(2,'kids'));assert(!g.relocate(4,2))}
 g.remaining=[];g.tick(.1);assert.equal(g.units.length,4);assert(!g.pairs.size);assert.equal(t.slot,2);assert(!g.rescue);
 assert(g.start());assert(!g.dispatch(1,add?t:'meal',p));assert(g.rescueUsed)
}
console.log('Rescue: both costs, full capacity, reserved post, refund prevention, return and once per battle passed')
{
 const g=new Game(LEVELS[0]);g.build(0,'pastor');g.build(1,'pastor');g.start();
 g.units.forEach(t=>t.cd=99);g.remaining=[];
 const spawn=type=>{g.spawnEnemy({type,route:0});return g.enemies.at(-1)};
 function step(e,rate){
 const {x,y}=e;g.tick(.1);assert(Math.abs(Math.hypot(x-e.x,y-e.y)-e.speed*.1*rate)<1e-6)
 }
 const first=spawn('flow');for(let i=0;i<3;i++)spawn('flow');step(first,1);
 spawn('flow');step(first,.6);assert.equal(g.prayer,4);
 step(spawn('crowd'),.6);step(spawn('boss'),.8);
 g.skill();g.units.forEach(t=>t.cd=99);step(first,.52);
 for(let i=0;i<65;i++)g.tick(.1);
 step(first,1);assert(g.prayed);
 g.enemies=[];g.tick(.1);g.start();g.remaining=[];
 const boss=spawn('boss');g.units.forEach(t=>t.off=.2);step(boss,1);step(boss,1);step(boss,.8);
 console.log('Pastor: threshold, late arrivals, boss, shared charge, overload, reset and slow priority passed')
}
import {gifts,signs} from './ministry.js';
for(let n=0;n<80;n++){
 const g=new Game(LEVELS[0]);g.money=500;g.build(0,'pastor');g.upgrade(0);g.upgrade(0);const p=g.units[0];
 assert.equal(new Set(p.offers).size,3);assert(p.offers.every(k=>k in gifts));assert(!g.train(p,'rush'));
 const funds=g.money;assert(g.train(p,p.offers[0]));assert.equal(g.money,funds-25);assert(!g.train(p,p.offers[1]))
}
for(const key of Object.keys(gifts)){
 const g=new Game(LEVELS[0]);g.money=1000;g.build(0,'pastor');g.build(1,'welcome');g.upgrade(0);g.upgrade(0);
 const [p,b]=g.units;p.offers=[key];g.train(p,key);g.start();g.spawnEnemy({route:0,type:'boss'});g.enemies[0].hp=5000;
 if(key==='care')b.off=3;
 if(key==='renew')b.fatigue=70;
 if(key==='grace')g.health=0;
 g.tick(.05);assert.equal(p.triggers,1);assert.equal(moment(g)[0],signs[key][2]);assert(!g.minister(key));
 if(key==='care')assert(!b.off&&b.fatigue<=55);
 if(key==='renew')assert(b.fatigue<49);
 if(key==='vigil')assert.equal(g.prayer,6);
 if(key==='preach')assert.equal(g.sermon,4);
 if(key==='grace'){assert.equal(g.health,8);g.given.clear();g.health=0;g.tick(.05);assert.equal(g.state,'lost')}
}
console.log('Independent draw, price, one-time effects, lines and grace limit passed')
import {art,talents,pools} from './talents.js';
assert.equal(Object.keys(talents).length,40);
assert.equal(new Set(Object.values(art).map(a=>a[2])).size,40);
for(const [role,keys] of Object.entries(pools)){
 assert.equal(keys.length,5);
 for(const key of keys){
  const g=new Game(LEVELS[0]);g.money=999;g.build(0,role);g.upgrade(0);g.upgrade(0);
  const t=g.units[0],a=talents[key];
  assert.equal(new Set(t.offers).size,3);assert(t.offers.every(k=>keys.includes(k)));
  assert(!g.train(t,'grace'));t.offers=[key];const money=g.money;
  assert(g.train(t,key));assert.equal(money,g.money);
  g.start();g.health=80;
  const event={type:a.types[0],route:0,x:4,y:5,hp:20,maxHp:100};
  g.enemies=[event];g.mark(t,event);
  if(a.mode==='restore')assert.equal(g.health,80+a.n);
  else{
   g.leak(event);assert.equal(g.health,80-(event.type==='boss'?17:7)+(a.mode==='finish'?7:a.n))
  }
  assert.equal(t.triggers,1);assert.deepEqual(moment(g),art[key].slice(2));
  g.mark(t,event);g.leak({...event,hp:20});assert.equal(t.triggers,1)
 }
}
console.log('40 individual effects, pools, quips, free training and shared wave limits passed')
{
 const g=new Game(LEVELS[0]);g.build(0,'program');g.start();const t=g.units[0];t.skill='program1';g.health=65;
 const other={type:'flow',route:1,hp:100,maxHp:100};
 g.remaining=[{type:'coordination'}];g.mark(t,other);assert(!g.given.has(t.skill));
 g.remaining=[];g.mark(t,other);assert(g.given.has(t.skill));
 g.leak({...other,route:0});assert.equal(g.health,60);g.leak({...other,route:0});assert.equal(g.health,53);
 g.leak({...other});assert.equal(g.health,50);
}
console.log('Priority, fallback and separate cross-route protection passed')
