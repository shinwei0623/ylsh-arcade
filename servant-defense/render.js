import {UNITS,TYPES} from './data.js';
const round=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
const fill=(c,x,y,w,h,r,col)=>{c.fillStyle=col;round(c,x,y,w,h,r);c.fill()};
const line=(c,path)=>{c.beginPath();path.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));};
const txt=(c,t,x,y,size,color,align='center',weight=700)=>{c.font=weight+' '+size+'px system-ui,"Noto Sans TC",sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y)};
const themeColors={
 indoor:['#b49c72','#8a8056','#5e6447','#e2c58c'],hall:['#a89974','#7f8a59','#625f47','#e3c58d'],
 festival:['#b9a47c','#9d7961','#71634c','#f1ca85'],
 outdoor:['#79945c','#819953','#546d44','#e7ca91'],
 joint:['#a2a488','#798b6e','#52684e','#e3d3a6'],
 arena:['#839b87','#698678','#4c6256','#ecd0a1'],
 centennial:['#b9a071','#9f8d60','#706446','#f4d7a1']
};
const atlas=new Image();let atlasReady=false;atlas.onload=()=>atlasReady=true;atlas.src='volunteers.webp';
const props=new Image();let propsReady=false;props.onload=()=>propsReady=true;props.src='scene-props.webp';
function prop(c,i,x,y,w,h=w){if(!propsReady)return;const sw=props.naturalWidth/4,sh=props.naturalHeight/2;c.drawImage(props,(i%4)*sw,Math.floor(i/4)*sh,sw,sh,x-w/2,y-h/2,w,h)}
function rng(n){return ((Math.sin(n*12.9898+78.233)*43758.5453)%1+1)%1}
function block(c,x,y,w,h,col,side){fill(c,x+3,y+6,w,h,4,'#3d3d2f66');fill(c,x,y+4,w,h,4,side);fill(c,x,y,w,h,4,col);c.strokeStyle='#f6e2a733';c.lineWidth=1;round(c,x+.5,y+.5,w-1,h-1,4);c.stroke()}
function plant(c,x,y,s=1){c.fillStyle='#192f2b';c.beginPath();c.ellipse(x+4,y+6,14*s,10*s,.2,0,Math.PI*2);c.fill();c.fillStyle='#9b744d';c.fillRect(x-2,y-1,4,12*s);['#245a40','#347c50','#63a768'].forEach((color,i)=>{c.fillStyle=color;c.beginPath();c.arc(x+(i-1)*5*s,y-(i===1?6:0)*s,10*s,0,Math.PI*2);c.fill()})}
function seats(c,x,y,r=3,cols=4){for(let a=0;a<r;a++)for(let b=0;b<cols;b++){block(c,x+b*15,y+a*14,10,8,'#a77448','#614b36');c.strokeStyle='#f1cb8b';c.lineWidth=1;c.beginPath();c.moveTo(x+b*15+1,y+a*14+1);c.lineTo(x+b*15+9,y+a*14+1);c.stroke()}}
function table(c,x,y){block(c,x,y,48,22,'#b8a482','#584e45');for(let i=0;i<3;i++){fill(c,x+6+i*14,y+5,7,7,2,'#dfd7bd')}}
function zone(c,x,y,w,h,name,style='#73817c'){
 c.save();c.globalAlpha=.75;fill(c,x,y,w,h,6,style);c.restore();c.strokeStyle='#b7c4b033';round(c,x,y,w,h,6);c.stroke();txt(c,name,x+w/2,y+10,10,'#e4e1c8','center',600)
}
function stage(c,x,y,theme){
 block(c,x,y,113,68,theme==='centennial'?'#a47848':'#7a6753','#242f37');
 fill(c,x+5,y+4,103,10,2,'#e6c48f');fill(c,x+45,y+19,21,32,3,'#353e42');c.fillStyle='#d8b67f';c.fillRect(x+53,y+23,4,20);c.fillRect(x+48,y+29,14,4);
 for(const sx of [9,90]){block(c,x+sx,y+24,12,21,'#26313a','#16232a');fill(c,x+sx+2,y+28,8,9,3,'#455666')}
 txt(c,'主舞台',x+56,y+58,11,'#f6e5c2')
}
function mapBase(c,g){
 const theme=g.map.theme,p=themeColors[theme]||themeColors.indoor;
 c.fillStyle=p[0];c.fillRect(0,0,900,560);
 if(theme!=='outdoor'){
 for(let y=0;y<560;y+=19)for(let x=-45;x<900;x+=84){let xx=x+(Math.floor(y/19)%2)*42;const n=rng(x+y*3);c.fillStyle=n>.5?'#f5dfb2'+Math.round(n*32).toString(16).padStart(2,'0'):'#61593d19';c.fillRect(xx,y,83,18);c.strokeStyle='#514a322b';c.lineWidth=.7;c.beginPath();c.moveTo(xx,y+19);c.lineTo(xx+84,y+19);c.stroke();}
 }else{
 for(let i=0;i<210;i++){let x=rng(i*3)*900,y=rng(i*3+1)*560;let s=2+rng(i*3+2)*7;c.fillStyle=['#58774155','#9eb66e66','#c0c48455'][i%3];c.beginPath();c.ellipse(x,y,s*1.7,s,.4,0,6.283);c.fill()}
 }
 // subtle edge shading and directional shadow
 const v=c.createRadialGradient(450,250,150,450,250,570);v.addColorStop(0,'#fff3c000');v.addColorStop(1,'#2b392849');c.fillStyle=v;c.fillRect(0,0,900,560);
 if(theme==='outdoor'){
 for(let i=0;i<32;i++){const x=(i*193+25)%900,y=(i*131+35)%560;if(g.map.routes.some(r=>r.some(p=>Math.hypot(p[0]-x,p[1]-y)<55)))continue;plant(c,x,y,.5+(i%3)*.22);}
 if(propsReady){prop(c,4,65,49,91);prop(c,4,566,480,106);prop(c,5,755,474,86);prop(c,6,852,473,75);prop(c,5,345,65,74);prop(c,5,90,220,78);prop(c,5,680,64,82);}else{zone(c,28,20,70,42,'接待帳篷','#a19f72');zone(c,525,445,96,44,'物資帳篷','#a19f72');zone(c,776,26,93,44,'休息區','#8aa17e');}
 }else{
 c.strokeStyle='#523b2a70';c.lineWidth=17;c.strokeRect(11,11,878,538);c.strokeStyle='#d8bd83';c.lineWidth=9;c.strokeRect(11,11,878,538);c.strokeStyle='#756449';c.lineWidth=2;c.strokeRect(16,16,868,528);
 for(let x=25;x<880;x+=75){fill(c,x,18,42,8,3,'#9ac2ac');fill(c,x,534,42,8,3,'#9ac2ac');c.strokeStyle='#5e6d4d';c.strokeRect(x,18,42,8);c.strokeRect(x,534,42,8)}
 if(propsReady){prop(c,3,78,57,108,86);prop(c,6,191,63,90,85);}else{zone(c,26,26,112,48,'入口服務台',p[1]);table(c,57,50);zone(c,152,24,100,68,'後勤',p[1]);table(c,179,50);}
 if(theme==='hall'||theme==='joint'||theme==='arena'||theme==='centennial'){if(propsReady)prop(c,7,320,58,115,94);else{zone(c,268,26,112,75,'兒主教室',p[1]);for(let i=0;i<3;i++)fill(c,280+i*28,58,19,18,4,['#cc986e','#be917e','#8bb2a6'][i]);}}
 for(const [x,y,r,a] of [[245,190,2,4],[452,42,2,4],[465,235,4,4],[202,490,2,5],[680,250,3,3],[770,452,2,5]]){if(propsReady)prop(c,0,x+30,y+20,75,75);else seats(c,x,y,r,a)}
 if(['festival','centennial'].includes(theme)){for(let i=0;i<17;i++){let x=25+i*53;c.fillStyle=i%2?'#e4be78':'#e4a38c';c.beginPath();c.moveTo(x,25);c.lineTo(x+13,25);c.lineTo(x+6,41);c.fill();}}
 if(theme==='arena'||theme==='centennial'){for(let i=0;i<7;i++){fill(c,45+i*18,277,13,17,2,'#667d7c');fill(c,45+i*18,300,13,17,2,'#667d7c');}}
 if(propsReady)prop(c,2,655,55,103,88);else{zone(c,598,20,118,56,'技術控台',p[1]);for(let i=0;i<3;i++){block(c,612+i*31,45,23,14,'#242d37','#10202c');fill(c,616+i*31,47,15,6,1,'#6eaba9')}}
 }
 if(propsReady)prop(c,1,827,57,135,105);else stage(c,772,18,theme);
 decorations(c,g);
 for(let i=0;i<g.map.routes.length;i++){
 const r=g.map.routes[i];c.save();c.lineJoin='round';c.lineCap='round';line(c,r);c.strokeStyle='#3f493a99';c.lineWidth=52;c.stroke();line(c,r);c.strokeStyle='#806345';c.lineWidth=45;c.stroke();line(c,r);c.strokeStyle='#e4c28c';c.lineWidth=40;c.stroke();line(c,r);c.strokeStyle='#f6ddb0';c.lineWidth=32;c.stroke();line(c,r);c.setLineDash([6,14]);c.strokeStyle='#99794e66';c.lineWidth=2;c.stroke();c.restore();
 }
 for(let i=0;i<g.map.routes.length;i++){
 const r=g.map.routes[i],p=r[0];const x=Math.max(21,Math.min(879,p[0])),y=Math.max(19,Math.min(541,p[1]));
 fill(c,x-16,y-14,32,28,8,'#e9ae64');txt(c,String(i+1),x,y,14,'#26323a');
 }
 const end=g.map.routes[0].at(-1);fill(c,836,end[1]-23,60,46,9,'#192b31');c.strokeStyle='#e9d49e';c.lineWidth=2;round(c,836,end[1]-23,60,46,9);c.stroke();txt(c,'安穩',865,end[1]-5,13,'#f8df9b');txt(c,'崇拜',865,end[1]+11,13,'#f8df9b');
 for(let x=18;x<900;x+=104){if(theme==='outdoor')plant(c,x,546,.8);}
}
function mini(c,x,y,u,lv,selected,fatigue,ts=0,action){
 c.save();const idx=UNITS.indexOf(u),bob=Math.sin(ts*.004+idx*2)*1.5;
 c.fillStyle='#382f2180';c.beginPath();c.ellipse(x+2,y+17,25,12,.1,0,Math.PI*2);c.fill();
 c.fillStyle='#544f34';c.beginPath();c.ellipse(x,y+12,25,13,0,0,Math.PI*2);c.fill();
 c.fillStyle=u.color;c.beginPath();c.ellipse(x,y+9,23,12,0,0,Math.PI*2);c.fill();c.strokeStyle=selected?'#fff3b8':'#684c32';c.lineWidth=selected?3:2;c.stroke();
 if(action){
  const d=action.tx<x?-1:1,k=Math.sin(Math.PI*action.life/action.max);
  const px=x+d*(29+8*k),py=y-15-15*k;
  c.save();c.lineCap='round';
  stroke(c,[[x+d*10,y-6],[px,py]],'#5b4230',11);
  stroke(c,[[x+d*10,y-6],[px,py]],u.color,7);dot(c,px,py,5,'#ffcf97');
  if(idx===0||idx===7){stroke(c,[[px,py],[px,py-28]],'#604735',3);line(c,[[px,py-27],[px+18*d,py-21+k*5],[px,py-13]]);c.fillStyle=u.color;c.fill()}
  else if(idx===1||idx===2){stroke(c,[[px,py],[px+d*5,py-14]],'#32332c',6);dot(c,px+d*5,py-14,7,'#47494a');txt(c,idx===1?'»':'♫',px,py-32,24,'#ffedab')}
  else if(idx===3){for(let i=-1;i<=1;i++)fill(c,px+i*7-3,py-15,5,10+i*4+k*9,2,u.color)}
  else if(idx===4){stroke(c,[[px,py],[px+d*7,py-24]],'#6d4330',2);dot(c,px+d*7,py-24,10,u.color)}
  else {fill(c,px-16,py-5,32,5,2,'#fff3cb');dot(c,px,py-10,7,u.color)}
  c.restore();
 }
 if(atlasReady){const sw=atlas.naturalWidth/4,sh=atlas.naturalHeight/2;c.drawImage(atlas,(idx%4)*sw,Math.floor(idx/4)*sh,sw,sh,x-31,y-48+bob,62,62);}
 else{c.fillStyle=u.color;c.beginPath();c.arc(x,y-9,11,0,6.283);c.fill();fill(c,x-14,y+1,28,15,5,u.color);txt(c,u.short,x,y+7,13,'#263c2b')}
 fill(c,x-17,y+13,34,13,5,'#38422c');txt(c,u.short+' '+lv,x,y+20,10,'#fff0be','center',900);
 if(fatigue>60){fill(c,x-18,y-51,36,4,2,'#4d4d30');fill(c,x-18,y-51,36*fatigue/100,4,2,'#d96f48')}
 c.restore()
}
export function drawMap(canvas,g,selectedSlot=-1,selectedUnit=null,ts=0){
 let ratio=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==900*ratio||canvas.height!==560*ratio){canvas.width=900*ratio;canvas.height=560*ratio}
 const c=canvas.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);
 // cache static terrain
 if(!g.bg||g.bgReady!==propsReady){g.bgReady=propsReady;g.bg=document.createElement('canvas');g.bg.width=900;g.bg.height=560;mapBase(g.bg.getContext('2d'),g)}
 c.drawImage(g.bg,0,0);
 if(g.state!=='paused'&&!g.finished())g.visualTime=ts;
 ts=reduceMotion.matches?0:g.visualTime||0;
 atmosphere(c,g,ts);
 const sel=g.units.find(t=>t.slot===selectedSlot),sinfo=sel?UNITS.find(u=>u.id===sel.type):selectedUnit;
 const point=g.map.slots[selectedSlot];
 if(sinfo&&point){c.fillStyle=sinfo.color+'20';c.strokeStyle=sinfo.color+'b0';c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();c.arc(...point,sinfo.range+(sel?sel.lv-1:0)*20,0,Math.PI*2);c.fill();c.stroke();c.setLineDash([]);}
 g.map.slots.forEach(([x,y],i)=>{
 const t=g.units.find(t=>t.slot===i);if(!t){
 c.fillStyle='#423b2666';c.beginPath();c.ellipse(x+2,y+8,23,16,0,0,6.283);c.fill();c.fillStyle=selectedSlot===i?'#ffdfa0':'#758450';c.strokeStyle=selectedSlot===i?'#fff9d3':'#f4d69a';c.lineWidth=selectedSlot===i?3:2;c.beginPath();c.ellipse(x,y,22,17,0,0,6.283);c.fill();c.stroke();txt(c,'+',x,y,23,selectedSlot===i?'#5f4b24':'#fff0c4');}
 else{const u=UNITS.find(u=>u.id===t.type);mini(c,x,y,u,t.lv,i===selectedSlot,t.fatigue,ts,reduceMotion.matches?null:g.effects.find(e=>e.kind==="line"&&e.slot===i))}
 });
 for(const e of g.enemies){
 const p=TYPES[e.type],r=e.type==='boss'?23:17;signal(c,e,ts,r);
 c.fillStyle='#152d34aa';c.beginPath();c.ellipse(e.x,e.y+9,r+2,8,0,0,6.283);c.fill();
 c.fillStyle=p.color;c.strokeStyle='#2c3038';c.lineWidth=2;c.beginPath();c.arc(e.x,e.y,r,0,6.283);c.fill();c.stroke();
 txt(c,p.icon,e.x,e.y, e.type==='boss'?21:17,'#26323c');fill(c,e.x-r,e.y-r-7,r*2,4,2,'#26353c');fill(c,e.x-r,e.y-r-7,r*2*Math.max(0,e.hp/e.maxHp),4,2,'#f5ebc8');
 }
 for(const e of g.effects){
 const alpha=e.life/e.max;c.save();c.globalAlpha=alpha;
 if(e.kind==='line'){if(!reduceMotion.matches)assist(c,e,alpha)}
 else if(e.kind==='bonus'||e.kind==='miss'){
 const x=Math.max(65,Math.min(835,e.x)),y=e.y-43-(1-alpha)*32;
 fill(c,x-47,y-15,94,30,8,e.kind==='bonus'?'#3b522c':'#8b3426');txt(c,e.kind==='bonus'?'加碼 +12':'秩序下降',x,y,17,'#ffe59d')
 }
 else if(e.kind==='resolve'){star(c,e.x,e.y,18*alpha,'#fff3c6');c.strokeStyle=e.color;c.lineWidth=3;c.beginPath();c.arc(e.x,e.y,10+(1-alpha)*22,0,6.283);c.stroke();for(let i=0;i<6;i++){let a=i*1.047,r=8+(1-alpha)*30;c.fillStyle='#f6df94';c.fillRect(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,3,3)}}
 else{c.strokeStyle=e.color;c.lineWidth=6;c.beginPath();c.arc(e.x,e.y,(1-alpha)*560,0,6.283);c.stroke()}
 c.restore();
 }
 if(g.boost>0){c.strokeStyle='#ffdc78';c.lineWidth=4;c.strokeRect(2,2,896,556)}
}

const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function stroke(c,pts,col,w){line(c,pts);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function star(c,x,y,r,col){
 c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();
 for(let k=0;k<8;k++){let a=k*Math.PI/4,d=k%2?r*.35:r;c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}
 c.fill();c.restore()
}
function decorations(c,g){
 const id=g.level.id,night=[8,11,22].includes(id),out=g.map.theme==='outdoor';
 c.save();
 // Sun shafts and pools of light under the clerestory.
 if(!out)for(let x=25;x<890;x+=150){
  let beam=c.createLinearGradient(x,20,x+35,230);
  beam.addColorStop(0,'#fff4ba88');beam.addColorStop(1,'#ffeeb000');
  line(c,[[x,26],[x+42,26],[x+195,224],[x+76,224]]);c.fillStyle=beam;c.fill();
 }
 if(night||id===12){c.fillStyle=id===12?'#24396060':'#10264c98';c.fillRect(0,0,900,560)}
 if(id>=5){
  for(let j=0;j<5;j++){
   const pts=[];
   for(let k=0;k<=12;k++){
    const x=180*j+15*k,y=4+Math.sin(k*Math.PI/12)*23;
    pts.push([x,y]);if(k%2===0)continue;
    if(night||id>20){let b=c.createRadialGradient(x,y,0,x,y,28);b.addColorStop(0,'#ffcd65bd');b.addColorStop(1,'#ffc45400');dot(c,x,y,28,b)}
    dot(c,x,y+4,5,['#ffe6a0','#ed8662','#97d6c1','#fff8dd'][(k+j+id)%4]);
   }
   stroke(c,pts,'#483b2c',2);
  }
 }
 if(id===8){
  for(let x of [356,543]){
   fill(c,x-6,483,12,28,2,'#734326');
   for(let j=0;j<3;j++){
    const d=37-j*7,y=492-j*22;
    line(c,[[x-d,y],[x,y-52],[x+d,y]]);c.fillStyle=['#174439','#25624a','#36755a'][j];c.fill();
    stroke(c,[[x-d+5,y-5],[x+3,y-10],[x+d-6,y-5]],'#ffd786',3);
    dot(c,x-9,y-15,4,'#ff7b58');dot(c,x+11,y-9,4,'#ffde84')
   }star(c,x,394,16,'#ffea8b')
  }
 }
 if(id===6||id===5||id===7||id===15){
  for(let i=0;i<32;i++){
   let x=20+i*28,y=535+rng(i)*14;
   dot(c,x,y,11,'#47613d');for(let j=0;j<5;j++)dot(c,x+6*Math.cos(j*1.257),y+6*Math.sin(j*1.257),5,id===6?'#f78d99':id===7?'#f4a542':'#fff6da');dot(c,x,y,4,'#f8cf57')
  }
 }
 if(id>=13&&id!==22){
  // Two small stands, each with individual faces and jackets.
  for(let i=0;i<(id>=17?36:18);i++){
   const x=30+(i%6)*17+(i>=18?744:0),y=250+Math.floor(i%18/6)*18;
   fill(c,x-8,y+3,16,13,5,'#604534');fill(c,x-7,y,14,11,5,['#ca6651','#569c93','#ecc46f','#6580a0'][i%4]);
   dot(c,x,y-3,7,'#543b32');dot(c,x,y-1,5,i%3?'#f2c397':'#d89c69')
  }
 }
 if(id>=21){fill(c,379,5,142,35,14,'#8d3e2d');c.strokeStyle='#ffdc85';c.lineWidth=2;c.stroke();txt(c,'✦ 100 週年 ✦',450,23,20,'#ffe3a3')}
 if(night)for(let [x,y] of [[817,54],[67,52],[660,49],[520,480]]){
  let b=c.createRadialGradient(x,y,0,x,y,140);b.addColorStop(0,'#ffdd8599');b.addColorStop(1,'#ffd47100');dot(c,x,y,140,b)
 }
 c.restore()
}
function atmosphere(c,g,t){
 const id=g.level.id,rain=id===12||id===22||g.enemies.some(e=>e.type==='weather');
 c.save();
 if(rain){
  for(let i=0;i<100;i++){
   let x=((rng(i)*960-t*.12)%960+960)%960-24,y=(rng(i+135)*610+t*.49)%610-24;
   stroke(c,[[x,y],[x-5,y+18]],'#c8ecff9c',2);
   if(i%9===0){c.beginPath();c.ellipse(x,y+20,8,3,0,0,6.29);c.stroke()}
  }
 }else for(let i=0;i<36;i++){
  let x=rng(i*4)*900+Math.sin(t*.001+i)*24,y=(rng(i*4+1)*580+t*(id===8?.031:.013))%580-10;
  if(id>=21||id===6||id===15){c.save();c.translate(x,y);c.rotate(t*.002+i);fill(c,-3,-6,6,11,2,['#ffe08a','#ee9886','#a6e5cc'][i%3]);c.restore()}
  else dot(c,x,y,id===8?3.5:2.2,id===8?'#fffdfaaf':'#fff7b99f')
 }
 if(g.state==='ready'||g.state==='between'){
  const rush=g.wavePreview().find(e=>e.rush);
  for(const [i,r] of g.map.routes.entries()){
   const [x,y]=r[0],a=Math.atan2(r[1][1]-y,r[1][0]-x);
   c.save();c.translate(x,y);c.rotate(a);
   for(let k=0;k<3;k++){let d=46+k*15+Math.sin(t*.004)*5;stroke(c,[[d,-8],[d+7,0],[d,8]],rush?.route===i?'#b23920':'#946532',4)}
   c.restore()
  }
 }
 c.restore()
}
function assist(c,e,a){
 const t=1-a,x=e.x+(e.tx-e.x)*t,y=e.y-16+(e.ty-e.y+16)*t-35*4*t*(1-t);
 c.globalAlpha=.94;c.lineCap='round';
 for(let i=1;i<5;i++){let p=Math.max(0,t-i*.06);dot(c,e.x+(e.tx-e.x)*p,e.y-16+(e.ty-e.y+16)*p-140*p*(1-p),6-i,e.color)}
 dot(c,x,y,12,'#30392f');dot(c,x,y,10,e.color);
 txt(c,UNITS.find(u=>u.id===e.unit).icon,x,y,15,'#263532');
 if(t>.66)star(c,e.tx,e.ty,16*Math.sin((t-.66)*9),'#fff4bd')
}
function signal(c,e,t,r){
 const x=e.x,y=e.y,w=Math.sin(t*.009+e.id);
 c.save();c.lineCap='round';
 if(e.type==='boss'||e.rush){dot(c,x,y,r+6+w*3,'#af372890');star(c,x,y-r-17,10,'#fff4ab')}
 if(e.type==='weather')for(let j=-1;j<=1;j++)stroke(c,[[x+j*10,y+19+w*3],[x+j*10-3,y+27+w*3]],'#b5eaff',3);
 if(e.type==='tech')for(let s of [-1,1])stroke(c,[[x+s*r,y-6],[x+s*(r+10),y-13-w*4],[x+s*(r+6),y-2],[x+s*(r+15),y-6]],'#ffe89b',3);
 if(e.type==='worship')txt(c,'♪',x+22,y-9+w*7,24,'#fffde6');
 if(e.type==='meal')for(let s of [-1,1])stroke(c,[[x+s*7,y-22],[x+s*10+w*5,y-29],[x+s*6,y-36]],'#fff8e7',3);
 if(e.type==='crowd'||e.type==='coordination')for(let s of [-1,1]){dot(c,x+s*r,y+3+w*3,8,'#643f30');dot(c,x+s*r,y+3+w*3,6,'#f8cf95')}
 if(e.type==='flow'||e.type==='kids'||e.type==='supply')star(c,x+18,y-13,7+w*3,'#fff6d6');
 c.restore()
}
