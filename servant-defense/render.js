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
function mini(c,x,y,u,lv,selected,fatigue,ts=0){
 c.save();const idx=UNITS.indexOf(u),bob=Math.sin(ts*.004+idx*2)*1.5;
 c.fillStyle='#382f2180';c.beginPath();c.ellipse(x+2,y+17,25,12,.1,0,Math.PI*2);c.fill();
 c.fillStyle='#544f34';c.beginPath();c.ellipse(x,y+12,25,13,0,0,Math.PI*2);c.fill();
 c.fillStyle=u.color;c.beginPath();c.ellipse(x,y+9,23,12,0,0,Math.PI*2);c.fill();c.strokeStyle=selected?'#fff3b8':'#684c32';c.lineWidth=selected?3:2;c.stroke();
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
 const sel=g.units.find(t=>t.slot===selectedSlot),sinfo=sel?UNITS.find(u=>u.id===sel.type):selectedUnit;
 const point=g.map.slots[selectedSlot];
 if(sinfo&&point){c.fillStyle=sinfo.color+'20';c.strokeStyle=sinfo.color+'b0';c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();c.arc(...point,sinfo.range+(sel?sel.lv-1:0)*20,0,Math.PI*2);c.fill();c.stroke();c.setLineDash([]);}
 g.map.slots.forEach(([x,y],i)=>{
 const t=g.units.find(t=>t.slot===i);if(!t){
 c.fillStyle='#423b2666';c.beginPath();c.ellipse(x+2,y+8,23,16,0,0,6.283);c.fill();c.fillStyle=selectedSlot===i?'#ffdfa0':'#758450';c.strokeStyle=selectedSlot===i?'#fff9d3':'#f4d69a';c.lineWidth=selectedSlot===i?3:2;c.beginPath();c.ellipse(x,y,22,17,0,0,6.283);c.fill();c.stroke();txt(c,'+',x,y,23,selectedSlot===i?'#5f4b24':'#fff0c4');}
 else{const u=UNITS.find(u=>u.id===t.type);mini(c,x,y,u,t.lv,i===selectedSlot,t.fatigue,ts)}
 });
 for(const e of g.enemies){
 const p=TYPES[e.type],r=e.type==='boss'?19:14;
 c.fillStyle='#152d34aa';c.beginPath();c.ellipse(e.x,e.y+9,r+2,8,0,0,6.283);c.fill();
 c.fillStyle=p.color;c.strokeStyle='#2c3038';c.lineWidth=2;c.beginPath();c.arc(e.x,e.y,r,0,6.283);c.fill();c.stroke();
 txt(c,p.icon,e.x,e.y, e.type==='boss'?21:17,'#26323c');fill(c,e.x-r,e.y-r-7,r*2,4,2,'#26353c');fill(c,e.x-r,e.y-r-7,r*2*Math.max(0,e.hp/e.maxHp),4,2,'#f5ebc8');
 }
 for(const e of g.effects){
 const alpha=e.life/e.max;c.save();c.globalAlpha=alpha;
 if(e.kind==='line'){c.strokeStyle=e.color;c.lineWidth=4;c.beginPath();c.moveTo(e.x,e.y-14);let mx=(e.x+e.tx)/2,my=(e.y+e.ty)/2-20;c.quadraticCurveTo(mx,my,e.tx,e.ty);c.stroke();c.fillStyle='#fff1c1';c.beginPath();c.arc(e.tx,e.ty,5,0,6.283);c.fill()}
 else if(e.kind==='resolve'){txt(c,'+資源',e.x,e.y-20*(1-alpha),15,'#fff1b0');c.strokeStyle=e.color;c.lineWidth=3;c.beginPath();c.arc(e.x,e.y,10+(1-alpha)*22,0,6.283);c.stroke();for(let i=0;i<6;i++){let a=i*1.047,r=8+(1-alpha)*30;c.fillStyle='#f6df94';c.fillRect(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,3,3)}}
 else{c.strokeStyle=e.color;c.lineWidth=6;c.beginPath();c.arc(e.x,e.y,(1-alpha)*560,0,6.283);c.stroke()}
 c.restore();
 }
 if(g.boost>0){c.strokeStyle='#ffdc78';c.lineWidth=4;c.strokeRect(2,2,896,556)}
}
