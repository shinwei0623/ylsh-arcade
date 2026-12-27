import {venue} from './routes.js';
import { TYPES, UNITS, MAPS, phaseName } from './data.js';
import {scene} from './moments.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function multiplier(u,type,level){
 return type==='boss' ? .77 : u.match[0]===type ? 1.9 : u.match[1]===type ? 1.60 : level<=4 ? .55 : .36
}
export class Game{
 constructor(level,practice=false){
 this.level=level;this.map=venue(level,MAPS[level.map]);this.practice=practice;this.units=[];this.enemies=[];this.effects=[];this.money=level.budget;this.health=100;this.wave=0;this.state='ready';this.speed=1;this.remaining=[];this.spawn=0;this.totalDone=0;this.totalMiss=0;this.elapsed=0;this.skillCD=0;this.boost=0;this.log=[];this.lastMsg='先部署服事小隊，再開始第一波。';this.issued=0;this.uid=0;this.waveStartDone=0;this.limit=Math.min(12,4+Math.floor((level.id-1)/3));this.notify('配置小隊，所有解決的事件將補充資源。');
 }
 notify(message){this.lastMsg=message;this.log.unshift(message);this.log=this.log.slice(0,9);}
 unitInfo(t){return UNITS.find(u=>u.id===t.type)}
 build(slot,type){
 if(this.state==='won'||this.state==='lost'||this.state==='paused')return false;
 const u=UNITS.find(u=>u.id===type);if(this.units.length>=this.limit){this.notify("本場人力上限 "+this.limit+" 隊，請先撤回或升級隊伍。");return false;}if(!u||slot<0||slot>=this.map.slots.length||this.units.some(t=>t.slot===slot)||this.money<u.cost){this.notify('資源不足或此崗位已有人。');return false;}
 this.money-=u.cost;this.units.push({placed:this.elapsed,slot,type,lv:1,cd:.1,fatigue:0,spent:u.cost,rotation:0});this.notify(u.name+' 已就位。');return true;
 }
 price(t){return Math.round(this.unitInfo(t).cost*(.7+.25*t.lv))}
 upgrade(slot){
 const t=this.units.find(u=>u.slot===slot);if(!t||t.lv>=3||this.money<this.price(t)||this.finished()||this.state==='paused')return false;
 const p=this.price(t);this.money-=p;t.spent+=p;t.lv++;t.promotion=(this.visualTime||0);t.fatigue=Math.max(0,t.fatigue-15);this.notify(this.unitInfo(t).name+' 提升至 Lv.'+t.lv);return true;
 }
 sell(slot){
 const j=this.units.findIndex(u=>u.slot===slot);if(j<0||this.finished()||this.state==='paused')return false;const [t]=this.units.splice(j,1);this.money+=Math.round(t.spent*.7);this.notify('隊伍撤回，返還 70% 資源。');return true;
 }
 relocate(from,to){if(this.state==='paused'||this.finished()||this.money<15||to<0||to>=this.map.slots.length||this.units.some(t=>t.slot===to))return false;const t=this.units.find(u=>u.slot===from);if(!t)return false;t.slot=to;t.cd=.2;this.money-=15;this.notify('機動調度完成，消耗 15 資源。');return true}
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
 this.wave++;this.focusDone=0;this.state='running';this.remaining=this.wavePreview(this.wave);this.spawn=.5;this.waveStartDone=this.totalDone;this.notify('第 '+this.wave+' 波｜'+phaseName(this.wave,this.level.waves)+' 開始！');return true;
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
 tick(dt){
 if(this.state!=='running')return;
 dt=Math.min(.12,dt*this.speed);this.elapsed+=dt;this.skillCD=Math.max(0,this.skillCD-dt);this.boost=Math.max(0,this.boost-dt);
 this.spawn-=dt;
 if(this.remaining.length&&this.spawn<=0){const event=this.remaining.shift();this.spawnEnemy(event);this.spawn=event.rush&&this.remaining[0]?.rush ? .29 : Math.max(.37,1.48-this.level.id*.036-this.wave*.065);}
 for(const e of this.enemies){
 if(e.hp<=0)continue;e.slow=Math.max(0,e.slow-dt);const path=this.map.routes[e.route];let move=e.speed*dt*(e.slow>0?.52:1);
 while(move>0&&e.node<path.length-1){const target=path[e.node+1],delta=dist([e.x,e.y],target);if(delta<=move){e.x=target[0];e.y=target[1];move-=delta;e.node++;}else{e.x+=(target[0]-e.x)*move/delta;e.y+=(target[1]-e.y)*move/delta;move=0}}
 e.left=dist([e.x,e.y],path[Math.min(e.node+1,path.length-1)])+path.slice(e.node+2).reduce((s,p,k)=>s+dist(p,path[e.node+1+k]),0);if(e.node===path.length-1){e.leak=true;e.hp=0;this.effects.push({kind:'miss',x:859,y:e.y,life:.72,max:.72,color:'#ec6345'});this.health-=e.type==='boss'?17:7;this.totalMiss++;this.notify(TYPES[e.type].name+' 未及時處理，秩序下降。');}
 }
 for(const t of this.units){
 const u=this.unitInfo(t), p=this.map.slots[t.slot];
 const support=this.units.some(a=>a!==t&&a.type==='support'&&dist(p,this.map.slots[a.slot])<175);
 t.fatigue=clamp(t.fatigue-(support?4.5:1.45)*dt,0,100);
 t.cd-=dt;if(t.cd>0)continue;
 const range=u.range+(t.lv-1)*20;
 let targets=this.enemies.filter(e=>e.hp>0&&dist(p,[e.x,e.y])<=range);
 targets.sort((a,b)=>{const m=e=>u.match.includes(e.type)?2:e.type==='boss'?1:0;return m(b)-m(a)||a.left-b.left||(a.hp-b.hp)});
 if(!targets.length)continue;const e=targets[0];
 const synergy=t.type==='program'&&this.units.some(a=>a.type==='worship'&&dist(p,this.map.slots[a.slot])<=180);
 const effective=multiplier(u,e.type,this.level.id);
 const fatigue=1-.55*(t.fatigue/100),boost=this.boost>0?1.6:1;const interference=this.level.id>=9&&this.enemies.some(v=>v.type==='weather'&&dist(p,[v.x,v.y])<95)&&t.type!=='support'&&t.type!=='welcome'&&!support;const technical=this.level.id>=13&&this.enemies.some(v=>v.type==='tech'&&dist(p,[v.x,v.y])<85)&&t.type!=='tech'&&!this.units.some(a=>a.type==='tech'&&dist(p,this.map.slots[a.slot])<155);
 e.hp-=u.power*(1+(t.lv-1)*.62)*effective*fatigue*boost*(synergy?1.2:1)*(technical?.78:1);
 t.fatigue=clamp(t.fatigue+(support?2:5.8)*(1+this.level.id*.023)*(interference?1.7:1),0,100);t.work=this.elapsed;t.cd=u.interval*(1-(t.lv-1)*.09);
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
 if(this.health<=0){this.health=0;this.state='lost';this.notify('秩序耗盡！重新演練配置。');return}
 if(!this.remaining.length&&!this.enemies.length){
 this.money+=32+this.wave*6;this.units.forEach(t=>t.fatigue=Math.max(0,t.fatigue-28));this.effects=[];
 if(this.wave===this.level.waves){this.state='won';this.notify('任務完成！所有服事團隊同心接力。')}
 else{this.state='between';this.notify('本波結束，補充資源、調整配置後再開始。')}
 }
 }
 stars(){return this.health>=90?3:this.health>=65?2:1}
}
