const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const s=fs.readFileSync(require('node:path').join(__dirname,'..','studio-v02.js'),'utf8');
const start=s.indexOf('const briefs='),end=s.indexOf('const KEY=',start);
const scoreText=s.slice(start,end)+';globalThis.qa={briefs,scoreStyle,styleFeedback};';
const ctx=vm.createContext({});vm.runInContext(scoreText,ctx);const {briefs,scoreStyle,styleFeedback}=ctx.qa;
let count=0;
for(let b of briefs)for(let c=0;c<2;c++)for(let t=0;t<3;t++)for(let k=0;k<3;k++)for(let sc=0;sc<3;sc++)for(let j=0;j<3;j++){
 let state={collection:c,top:t,skirt:k,scene:sc,jewel:j};let n=scoreStyle(b,state);assert(n>=0&&n<=55);assert.equal(n===55,styleFeedback(b,state).length===0);for(let h=0;h<=3;h++){assert(n+15*h<=100);count++}
}
for(let b of briefs)assert.equal(scoreStyle(b,{collection:b.collection,top:b.tops[0],skirt:b.bottoms[0],scene:b.scene,jewel:b.jewel}),55);
assert(s.includes("KEY='ylsh-fashion-atelier-v02', LEGACY='ylsh-fashion-atelier-v01'"));
assert(!s.includes('setItem(LEGACY'));
console.log(count,'style + timing evaluations, all bounds + feedback passed');
