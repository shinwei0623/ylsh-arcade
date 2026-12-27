const Stage=(()=>{
const img={},loaded=Promise.all(['npc','props','bld'].map(k=>new Promise(r=>{const a=img[k]=new Image;a.onload=a.onerror=r;a.src='hd/'+k+'.png'})))
let atlas=null
const ready=Promise.all([loaded,fetch('hd/atlas.json').then(r=>r.json()).then(v=>atlas=v).catch(()=>{})])
let g
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function text(s,x,y,c='#fff2c6',size=14){g.font='900 '+size+'px system-ui';g.textAlign='center';g.fillStyle=c;g.fillText(s,x,y)}
function base(canvas){g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,canvas.width,canvas.height)}
function spr(key,x,y,h,type='props',frame=0){
 const a=img[type]
 if(!atlas||!a.naturalWidth)return text('♪',x,y)
 const p=type==='npc'?[frame*64,atlas.ppl.npc.indexOf(key)*84,64,84]:atlas[type].p[key]
 if(!p)return
 const w=h*p[2]/p[3];g.drawImage(a,...p,Math.round(x-w/2),Math.round(y-h),Math.round(w),h)
}
// Character coordinates share the 84-unit sprite baseline.
const ink='#301c3a',ivory='#fff4cb',skin='#ffcf9b'
function line(c,col,w,...points){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath()
 for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
 c.stroke()
}
function shape(c,col,...points){
 c.beginPath();for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
 c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()
}
function oval(c,x,y,w,h,col,border=ink){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()
 if(border){c.lineWidth=1.4;c.strokeStyle=border;c.stroke()}
}
function outfit(c,x,y,gear,t,dir='r',run=false,attack=0,size=1){
 const [w,h,b,s,u]=gear,C=Isles.colors,col=C[w],pulse=Math.sin(attack*Math.PI),swing=Math.sin(t*12)
 c.save();c.translate(x,y);c.scale(dir==='l'?-size:size,size);c.lineCap=c.lineJoin='round'
 for(const a of [-1,1]){
 const step=run?a*swing:0
 c.save();c.translate(a*(dir==='r'||dir==='l'?4:8)+step*7,-4-Math.max(0,step*5))
 oval(c,0,0,6,3.3,C[s]);line(c,ivory,1.5,-3,-1,1,-1);c.restore()
 }
 c.translate(0,run?-Math.abs(swing)*2:Math.sin(t*3)*.7)
 const tail=-21-b*1.6+(run?swing*3:0)
 shape(c,C[b],-7,-36,6,-30,9,-12,-9,-13,tail,-10,-15,-24)
 line(c,ink,2,tail+4,-14,-9,-17,6,-16)
 for(let i=0;i<=b;i++)line(c,ivory,1,-10-i*2,-20,-8-i*2,-23)
 line(c,ink,5,-14,-34,-20,-18);line(c,C[u],3,-14,-34,-20,-18)
 c.fillStyle=C[u];c.font='bold 15px serif';c.textAlign='center';c.fillText(['Ψ','▲','◆','◉','✦'][u],-13,-32)
 line(c,ink,6,-17,-58,-5,-56,14,-60);line(c,C[h],3,-17,-58,-5,-56,14,-60)
 if(h===1)shape(c,C[h],-14,-58,-17,-70,-10,-65,-7,-74,-3,-65,3,-69,0,-58)
 if(h===3)for(let j=0;j<8;j++){const a=j*Math.PI/4;line(c,C[h],3,-13,-59,-13+8*Math.cos(a),-59+8*Math.sin(a))}
 if(h===4)line(c,C[h],4,-14,-50,-15,-63,-6,-71,6,-71,14,-64,15,-52)
 oval(c,-13,-54,h===4?7:5,h===2?9:6,C[h])
 if(h===2||h===4)oval(c,14,-53,3,6,C[h])
 c.fillStyle=ink;c.font='bold 10px serif';c.fillText(['♪','♯','✧','●','♫'][h],-13,-51)
 const back=dir==='u'
 c.save();c.translate(back?-8:4,back?-30:-26);if(back)c.scale(.76,.76)
 const hand=(a,b)=>{if(!back)oval(c,a,b,3.6,3.1,skin)}
 if(w===0||w===3){
 c.rotate(w===0?-.39-.09*pulse:-.48-.35*pulse)
 if(w===0){oval(c,0,0,11,10,'#d47935');oval(c,9,0,8,8,col);oval(c,3,0,8,8,col,null);oval(c,5,0,4,4,ink)}
 else shape(c,col,-13,8,-5,-2,-10,-13,7,-6,16,-8,11,0,14,6,2,4,-6,12)
 line(c,ink,7,10,0,37,0);line(c,col,4,32,0,39,-1)
 for(let i=-1;i<=1;i++)line(c,ivory,.75,-5,i*1.6,36,i)
 for(let i=14;i<32;i+=4)line(c,col,1,i,-2,i,2)
 hand(22+3*pulse,2);hand(0,(w===0?Math.sin(attack*Math.PI*2):Math.sin(attack*Math.PI*6))*8-2)
 }else if(w===1){
 c.translate(7,-5-pulse*10);c.rotate(.28-pulse*.5)
 oval(c,10,6,11,8,'#c97927');oval(c,10,6,6,4,ink)
 line(c,ink,6,0,0,23,0);line(c,ivory,3,0,0,23,0)
 shape(c,'#ffb844',15,-2,33,-12,33,12,15,3);oval(c,33,0,4,12,'#9a4830');line(c,ivory,2,18,-1,30,-7)
 hand(9,8);hand(18,4)
 }else if(w===2){
 c.rotate(-.16+.17*pulse)
 for(let j=0;j<6;j++)line(c,j===Math.floor(attack*6)?'#fff':col,1.4,4+j*4,-11-j*2,4+j*4,11)
 line(c,ink,7,-3,-10,25,-24,23,11,0,12,-3,-10);line(c,col,4,-3,-10,25,-24,23,11,0,12,-3,-10)
 hand(4+15*pulse,-5);hand(19-12*pulse,5)
 }else{
 for(let j=-3;j<=3;j++){const X=15+j*5,Y=-27+Math.abs(j)*5-3*pulse
 line(c,ink,5,X,4,X,Y);line(c,col,3,X,3,X,Y+1);line(c,ivory,2,X,Y,X,Y+3)}
 shape(c,ink,-5,0,34,0,31,12,-8,12)
 for(let i=0;i<9;i++){const X=-4+i*4;line(c,attack>0&&Math.floor(attack*9)===i?col:ivory,3,X,2,X-1,10);if(i%4!==2)line(c,ink,2,X+2,1,X+2,5)}
 hand(4+6*pulse,2+4*Math.sin(attack*Math.PI*4));hand(24-5*pulse,2-4*Math.sin(attack*Math.PI*4))
 }
 c.restore();c.restore()
}
function doll(canvas,s,t){
 base(canvas);rect(0,0,160,162,'#111b34');for(let j=0;j<5;j++)rect(0,42+j*13,160,1,'#364667')
 spr('hero',64,156,150,'npc',Math.floor(t/650)%2)
 outfit(g,64,148,s.gear,t/1000,'d',false,Math.min(1,t%1600/650),1.78)
}
function impact(c,p){
 const k=1-p.t/p.T,w=p.weapon,r=7+k*37,col=Isles.colors[w]
 c.save();c.translate(p.x,p.y);c.globalAlpha=Math.min(1,(1-k)*2);c.lineCap='round'
 c.shadowBlur=6;c.shadowColor=col
 if(w===0)for(let i=-1;i<=1;i++){
 c.beginPath();c.arc(-18,i*6,r,-1,1);c.lineWidth=2;c.strokeStyle=i?col:ivory;c.stroke()
 }else if(w===1)for(let i=0;i<3;i++)oval(c,i*9,0,r*.45,r*(1-i*.2),'transparent',i===1?ivory:col)
 else if(w===2)for(let i=0;i<7;i++){
 c.save();c.rotate(i*Math.PI*2/7+k);line(c,col,2,0,r-7,0,r+7);line(c,ivory,2,-4,r,4,r);c.restore()
 }else if(w===3)for(let i=0;i<5;i++){
 c.rotate(1.257);line(c,col,4,0,0,7,r*.48,-3,r*.45,6,r);line(c,ivory,1,0,0,7,r*.48,-3,r*.45,6,r)
 }else for(let i=-4;i<=4;i++){
 const H=r*(1-.14*Math.abs(i));line(c,col,4,i*7,H*.5,i*7,-H);line(c,ivory,2,i*7,-H,i*7,-H+5)
 }
 c.restore()
}
return {doll,ready,outfit,impact}
})()
