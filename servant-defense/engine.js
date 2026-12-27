import {combo} from './bonds.js?v=23';
import {venue} from './routes.js';
import { TYPES, UNITS, MAPS, phaseName } from './data.js?v=23';
import {scene} from './moments.js?v=23';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function multiplier(u,type,level){
 return type==='boss' ? .77 : u.match[0]===type ? 1.9 : u.match[1]===type ? 1.60 : level<=4 ? .55 : .36
}
import {gifts,signs} from './ministry.js';
import {talents,pools,catalog,art} from './talents.js?v=26';
export const skills={...gifts,...catalog};
export const fee=0,thirdRate=135;
export class Game{
 constructor(level,practice=false){
 this.level=level;this.map=venue(level,MAPS[level.map]);this.practice=practice;this.units=[];this.pairs=new Map();this.enemies=[];this.effects=[];this.money=level.budget;this.health=100;this.wave=0;this.state='ready';this.speed=1;this.remaining=[];this.spawn=0;this.totalDone=0;this.totalMiss=0;this.elapsed=0;this.skillCD=0;this.boost=0;this.log=[];this.lastMsg='先部署服事小隊，再開始第一波。';this.issued=0;this.uid=0;this.waveStartDone=0;this.limit=Math.min(12,4+Math.floor((level.id-1)/3));this.notify('配置小隊，所有解決的事件將補充資源。');
 }
 notify(message){this.lastMsg=message;this.log.unshift(message);this.log=this.log.slice(0,9);}
 unitInfo(t){return UNITS.find(u=>u.id===t.type)}
 get regular(){return this.units.length-Number(!!this.rescue?.unit.temp)}
 dispatch(slot,source,peer){
  if(!this.direct||this.rescueUsed||this.state!=='running'||!this.map.slots[slot]||this.units.some(a=>a.slot===slot))return false;
  const add=typeof source==='string',cost=add?45:15;
  if(this.money<cost||!this.units.includes(peer)||!this.active(peer)||this.pairs.has(peer)||!this.near({slot},peer,210))return false;
  if(add?!UNITS.some(u=>u.id===source):(!this.units.includes(source)||source===peer||this.pairs.has(source)||!this.active(source)))return false;
  const unit=add?{placed:this.elapsed,slot,type:source,lv:1,cd:.1,fatigue:0,spent:0,rotation:0,off:0,resting:false,bench:null,temp:true}:source;
  this.rescue={unit,home:add?null:unit.slot};
  if(add)this.units.push(unit);
  unit.slot=slot;this.money-=cost;this.rescueUsed=true;this.pair(unit,peer);
  this.notify((add?'增援':'借調')+this.unitInfo(unit).name+' 成功，本關救火已使用。');return true
 }
 recallRescue(){
  if(!this.rescue)return;
  const {unit,home}=this.rescue;this.unpair(unit);
  if(unit.temp)this.units.splice(this.units.indexOf(unit),1);else unit.slot=home;
  this.rescue=null
 }
 build(slot,type){
 if(slot===this.rescue?.home)return false;
 if(this.state==='won'||this.state==='lost'||this.state==='paused')return false;
 const u=UNITS.find(u=>u.id===type);if(this.regular>=this.limit){this.notify("本場人力上限 "+this.limit+" 隊，請先撤回或升級隊伍。");return false;}if(!u||slot<0||slot>=this.map.slots.length||this.units.some(t=>t.slot===slot)||this.money<u.cost){this.notify('資源不足或此崗位已有人。');return false;}
 this.money-=u.cost;this.units.push({placed:this.elapsed,slot,type,lv:1,cd:.1,fatigue:0,spent:u.cost,rotation:0,off:0,resting:false,bench:null});this.notify(u.name+' 已就位。');return true;
 }
 active(t){return !!t&&!t.resting&&!t.off}
 near(a,b,r){return dist(this.map.slots[a.slot],this.map.slots[b.slot])<=r}
 care(t){
  const nearby=(type,r)=>this.units.some(a=>a!==t&&this.active(a)&&a.type===type&&this.near(a,t,r));
  const meal=nearby('meal',165),support=nearby('support',175),buddy=this.pairs.get(t);
  return {meal,support,buddy,linked:this.active(t)&&this.active(buddy),rate:(support?4.5:1.45)+(meal?2:0)}
 }
 story(key,t){
  if(this.storyKey===key&&this.storyUntil>this.elapsed)return;
  this.speakingPair=null;this.storyKey=key;this.storyUntil=this.elapsed+6;this.speaker=t.type
 }
 available(t){return this.units.includes(t)&&!this.finished()&&this.state!=='paused'}
 unpair(t){
  const b=this.pairs.get(t);if(!b)return;
  for(const a of [t,b]){this.pairs.delete(a);delete a.linkTime;delete a.spark}
  if(this.speakingPair?.includes(t)){this.storyUntil=0;this.speakingPair=null}
 }
 pair(a,b){
  if(!this.available(a))return false;
  if(!b){this.unpair(a);this.notify('已解除搭配。');return true}
  if(!this.available(b)||a===b||this.pairs.has(b)||!this.near(a,b,210))return false;
  this.unpair(a);this.pairs.set(a,b);this.pairs.set(b,a);const bond=combo(a,b);
  a.linkTime=b.linkTime=this.active(a)&&this.active(b)?this.visualTime||0:null;
  this.story('duo'+bond.key,a);this.speakingPair=[a,b];this.duoLine=bond.line;
  this.notify(bond.name+' · '+bond.label+(this.active(a)&&this.active(b)?'':'（回崗後生效）'));return true
 }
 rest(t){
  if(!this.available(t)||t.off||this.state!=='running'||(!t.resting&&t.fatigue<=0))return false;
  t.resting=!t.resting;t.work=undefined;
  if(t.resting)this.story('rest',t);
  this.notify(this.unitInfo(t).name+(t.resting?' 進入休息區，休滿自動回崗。':' 已返回崗位。'));return true
 }
 rotate(t){
  if(!this.available(t)||t.temp||this.state!=='running'||t.bench?.off||(!t.bench&&this.money<25)||t.fatigue<=0)return false;
  if(!t.bench){this.money-=25;t.bench={fatigue:0,off:0}}
  const {fatigue,off}=t;
  t.fatigue=t.bench.fatigue;t.off=0;t.bench={fatigue,off};t.resting=false;t.rotation++;t.work=undefined;
  this.story('rotate',t);this.notify(this.unitInfo(t).name+' 已換班，原班進入休息區。');return true
 }
 burden(t,amount){
  if(!this.active(t))return;
  const old=t.fatigue;t.fatigue=Math.min(100,old+amount);
  if(t.fatigue>=100){
   t.off=5;t.work=undefined;this.story('overload',t);this.notify(this.unitInfo(t).name+' 過載，強制休息 5 秒，可輪班。')
  }else if(old<80&&t.fatigue>=80&&!(this.storyUntil>this.elapsed))this.story('high',t)
 }
 recover(t,dt){
  if(t.bench){
   t.bench.off=Math.max(0,t.bench.off-dt);t.bench.fatigue=Math.max(0,t.bench.fatigue-10*dt)
  }
  if(t.off){t.off=Math.max(0,t.off-dt);t.fatigue=Math.max(0,t.fatigue-12*dt);return}
  if(t.resting){t.fatigue=Math.max(0,t.fatigue-14*dt);if(!t.fatigue)t.resting=false;return}
  const {rate,meal}=this.care(t);
  if(meal&&t.fatigue>5&&!this.served&&!(this.storyUntil>this.elapsed)){this.served=true;this.story('food',this.units.find(a=>a!==t&&this.active(a)&&a.type==='meal'&&this.near(a,t,165)))}
  t.fatigue=Math.max(0,t.fatigue-rate*dt)
 }
 deploy(slot,type,peer){
  if(peer&&(!this.direct||!this.available(peer)||this.pairs.has(peer)||!this.map.slots[slot]||!this.near({slot},peer,210)))return false;
  if(!this.build(slot,type))return false;
  return !peer||this.pair(this.units.at(-1),peer)
 }
 train(t,key){
  const price=t?.type==="pastor"?25:fee;
  if(!this.available(t)||t.lv!==3||t.skill||!t.offers?.includes(key)||this.money<price)return false;
  this.money-=price;t.skill=key;t.promotion=this.visualTime||0;
  this.notify(this.unitInfo(t).name+' 習得「'+skills[key][0]+'」。');return true
 }
 price(t){return Math.round(this.unitInfo(t).cost*(t.lv===1?95:thirdRate)/100)}
 upgrade(slot){
 const t=this.units.find(u=>u.slot===slot);if(!t||t.temp||t.lv>=3||this.money<this.price(t)||this.finished()||this.state==='paused')return false;
 const p=this.price(t);this.money-=p;t.spent+=p;t.lv++;if(t.lv===3){
 this.direct=true;const pool=t.type==="pastor"?Object.keys(gifts):[...pools[t.type]];t.offers=[];
 while(t.offers.length<3)t.offers.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 }t.promotion=(this.visualTime||0);t.fatigue=Math.max(0,t.fatigue-15);this.notify(this.unitInfo(t).name+' 提升至 Lv.'+t.lv+(t.lv===3?' · 指揮技能「一鍵搭配」已啟用':''));return true;
 }
 sell(slot){
 const j=this.units.findIndex(u=>u.slot===slot);if(j<0||this.units[j]===this.rescue?.unit||this.finished()||this.state==='paused')return false;const [t]=this.units.splice(j,1);this.unpair(t);this.money+=Math.round(t.spent*.7);this.notify('隊伍撤回，返還 70% 資源。');return true;
 }
 relocate(from,to){if(to===this.rescue?.home||from===this.rescue?.unit.slot||this.state==='paused'||this.finished()||this.money<15||to<0||to>=this.map.slots.length||this.units.some(t=>t.slot===to))return false;const t=this.units.find(u=>u.slot===from);if(!t)return false;t.slot=to;if(this.pairs.has(t)&&!this.near(t,this.pairs.get(t),210))this.unpair(t);t.cd=.2;this.money-=15;this.notify('機動調度完成，消耗 15 資源。');return true}
 finished(){return this.state==='won'||this.state==='lost'}
 wavePreview(n=this.wave+1){
 const l=this.level,types=l.types;const waveTypes=[];const count=Math.round(7+n*2+l.id*.36);const boss=(n===l.waves&&l.id>=4);
 for(let i=0;i<count;i++){
 const rotate=(i+(n-1)*2+Math.floor(i/3))%types.length;
 waveTypes.push({type:types[rotate],route:(i+n-1)%this.map.routes.length});
 }
 if(boss)waveTypes.push({type:"boss",route:(n+1)%this.map.routes.length});
 // The highlighted team faces a concentrated arrival at a rotating gate.
 const focus=scene(this)[0],gate=(l.id+n-2)%this.map.routes.length;
 if(l.id===24)return waveTypes; // 百週年壓軸以四路交錯取代單一入口集中。
 if(!waveTypes.some(e=>e.type===focus)){waveTypes[0].type=focus;waveTypes[1].type=focus}
 if(l.id>1 && n>1){
  const group=waveTypes.filter(e=>e.type===focus).slice(0,l.chapter>=3?3:2);
  const rest=waveTypes.filter(e=>!group.includes(e));
  for(const e of group){e.route=gate;e.rush=true}
  rest.splice(Math.floor(rest.length*.38),0,...group);
  return rest
 }
 return waveTypes;
 }
 start(){
 if(!['ready','between'].includes(this.state))return false;
 if(!this.units.length){this.notify('至少部署一隊再開始。');return false;}
 this.lines=[];this.spares=[];this.given=new Set();this.sermon=0;this.prayed=false;this.prayer=0;this.served=false;this.wave++;this.focusDone=0;this.state='running';this.remaining=this.wavePreview(this.wave);this.spawn=.5;this.waveStartDone=this.totalDone;this.notify('第 '+this.wave+' 波｜'+phaseName(this.wave,this.level.waves)+' 開始！');return true;
 }
 spawnEnemy(o){
 const typ=TYPES[o.type];const difficulty=this.level.scale*(1+.13*(this.wave-1))*(1+Math.max(0,this.level.id-5)*.038);
 const hp=typ.hp*difficulty*(o.type==='boss'?(1+this.level.id*.018):1);
 const path=this.map.routes[o.route];
 this.enemies.push({id:++this.uid,type:o.type,route:o.route,rush:o.rush,node:0,x:path[0][0],y:path[0][1],hp,maxHp:hp,speed:typ.speed*(1+this.level.id*.016),slow:0});this.issued++;
 }
 skill(){
 if(this.state!=='running'||this.skillCD>0)return false;
 this.skillCD=28;this.boost=7;this.health=Math.min(100,this.health+5);
 this.units.forEach(t=>{t.fatigue=Math.max(0,t.fatigue-35);t.cd=0});this.enemies.forEach(e=>e.slow=6);
 this.notify('全場協調：7 秒強化、事件減速、疲勞舒緩。');this.effects.push({kind:'pulse',x:450,y:280,life:1,max:1,color:'#ffdb7f'});return true
 }
 castTeam(t){
  const key=t.skill,[color,icon,joke,verse,ref]=art[key];
  this.given.add(key);t.cast=this.elapsed;t.castClock=this.visualTime||0;t.triggers=(t.triggers||0)+1;
  const [x,y]=this.map.slots[t.slot];
  this.effects.push({kind:'pulse',x,y,color,life:.75,max:.75});
  this.story(key,t);this.notify(skills[key][0]+' · '+joke+'「'+verse+'」'+ref)
 }
 mark(t,e){
  const a=talents[t.skill];if(!a||this.given.has(t.skill)||(!a.types.includes(e.type)&&!(this.health<=75&&['circle','line'].includes(a.mode)&&!this.enemies.some(v=>v.hp>0&&a.types.includes(v.type))&&!this.remaining.some(v=>a.types.includes(v.type)))))return;
  if(a.mode==='line')this.lines.push({route:e.route,n:a.n,left:3,cross:1});
  else if(a.mode==='circle'){
   const close=this.enemies.filter(v=>v!==e&&v.hp>0&&Math.hypot(v.x-e.x,v.y-e.y)<=140).slice(0,2);
   const group={n:a.n,spare:true};this.spares.push(group);
   for(const v of [e,...close]){v.cover=(v.cover||0)+a.n;(v.groups??=[]).push(group)}
  }else if(a.mode==='restore'&&this.health<100)this.health=Math.min(100,this.health+a.n);
  else return;
  this.castTeam(t)
 }
 leak(e){
  let loss=e.type==='boss'?17:7;
  loss=Math.max(0,loss-(e.cover||0));
  for(const row of this.lines)if(loss&&row.route===e.route&&row.left){row.left--;loss=Math.max(0,loss-row.n)}
  for(const group of e.groups||[])group.spare=false;
  for(const group of this.spares)if(loss&&group.spare){loss=Math.max(0,loss-3);group.spare=false}
  for(const row of this.lines)if(loss&&row.route!==e.route&&row.cross){loss=Math.max(0,loss-2);row.cross=0}
  let cleared=false;
  for(const t of this.units){
   const a=talents[t.skill];
   if(!loss||!a||!this.active(t)||this.given.has(t.skill))continue;
   const match=a.types.includes(e.type);
   if(a.mode==='finish'&&e.hp<=e.maxHp*(match?a.n:30)/100){cleared=true;loss=0}
   else if(a.mode==='guard'&&(match||this.health<=65||this.health<=90&&!this.enemies.some(v=>v.hp>0&&a.types.includes(v.type))&&!this.remaining.some(v=>a.types.includes(v.type))))loss=Math.max(0,loss-(match?a.n:4));
   else if(a.mode==='last'&&(match||this.health<=85))loss=Math.max(0,loss-(match?a.n:6));
   else continue;
   this.castTeam(t)
  }
  e.hp=0;e.leak=!cleared;this.health-=loss;
  if(cleared)this.totalDone++;else this.totalMiss++;
  this.effects.push({kind:'covered',x:835,y:e.y,life:.8,max:.8,label:cleared?'補救成功':loss?'秩序 −'+loss:'成功守住',loss});
  if(loss)this.notify(TYPES[e.type].name+' · 秩序 −'+loss)
 }
 minister(key){
  if(this.given.has(key)||key==='grace'&&this.saved)return false;
  const p=this.units.find(t=>t.type==='pastor'&&t.skill===key&&this.active(t));
  if(!p)return false;
  this.given.add(key);p.cast=this.elapsed;p.castClock=this.visualTime||0;p.triggers=(p.triggers||0)+1;
  const [x,y]=this.map.slots[p.slot];
  this.effects.push({kind:'pulse',x,y,color:signs[key][0],life:.85,max:.85});
  this.story(key,p);this.notify('牧師 · '+gifts[key][0]+'！'+signs[key][2]+'「'+signs[key][3]+'」'+signs[key][4]);return true
 }
 tick(dt){
 if(this.state!=='running')return;
 dt=Math.min(.12,dt*this.speed);this.elapsed+=dt;this.skillCD=Math.max(0,this.skillCD-dt);this.boost=Math.max(0,this.boost-dt);
 this.sermon=Math.max(0,this.sermon-dt);this.prayer=Math.max(0,this.prayer-dt);this.spawn-=dt;
 if(this.remaining.length&&this.spawn<=0){const event=this.remaining.shift();this.spawnEnemy(event);this.spawn=event.rush&&this.remaining[0]?.rush ? .29 : Math.max(.37,1.48-this.level.id*.036-this.wave*.065);}
 if(!this.prayed&&(this.enemies.length>=5||this.enemies.some(e=>e.type==='boss'))){
  const pastor=this.units.find(t=>t.type==='pastor'&&this.active(t));
  if(pastor){
   this.prayed=true;this.prayer=4;pastor.bless=this.elapsed;this.story('prayer',pastor);
   this.notify('同心禱告 · 全場減速 4 秒');
   if(this.minister('vigil'))this.prayer=6;
   if(this.minister('preach'))this.sermon=4;
   const [x,y]=this.map.slots[pastor.slot];this.effects.push({kind:'pulse',x,y,color:'#ffde86',max:1,life:1})
  }
 }
 for(const e of this.enemies){
 if(e.hp<=0)continue;e.slow=Math.max(0,e.slow-dt);const path=this.map.routes[e.route];let move=e.speed*dt*(e.slow>0?.52:this.prayer>0?(e.type==="boss"?.80:.60):1);
 while(move>0&&e.node<path.length-1){const target=path[e.node+1],delta=dist([e.x,e.y],target);if(delta<=move){e.x=target[0];e.y=target[1];move-=delta;e.node++;}else{e.x+=(target[0]-e.x)*move/delta;e.y+=(target[1]-e.y)*move/delta;move=0}}
 e.left=dist([e.x,e.y],path[Math.min(e.node+1,path.length-1)])+path.slice(e.node+2).reduce((s,p,k)=>s+dist(p,path[e.node+1+k]),0);if(e.node===path.length-1){this.leak(e)}
 }
 if(!this.given.has('care')&&this.units.some(t=>t.skill==='care'&&this.active(t))){
  const target=this.units.filter(t=>t.off||this.active(t)&&t.fatigue>=80).sort((a,b)=>b.off-a.off||b.fatigue-a.fatigue)[0];
  if(target&&this.minister('care')){target.off=0;target.fatigue=55}
 }
 if(!this.given.has('renew')&&this.units.some(t=>this.active(t)&&t.fatigue>=60)&&this.minister('renew')){
  this.units.filter(t=>this.active(t)).sort((a,b)=>b.fatigue-a.fatigue).slice(0,3).forEach(t=>t.fatigue=Math.max(0,t.fatigue-22))
 }
 for(const t of this.units)this.recover(t,dt);
 for(const [a,b] of this.pairs)if(a.linkTime===null&&this.active(a)&&this.active(b))a.linkTime=b.linkTime=this.visualTime||0;
 for(const t of this.units){
 if(!this.active(t))continue;
 const u=this.unitInfo(t), p=this.map.slots[t.slot];
 const {support,buddy,linked}=this.care(t);
 t.cd-=dt;if(t.cd>0)continue;
 const range=u.range+(t.lv-1)*20;
 let targets=this.enemies.filter(e=>e.hp>0&&dist(p,[e.x,e.y])<=range);
 targets.sort((a,b)=>{const m=e=>u.match.includes(e.type)?2:e.type==='boss'?1:0;return m(b)-m(a)||a.left-b.left||(a.hp-b.hp)});
 if(!targets.length)continue;const e=targets[0];
 const bond=linked?combo(t,buddy):null;
 const hit=bond?.events.includes(e.type)?bond:null;
 const bonus=k=>hit?.kind===k?hit.n:0;
 if(hit){t.spark=this.visualTime||0;t.proc=(t.proc||0)+1}
 const synergy=t.type==='program'&&this.units.some(a=>this.active(a)&&a.type==='worship'&&dist(p,this.map.slots[a.slot])<=180);
 const effective=multiplier(u,e.type,this.level.id);
 const fatigue=1-.55*(t.fatigue/100),boost=this.boost>0?1.6:this.sermon>0?1.16:1;const interference=this.level.id>=9&&this.enemies.some(v=>v.type==='weather'&&dist(p,[v.x,v.y])<95)&&t.type!=='support'&&t.type!=='welcome'&&!support;const technical=this.level.id>=13&&this.enemies.some(v=>v.type==='tech'&&dist(p,[v.x,v.y])<85)&&t.type!=='tech'&&!this.units.some(a=>this.active(a)&&a.type==='tech'&&dist(p,this.map.slots[a.slot])<155);
 this.mark(t,e);
 e.hp-=1*(1+bonus('power')/100)*u.power*(1+(t.lv-1)*.62)*effective*fatigue*boost*(synergy?1.2:1)*(technical?.78:1);
 const load=(1-bonus('load')/100)*(support?2:5.8)*(1+this.level.id*.023)*(interference?1.7:1);
 this.burden(t,load*(linked?.7:1));if(linked)this.burden(buddy,load*.3);
 t.work=this.elapsed;t.cd=(1-bonus('speed')/100)*u.interval*(1-(t.lv-1)*.09);
 if(hit?.kind==='slow')e.slow=Math.max(e.slow,hit.n);
 if(t.type==='welcome'||t.type==='support')e.slow=Math.max(e.slow,.85);
 this.effects.push({kind:'line',unit:t.type,slot:t.slot,x:p[0],y:p[1],tx:e.x,ty:e.y,color:u.color,life:.38,max:.38});
 if(e.hp<=0){
 if(e.type===scene(this)[0]&&++this.focusDone===1){
  this.money+=12;this.notify(TYPES[e.type].name+' 首次化解！本波加碼 12 資源。');
  this.effects.push({kind:'bonus',x:e.x,y:e.y,life:1.1,max:1.1,color:'#ffe294'});
 }
 this.totalDone++;this.money+=e.type==='boss'?45:Math.max(6,Math.round(10-this.level.id*.12));this.effects.push({kind:'resolve',x:e.x,y:e.y,color:u.color,life:.62,max:.62});}
 }
 this.enemies=this.enemies.filter(e=>e.hp>0);
 this.effects.forEach(f=>f.life-=dt);this.effects=this.effects.filter(f=>f.life>0);
 if(this.health<=0&&this.minister('grace')){this.health=8;this.saved=true}
 if(this.health<=0){this.prayer=0;this.recallRescue();this.health=0;this.state='lost';this.notify('秩序耗盡！重新演練配置。');return}
 if(!this.remaining.length&&!this.enemies.length){this.prayer=0;this.recallRescue();
 this.money+=32+this.wave*6;this.units.forEach(t=>{t.fatigue=Math.max(0,t.fatigue-28);t.resting=false;t.off=0;if(t.bench){t.bench.off=0;t.bench.fatigue=Math.max(0,t.bench.fatigue-28)}});if(!art[this.storyKey]&&!signs[this.storyKey])this.storyUntil=0;this.effects=[];
 if(this.wave===this.level.waves){this.state='won';this.notify('任務完成！所有服事團隊同心接力。')}
 else{this.state='between';this.notify('本波結束，補充資源、調整配置後再開始。')}
 }
 }
 stars(){return this.health>=90?3:this.health>=65?2:1}
}
