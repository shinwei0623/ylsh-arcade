const assert=require('node:assert/strict'),E=require('../budget-engine');
let modeStats={};
for(let level=0;level<=4;level++)for(let mode of E.modes){let wins=0,total=0,avg=0,min=Infinity,max=-Infinity;
for(let seed=1;seed<=180;seed++){const g=E.newRound(mode,level,seed);if(mode==='match'||mode==='spin')assert.equal(E.matches(g.board).cells.length,0);let steps=0;
while(E.outcome(g)==='playing'&&steps++<100){
 if(mode==='match'||mode==='spin'){let path=E.bestMatch(g.board);assert(path);let z=E.matchTurn(g.board,path,g.r,mode==='spin');assert(z.valid);g.board=z.board;g.score+=mode==='spin'?z.groups:z.total;g.moves++}
 if(mode==='chain'){let path=E.chainHint(g.board);assert(path);let z=E.chainTurn(g.board,path,g.r);assert(z.valid);g.board=z.board;g.score+=z.total;g.moves++}
 if(mode==='blocks'){let h=E.blockHint(g.board,g.pieces);if(!h){g.pieces=E.blockPieces(g.board,g.r);h=E.blockHint(g.board,g.pieces);if(!h){g.moves=g.limit;break}}let z=E.placeBlock(g.board,g.pieces[h[0]],h[1]);assert(z.valid);g.pieces[h[0]]=-1;g.board=z.board;g.moves++;g.score+=z.lines;if(g.pieces.every(k=>k<0))g.pieces=E.blockPieces(g.board,g.r)}
 if(mode==='merge'){let d=E.mergeHint(g.board);if(!d){g.moves=g.limit;break}let z=E.mergeSlide(g.board,d,g.r);assert(z.valid);g.board=z.board;g.score=Math.max(...g.board);g.moves++}
 if(mode==='memory'){const first=g.board.findIndex((_,i)=>!g.matched.includes(i));const other=g.board.findIndex((v,i)=>i!==first&&v===g.board[first]&&!g.matched.includes(i));assert(other>=0);g.matched.push(first,other);g.moves++;g.score++}
}
let reward=E.reward(g);if(E.outcome(g)==='win'){wins++;assert(reward>=55&&reward<=106);avg+=g.moves;min=Math.min(min,reward);max=Math.max(max,reward)}else assert.equal(reward,0);total++}
modeStats[mode+'-'+level]={win:wins+'/'+total,averageMoves:wins?+(avg/wins).toFixed(1):null,rewards:wins?[min,max]:[]}
}
let r=E.rng(124),bag=[],last=null,cycle=[];for(let i=0;i<600;i++){let x=E.chooseMode(bag,last,r);assert.notEqual(x.mode,last);last=x.mode;bag=x.bag;cycle.push(x.mode);if(cycle.length===6){assert.equal(new Set(cycle).size,6);cycle=[]}}
assert(!E.matchTurn(E.stableBoard(E.rng(1)),[0,35],E.rng(2)).valid);
assert(!E.chainTurn(Array(36).fill(0),[0,1,0],E.rng(3)).valid);
assert(!E.placeBlock(Array(36).fill(1),0,0).valid);
console.log(JSON.stringify(modeStats,null,1));
