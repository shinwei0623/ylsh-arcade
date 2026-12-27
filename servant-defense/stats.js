export function summarize(rows,key){
 let shown=0,chosen=0,completed=0,activated=0,wins=0,decisions=0,activewins=0,times=0,a=0,b=0,diff=0;
 for(const r of rows)if(r.skill===key){
  shown+=r.shown;chosen+=r.chosen;completed+=r.completed;activated+=r.activated;wins+=r.wins;decisions+=r.decisions;activewins+=r.activewins;times+=r.times;
  if(r.completed&&r.others){a+=r.completed;b+=r.others;diff+=r.wins-r.completed*r.otherwins/r.others}
 }
 const share=shown?chosen/shown:null,rate=completed?activated/completed:null,win=completed?wins/completed:null,effect=a?diff/a:null;
 const flag=!shown?'未出現':decisions<30?'樣本不足':!chosen?'零人次選用':chosen/decisions<.15?'低選用':'一般';
 return {shown,chosen,completed,activated,wins,decisions,activewins,times,a,b,share,rate,win,effect,flag}
}
