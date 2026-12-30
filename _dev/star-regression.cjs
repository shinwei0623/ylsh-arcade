const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const runtime=fs.readFileSync(require('node:path').join(__dirname,'../runtime/deck-430-star.js'),'utf8');
const attrs={};class El{constructor(){this.style={setProperty(){}};this.attrs={};this.children=[];this.textContent='';this.hidden=false;this.disabled=false}setAttribute(k,v){this.attrs[k]=String(v)}replaceChildren(){this.children=[]}append(e){this.children.push(e)}querySelector(){return this}focus(){}scrollIntoView(){}}
const els={};for(const k of ['#shelf','#rack','article','label','h2','p','strong','#plus','#star','#play','#cache','#all','#fav','#recent'])els[k]=new El();
for(const id of ['all','fav','recent'])els['#'+id].id=id;
const data=new Map([['deck-eco',JSON.stringify({fav:true,time:2,count:4})],['deck-land',JSON.stringify({fav:true,time:1,count:2})],['deck-star',JSON.stringify({fav:true,time:3,count:6})],['starstylist-shoujo-v03',JSON.stringify({v:1,made:1,done:{a:1,b:1},album:[{}],coins:190})],['starstylist-v1',JSON.stringify({v:1,made:1,done:{old:1}})]]);
let dest=null;const env={document:{currentScript:{getAttribute(){return null}},querySelector(s){return s==='.cart[aria-pressed=true]'?els['#rack'].children.find(x=>x.attrs['aria-pressed']==='true'):els[s]},querySelectorAll(s){return [els['#all'],els['#fav'],els['#recent']]},createElement(){return new El()}},navigator:{},window:{isSecureContext:false},performance:{now(){return 0}},localStorage:{getItem(k){return data.get(k)},setItem(k,v){data.set(k,v)}},history:{replaceState(a,b,c){env.location.hash=c}},location:{hash:'#fly',assign(u){dest=u}},innerHeight:600,addEventListener(){},matchMedia(){return {matches:true}},requestAnimationFrame(){},setTimeout(){},clearTimeout(){}};
vm.runInNewContext(runtime,env);
const carts=()=>els['#rack'].children.filter(x=>x.className==='cart');
const card=name=>carts().find(x=>x.attrs['aria-label']===name);
assert.equal(carts().length,11);assert.equal(card('飛行紀元 福爾摩沙').attrs['aria-pressed'],'true'); assert.equal(els.h2.textContent,'飛行紀元 福爾摩沙');
assert.equal(card('噶瑪蘭尼亞（建置中）').disabled,true); assert.equal(card('噶瑪蘭尼亞（建置中）').onclick,undefined);
els['#star'].onclick();assert.equal(JSON.parse(data.get('deck-fly')).fav,true);
els['#play'].onclick();assert.equal(dest,'https://sky-frontier-formosa.vercel.app/');assert.equal(JSON.parse(data.get('deck-fly')).count,1);
els['#recent'].onclick();assert.equal(card('飛行紀元 福爾摩沙').attrs['aria-pressed'],'true');
els['#fav'].onclick();assert.equal(carts().length,3);assert.ok(card('飛行紀元 福爾摩沙'));assert.ok(card('校園回收十關'));
els['#all'].onclick();for(const [name,url] of [['三國弈：千軍','./qianjun/?v=0.6.0'],['服事大作戰','./servant-defense/'],['折翼之後','./after-the-fall/play-426.html'],['音符守護者','./音符守護者/'],['墨彩對決','./墨彩對決/'],['校園回收十關','./校園回收十關/']]){card(name).onclick();els['#play'].onclick();assert.equal(dest,url)}
card('閃閃造型師').onclick();assert.equal(els.strong.textContent,'2 份通告 · 1 張封面');assert.equal(els['#star'].textContent,'★');els['#play'].onclick();assert.equal(dest,'./閃閃造型師/anime.html?v=040');assert.equal(JSON.parse(data.get('deck-star')).count,6);assert.equal(JSON.parse(data.get('starstylist-shoujo-v03')).coins,190);
assert.equal(JSON.parse(data.get('deck-eco')).count,4);
assert.equal(JSON.parse(data.get('deck-land')).count,2);
console.log('PASS: 11 cards, disabled land, Fly link/count/favorite/recent, six previous routes, new stylist route and summary, existing local saves preserved');
