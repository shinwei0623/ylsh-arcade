const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const old=fs.readFileSync('anime-v031.source.txt','utf8'),newer=fs.readFileSync('release/anime.html','utf8');
function metadata(html){let s=html.split('</script><script>{')[1].split('/* ===== 頭髮 ===== */')[0];let c=vm.createContext({});vm.runInContext(s+';globalThis.meta=Object.fromEntries(Object.entries(IT).map(([k,v])=>[k,v.slice(0,7)]));',c);return JSON.stringify(c.meta)}
assert.equal(metadata(old),metadata(newer));assert.equal(old.slice(old.indexOf('const JOBS='),old.indexOf('const RC=')),newer.slice(newer.indexOf('const JOBS='),newer.indexOf('const RC=')));
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM||chromium.executablePath(),headless:true,args:['--no-sandbox']});let p=await b.newPage({viewport:{width:390,height:844}});let err=[];p.on('pageerror',e=>err.push(e.message));await p.goto('http://127.0.0.1:8732/'+encodeURIComponent('閃閃造型師')+'/anime.html');await p.waitForFunction(()=>document.querySelector('#app')?.dataset.wardrobe==='ready');
let r=await p.evaluate(rows=>{let q=window.__shoujoQA,c={skin:2,hair:'long',hairC:2,eye:4,expr:'grin'},count=0,fail=[];
for(const i of rows){let look={dress:'d_sun',shoes:'f_atelier_boot',head:'h_bow',face:'g_round',neck:'n_pearl',hand:'a_bag',back:'w_angel'};if(['top','bottom'].includes(i.slot)){delete look.dress;look.top='t_star';look.bottom='b_jean'}look[i.slot]=i.id;
let dye={[i.id]:{c:'#4279d8',a:'#f0e2d1',p:'stripe'}};let out=q.cover({t:'光影驗收',bg:'room',pose:'stand',d:'2026/12/30',ch:c,look,dye,name:'TEST',n:0});
if(!out.includes('data-wardrobe-id="'+i.id+'"')||out.includes('wardrobe-loading'))fail.push(i.id);else count++}
return {covers:count,fail}},JSON.parse(fs.readFileSync('catalog.json')));assert.equal(r.fail.length,0);assert.equal(err.length,0);console.log(r,'metadata & 13 jobs exact');
await p.locator('#nm').fill('TEST');await p.locator('[data-a=made]').click();await p.locator('[data-a=brief][data-v=cafe]').click();
console.log('brief actions',await p.locator('#pn button').evaluateAll(bs=>bs.map(b=>[b.dataset.a,b.dataset.v,b.innerText.slice(0,30)])));
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
