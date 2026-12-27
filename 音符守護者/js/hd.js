'use strict';
/* 精緻地圖：點陣立牌 + 立體場景 + 即時光影。只負責畫面；地圖、劇情、碰撞仍由 story.js 決定。
   貼圖在 hd/，座標表在 hd/atlas.json。1 格 = 45 像素，32 像素 = 1 單位。 */
const HD=(()=>{
const PXT=45,K=PXT/32,PAD=7,H={ok:0,fail:0,ready:null};
let T3,R,cv3,scene,cam,atlas,tx={},mats=[],quality=1,W3=0,H3=0;
const cut={value:null},time={value:0};
const TILE={',':'snow','.':'grass','=':'cobble','p':'plaza','w':'wood','b':'bridge','s':'marble','k':'metal','*':'star','~':'water','i':'ice','r':'carpet','W':'rock','#':'rock'};
const SOFT={',':1,'.':1,'=':1,'~':1,'i':1};
const tdat={};
/* ---------- 載入 ---------- */
const img=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u});
H.load=function(){if(H.ready)return H.ready;return H.ready=(async()=>{try{
 const t=document.createElement('canvas');if(!t.getContext('webgl2'))throw 0;
 await new Promise((r,x)=>{const s=document.createElement('script');s.src='js/three.min.js';s.onload=r;s.onerror=x;document.head.append(s)});T3=window.THREE;
 atlas=await(await fetch('hd/atlas.json')).json();
 const list=['bld.png','bld_n.jpg','bld_e.png','props.png','props_n.png','props_e.png','npc.png','npc_n.png','walk.png','walk_n.png','golem.png','golem_n.png','fringe.png','dome.png','dome_n.png','back.png','t_rf_n.png','t_rs_n.png','t_wst.png','t_wst_n.png','t_wrm.png','t_wrm_n.png','t_rock.png','t_rock_n.jpg','t_snow.png','t_snow_n.jpg','t_grass.png','t_grass_n.jpg',...'rbgps'.split('').flatMap(c=>['t_rf'+c+'.png','t_rs'+c+'.png'])];
 const cnv=(i)=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,i.width,i.height)};
 await Promise.all([...list.map(async n=>{tx[n.replace(/\..*/,'')]=await img('hd/'+n)}),...[...new Set(Object.values(TILE))].map(async n=>{const[a,b]=await Promise.all([img('hd/t_'+n+'.png'),img('hd/t_'+n+'_n.jpg')]);tdat[n]=[new Uint32Array(cnv(a).data.buffer),new Uint32Array(cnv(b).data.buffer)]}),img('hd/t_noise.png').then(i=>{const d=cnv(i).data,o=new Uint8Array(512*512);for(let k=0;k<o.length;k++)o[k]=d[k*4];tdat.noise=o})]);
 init();H.ok=1}catch(e){console.warn('HD off',e);H.fail=1}return H.ok})()};
const tcache={};
function tex(n,srgb,rep){const k=n+(srgb?'s':'')+(rep?'r':'');if(tcache[k])return tcache[k];const t=new T3.Texture(tx[n]);t.magFilter=T3.NearestFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;t.colorSpace=srgb?T3.SRGBColorSpace:T3.NoColorSpace;t.needsUpdate=true;return tcache[k]=t}
/* 擋在主角前面的東西，會在主角周圍打出一個網點狀的洞 */
function seeThrough(m){m.onBeforeCompile=s=>{s.uniforms.cut=cut;s.fragmentShader='uniform vec4 cut;\n'+s.fragmentShader.replace('void main() {',`void main() {
 {float vz=1./gl_FragCoord.w,d=distance(gl_FragCoord.xy,cut.xy)/cut.w;if(vz<cut.z&&d<1.){vec2 q=mod(floor(gl_FragCoord.xy/2.),2.);float b=(q.x*2.+q.y*3.-4.*q.x*q.y+.5)/4.;if(b>d*d*1.25-.12)discard;}}`)};m.customProgramCacheKey=()=>'cut';return m}
const mcache={};
function mat(k,o){if(mcache[k])return mcache[k];const m=new T3.MeshLambertMaterial(o);if(o.normalMap)m.normalScale.set(.9,.9);return mcache[k]=seeThrough(m)}
const aMat=(n,em=1,cutout=1)=>mat('a'+n,{map:tex(n,1),normalMap:tex(n+'_n'),...(cutout?{alphaTest:.5,side:T3.DoubleSide}:{}),...(tx[n+'_e']?{emissive:0xffffff,emissiveMap:tex(n+'_e',1),emissiveIntensity:em}:{})});
/* ---------- 初始化 ---------- */
let hemi,sun,pool=[],rt={},qs,qm,Q,PS={},snow,actors=new Map(),cur=null,built=new Map(),shadowT,glT,halos=[],sky,dep={},actG,wetU;
function init(){
 cv3=document.createElement('canvas');cv3.id='gl';cv3.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none';$('stage').insertBefore(cv3,$('cv'));$('cv').style.position='relative';
 R=new T3.WebGLRenderer({canvas:cv3,antialias:false,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;R.toneMapping=T3.NoToneMapping;R.outputColorSpace=T3.LinearSRGBColorSpace;
 cv3.addEventListener('webglcontextlost',e=>{e.preventDefault();H.ok=0;H.fail=1;H.show(false)});
 scene=new T3.Scene();scene.fog=new T3.Fog(0x1b2a5e,26,60);cam=new T3.PerspectiveCamera(20,1,4,170);cut.value=new T3.Vector4(0,0,0,1);
 hemi=new T3.HemisphereLight(0xffffff,0xffffff,1);sun=new T3.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const c=sun.shadow.camera;c.left=-20;c.right=20;c.top=17;c.bottom=-17;c.near=2;c.far=60}sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;sun.shadow.radius=2;scene.add(hemi,sun,sun.target);
 for(let i=0;i<4;i++){const l=new T3.PointLight(0xff9440,0,9.5,1.6);scene.add(l);pool.push({l,k:0,src:null})}
 {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);glT=new T3.CanvasTexture(c)}
 shadowT=new T3.MeshBasicMaterial({map:glT,color:0x0a0d2a,transparent:true,opacity:.5,depthWrite:false});
 actG=new T3.Group();scene.add(actG);
 // 夜空
 sky=new T3.Mesh(new T3.PlaneGeometry(260,120),new T3.ShaderMaterial({depthWrite:false,uniforms:{t:time,a:{value:new T3.Color()},b:{value:new T3.Color()},s:{value:1}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t,s;uniform vec3 a,b;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){float y=clamp((v.y+40.)/80.,0.,1.);vec3 c=mix(a,b,y);vec2 q=v*2.4,g=floor(q);vec2 f=abs(fract(q)-.5);c+=s*step(.978,h(g))*step(max(f.x,f.y),.18+.1*h(g+9.))*(.35+.65*h(g+3.))*(.7+.3*sin(t*1.5+h(g)*40.))*vec3(.85,.92,1.);gl_FragColor=vec4(c,1.);}'}));sky.renderOrder=-9;scene.add(sky);
 // 雪
 const N=700,p=new Float32Array(N*3),sd=new Float32Array(N);for(let i=0;i<N;i++){p[i*3]=(Math.random()-.5)*34;p[i*3+1]=Math.random()*15;p[i*3+2]=-18+Math.random()*32;sd[i]=Math.random()}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('s',new T3.BufferAttribute(sd,1));
 snow=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:time,p:{value:1},o:{value:new T3.Vector2()},c:{value:new T3.Color(.88,.93,1)}},vertexShader:'attribute float s;uniform float t,p;uniform vec2 o;varying float a;void main(){vec3 q=position;q.y=mod(q.y-t*(.7+s*.9),15.);q.x+=sin(t*.6+s*40.)*.7;q.x=mod(q.x-o.x+17.,34.)-17.;q.z=mod(q.z-o.y+18.,32.)-18.;q.xz+=o;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.5,p*(1.2+s*1.8)/-m.z);a=.4+.5*s;}',fragmentShader:'uniform vec3 c;varying float a;void main(){vec2 d=abs(gl_PointCoord-.5);if(d.x+d.y>.62)discard;gl_FragColor=vec4(c,a);}'}));snow.frustumCulled=false;scene.add(snow);
 // 後製
 Q=new T3.OrthographicCamera(-1,1,1,-1,0,1);qs=new T3.Scene();qm=new T3.Mesh(new T3.PlaneGeometry(2,2));qs.add(qm);
 const P=(u,f)=>new T3.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false}),V=v=>({value:v}),mk=(o={})=>new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType,depthBuffer:false,...o});
 rt={A:mk({depthBuffer:true}),B1:mk(),B2:mk(),C1:mk(),C2:mk(),D1:mk(),D2:mk()};rt.A.depthTexture=new T3.DepthTexture(4,4);
 PS.br=P({s:V(null)},'uniform sampler2D s;void main(){vec3 c=texture2D(s,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,1.9,l)+c*max(0.,c.r-c.b-.45)*.22,1.);}');
 PS.bl=P({s:V(null),d:V(new T3.Vector2())},'uniform sampler2D s;uniform vec2 d;void main(){vec4 c=texture2D(s,v)*.2270;c+=(texture2D(s,v+d*1.385)+texture2D(s,v-d*1.385))*.3162;c+=(texture2D(s,v+d*3.231)+texture2D(s,v-d*3.231))*.0703;gl_FragColor=c;}');
 PS.cp=P({s:V(null)},'uniform sampler2D s;void main(){gl_FragColor=texture2D(s,v);}');
 PS.fin=P({s:V(null),z:V(null),b:V(null),c:V(null),d:V(null),l:V(1),f:V(20),w:V(1),e:V(1.3),k:V(1)},`uniform sampler2D s,z,b,c,d;uniform float l,f,w,e,k;float dep(vec2 u){float q=texture2D(z,u).r*2.-1.;return 1360./(174.-q*166.);}
 void main(){vec3 o=texture2D(s,v).rgb;float x=dep(v),m=smoothstep(2.4,11.,abs(x-f)*(x<f?.85:.62))+smoothstep(.42,.66,abs(v.y-.48))*.35;m=clamp(m*k*l,0.,1.);o=mix(o,texture2D(d,v).rgb,m);o+=(texture2D(b,v).rgb*.42+texture2D(c,v).rgb*.5)*l;
 o*=e;o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);float y=dot(o,vec3(.3,.59,.11));o=mix(vec3(y),o,min(1.16,.08+w*1.0));o+=vec3(-.012,-.004,.03)*(1.-y);o=pow(clamp(o,0.,1.),vec3(1./2.2));vec2 g=v-.5;o*=1.-dot(g,g)*.6;gl_FragColor=vec4(o,1.);}`);
 dep.p=new Map();size();
}
const depM=m=>{let d=dep.p.get(m);if(!d){d=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,map:m.map,alphaTest:.5,side:T3.DoubleSide});dep.p.set(m,d)}return d};
/* ---------- 地面烘焙 ---------- */
function ground(M){
 const gw=(M.w+PAD*2)*PXT,gh=(M.h+PAD*2)*PXT,at=(i,j)=>{i=clamp(i,0,M.w-1);j=clamp(j,0,M.h-1);return M.open&&M.open(i,j)?'b':M.g[j][i]},out=M.void&&!M.trees;
 const C=new Uint32Array(gw*gh),N=new Uint32Array(gw*gh),kd=new Uint8Array(gw*gh),nz=tdat.noise,ks=Object.keys(TILE),id={};ks.forEach((k,i)=>id[k]=i+1);
 const row=new Array(M.w+PAD*2+2),src=ks.map(k=>tdat[TILE[k]]);
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
  const i=(x/PXT|0)-PAD,j=(y/PXT|0)-PAD;let k;if(out&&(i<0||j<0||i>=M.w||j>=M.h))k=' ';else k=at(i,j);
  if(SOFT[k]){const a=nz[((y>>1)&511)*512+((x>>1)&511)]-128,b=nz[((y*3>>2)+171&511)*512+((x*3>>2)+93&511)]-128;const e=at(Math.floor((x+a*.24)/PXT)-PAD,Math.floor((y+b*.24)/PXT)-PAD);if(SOFT[e])k=e;
   if(k==='='&&nz[(y+77&511)*512+(x+200&511)]>194)k=M.base}
  if(k==='W')continue;const q=id[k];if(!q)continue;const p=y*gw+x;kd[p]=q;const s=src[q-1],o=(y&511)*512+(x&511);C[p]=s[0][o];N[p]=s[1][o]}
 // 邊緣：雪與草壓在石板上，留一道陰影；水岸有厚度
 const hi=id[M.base],dark=(p,f)=>{const v=C[p];C[p]=0xff000000|((v>>16&255)*f<<16)|((v>>8&255)*f<<8)|(v&255)*f},top={[id[',']]:1,[id['.']]:1};
 for(let y=3;y<gh-1;y++)for(let x=1;x<gw-1;x++){const p=y*gw+x,k=kd[p];if(!k)continue;if(top[k]){const d=kd[p+gw];if(d&&d!==k&&d!==id.b)dark(p,.78)}else{const u=kd[p-gw],u2=kd[p-gw*3];if(k===id['~']){if(u!==k&&u)dark(p,.35);else if(u2!==k)dark(p,.5);else if(kd[p-1]!==k||kd[p+1]!==k)dark(p,.6)}else if(top[u])dark(p,.5);else if(top[u2])dark(p,.68)}
  if(k===id.r){const e=[p-1,p+1,p-gw,p+gw].some(q=>kd[q]!==k),e2=[p-4,p+4].some(q=>kd[q]!==k);if(e2)C[p]=e?0xff244a7a:0xff4ab8f0}}
 const T=(d,s)=>{const t=new T3.DataTexture(new Uint8Array(d.buffer),gw,gh,T3.RGBAFormat);t.flipY=false;t.magFilter=T3.NearestFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.colorSpace=s?T3.SRGBColorSpace:T3.NoColorSpace;t.needsUpdate=true;return t};
 const m=new T3.MeshLambertMaterial({map:T(C,1),normalMap:T(N),alphaTest:.5});m.normalScale.set(1,-1);
 const w=gw/32,h=gh/32,g=new T3.PlaneGeometry(w,h);g.rotateX(-Math.PI/2);{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i))}
 const q=new T3.Mesh(g,m);q.position.set(M.w*K/2,0,M.h*K/2);q.receiveShadow=true;return q}
/* ---------- 建築 ---------- */
const rect=(a,n)=>{const[x,y,w,h]=atlas[a].p[n],[sw,sh]=atlas[a].s;return[x/sw,1-(y+h)/sh,w/sw,h/sh,w/32,h/32]};
function card(a,n,W,Hh,anchor=1){const r=rect(a,n),g=new T3.PlaneGeometry(W||r[4],Hh||r[5]);if(anchor)g.translate(0,(Hh||r[5])/2,0);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,r[0]+u.getX(i)*r[2],r[1]+u.getY(i)*r[3]);return g}
function mesh(g,m,x,y,z,p,sh=3){const q=new T3.Mesh(g,m);q.position.set(x,y,z);q.castShadow=!!(sh&1);q.receiveShadow=!!(sh&2);if(m.alphaTest&&(sh&1))q.customDepthMaterial=depM(m);p.add(q);return q}
const flat=c=>mat('c'+c,{color:c});
function strip(len,off){const g=new T3.PlaneGeometry(len,28/32),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,off+u.getX(i)*len/16);return g}
function house(G,o){const{w,d,wall,side,h,gb,roof,sn,x,z}=o,fm=aMat('bld',.85),r=rect('bld',wall),fh=h+gb,P0=new T3.Group();P0.position.set(x,0,z);G.add(P0);
 {const s=new T3.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(0,fh);s.lineTo(-w/2,h);const g=new T3.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,r[0]+(p.getX(i)+w/2)/w*r[2],r[1]+p.getY(i)/fh*r[3]);mesh(g,fm,0,0,0,P0);const b=mesh(g,flat(0x4a4058),0,0,-d,P0,1)}
 for(const s of[-1,1]){const q=mesh(card('bld',side,d,h),fm,s*w/2,0,-d/2,P0);q.rotation.y=s*Math.PI/2}
 const an=Math.atan2(gb,w/2),ov=.45,L=Math.hypot(gb,w/2)+ov,rm=mat('roof'+roof+sn,{map:tex('t_r'+(sn?'s':'f')+roof,1,1),normalMap:tex('t_r'+(sn?'s':'f')+'_n',0,1)}),fr=mat('fringe',{map:tex('fringe',1,1),alphaTest:.5,side:T3.DoubleSide}),cap=flat(sn?0xe9f0fb:0x6a4a44),und=flat(0x3b2226);
 for(const s of[-1,1]){const P=new T3.Group();P.position.set(0,fh,-d/2);P.rotation.z=-s*an;P0.add(P);mesh(new T3.BoxGeometry(L,.14,d+ov*2),und,s*L/2,.02,0,P);
  const rg=new T3.PlaneGeometry(d+ov*2+.1,L);rg.rotateX(-Math.PI/2);rg.rotateY(s*Math.PI/2);{const u=rg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(d+1)/8+x*.13,u.getY(i)*L/8+z*.1)}mesh(rg,rm,s*L/2,sn?.24:.12,0,P);mesh(new T3.BoxGeometry(L+.05,sn?.2:.12,.12),cap,s*L/2,sn?.14:.06,d/2+ov,P,1);
  if(sn){const g=strip(L,s*.3+x*.07),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0)p.setXY(i,p.getX(i)+Math.sin(s*an)*.875,.4375-.875*Math.cos(an));mesh(g,fr,s*L/2,-.17,d/2+ov+.07,P,0)}}
 if(o.ch){mesh(new T3.BoxGeometry(.7,1.5,.7),flat(0x8d7468),w*.24,h+gb*.72,-d*.6,P0);mesh(new T3.BoxGeometry(.86,.24,.86),flat(sn?0xe9f0fb:0x5a4a58),w*.24,h+gb*.72+.82,-d*.6,P0,1);cur.smoke.push([x+w*.24,h+gb*.72+1.1,z-d*.6])}return P0}
function church(G,x,z,w,sn){const q=sn?'':'g',d=5.4;house(G,{x,z,w,d,wall:'cf'+q,side:'cs'+q,h:5*w/7.6,gb:3.1*w/7.6,roof:'b',sn});
 const h=290/32*.94,bx=x-w/2+.2,bz=z-1.3,m=aMat('bld');for(const[a,dx,dz]of[[0,0,1.4],[Math.PI/2,1.4,0],[-Math.PI/2,-1.4,0]]){const c=mesh(card('bld','tf'+q,2.8,h),m,bx+dx,0,bz-1.4+dz,G);c.rotation.y=a}
 mesh(new T3.BoxGeometry(3.2,.3,3.2),flat(sn?0xe9f0fb:0xb8aeb6),bx,h+.1,bz-1.4,G);const pr=[[1.65,0],[1.7,.25],[1.25,.6],[1.1,.8],[1.5,1.25],[1.66,1.8],[1.45,2.4],[.9,2.95],[.48,3.4],[.32,4],[.4,4.2],[.2,4.5],[.05,5.2]].map(p=>new T3.Vector2(p[0],p[1])),g=new T3.LatheGeometry(pr,12),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*1.4);mesh(g,mat('dome',{map:tex('dome',1,1),normalMap:tex('dome_n',0,1)}),bx,h+.2,bz-1.4,G);const gm=flat(0xf0c860);mesh(new T3.BoxGeometry(.09,1,.09),gm,bx,h+5.8,bz-1.4,G);mesh(new T3.BoxGeometry(.5,.09,.09),gm,bx,h+6,bz-1.4,G)}
const LOOK={t1:['stu','p'],t2:['tim','b'],t3:['alb','g'],t4:['alp','r'],o1:['alp','r'],o2:['tim','b'],o3:['alb','g'],o4:['alp','p'],t2h:[['brk','stug'],['b','r','g']],t3h:[['stu','tim'],['p','b','s']],t4h:[['timg','alpg'],['r','r','p']],t5h:[['stug','stug'],['g','p','b']],t6h:[['cot','cot'],['s','p','r']]};
const HT={alp:[100,58],tim:[104,60],alb:[96,56],stu:[128,34],brk:[128,30],cot:[76,60]};
function buildings(M,G,sn){for(const b of M.blds||[]){const x=b.x*K,z=b.y*K,w=b.w*K,d=(b.d||2)*K+.9;
 if(b.k==='church'||b.k==='hall'&&(M.id==='t4'||M.id==='t6')){church(G,x,z,w,sn);cur.lights.push([x,2.6,z+1.4,0xffa850,1.1]);continue}
 if(b.k==='hall'){house(G,{x,z,w:270/32,d:4.4,wall:'hall'+(sn?'':'g'),side:sn?'stus':'stusg',h:140/32,gb:56/32,roof:M.id==='t2'?'g':M.id==='t3'?'s':'r',sn});cur.lights.push([x,2.4,z+1.3,0xffa850,1.1]);continue}
 if(M.id==='fut'){const h=b.k==='sp'?15:6+(b.w*7+b.x)%5;mesh(new T3.BoxGeometry(w,h,d),flat(0x2a2a5c),x,h/2,z-d/2,G);mesh(card('bld','fut',w,h),aMat('bld'),x,0,z+.02,G,2);if(b.k==='sp')cur.lights.push([x,2,z+1,0x8a9aff,1.2]);continue}
 if(b.k==='school'){house(G,{x,z,w:w+.2,d,wall:'tim',side:'tims',h:3.5,gb:2,roof:'r',sn,ch:0});const T=new T3.Group();T.position.set(x,5.3,z-1.2);G.add(T);mesh(new T3.BoxGeometry(1.2,1.6,1.2),flat(0xd8b088),0,.5,0,T);mesh(new T3.BoxGeometry(.6,.8,.1),flat(0x2a1a2a),0,.6,.6,T,0);const c=mesh(new T3.ConeGeometry(1.15,1.3,4),flat(0xe9f0fb),0,1.95,0,T);c.rotation.y=Math.PI/4;const bl=mesh(card('props','bell'),aMat('props'),0,.15,.68,T,0);bl.scale.setScalar(.7);cur.lights.push([x,2.2,z+1.2,0xffa850,.9]);continue}
 let s=LOOK[b.k];if(!s){const q=LOOK[M.id+'h']||LOOK.t3h,n=+b.k.slice(1)||0;s=[q[0][n%2],q[1][(n*2+1)%3]]}const base=s[0].replace(/g$/,''),[h,gb]=HT[base],a=s[0],side=(base==='alb'?'alps':base+'s')+(a.endsWith('g')&&a!==base?'g':'');
 house(G,{x,z,w,d,wall:a,side:atlas.bld.p[side]?side:base+'s',h:h/32*Math.min(1.1,w/4.5+.06),gb:gb/32*w/4.5,roof:s[1],sn,ch:1});cur.lights.push([x,1.6,z+1.1,0xff9a4a,.55]);
 if(sn){const pm=aMat('props');const D=(n,dx,s=1)=>{const q=mesh(card('props',n),pm,x+dx,0,z+.12,G);q.scale.setScalar(s)};D('drift',-w/2-.2,.8);D((b.x*3|0)%2?'logs':'barrels',w/2-.5,.62)}}}
/* ---------- 牆與岩壁 ---------- */
function walls(M,G,sn){const pos={w:[],t:[],r:[],rt:[],e:[]},quad=(L,a,b,c,d,u)=>L.push([a,b,c,d,u]),at=(i,j)=>M.g[j]&&M.g[j][i]||' ',solidW=c=>c==='W',void_=c=>c===' ',WH=3.5;
 for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++){const c=at(i,j),x=i*K,z=j*K,s=at(i,j+1);
  if(c==='W'){const full=s!=='W'&&s!==' ';let near=full;if(!full)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=at(i+a,j+b);if(q!=='W'&&q!==' ')near=true}
   const h=full?WH:near?.75:0;if(!h)continue;const y0=0,back=at(i,j-1);
   quad(pos.w,[x,0,z+K],[x+K,0,z+K],[x+K,h,z+K],[x,h,z+K],[x/8,0,(x+K)/8,h/WH]);quad(pos.t,[x,h,z+K],[x+K,h,z+K],[x+K,h,z+(full?K*.55:0)],[x,h,z+(full?K*.55:0)],[0,0,1,1]);
   for(const a of[-1,1]){const n=at(i+a,j),nf=n==='W'&&at(i+a,j+1)!=='W'&&at(i+a,j+1)!==' ';if(n!=='W'||full&&!nf||!full&&0){const X=a<0?x:x+K,p=[[X,0,z],[X,0,z+K],[X,h,z+K],[X,h,z]];quad(pos.w,...(a<0?p:[p[1],p[0],p[3],p[2]]),[0,0,K/8,h/WH])}}}
  else if(c==='#'){const h=2.2;if(s!=='#')quad(pos.r,[x,0,z+K],[x+K,0,z+K],[x+K,h,z+K],[x,h,z+K],[x/16,0,(x+K)/16,h/16]);for(const a of[-1,1])if(at(i+a,j)!=='#'){const X=a<0?x:x+K,p=[[X,0,z],[X,0,z+K],[X,h,z+K],[X,h,z]];quad(pos.r,...(a<0?p:[p[1],p[0],p[3],p[2]]),[z/16,0,(z+K)/16,h/16])}quad(pos.rt,[x-.08,h,z+K+.08],[x+K+.08,h,z+K+.08],[x+K+.08,h,z-.08],[x-.08,h,z-.08],[0,0,1,1])}
  else if(c!==' '&&(s===' '&&M.void&&!M.trees)&&!(M.exits||[]).some(e=>e.y>j&&e.y<j+1.5&&i>=e.x-.6&&i<e.x+e.w))quad(pos.e,[x,-1.1,z+K],[x+K,-1.1,z+K],[x+K,0,z+K],[x,0,z+K],[x/16,0,(x+K)/16,1.1/16])}
 const mk=(L,m,sh=3)=>{if(!L.length)return;const p=[],n=[],u=[],ix=[];for(const[a,b,c,d,q]of L){const k=p.length/3,e1=b.map((v,i)=>v-a[i]),e2=d.map((v,i)=>v-a[i]),N=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],l=Math.hypot(...N);p.push(...a,...b,...c,...d);for(let i=0;i<4;i++)n.push(N[0]/l,N[1]/l,N[2]/l);u.push(q[0],q[1],q[2],q[1],q[2],q[3],q[0],q[3]);ix.push(k,k+1,k+2,k,k+2,k+3)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));g.setIndex(ix);mesh(g,m,0,0,0,G,sh)};
 const wk=M.wall?'wst':'wrm',col=M.wall||'#ffffff';mk(pos.w,mat('w'+wk+col,{map:tex('t_'+wk,1,1),normalMap:tex('t_'+wk+'_n',0,1),color:col}));mk(pos.t,flat(M.wall?0x3a3450:0x4a2c2a));const rk=mat('rock',{map:tex('t_rock',1,1),normalMap:tex('t_rock_n',0,1)});mk(pos.r,rk);{const n=sn?'snow':'grass';mk(pos.rt.map(q=>[q[0],q[1],q[2],q[3],[q[0][0]/16,-q[0][2]/16,q[1][0]/16,-q[2][2]/16]]),mat('top'+n,{map:tex('t_'+n,1,1),normalMap:tex('t_'+n+'_n',0,1)}))};mk(pos.e,rk)}
/* ---------- 樹 ---------- */
function trees(M,G,sn){const L=[[],[]],R0=rng(5),add=(x,y,v)=>L[v?1:0].push([x*K,y*K,.8+R0()*.22]);for(const t of M.trees||[])add(t[0]+.5,t[1]+.92,t[2]%2);
 if(M.trees)for(let j=-PAD;j<M.h+PAD;j+=1)for(let i=-PAD;i<M.w+PAD;i+=1){if(i>=-1&&j>=-1&&i<=M.w&&j<=M.h||j>M.h+2||R0()<.45)continue;const e=M.g[clamp(j,0,M.h-1)][clamp(i,0,M.w-1)];if(e==='='||e==='~'||e==='k'&&R0()<.7)continue;add(i+.5+R0()*.4,j+.9,R0()<.5?1:0)}
 const nm=sn?['pine1','pine2']:[(M.leaf||'oak')+'0',(M.leaf||'oak')+'1'],m=aMat('props'),o=new T3.Matrix4(),q=new T3.Quaternion();
 L.forEach((l,i)=>{if(!l.length)return;const I=new T3.InstancedMesh(card('props',nm[i]),m,l.length);l.sort((a,b)=>b[1]-a[1]).forEach((t,k)=>I.setMatrixAt(k,o.compose(new T3.Vector3(t[0],-.06,t[1]),q,new T3.Vector3(t[2],t[2]*1.08,1))));I.castShadow=I.receiveShadow=true;I.customDepthMaterial=depM(m);I.frustumCulled=false;G.add(I)})}
function water(M,G){const v=[];for(let j=0;j<M.h;j++)for(let i=0;i<M.w;i++)if(M.g[j][i]==='~'&&!(M.open&&M.open(i,j)))v.push(i*K,j*K);if(!v.length)return;const p=[],ix=[];for(let k=0;k<v.length;k+=2){const n=p.length/3,x=v[k],z=v[k+1];p.push(x,.02,z+K,x+K,.02,z+K,x+K,.02,z,x,.02,z);ix.push(n,n+1,n+2,n,n+2,n+3)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setIndex(ix);
 const m=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:{t:time},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 w;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 p=floor(w.xz*32.)/32.;float a=n(p*vec2(1.1,3.2)+vec2(t*.25,t*.5)),b=n(p*vec2(1.6,4.1)-vec2(t*.2,-t*.35)+7.);float k=smoothstep(.12,.0,abs(a-b));gl_FragColor=vec4(vec3(.32,.5,.72)*k*.55,1.);}'});const q=new T3.Mesh(g,m);G.add(q)}
/* ---------- 氣氛 ---------- */
const MOOD={snow:{h:[0x7f98e4,0x40406e,1.5],s:[0x9db8ff,1.55],fog:0x1b2a5e,sky:[0x2a3a78,0x060a24],w:1,e:1.55},
 day:{h:[0xb8ccff,0x6a6a58,1.7],s:[0xffeccc,2.5],fog:0x9ab4dc,sky:[0xb8d0f0,0x5a88cc],w:.25,e:1.12,nostar:1},
 dusk:{h:[0xb0a0dc,0x5a4458,1.5],s:[0xffb27a,2.1],fog:0x8a6a9c,sky:[0xf0a890,0x4a4a8c],w:.75,e:1.18},
 room:{h:[0xd0c0e0,0x5a4048,1.25],s:[0xffe4c4,1.25],fog:0,sky:[0,0],w:1,e:1.5},
 cave:{h:[0x9a90d0,0x3a3050,1.15],s:[0xc0b0ff,1.0],fog:0,sky:[0,0],w:1.2,e:2},
 hub:{h:[0xb0b0ff,0x5a4a90,1.9],s:[0xd8ccff,1.7],fog:0x141236,sky:[0x3a2c7c,0x0a0a2c],w:1,e:1.3},
 fut:{h:[0x9a98e8,0x3a3a68,1.35],s:[0xb8b8ff,1.2],fog:0x2a2a68,sky:[0x4a4a98,0x10102e],w:1.2,e:1.95}};
const mood=M=>MOOD[M.id==='hub'?'hub':M.id==='fut'?'fut':M.trees?(M.base===','?'snow':M.id==='t4'?'day':'dusk'):M.dark||/^x|spire/.test(M.id)?'cave':'room'];
function build(M){
 const key=M.id+(M.ver?M.ver():'');cur=built.get(key);if(cur){built.delete(key);built.set(key,cur)}else{const G=new T3.Group();cur={G,lights:[],smoke:[],key};const sn=M.base===',';G.add(ground(M));buildings(M,G,sn);walls(M,G,sn);trees(M,G,sn);water(M,G);
  if(M.trees&&sn){const m=mat('back',{map:tex('back',1),alphaTest:.5,fog:false,color:0x7f8fc4,emissive:0x2a3460});const q=new T3.Mesh(new T3.PlaneGeometry(90,19),m);q.position.set(M.w*K/2,3,-PAD*K-9);G.add(q)}
  built.set(key,cur);while(built.size>3){const[k,o]=built.entries().next().value;o.G.traverse(q=>{q.geometry&&q.geometry.dispose()});const g=o.G.children[0].material;g.map.dispose();g.normalMap.dispose();g.dispose();scene.remove(o.G);built.delete(k)}}
 for(const o of built.values())scene.remove(o.G);scene.add(cur.G);
 const d=mood(M);hemi.color.set(d.h[0]);hemi.groundColor.set(d.h[1]);hemi.intensity=d.h[2];sun.color.set(d.s[0]);sun.intensity=d.s[1];scene.fog.color.set(d.fog||M.void||0x120a18);scene.fog.near=d.fog?dist+7:120;scene.fog.far=d.fog?dist+46:200;scene.background=new T3.Color(d.fog?0x101428:M.void||0x120a18);sky.visible=!!d.fog;sky.material.uniforms.a.value.set(d.sky[0]);sky.material.uniforms.b.value.set(d.sky[1]);sky.material.uniforms.s.value=d.nostar?0:1;cur.mood=d;snow.visible=!!M.snow||M.base===','&&!!M.trees;PS.fin.uniforms.e.value=d.e;PS.fin.uniforms.k.value=M.trees||M.id==='hub'?1:.45;
 for(const a of actors.values())actG.remove(a.q);actors.clear();for(const p of pool){p.k=0;p.src=null}H.cam=null}
/* ---------- 立牌：人與物 ---------- */
const PR={chest:e=>'chest'+(e.open?1:0),door:e=>'door'+(e.open?1:0),tree:()=>'xmas',crate:()=>S.map.base===','?'crate':'crateg'};
function actor(id,sheet){let a=actors.get(id);if(a&&a.sheet!==sheet){actG.remove(a.q);actors.delete(id);a=null}if(!a){const m=sheet==='props'?aMat('props',.95):aMat(sheet),mm=sheet==='props'?m:(mcache['p'+sheet]||(()=>{const k=new T3.MeshLambertMaterial({map:tex(sheet,1),normalMap:tex(sheet+'_n'),alphaTest:.5,side:T3.DoubleSide,emissive:0x908f96,emissiveMap:tex(sheet,1)});k.normalScale.set(.6,.6);return mcache['p'+sheet]=k})()),q=new T3.Mesh(new T3.PlaneGeometry(1,1).translate(0,.5,0),mm);q.castShadow=true;q.receiveShadow=sheet==='props';q.customDepthMaterial=depM(mm);const s=new T3.Mesh(new T3.PlaneGeometry(1,1),shadowT);s.rotation.x=-Math.PI/2;s.position.y=.025;const g=new T3.Group();g.add(q,s);actG.add(g);a={q:g,m:q,s,sheet,f:''};actors.set(id,a)}a.seen=1;return a}
function frame(a,x,y,w,h,flip,sw){const k=x+','+y+(flip?'f':'');if(a.f===k)return;a.f=k;const i=tx[a.sheet],u=a.m.geometry.attributes.uv,l=x/i.width,r=(x+w)/i.width,b=1-(y+h)/i.height,t=1-y/i.height,L=flip?r:l,Q=flip?l:r;u.setXY(0,L,t);u.setXY(1,Q,t);u.setXY(2,L,b);u.setXY(3,Q,b);u.needsUpdate=true;a.m.scale.set(w/32,h/32*1.12,1);a.s.scale.set(sw||w/32*.8,(sw||w/32*.8)*.42,1)}
const FW=64,FH=84,FOOT=5/32*1.12;
function person(id,f,x,y,dir,walk,t,o={}){
 const wi=atlas.ppl.walk.indexOf(f),d=dir==='u'?2:dir==='d'?0:1,fl=dir==='l';let a;
 if(f==='tick'){a=actor(id,'walk');frame(a,(t*5|0)%6*FW,8*FH,FW,FH,0,.9)}
 else if(f==='gruber'&&!walk&&dir==='d'){a=actor(id,'walk');frame(a,(t%5<.14?4:[0,1,2,3][(t*(Snd.mode==='village'||Snd.mode==='title'?3:1)|0)%4])*FW,9*FH,FW,FH,0,1.4)}
 else if(walk&&wi>=0){a=actor(id,'walk');frame(a,(d*6+(t*10|0)%6)*FW,wi*FH,FW,FH,fl,1.4)}
 else{const r=Math.max(0,atlas.ppl.npc.indexOf(f)),b=(t*1.1|0)%2;a=actor(id,'npc');frame(a,(d===0?(t%4.4<.14?2:b):d===1?3+b:5+b)*FW,r*FH,FW,FH,fl,1.4)}
 a.q.position.set(x*K,0,y*K);a.m.position.y=-FOOT;a.q.visible=true;return a}
let wardrobe
function dress(me,t,wk){
 if(!wardrobe){
 const canvas=document.createElement('canvas');canvas.width=240;canvas.height=192
 const map=new T3.CanvasTexture(canvas);map.colorSpace=T3.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T3.LinearFilter
 const mesh=new T3.Mesh(new T3.PlaneGeometry(120/32,96/32*1.12),new T3.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.05}))
 mesh.position.set(0,40/32*1.12,.045)
 wardrobe={mesh,map,c:canvas.getContext('2d')}
 }
 const {mesh,map,c}=wardrobe
 if(mesh.parent!==me.q)me.q.add(mesh)
 mesh.visible=!S.teach
 const key=[...RPG.gear(),S.dir,wk,Math.floor(t*(wk?14:5))].join()
 if(mesh.visible&&wardrobe.key!==key){
 wardrobe.key=key;c.setTransform(2,0,0,2,120,176);c.clearRect(-60,-88,120,96)
 Stage.outfit(c,0,0,RPG.gear(),t,S.dir,wk);map.needsUpdate=true
 }
}
const nLights=[];
function sync(dt){
 const t=G.t;for(const a of actors.values())a.seen=0;nLights.length=0;halos.forEach(h=>h.visible=false);let hi=0;
 const halo=(x,y,z,s,c,o)=>{let h=halos[hi];if(!h){h=new T3.Sprite(new T3.SpriteMaterial({map:glT,blending:T3.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));halos.push(h);scene.add(h)}hi++;h.visible=true;h.position.set(x,y,z);h.scale.setScalar(s);h.material.color.set(c);h.material.opacity=o},warm=clamp(.25+S.sat*.85,.3,1.1);
 for(const e of S.ents){if(e.dead||e.kind==='zone'||e.kind==='void')continue;const x=e.x*K,z=e.y*K;
  if(e.kind==='mon'&&!FORMS[e.look]){let a;if(e.look==='golem'){a=actor(e.id,'golem');frame(a,(e.t*4|0)%4*128,0,128,140,0,3.4);a.m.position.y=-.2}else{const k={shade:0,bat:1,hopper:2}[e.look]||0;a=actor(e.id,'walk');frame(a,(6+k*4+(e.t*6|0)%4)*FW,8*FH,FW,FH,e.x>S.x,1.2);a.m.position.y=-FOOT}a.q.position.set(x,0,z);halo(x,1.1,z-.1,e.big?6:3,0xb07aff,.42)}
  else if(e.look){let d=e.dir||'d';if(e.face||S.near&&S.near.e===e)d=Math.abs(S.x-e.x)>Math.abs(S.y-e.y)*1.2?(S.x<e.x?'l':'r'):(S.y<e.y?'u':'d');person(e.id,e.look,e.x,e.y,d,0,e.t)}
  else{const n=PR[e.kind]?PR[e.kind](e):e.kind,r=atlas.props.p[n];if(!r)continue;const a=actor(e.id,'props');frame(a,r[0],r[1],r[2],r[3],0,Math.min(r[2]/32,3.4));const lift=e.kind==='spark'?.35+.12*Math.sin(t*3+e.x):0;a.m.position.y=lift-.04;a.q.position.set(x,0,z);
   if(e.shine)halo(x,.7+lift,z+.1,e.kind==='spark'?1.7:2.2,0xffd070,.3+.12*Math.sin(t*4));
   if(e.kind==='lamp'){nLights.push([x,2.9,z+.7,0xff9440,1]);halo(x,3.05,z+.1,3.2,0xff9038,.2*warm)}
   if(e.kind==='door'&&e.open){nLights.push([x,1.6,z+1,0xffb86a,.9]);halo(x,1.9,z+.15,4.2,0xffa858,.09*warm)}
   if(e.kind==='altar'){nLights.push([x,1.9,z+.9,0xffa850,1.2]);halo(x,2.2,z+.1,4,0xffa040,.16*warm)}
   if(e.kind==='tree'){nLights.push([x,2,z+1,0xff9a62,.7]);halo(x,5.4,z+.1,2,0xffcf70,.25*warm);halo(x,2.2,z+.1,5,0xff8a4a,.07*warm)}
   if(e.kind==='piano'||e.kind==='desk')nLights.push([x+1,2.2,z+.8,0xffa850,.7]);if(e.kind==='console')nLights.push([x,1.5,z+.8,0x8aa0ff,.6])}}
 const wk=S.walk>0;S.party.slice(-5).forEach((f,i)=>{const q=S.trail[(i+1)*9]||S.trail[S.trail.length-1];if(q&&Math.hypot(q.x-S.x,q.y-S.y)>.3)person('pt'+i,f,q.x,q.y-.02,q.dir,wk,t+i*.2)});
 const me=person('me','hero',S.x,S.y,S.dir,wk,t);dress(me,t,wk);if(S.safe>0&&(t*10|0)%2)me.q.visible=false;if(S.sparkle>0)for(let i=0;i<8;i++){const a=i*TAU/8+t*3,r=1.4*(1.3-S.sparkle);halo(S.x*K+Math.cos(a)*r,1.3+Math.sin(a)*r,S.y*K+.2,.8,0xffe08a,.7)}
 for(const[k,a]of actors)if(!a.seen){actG.remove(a.q);a.m.geometry.dispose();actors.delete(k)}
 for(const s of cur.smoke)for(let i=0;i<4;i++){const k=(t*.12+i/4+s[0]*.1)%1;halo(s[0]+k*1.5,s[1]+k*2.8,s[2],.6+k*1.8,0x5a6a9a,.13*Math.sin(k*Math.PI))}
 // 最近的四盞燈
 const px=S.x*K,pz=S.y*K,L=[...cur.lights,...nLights].map(l=>[l,Math.hypot(l[0]-px,l[2]-pz)]).sort((a,b)=>a[1]-b[1]).slice(0,4).map(l=>l[0]),ck=l=>l[0].toFixed(1)+l[2].toFixed(1),want=new Map(L.map(l=>[ck(l),l]));
 for(const p of pool)if(p.src&&want.has(p.src)){p.to=want.get(p.src);want.delete(p.src)}else p.to=null;
 for(const p of pool){if(!p.to&&p.k<.03&&want.size){const[k,l]=want.entries().next().value;want.delete(k);p.src=k;p.to=l;p.l.position.set(l[0],l[1],l[2]);p.l.color.set(l[3]);p.g=l[4]}p.k+=((p.to?1:0)-p.k)*Math.min(1,dt*(H.cam?5:99));p.l.intensity=11*(p.g||0)*p.k*warm*cur.mood.w*(1+.05*Math.sin(t*9+p.l.position.x)+.03*Math.sin(t*23))}
}
/* ---------- 每一格 ---------- */
let dist=21,hvw=8;const PITCH=.64;
function size(){const c=$('cv').getBoundingClientRect();W3=Math.max(2,c.width|0);H3=Math.max(2,c.height|0);const px=(window.HDPX||Math.min(devicePixelRatio||1,1.5))*quality;R.setPixelRatio(px);R.setSize(W3,H3,false);const w=W3*px|0,h=H3*px|0;rt.A.setSize(w,h);for(const[k,n]of[['D1',2],['D2',2],['B1',4],['B2',4],['C1',10],['C2',10]])rt[k].setSize(Math.max(2,w/n|0),Math.max(2,h/n|0));const a=W3/H3;cam.aspect=a;dist=a>1.9?28:a>1.15?36:a>.8?39:44;cam.updateProjectionMatrix();hvw=dist*Math.tan(.1745)*a;snow.material.uniforms.p.value=h*.15;H.sz=c.width+','+c.height}
function pass(m,to){qm.material=m;R.setRenderTarget(to);R.render(qs,Q)}
let stable=0,slow=0,nf=0,last=0,v0;
H.draw=function(){
 const M=S.map,key=M.id+(M.ver?M.ver():'');const c=$('cv');if(H.sz!==c.clientWidth+','+c.clientHeight&&c.clientWidth){size();H.sz=c.clientWidth+','+c.clientHeight}
 if(!cur||cur.key!==key||H.mapObj!==S.map.id){build(M);H.mapObj=M.id}
 const now=G.t,dt=clamp(now-last,0,.1);last=now;time.value=now;sync(dt);
 const mw=M.w*K,mh=M.h*K,ex=M.trees?1.5*K:.6*K,cx_=mw+ex*2<=hvw*2?mw/2:clamp(S.x*K,hvw-ex,mw-hvw+ex),cz=clamp(S.y*K-.6,M.trees?3.2*K:2.6*K,Math.max(3.2*K,mh-(M.trees?3.4:2.6)*K));
 if(!H.cam)H.cam=[cx_,cz];else{const k=1-Math.exp(-dt*7);H.cam[0]+=(cx_-H.cam[0])*k;H.cam[1]+=(cz-H.cam[1])*k}
 H.dz=(H.dz||0)+((G.card&&H3<480?5:G.card&&W3<700?1.5:0)-(H.dz||0))*(1-Math.exp(-dt*6));const x=H.cam[0],z=H.cam[1]+H.dz,sh=G.shake>0?(Math.random()-.5)*.1:0;cam.position.set(x+sh,1+Math.sin(PITCH)*dist,z+Math.cos(PITCH)*dist);cam.lookAt(x+sh,1,z);cam.updateMatrixWorld();
 const tx_=Math.round(x),tz=Math.round(z);sun.target.position.set(tx_,0,tz);sun.position.set(tx_-13,20,tz+14);sky.position.set(x,-6,z-52);snow.material.uniforms.o.value.set(x,z);
 v0=v0||new T3.Vector3();v0.set(S.x*K,1.1,S.y*K);const vz=-v0.clone().applyMatrix4(cam.matrixWorldInverse).z;v0.project(cam);const pr=R.getPixelRatio();cut.value.set((v0.x+1)/2*W3*pr,(v0.y+1)/2*H3*pr,vz-.75,Math.min(W3,H3)*.2*pr);
 const u=PS.fin.uniforms;u.f.value=vz;u.w.value=S.sat;u.l.value=1;R.setRenderTarget(rt.A);R.render(scene,cam);
 const b=PS.bl.uniforms,go=(a,c,k)=>{b.s.value=a.texture;b.d.value.set(k/a.width,0);pass(PS.bl,c);b.s.value=c.texture;b.d.value.set(0,k/a.height);pass(PS.bl,a)};
 PS.br.uniforms.s.value=rt.A.texture;pass(PS.br,rt.B1);go(rt.B1,rt.B2,1);PS.cp.uniforms.s.value=rt.B1.texture;pass(PS.cp,rt.C1);go(rt.C1,rt.C2,1);go(rt.C1,rt.C2,1.7);PS.cp.uniforms.s.value=rt.A.texture;pass(PS.cp,rt.D1);go(rt.D1,rt.D2,1.2);
 u.s.value=rt.A.texture;u.z.value=rt.A.depthTexture;u.b.value=rt.B1.texture;u.c.value=rt.C1.texture;u.d.value=rt.D1.texture;pass(PS.fin,null);
 // 太慢就自動降解析度
 const r=DeckTime.now();if(H.lt&&!document.hidden){const f=r-H.lt;if(f<500){nf++;if(f>30)slow++;if(nf>=90){stable=slow<4?stable+1:0;if(stable>=4&&quality<1){stable=0;quality=Math.min(1,quality+.08);size();H.sz=c.clientWidth+','+c.clientHeight}
 if(slow>50&&quality>.55){quality=Math.max(.55,quality*.8);size();H.sz=c.clientWidth+','+c.clientHeight}nf=slow=0}}}H.lt=r};
// 世界座標（格）→ 遊戲畫布座標
H.at=(x,y,up)=>{const v=new T3.Vector3(x*K,up,y*K).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H_()]};const H_=()=>window.__H?window.__H():0;
// 對話頭像：直接取用地圖人物的上半身，畫風一致
H.face=(c,w,h,f)=>{if(!H.on())return false;const t=f==='tick',i=atlas.ppl.npc.indexOf(f);if(i<0&&!t)return false;const hy=t?52:['kid','kid6','choir','hero'].includes(f)?35:['mina','anna','florist'].includes(f)?31:27,sw=38,sh=sw*h/w,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a6cb0');g.addColorStop(1,'#232a5c');c.setTransform(1,0,0,1,0,0);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ffffff14';c.fillRect(0,h*.62,w,h*.38);c.imageSmoothingEnabled=false;const y=Math.max(0,hy-(['boss','baron','shadow'].includes(f)?21:19));c.drawImage(tx[t?'walk':'npc'],13,(t?8:i)*84+y,sw,sh,0,0,w,h);return true};
H.show=on=>{if(!cv3||H.vis===on)return;H.vis=on;cv3.style.display=on?'block':'none';if(!on)H.lt=0};
H.on=()=>H.ok&&sv.gfx!==0;H.dbg=()=>({R,scene,cam,built,quality,pool});
if('requestIdleCallback'in window)requestIdleCallback(()=>{if(sv.gfx!==0)H.load()},{timeout:2500});else DeckTime.after(()=>H.load(),1200);
return H})();
