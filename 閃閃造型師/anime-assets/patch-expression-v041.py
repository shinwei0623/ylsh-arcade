from pathlib import Path
import sys
if len(sys.argv)!=3: raise SystemExit('usage: python patch-expression-v041.py input-v040.html output-v041.html')
p=Path(sys.argv[1]); s=p.read_text()
start=s.index('function mixExpression('); end=s.index('function portraitURL(',start)
replacement="""// v0.4.1: align the original painted mouth to each hairstyle's actual landmarks.
const MOUTH_BASE=[[211,253],[210,255],[210,254],[210,254],[210,263],[210,261],[210,255],[211,258],[210,254],[210,256]];
const MOUTH_EXPR=[[210,260],[211,264],[210,265],[210,268],[210,264]];
function patchWeight(n,core,feather){
 const t=Math.max(0,Math.min(1,(Math.abs(n)-core)/feather));return 1-t*t*(3-2*t);
}
function mixExpression(data,mask,expression,expressionMask,expr,id){
 if(expr==='smile')return;
 const [tx,ty]=MOUTH_BASE[id],[sx,sy]=MOUTH_EXPR[FACE_EX.indexOf(expr)];
 // A fully opaque inner patch replaces both lips, including lower teeth and corners;
 // only the surrounding skin is feathered. Do not blend the old smiling pixels.
 const patches=[
  [174,200,174,200,25,12,6,5],
  [246,200,246,200,25,12,6,5],
  [tx,ty,sx,sy,34,15,7,5]
 ];
 for(const [cx,cy,dx,dy,rx,ry,fx,fy] of patches){
  for(let y=Math.max(0,cy-ry-fy);y<=Math.min(PRH-1,cy+ry+fy);y++)for(let x=Math.max(0,cx-rx-fx);x<=Math.min(PRW-1,cx+rx+fx);x++){
   const ox=x-cx+dx,oy=y-cy+dy;if(ox<0||ox>=PRW||oy<0||oy>=PRH)continue;
   const i=(y*PRW+x)*4,j=(oy*PRW+ox)*4;
   // Round the mouth patch so its corners cannot cross the cheek/jaw outline.
   const z=Math.hypot((x-cx)/rx,(y-cy)/ry);
   let w=rx===34?patchWeight(z,1,.22):patchWeight(x-cx,rx,fx)*patchWeight(y-cy,ry,fy);
   if(rx===34&&z>.90){
    const a=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2],b=.2126*expression[j]+.7152*expression[j+1]+.0722*expression[j+2];
    // Keep dark strands or outline pixels out of the feathered skin ring.
    const guard=Math.max(0,Math.min(1,(Math.min(a,b)-72)/46));
    w*=guard;
   }
   if(!w||data[i+3]<20||expression[j+3]<20)continue;
   for(let c=0;c<3;c++){data[i+c]=data[i+c]*(1-w)+expression[j+c]*w;mask[i+c]=mask[i+c]*(1-w)+expressionMask[j+c]*w;}
  }
 }
}
"""
s=s[:start]+replacement+s[end:]
s=s.replace("if(ch.expr!=='smile'){let ex=pxCell(portraitAssets[0],10+FACE_EX.indexOf(ch.expr),PRW,PRH,PRCOL);mixExpression(d,ex.data,ch.expr)}","if(ch.expr!=='smile'){const eid=10+FACE_EX.indexOf(ch.expr),ex=pxCell(portraitAssets[0],eid,PRW,PRH,PRCOL),em=pxCell(portraitAssets[1],eid,PRW,PRH,PRCOL);mixExpression(d,mask,ex.data,em.data,ch.expr,id)}")
s=s.replace('v0.4.0 星光預算挑戰','v0.4.1 星光預算挑戰')
# Expose deterministic renderer only through existing QA helper if present.
assert 'mixExpression(d,mask,ex.data,em.data,ch.expr,id)' in s
assert len(s)-len(p.read_text())<3000
Path(sys.argv[2]).write_text(s)
