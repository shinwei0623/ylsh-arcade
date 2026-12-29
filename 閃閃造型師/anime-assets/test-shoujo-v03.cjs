const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'anime.html'),'utf8'),legacy=fs.readFileSync(path.join(root,'index.html'),'utf8');
function ext(s){let js=s.split('</script><script>{')[1].split('/* ===== 小圖示 ===== */')[0];let ctx=vm.createContext({});vm.runInContext(js+";const esc=s=>String(s).replace(/[&<>\"]/g,'');globalThis.qa={IT,POSE,HAIR,SKIN,HAIRC,EYEC,EXPR,PATS,COL,doll,thumb};",ctx);return ctx.qa}
const a=ext(src),b=ext(legacy);let cases=0;
assert(Object.keys(a.IT).length===Object.keys(b.IT).length+3);
for(const id of Object.keys(b.IT))assert.equal(JSON.stringify(a.IT[id].slice(0,7)),JSON.stringify(b.IT[id].slice(0,7)),id);
assert.deepEqual(Object.keys(a.HAIR),Object.keys(b.HAIR));assert.deepEqual(Object.keys(a.POSE),Object.keys(b.POSE));
assert.equal(JSON.stringify(a.COL.slice(0,b.COL.length)),JSON.stringify(b.COL));
const ch={skin:1,hair:'wave',hairC:1,eye:0,expr:'smile'};
function check(svg){assert(svg.startsWith('<svg'));assert(svg.endsWith('</svg>'));assert(!/(NaN|undefined|Infinity)/.test(svg));assert(svg.includes('data-avatar="shoujo-03"'));cases++}
for(const [id,item] of Object.entries(a.IT)){
 check(a.thumb(id,{}));
 for(const pose of Object.keys(a.POSE))for(const [pat] of a.PATS){check(a.doll(ch,{[item[1]]:id},{[id]:{c:'#c58d97',a:'#264a4d',p:pat}},{pose}))}
}
for(const hair of Object.keys(a.HAIR))for(let skin=0;skin<a.SKIN.length;skin++)for(let eye=0;eye<a.EYEC.length;eye++)for(const [expr] of a.EXPR)check(a.doll({...ch,hair,skin,eye,expr},{dress:'d_atelier_silk',shoes:'f_atelier_boot'},{},{pose:'stand'}));
const oldJobs=legacy.slice(legacy.indexOf('const JOBS='),legacy.indexOf('const RC=')),newJobs=src.slice(src.indexOf('const JOBS='),src.indexOf('const RC='));assert.equal(newJobs,oldJobs);
assert(src.includes("const KEY='starstylist-shoujo-v03', LEGACY_KEY='starstylist-v1'"));assert(!src.includes('setItem(LEGACY_KEY'));
console.log(Object.keys(b.IT).length+' original items preserved plus '+(Object.keys(a.IT).length-Object.keys(b.IT).length)+' new; '+cases+' SVG renders, all item metadata and exact original job list verified');
