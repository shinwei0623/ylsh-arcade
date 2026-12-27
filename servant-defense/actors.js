// Eight hand-keyed exposures per action. Bake each cast member into a 5-row atlas once.
const ink='#3b2726',skin='#ffcca0',paper='#fff3cf',gold='#ffbe44',hair='#49302b';
const colors=['#ef9031','#bd92c2','#338a83','#d65841','#ea8597','#e8a53c','#e58153','#8d985a'];
const bank=[];
const beats=[[0,1,2,2,1,0,-1,-1],[0,-2,1,5,8,7,4,1],[0,-3,-5,5,10,9,4,0],[0,1,3,6,8,7,4,2],[0,-2,1,5,8,8,5,2]];
// Poses are offsets of the two wrists relative to the shoulders.
const moves=[
 [[-17,12,17,10],[-16,10,38,-16],[-24,-8,32,-25],[-18,19,8,-20]],
 [[-13,12,22,11],[-27,-1,16,1],[-31,-23,20,0],[-7,17,22,18]],
 [[-5,15,25,1],[6,19,32,-6],[-12,-21,28,-14],[-16,13,14,14]],
 [[-20,-4,23,14],[-7,17,23,18],[-24,-22,25,-19],[-22,-14,23,-13]],
 [[-16,15,17,13],[-19,4,20,4],[-18,-8,21,-8],[-14,22,13,22]],
 [[-14,17,16,17],[-4,7,31,7],[-17,1,20,1],[-18,21,17,21]],
 [[-14,13,17,13],[-1,10,31,10],[-18,3,19,3],[-12,21,18,21]],
 [[-20,13,21,10],[-27,-2,17,-9],[-28,-12,28,-24],[-18,19,20,21]]
];
// Fifth row: point, cue, strum, cue headphones, wave, pass tray, serve, signal.
const handoffs=[[-14,2,40,-9],[-21,-14,29,3],[1,17,36,-12],[-18,-18,35,0],[-24,-8,28,-20],[3,3,38,3],[0,8,36,8],[-19,14,33,-19]];
colors.push('#35446a');
moves.push([[-13,10,15,9],[-15,8,28,-26],[-23,-19,24,-21],[-10,20,13,20]]);
handoffs.push([-16,10,33,-16]);
// Pastor: lift both hands, fold in prayer, raise the book, reach out, open arms.
const blessing=[[-28,-15,31,-17],[-4,-5,5,-5],[-23,-21,34,-6],[-8,12,40,10],[-36,-8,36,-8]];
function cel(c,i,s,f){
 c.save();c.translate(64,99);c.lineJoin=c.lineCap='round';
 const paint=(col,w=2.7)=>{c.fillStyle=col;c.fill();if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}};
 const oval=(x,y,a,b,col,w)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,6.284);paint(col,w)};
 const box=(x,y,w,h,r,col,b)=>{c.beginPath();c.roundRect(x,y,w,h,r);paint(col,b)};
 const path=(p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)c.lineTo(p[k],p[k+1])};
 const poly=(col,...p)=>{path(p);c.closePath();paint(col,2)};
 const line=(col,w,...p)=>{path(p);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const limb=(col,w,...p)=>{line(ink,w+5,...p);line(col,w,...p)};
 const tired=s===3,up=s===2,active=s===1||s===4,q=s>=5?[[0,1,4,7,8,8,5,2],[0,4,8,5,3,7,4,1],[0,2,7,8,6,4,2,0],[1,3,5,7,8,6,2,0],[0,6,8,5,2,5,8,2]][s-5][f]:beats[s][f],k=q/(up?10:8),color=colors[i],wave=[0,2,4,2,0,-2,-4,-2][f];
 const leap=up?Math.max(0,q)*[1.1,.6,1.35,.9,1.25,.65,.55,1.45,.8][i]:0;
 const run=i===7&&active,step=run?wave*2:active?Math.max(0,k)*6:up?k*5:0;
 const waist=tired?3+k*3:up?-Math.min(0,q):active?-k*2:-q*.7;
 const swing=active?Math.round(k*[4,2,4,3,-2,6,5,7,3][i]):tired?k*[3,-3,4,-4,2,3,5,6,3][i]:wave*.4;
 c.translate(0,-leap);
 for(let d of [-1,1]){
  let dx=d*(10+step),dy=run?Math.min(0,wave*d*2):up?-Math.max(0,k)*(d===1?4:1):0;
  limb('#634944',10,d*7,-21+waist,dx+waist*.7,-11+dy*.6,dx,dy-3);
  box(dx-6,dy-6,16,10,4,i===0||i===4?paper:'#87583d');line('#edc790',2,dx-3,dy+1,dx+7,dy+1)
 }
 c.translate(swing,waist-34);
 if(i===7)box(-24,-6,17,25,6,'#a76d3e');
 box(-15,-8,31,28,7,color);line('#723d3270',5,-11,15,11,15);
 poly(paper,-8,-8,8,-8,1,4);
 if(i===6)box(-12,2,25,19,3,paper);
 if([0,1,3,7].includes(i)){line(ink,1.8,-8,-5,0,9,9,-5);box(-4,8,9,7,1,paper,1)}
 let [l,b,r,h]=moves[i][0],target=s>=5?(i===8?blessing[s-5]:blessing[s-5].map((v,j)=>Math.round(v*.65+handoffs[i][j]*.35))):s===4?handoffs[i]:moves[i][s];
 [l,b,r,h]=[l,b,r,h].map((v,j)=>v+(target[j]-v)*k);
 if(!s){if(i===0)h-=8+wave*2;if(i===1)b+=wave;if(i===2)b-=wave*1.5;if(i===3)h+=wave;if(i===4)b+=wave*.6;if(i===5)b=h=15-q;if(i===6)l+=wave*.7;if(i===7)h+=wave*2}
 if(active&&i===2)b+=wave*1.7;
 if(active&&i===3){b+=wave;h-=wave}
 if(tired&&i===0)r+=wave;
 if(up&&[4,5,6].includes(i)){b+=wave*.7;h=b}
 const arm=(d,x,y)=>{let ex=(d*12+x)*.5+d*6,ey=y*.5+6;limb(color,9,d*11,0,ex,ey);limb(skin,7,ex,ey,x,y);oval(x,y,5,5,skin,2)};
 if(i===0||i===4||i===6)oval(-17,-16,15,15,hair);
 if(i===0){oval(-21,-34,10,11,hair);poly(gold,-26,-27,-20,-37,-11,-28)}
 c.save();c.translate(tired?k*3:wave*.3,-21+(tired?k*6:active?wave*.5:0));c.rotate((tired?.18*k:up?-.09*k:wave*.016)*(i%2?1:-1));
 oval(0,-3,21,21,hair);oval(2,1,19,17,skin);
 oval(-16,3,4,5,skin,1.8);
 poly(hair,-18,1,-18,-12,-11,-19,2,-23,16,-16,20,-7,9,-11,2,-5,-2,-7,-12,0,-10,-6);
 if(i===1||i===2||i===5)for(let j=0;j<3;j++)oval(-12+j*9,-17-j%2*3,8,6,hair,0);
 line('#805045',2.5,-13,-11,-7,-15,-4,-16);
 if(i===7){box(-19,-25,38,15,7,color);box(-3,-16,29,6,3,'#bac381')}
 if(i===6){poly('#faab66',-22,-6,-19,-20,-3,-26,13,-21,18,-15,1,-18,-13,-10);oval(-21,-10,6,5,'#ffd79f')}
 if(i===4)line('#ff999a',5,-18,-4,-15,-15,-6,-22,6,-23);
 if(i===3){line(ink,6,-20,-4,-17,-16,-8,-24,4,-25,15,-19,21,-4);box(-23,-7,10,17,4,'#605976');box(19,-6,6,13,3,'#605976')}
 for(let x of [-5,12]){
  oval(x,7,4,2,'#f5927c',0);
  if(s===6||s===9||tired||(!s&&f===6)||up&&f>=3||i===2&&active)line(ink,2.5,x-3,2,x,tired?3:0,x+3,2);
  else{oval(x,1,2.5,4,ink,0);oval(x+1,0,.9,1,'white',0)}
  if(i===8||i===1||i===5){c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.arc(x,2,7,0,6.29);c.stroke();line(ink,2,2,2,5,2)}
 }
 if(tired)oval(5,10,2,1.6,ink,0);else if(active||up)oval(4,9,4,2+Math.abs(wave)*.5,'#b44a46',1.5);else line(ink,1.8,1,8,4,10,7,8);
 c.restore();
 arm(1,r,h);
 if(i===8){
 line('#f6cf65',4,-11,-7,-10,18);line('#f6cf65',4,11,-7,10,18);
 box(l-10,b-15,22,25,3,'#673638');line(gold,3,l+1,b-11,l+1,b+4);line(gold,3,l-4,b-6,l+6,b-6);
 if(active)for(let d=-1;d<=1;d++)line(gold,2,r+d*6,h-7,r+d*10,h-13-wave*.5)
 }
 if(i===0){box(l-10,b-13,18,24,3,'#96502e');box(l-8,b-10,14,18,1,paper,0);line(ink,2,l-4,b-12,l+3,b-12);if(active||up){line(ink,3,r,h,r,h-21);poly('#f35e37',r,h-21,r+13,h-17+wave*.4,r,h-10)}}
 if(i===1||i===7){box(r-4,h-11,8,16,3,'#565260');if(i===1)oval(r,h-12,6,6,'#8c8386');else{line(ink,3,r+2,h-10,r+5,h-21);box(r-2,h-8,5,4,1,'#bcec81',0)}if(i===1)box(l-10,b-13,18,21,2,'#733e35')}
 if(i===2){limb('#ba7240',6,-5,11,r+8,h-7);oval(-5,12,16,13,'#e69845');oval(1,10,6,6,'#533327');line(paper,1,-9,15,r+7,h-6)}
 if(i===3){box(-18,12,49,15,3,'#464c55');for(let j=0;j<6;j++){line('#1d242d',2,-13+j*8,15,-13+j*8,23);box(-15+j*8,16+(j+f)%5,5,3,1,j%2?gold:'#8fd7dd',0)}}
 if(i===4){let y=(b+h)/2;box(-17,y-9,36,21,2,paper);line('#995b3a',2,1,y-8,1,y+10);oval(10,y,6,5,'#a5c3ab',1);oval(-8,y,5,5,gold,0)}
 if(i===5||i===6){const x=(l+r)/2,y=(b+h)/2;
 if(i===5){for(let j=-1;j<2;j++)box(x+j*10-4,y-11,8,11,2,'#a3484a');box(x-20,y-2,40,6,3,'#eac571')}
 else{oval(x,y-7,16,10,'#faf1d9');box(x-19,y-8,38,14,6,'#b86c35');line(paper,2,x-16,y-4,x+16,y-4);for(let j=0;j<3;j++)line('#fff6d9',2,x-9+j*9,y-19,x-11+j*9+wave,y-24,x-8+j*9,y-28)}}
 arm(-1,l,b);oval(r,h,4.8,4.8,skin,1.7);
 if(tired){let y=-33+f*3;poly('#72d6f7',26,y,22,y+7,26,y+10,30,y+7)}
 if(up)for(let d of [-1,1]){let x=d*(27+f*2),y=-f*5+wave*d;poly('#ffdd60',x,y-9,x+3,y-3,x+8,y,x+3,y+2,x,y+8,x-3,y+2,x-8,y,x-3,y-3)}
 c.restore()
}
export function sheet(i){
 if(!bank[i]){const a=document.createElement('canvas');a.width=1024;a.height=1280;
 const c=a.getContext('2d');for(let s=0;s<10;s++)for(let f=0;f<8;f++){c.save();c.translate(f*128,s*128+12);cel(c,i,s,f);c.restore()}bank[i]=a}
 return bank[i]
}
export function actor(c,i,s,f,x,y,size){c.drawImage(sheet(i),128*(f%8),128*s,128,128,x-size/2,y-size*0.9,size,size)}
