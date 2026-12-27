// Junction rows: abcd / efgh / ijkl / mnop. Each gate follows one route.
const layouts={
 5:['mijfghd','abfgcd'],
 6:['mnjkl','aefghd'],
 7:['miefjkl','abfghd'],
 8:['mnjkl','aefgcd'],
 9:['mijnokl','abfghd'],
 10:['mijnokl','aefgcd'],
 11:['mijfgcd','abfjkopl'],
 12:['mnjkl','abfghd'],
 13:['mijfgcd','abfghd','njkl'],
 14:['miefghd','abfjkl','nokghd'],
 15:['mijfghd','aefbcd','njkl'],
 16:['mnjfghd','abfgkl','okjfgcd'],
 17:['miefjkl','abfgcd','nokghd'],
 18:['mnjkgcd','aefghd','okghd'],
 19:['mijfgcd','abfjkl','nokghd'],
 20:['miefgkl','abfghd','nokjfghd'],
 21:['mijfgcd','aefjkl','nokjfghd','cbfjkl'],
 22:['mijfgkl','abfjkghd','nokjfghd'],
 23:['mnjfghd','abfjkl','nokjfgcd','cbfjkl'],
 24:['mijfgcd','aefjkopl','nokjfghd','cbfjkl']
};
const xs=[120,330,550,758],ys=[120,244,366,490];
function point(ch){const n=ch.charCodeAt(0)-97;return [xs[n%4],ys[n>>2]]}
export function venue(l,base){
 const plan=layouts[l.id];if(!plan)return base;
 const routes=plan.map((str,i)=>{
 const nodes=[...str.replaceAll(' ','')].map(point),[x,y]=nodes[0];
 return [i<2?[0,y]:[x,i===2?560:0],...nodes,[900,nodes.at(-1)[1]]]
 });
 const slots=[58,212,391,490,660,817].flatMap(x=>[185,308,429].map(y=>[x,y]));
 const usable=slots.filter(([x,y])=>routes.some(r=>r.slice(1).some(([u,v],i)=>{const [a,b]=r[i];return Math.hypot(x-Math.max(Math.min(x,Math.max(a,u)),Math.min(a,u)),y-Math.max(Math.min(y,Math.max(b,v)),Math.min(b,v)))<115})));
 return {...base,routes,slots:usable,network:true}
}
