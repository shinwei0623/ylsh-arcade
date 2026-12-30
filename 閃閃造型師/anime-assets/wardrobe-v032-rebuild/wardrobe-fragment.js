/* v0.3.2 hand-painted wardrobe renderer: every ID has its own original bitmap,
 * not the v0.3.1 vector render. 5 atlases + base with dye masks, figure layering and dynamic paper-doll arms. */
let wardrobeAtlases=null,wardrobeIndex=null,wardrobeBase=null;
const wardrobeCache=new Map();
const wardrobeReady=()=>!!(wardrobeAtlases&&wardrobeIndex&&wardrobeBase&&portraitReady());
const WBOX={
// all boxes use the same 300 x 566 scene, aligned to the shared painted adult figure
d_ball:[43,92,214,419],d_tutu:[46,96,208,200],d_night:[66,88,168,424],d_qipao:[89,88,122,300],d_yukata:[62,90,176,405],d_overall:[88,92,125,230],d_cake:[64,93,172,290],d_mermaid:[67,96,166,412],d_space:[63,88,174,414],d_dino:[61,4,206,500],
d_atelier_silk:[52,89,196,345],d_atelier_city:[63,90,174,417],d_sun:[62,96,176,305],d_party:[57,92,186,312],
t_star:[86,98,128,132],t_stripe:[69,99,162,166],t_blouse:[69,86,162,185],t_puff:[80,98,140,132],t_knit:[65,91,170,168],t_hood:[64,86,172,174],t_sequin:[106,100,88,132],t_sailor:[78,89,144,140],t_sport:[81,91,138,143],
b_pleat:[96,197,108,119],b_jean:[109,195,82,313],b_circle:[75,197,150,143],b_tulle:[55,198,190,180],b_wide:[90,195,120,313],b_short:[105,197,90,104],b_cargo:[99,195,102,312],b_glit:[86,198,128,130],
o_denim:[64,85,172,182],o_trench:[64,85,172,300],o_fur:[54,85,192,250],o_lab:[64,85,172,287],o_rider:[64,85,172,183],o_rain:[57,78,186,283],o_blazer:[63,85,175,186],o_cape:[39,87,222,343],
s_ankle:[122,482,56,51],s_knee:[120,382,60,150],s_tight:[105,244,90,287],
f_mary:[120,494,61,49],f_sneak:[118,485,64,58],f_rain:[118,423,64,120],f_snow:[116,450,68,93],f_ballet:[121,430,59,113],f_skate:[116,476,68,72],f_boot:[119,457,62,86],f_glass:[121,495,59,48],f_atelier_boot:[117,452,66,91],
h_bow:[166,10,34,26],h_beret:[110,-12,82,54],h_tiara:[114,-12,72,39],h_straw:[91,-16,118,66],h_beanie:[112,-20,76,68],h_flower:[109,3,82,45],h_cat:[111,-15,78,50],h_detect:[102,-10,96,59],h_chef:[110,-30,80,65],h_space:[97,-5,106,110],h_cap:[95,-7,102,59],
g_round:[124,43,52,22],g_heart:[123,42,54,22],g_star:[121,40,58,28],g_goggle:[120,41,60,25],g_paint:[124,61,52,15],
n_pearl:[131,89,38,30],n_scarf:[122,78,56,72],n_medal:[126,91,48,72],n_tie:[133,93,34,20],
// hand props are offset from the left wrist, fixed geometry in pose-local coordinates
a_bag:[49,270,53,62],a_wand:[52,195,34,84],a_mic:[61,228,29,59],a_flower:[41,224,52,65],a_lens:[55,224,33,54],a_ball:[24,101,52,181],a_umb:[12,81,126,200],a_cam:[52,247,48,39],a_book:[54,236,45,61],a_whisk:[40,237,60,58],
w_angel:[25,105,250,175],w_fly:[22,81,256,230],w_pack:[96,101,108,140],w_guitar:[88,54,126,198]
};
const BASEBOX=[69,75,162,465];
const redrawWardrobe=()=>{if(typeof V==='undefined'||!$('#app'))return;$('#app').dataset.wardrobe=wardrobeReady()?'ready':'loading';if(!['play','result'].includes(V.scr)){const n=$('#nm');if(V.scr==='make'&&n)S.name=n.value;stage();panel(0)}};
async function loadWardrobeArt(){
 try{const [idx,base,...atlases]=await Promise.all([fetch('anime-assets/wardrobe-index.json?v=032').then(r=>{if(!r.ok)throw Error('圖集索引');return r.json()}),artImg('anime-assets/wardrobe-base.webp?v=032'),...Array.from({length:5},(_,i)=>artImg('anime-assets/wardrobe-'+i+'.webp?v=032'))]);
 if(Object.keys(idx).length!==Object.keys(IT).length||!Object.keys(IT).every(k=>idx[k]&&WBOX[k]))throw Error('衣櫃有缺件');
 for(const [id,m] of Object.entries(idx)){const [x,y,w,h]=m.rect;const a=atlases[m.sheet];if(!a||w<1||h<1||x<0||y<0||x+w>a.width||y+h>a.height)throw Error('圖集尺寸 '+id)}
 wardrobeIndex=idx;wardrobeAtlases=atlases;wardrobeBase=base;redrawWardrobe();
 }catch(e){console.error('精品衣櫃載入失敗',e);const a=$('#app');if(a){a.dataset.wardrobe='error';stage();panel(0)}}
}
const artHue=(r,g,b)=>{let hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;if(d<1)return [0,0,(hi+lo)/2];let h=hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d;return [(h*60+360)%360,d/(255-Math.abs(hi+lo-255)||1),.5*(hi+lo)]};
const hueDist=(a,b)=>Math.min(Math.abs(a-b),360-Math.abs(a-b));
function paintPixel(rgb,from,to){
 // transfer the reference color while preserving high-frequency painterly luminance.
 let l=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2],f=.2126*from[0]+.7152*from[1]+.0722*from[2],tl=.2126*to[0]+.7152*to[1]+.0722*to[2];
 let ratio=(l+35)/(f+35),shadow=(l-f)*.38;
 return to.map(x=>limitByte(x*ratio+shadow+(l-tl)*.08));
}
function patternOverlay(ctx,w,h,kind,color){
 // Textile print uses the same item silhouette; ink is softly blended with painted folds.
 const n=Math.max(12,Math.round(Math.min(w,h)/7)),cv=document.createElement('canvas');cv.width=w;cv.height=h;let x=cv.getContext('2d');
 x.fillStyle=color;x.strokeStyle=color;x.globalAlpha=.44;x.lineWidth=Math.max(1,n*.13);
 for(let y=-n;y<h+n;y+=n)for(let a=-n;a<w+n;a+=n){
  const j=a+((Math.round(y/n)&1)?n/2:0),r=n*.15;
  if(kind==='dot'){x.beginPath();x.arc(j,y,r,0,Math.PI*2);x.fill()}
  if(kind==='stripe'){x.fillRect(a,y,w,n*.2);break}
  if(kind==='plaid'){x.fillRect(a,y,n*.13,n);x.fillRect(a,y,n,n*.13)}
  if(kind==='heart'){x.beginPath();x.moveTo(j,y+r);x.bezierCurveTo(j-r*3,y-r,j-r,y-r*2,j,y-r*.4);x.bezierCurveTo(j+r,y-r*2,j+r*3,y-r,j,y+r);x.fill()}
  if(kind==='star'){x.beginPath();for(let i=0;i<10;i++){let ang=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.5:r*1.6;x[i?'lineTo':'moveTo'](j+Math.cos(ang)*rr,y+Math.sin(ang)*rr)}x.closePath();x.fill()}
  if(kind==='flower'){for(let i=0;i<5;i++){let ang=i*2*Math.PI/5;x.beginPath();x.arc(j+Math.cos(ang)*r,y+Math.sin(ang)*r,r*.66,0,Math.PI*2);x.fill()}}
 }
 x.globalCompositeOperation='destination-in';x.globalAlpha=1;x.drawImage(ctx.canvas,0,0);ctx.drawImage(cv,0,0);
}
function wardrobeURL(id,dye={},ch={}){
 if(!wardrobeAtlases)return '';let isBase=id==='base',y=isBase?{c:SKIN[modelDefaults(ch).skin],a:'',p:'none'}:dyeOf(id,dye),key=[id,y.c,y.a,y.p].join('|');
 if(wardrobeCache.has(key))return wardrobeCache.get(key);
 let cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true});
 if(isBase){cv.width=wardrobeBase.width;cv.height=wardrobeBase.height;x.drawImage(wardrobeBase,0,0)}
 else{let m=wardrobeIndex[id];if(!m)return '';let [a,b,w,h]=m.rect;cv.width=w;cv.height=h;x.drawImage(wardrobeAtlases[m.sheet],a,b,w,h,0,0,w,h)}
 let baseColor=isBase?SKIN[1]:IT[id][3],accent=isBase?'#ffffff':IT[id][4],oldPattern=isBase?'none':IT[id][5],ct=hx(baseColor),at=hx(accent),cp=hx(y.c),ap=isBase?at:hx(y.a),dyeBase=y.c!==baseColor,dyeAccent=!isBase&&y.a!==accent,patternChanged=!isBase&&y.p!==oldPattern;
 if(dyeBase||dyeAccent||patternChanged){
 let im=x.getImageData(0,0,cv.width,cv.height),d=im.data,h0=artHue(...ct),h1=artHue(...at);
 for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;let rgb=[d[i],d[i+1],d[i+2]],h=artHue(...rgb),pick=-1;
 if(isBase){if(h[0]<48&&h[0]>5&&h[1]>.20)pick=0}
 else if(h[1]<.13){if(h0[1]<.22)pick=0;else if(h1[1]<.22)pick=1}
 else{let a=hueDist(h[0],h0[0]),b=hueDist(h[0],h1[0]);if(h0[1]>.15&&a<68&&(h1[1]<.15||a<=b))pick=0;else if(h1[1]>.15&&b<58)pick=1;else if(h0[1]<.18&&h[1]<.35)pick=0}
 if(pick===0&&dyeBase||pick===1&&(dyeAccent||patternChanged&&oldPattern!=='none')){
 let target=pick===0?cp:patternChanged&&oldPattern!=='none'?cp:ap,from=pick===0?ct:at,p=paintPixel(rgb,from,target);
 for(let j=0;j<3;j++)d[i+j]=Math.round(rgb[j]*.14+p[j]*.86)
 }}x.putImageData(im,0,0);if(patternChanged&&y.p!=='none')patternOverlay(x,cv.width,cv.height,y.p,y.a)
 }
 return cachePut(wardrobeCache,key,cv.toDataURL('image/webp',.93),110)
}
function wImage(id,dye,ch,box=WBOX[id]){
 let url=wardrobeURL(id,dye,ch);if(!url||!box)return '';return '<image href="'+url+'" x="'+box[0]+'" y="'+box[1]+'" width="'+box[2]+'" height="'+box[3]+'" preserveAspectRatio="none" data-wardrobe-id="'+id+'"/>'
}
const wardrobeWaiting=(label='精品衣櫃')=>'<svg class="doll" viewBox="0 -28 300 566" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(label)+'" data-avatar="wardrobe-loading"><text x="150" y="265" text-anchor="middle" font-size="13" fill="#b39b9c">光影素材載入中</text></svg>';
function paintedDoll(ch,look,dye,opt={}){
 if(!wardrobeReady())return wardrobeWaiting(opt.label);
 let c=modelDefaults(ch),u='wardrobe'+(++uid),pose=opt.pose||'stand',id=(s)=>IT[look[s]]?look[s]:null,w=(s)=>id(s)?wImage(id(s),dye,c):'',body=wImage('base',{},c,BASEBOX);
 if(!opt.ghost&&opt.crop==='44 6 212 230'){return portraitCard(c,opt.expr||c.expr,opt.label||'角色')||wardrobeWaiting(opt.label)}
 const angles={stand:[0,0],hip:[0,22],wave:[0,-88],cheer:[108,-108],think:[58,0],both:[-19,19],'atelier-walk':[5,-9],'atelier-pivot':[0,18],'atelier-finale':[17,-22]},rot=angles[pose]||angles.stand;
 // Clip only the arm/sleeve regions at the shoulder seam; the painted silhouettes
 // remain intact in the default standing position. Right/left hand props rotate with the wrist.
 const left='M0 -32H112L116 116L117 150L110 216L104 304H0Z',right='M300 -32H188L184 116L183 150L190 216L196 304H300Z';
 let defs='<clipPath id="'+u+'l"><path d="'+left+'"/></clipPath><clipPath id="'+u+'r"><path d="'+right+'"/></clipPath><clipPath id="'+u+'body"><path d="M112 -32H188L184 116L183 150L190 216L196 304H300V550H0V304H104L110 216L117 150L116 116Z"/></clipPath><clipPath id="'+u+'clasp"><rect x="80" y="82" width="140" height="42"/></clipPath>';
 const clip=(s,k)=>s?'<g clip-path="url(#'+u+k+')">'+s+'</g>':'';
 const turn=(s,k,a)=>s?'<g transform="rotate('+a+' '+(k==='l'?'104':'196')+' 107)">'+clip(s,k)+'</g>':'';
 const dress=id('dress'),top=id('top'),bottom=id('bottom'),outer=id('outer');
 const exactBody=modularEligible(c,look,dye,{pose,expr:opt.expr});
 if(exactBody>=0&&pose==='stand'&&!opt.crop){
 let src=modularBodyURL(exactBody,c,dye,look);
 let baseArt='<image href="'+src+'" x="16" y="2" width="268" height="528" preserveAspectRatio="none" data-wardrobe-id="'+dress+'"/><g data-wardrobe-id="f_atelier_boot"/>';
 return '<svg class="doll" viewBox="0 -32 300 576" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(opt.label||'角色')+'" data-avatar="wardrobe-painted" data-pose="stand">'+w('back')+baseArt+w('hand')+w('neck')+portraitLayer(c,opt.expr||c.expr)+w('face')+w('head')+'</svg>'
 }
 const fitted=['d_mermaid','d_night','d_dino','d_space'].includes(dress);
 if(fitted){
 const mask='<clipPath id="'+u+'fit"><rect x="0" y="-32" width="300" height="220"/><path d="M0 102H111L117 151L111 205L107 240L103 305H0Z"/><path d="M300 102H189L183 151L189 205L193 240L197 305H300Z"/><rect x="0" y="505" width="300" height="46"/></clipPath>';
 defs+=mask;body='<g clip-path="url(#'+u+'fit)">'+body+'</g>';
 }
 let clothing=(dress?w('dress'):(TUCK[top]?w('top')+w('bottom'):w('bottom')+w('top'))),coat=outer==='o_cape'?'':w('outer'),cape=outer==='o_cape'?w('outer'):'';
 // Stand preserves referenced artwork and rich folds; arm clips for action poses retain intact prints.
 let layers=w('back')+cape;
 if(rot[0]||rot[1]){
 // Each garment has its own sleeve length. Only moved sleeve pixels are cut;
 // the center bodice, skirt & unmoved arm remain truly unchanged.
 const sleeveBottom={d_ball:260,d_night:235,d_qipao:151,d_yukata:260,d_overall:153,d_cake:153,d_mermaid:145,d_space:269,d_dino:270,d_atelier_silk:267,d_atelier_city:267,d_party:181,t_star:158,t_stripe:264,t_blouse:265,t_puff:159,t_knit:258,t_hood:260,t_sailor:158,t_sport:158,o_denim:269,o_trench:265,o_fur:265,o_lab:264,o_rider:269,o_rain:270,o_blazer:265};
 const moving=[],turnPart=(s,k,a)=>'<g transform="rotate('+a+' '+(k===0?'104':'196')+' 111)">'+s+'</g>';
 const renderPart=(art,limit,isBody=false)=>{
 if(!art)return '';
 if(!limit)return art;
 const l='M0 85H104L114 120L114 150L114 190L104 225L103 '+limit+'H0Z';
 const r='M300 85H196L186 120L186 150L186 190L196 225L197 '+limit+'H300Z';
 // Short sleeve polygons stop above the waist (avoid moving skirt panels).
 const sl='M0 85H111L116 120L117 '+limit+'H0Z',sr='M300 85H189L184 120L183 '+limit+'H300Z';
 const polys=limit<192?[sl,sr]:[l,r],k='layer'+(++uid),holes=rot.map((a,i)=>a?polys[i]:'').join('');
 defs+='<clipPath id="'+k+'c"><path fill-rule="evenodd" clip-rule="evenodd" d="M-200 -100H500V650H-200Z'+holes+'"/></clipPath>';
 for(let i=0;i<2;i++)if(rot[i]){let q=k+i;defs+='<clipPath id="'+q+'"><path d="'+polys[i]+'"/></clipPath>';moving.push(turnPart('<g clip-path="url(#'+q+')">'+art+'</g>',i,rot[i]))}
 return '<g clip-path="url(#'+k+'c)">'+art+'</g>'
 };
 const center=renderPart(body,310,true);
 let garments=dress?renderPart(w('dress'),sleeveBottom[dress]):TUCK[top]?renderPart(w('top'),sleeveBottom[top])+w('bottom'):w('bottom')+renderPart(w('top'),sleeveBottom[top]);
 garments+=renderPart(coat,sleeveBottom[outer]);
 layers+=center+w('socks')+w('shoes')+garments+moving.join('')+(rot[0]?turnPart(w('hand'),0,rot[0]):w('hand'));
 }else{layers+=body+w('socks')+w('shoes')+clothing+coat+w('hand')}
 layers+=clip(cape,'clasp')+w('neck')+portraitLayer(c,opt.expr||c.expr)+w('face')+w('head');
 let view=opt.crop==='20 20 260 300'?(rot.some(Boolean)?'-115 -90 530 396':'35 -32 230 315'):(rot.some(a=>Math.abs(a)>45)?'-97 -70 494 620':'0 -32 300 576');
 // Keep the art on-screen even when hands are raised.
 return '<svg class="doll" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(opt.label||'角色')+'" data-avatar="wardrobe-painted" data-pose="'+pose+'"><defs>'+defs+'</defs>'+(opt.shadow?'<ellipse cx="150" cy="540" rx="71" ry="8" fill="#523544" opacity=".13"/>':'')+layers+'</svg>'
}
function wardrobeThumb(id,dye){
 if(!wardrobeReady())return wardrobeWaiting(IT[id][0]);
 const item=IT[id],c=typeof S!=='undefined'?S.ch:modelDefaults({}),b=WBOX[id],slot=item[1];
 if(slot==='head'||slot==='face'){let vb=slot==='face'?'110 14 80 88':'82 -32 136 150';return '<svg class="doll" viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(item[0])+'" data-avatar="wardrobe-painted">'+portraitLayer(c,c.expr)+wImage(id,dye,c)+'</svg>'}
 let [x,y,w,h]=b,m=7;return '<svg class="doll" viewBox="'+[x-m,y-m,w+2*m,h+2*m].join(' ')+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(item[0])+'" data-avatar="wardrobe-painted">'+wImage(id,dye,c)+'</svg>'
}
