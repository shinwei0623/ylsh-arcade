export const guide=`
<section class="careguide">
<h3>疲勞與輪班</h3>
<p>點人物看目前處理力。頭頂數字是疲勞百分比，條越長越累。點「休息區」可查看離崗同工、候補與剩餘時間。秒數均為遊戲時間，暫停或整備時不倒數。</p>
<dl>
<dt>綠色 0–39%　正常</dt><dd>每次出手增加疲勞，在崗每秒恢復 1.45 點。每累積 10 點，單次處理力下降 5.5 個百分點。</dd>
<dt>黃色 40–59%　吃力</dt><dd>40% 時只剩 78% 處理力。讓愛宴或機動支援靠近，或安排同工搭配。</dd>
<dt>橙色 60–79%　疲勞</dt><dd>60% 時只剩 67%，人物開始冒汗。趁空檔點人物，再點「休息」。</dd>
<dt>紅色 80–99%　快過載</dt><dd>80% 時只剩 56%。建議輪班，或用全場協調降低 35 點。升級減 15 點，每波結束減 28 點。</dd>
<dt>停 5 秒　服事過載</dt><dd>到 100% 強制離崗 5 秒，每秒減 12 點。不能提前叫回原班，可用候補接手。波次結束解除停工。</dd>
<dt>休　主動休息</dt><dd>波次中有疲勞才可休息，免費，每秒減 14 點。歸零或波次結束自動回崗，也可點「回崗」。休息或過載時不處理事件、不提供加成。</dd>
<dt>輪班　同職候補</dt><dd>波次中點有疲勞的人物。首次花 25 資源安排同職候補，不占新崗位，保留等級，後續免費互換。離崗原班每秒減 10 點，帶著剩餘疲勞回來。過載倒數未完不能換回。撤回會一併解散候補，輪班費不退。</dd>
<dt>愛宴補給與機動支援</dt><dd>愛宴組 165 範圍內的其他在崗同工每秒多減 2 點。機動支援 175 範圍內改為每秒減 4.5 點，並減少出手疲勞。兩種可合計 6.5 點，同種不疊加。點補給者看虛線範圍。</dd>
<dt>同工搭配　青色連線</dt><dd>點人物 → 搭配 → 選 210 範圍內的尚未搭配的同工。雙方在崗時，每次出手的新增疲勞自己承擔 70%，搭檔承擔 30%。搭檔也可能過載。點手冊上方「搭配圖鑑」查看各組加成。一人休息或過載時暫停分擔與加成，調度超距或撤回會解除。</dd>
<dt>敬拜、天候與設備</dt><dd>司會靠近敬拜團（180 內）處理力增加 20%。第 9 關起，附近天候事件讓出手疲勞多 70%，招待與機動支援免疫，機動支援也能保護鄰隊。第 13 關起，附近設備故障降低 22% 處理力，靠近控台可免除。</dd>
</dl></section>`;
export function status(t){
 return t.off?'停 '+Math.ceil(t.off)+'秒':t.resting?'休息':t.fatigue>=80?'快過載':t.fatigue>=60?'疲勞':t.fatigue>=40?'吃力':'正常'
}
export function tint(t){
 return t.off?'#ff7260':t.resting?'#8edbff':t.fatigue>=80?'#ff725f':t.fatigue>=60?'#ffac63':t.fatigue>=40?'#ffe372':'#a6efa0'
}
export function carePanel(g,t){
 const a=g.care(t);
 const rate=t.off?12:t.resting?14:a.rate;
 const info=[status(t),'疲勞後效能 '+(g.active(t)?Math.round(100-.55*t.fatigue):0)+'%','每秒 −'+rate];
 if(g.active(t)&&a.meal)info.push('愛宴補給');
 if(g.active(t)&&a.support)info.push('機動支援');
 if(a.buddy)info.push((a.linked?'分擔 30%':'暫停分擔')+' · '+g.unitInfo(a.buddy).name);
 if(t.bench)info.push('候補 '+Math.floor(t.bench.fatigue)+'%'+(t.bench.off?' 停 '+Math.ceil(t.bench.off)+'秒':''));
 return info.join('　')
}
