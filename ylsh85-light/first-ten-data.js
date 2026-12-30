/* First batch of 10: only confirmed archive and historical arrival evidence. Raw HR data is not part of this website. */
(function(root){
function extend(D){
 const A=D.assets,C=D.classes,T=D.teachers;
 const add=(id,file,title,source,year,kind,cohort=null)=>A[id]={id,file:'first-ten/'+file+'.jpg',title,source,year,kind,cohort};
 const cohort=(teacher,year,term,no,title,body,cover,page,groupSource,pageSource,roleSource)=>{
   const id=year+'-'+term+'-'+no,primary=cover,detail=page;
   add(primary,primary,year+'・'+no+'班班級照片',groupSource,year,'班級合照',id);
   add(detail,detail,year+'・'+no+'班原始班級頁',pageSource,year,'班級頁',id);
   const c={id,year,term,no,title,cover:primary,assets:[primary,detail],context:'book-campus-'+term,body,teacher,roleSource,sourceLabel:'原班級史料；導師身分由畢冊文字／檔名核對，未標定照片中的每位人物。'};
   C.push(c);D.byClass[id]=c;return id;
 };
 const sourceNote='歷史聘期表的到校年份與115-1公開課表名單交叉核對；不代表已核實全時段連續服務，照片僅供校慶閱覽。';
 const records=[
 {id:'T-YLSH-0002',name:'李溫良',department:'國文科',arrivalYear:1994,yearrange:'1994 到校・2006／2010 班級及2012文集',yearStart:1994,yearEnd:2012,cover:'li-2010-301-group',description:'從2006年的304班、2010年的301班，再到《風雅青春》學生詩文選。這是一條從導師班級走向文字創作的記憶線。',cohorts:[],works:['poetry5-cover'],facts:[{year:2006,role:'304 班導師',source:'94 學年度畢冊教師頁・掃描 006（印刷第9頁）'},{year:2007,role:'秘書',source:'95 學年度畢冊教師頁・掃描 006（印刷第8頁）'}]},
 {id:'T-YLSH-0003',name:'林文郁',department:'科別待核對',arrivalYear:1994,yearrange:'1994 到校・2012 畢冊',yearStart:1994,yearEnd:2012,cover:'lin-2012-314-group',description:'314班以雜誌封面、團體照與運動場景編排自己的青春。把當年的班級記憶重新翻開。',cohorts:[],facts:[]},
 {id:'T-YLSH-0004',name:'沈碧照',department:'科別待核對',arrivalYear:1996,yearrange:'1996 到校・2008／2011 畢冊',yearStart:1996,yearEnd:2012,cover:'shen-2011-313-group',description:'2008年的307班、2011年的313班，畢冊保留不同年級的導師記錄與班級合照。',cohorts:[],facts:[{year:2008,role:'307 班導師',source:'96 學年度畢冊・掃描 006（印刷第9頁）'}]},
 {id:'T-YLSH-0005',name:'鄭雅心',department:'國文科',arrivalYear:1996,yearrange:'1996 到校・2012 文集編輯',yearStart:1996,yearEnd:2012,cover:'poetry5-cover',description:'有些記憶不是相片，而是一冊學生寫下的文字。從2012年《風雅青春5》出發，閱讀有她參與編輯的校園文藝作品。',cohorts:[],works:['poetry5-cover'],facts:[{year:2010,role:'畢冊列為專任教師',source:'98 學年度畢冊・掃描 009（印刷第17頁）'}]},
 {id:'T-YLSH-0006',name:'黃淑玲',department:'科別待核對',arrivalYear:1997,yearrange:'1997 到校・2006 畢冊',yearStart:1997,yearEnd:2012,cover:'huang-2006-305-group',description:'2006年的305班畢冊以漫畫主題、校外活動和兩種合照留下自己的風格；也保存了導師的姓名。',cohorts:[],facts:[{year:2005,role:'205 班導師',source:'93 學年度畢冊・掃描 006（印刷第9頁）'},{year:2012,role:'205 班導師',source:'100 學年度畢冊共同頁・二年級導師原檔名'}]},
 {id:'T-YLSH-0007',name:'藍國華',department:'科別待核對',arrivalYear:1999,yearrange:'1999 到校・2008／2010／2012 畢冊',yearStart:1999,yearEnd:2012,cover:'lan-2012-305-group',description:'從2008年309班、2010年303班到2012年305班，多冊導師記錄與最後一冊的合照，讓班號與年份重新有了故事。',cohorts:[],facts:[{year:2008,role:'309 班導師',source:'96 學年度畢冊・掃描 006（印刷第9頁）'},{year:2010,role:'303 班導師',source:'98 學年度畢冊・掃描 008（印刷第14頁）'}]},
 {id:'T-YLSH-0008',name:'詹芙娟',department:'科別待核對',arrivalYear:1999,yearrange:'1999 到校・2008／2012 畢冊',yearStart:1999,yearEnd:2012,cover:'zhan-2012-301-group',description:'2008年303班與2012年301班，都留下了她的導師記錄。2012年的畢冊用一幅草地隊形和手寫姓名，講出自己的班級故事。',cohorts:[],facts:[{year:2008,role:'303 班導師',source:'96 學年度畢冊・掃描 006（印刷第9頁）'}]},
 {id:'T-YLSH-0009',name:'賴明良',department:'科別待核對',arrivalYear:1999,yearrange:'1999 到校・2008／2012 畢冊',yearStart:1999,yearEnd:2012,cover:'lai-2012-313-group',description:'幾屆畢冊的不同班號，連成導師記憶。2012年313班用撲克牌與集體合照做成一本屬於自己的畢冊。',cohorts:[],facts:[{year:2008,role:'310 班導師',source:'96 學年度畢冊・掃描 006（印刷第9頁）'},{year:2011,role:'213 班導師',source:'99 學年度畢冊第15頁'}]},
 {id:'T-YLSH-0010',name:'陳建欣',department:'科別待核對',arrivalYear:1999,yearrange:'1999 到校・2010–2012 畢冊',yearStart:1999,yearEnd:2012,cover:'chen-2012-312-group',description:'2010年112班、2011年212班、2012年312班的導師記錄，配上班級自己創作的黑板風格與活動合照。',cohorts:[],facts:[{year:2010,role:'112 班導師',source:'98 學年度畢冊・掃描 009（印刷第16頁）'},{year:2011,role:'212 班導師',source:'99 學年度畢冊第15頁'}]}
 ];
 const M=Object.fromEntries(records.map(t=>[t.id,t]));
 function bind(id,c){M[id].cohorts.push(c)}
 bind('T-YLSH-0002',cohort('T-YLSH-0002',2010,98,'301','一起走過的三〇一','原班級畢冊印刷第28–29頁使用黑白棋格與許多活動照片。教師頁確認301班導師為李溫良。','li-2010-301-group','li-2010-301-page','98 學年度畢冊掃描 Page015.jpg・印刷第29頁完整照片局部','98 學年度畢冊掃描 Page015.jpg・印刷第28–29頁','98 學年度畢冊掃描 Page008.jpg・印刷第14頁'));
 bind('T-YLSH-0003',cohort('T-YLSH-0003',2012,100,'314','十四班的青春刊物','班級原冊採用了雜誌封面、團體攝影與動作照片，保留那一屆的創意。導師資料記載林文郁。','lin-2012-314-group','lin-2012-314-activity','100 學年度原檔 314-1.pdf・印刷第185頁，原圖按閱讀方向旋轉取圖','100 學年度畢冊 book/194.jpg・第194頁','100 學年度共同頁・三年級導師 314導師 林文郁.jpg'));
 bind('T-YLSH-0004',cohort('T-YLSH-0004',2011,99,'313','站在一起的三一三班','第64屆313班的原始合照，前排坐著師長，後排的學生一起比手勢。畢冊第14頁記載沈碧照老師為313班導師。','shen-2011-313-group','shen-2011-313-page','99 學年度原圖 group/013.jpg；與畢冊第173頁下方同一原始照片','99 學年度畢冊 book/173.jpg・第173頁','99 學年度畢冊 book/014.jpg・第14頁'));
 bind('T-YLSH-0006',cohort('T-YLSH-0006',2006,94,'305','一班同學的漫畫世界','2006年305班畢冊由印刷第68頁起使用漫畫風格；這張團體照、活動頁和導師頁一起留下可核對的班級記錄。','huang-2006-305-group','huang-2006-305-page','94 學年度掃描 img94-040.jpg・印刷第77頁原始團體照局部','94 學年度掃描 img94-040.jpg・印刷第76–77頁','94 學年度教師頁掃描 img94-006.jpg・印刷第9頁'));
 bind('T-YLSH-0007',cohort('T-YLSH-0007',2012,100,'305','班級合照裡的國華師','班級原頁上有「國華師」的文字與整班正式合照。把原始合照完整抽出，原頁可點開對照。','lan-2012-305-group','lan-2012-305-page','100 學年度原圖 305-1.jpg・第77頁合照局部','100 學年度畢冊 book/077.jpg・第77頁','100 學年度共同頁・三年級導師 305導師 藍國華.JPG'));
 bind('T-YLSH-0008',cohort('T-YLSH-0008',2012,100,'301','草地上的班級故事','「301’s Story」以草地上的集體隊形和學生手寫姓名作為開場。原頁第29頁有詹芙娟姓名。','zhan-2012-301-group','zhan-2012-301-page','100 學年度原圖 301-1.jpg・第28頁原始班級隊形照片局部','100 學年度畢冊 book/029.jpg・第29頁','100 學年度共同頁・三年級導師 301導師 詹芙娟.JPG'));
 bind('T-YLSH-0009',cohort('T-YLSH-0009',2012,100,'313','撲克牌裡的第十三班','原班級頁以撲克牌作主題，班級合照與個人照片一起出現。三年級導師檔名確認賴明良。','lai-2012-313-group','lai-2012-313-page','100 學年度原圖 313-1.jpg・第172–173頁原始班級合照局部','100 學年度畢冊 book/172.jpg・第172頁','100 學年度共同頁・三年級導師 313導師 賴明良.JPG'));
 bind('T-YLSH-0010',cohort('T-YLSH-0010',2012,100,'312','黑板上的312','黑板、字母拼排與活動照片構成312班的班級專頁；第170–171頁的座位合照保留那一屆的青春。','chen-2012-312-group','chen-2012-312-page','100 學年度原圖 312-6.jpg・第171頁原始班級團照局部','100 學年度畢冊 book/160.jpg・第160頁','100 學年度共同頁・三年級導師 312導師 陳建欣.JPG'));
 // Work-led exhibition: real published cover and independently verified named editorial credit, not a portrait or scenery filler.
 add('poetry5-cover','poetry5-cover','《風雅青春5》封面','國立宜蘭高中《風雅青春5》100學年度學生詩文選，2012年4月；原檔 5-7封面及封底.pdf 右半封面，設計圖案為原書封面。',2012,'教師參與作品');
 D.works={'poetry5-cover':{id:'poetry5-cover',year:2012,title:'把學生的文字留下來',desc:'2012年4月出版的《風雅青春5》是宜中100學年度學生詩文選，正式版權頁將鄭雅心與李溫良列為編輯之一，並非主編或作者。',credit:'原冊編輯名單與宜中官方國文科版權頁一致；封面使用原版書影。',url:'https://www.ylsh.ilc.edu.tw/ischool/publish_page/27/?cid=767'}};
 records.forEach(t=>{t.real=true;t.kind='rich';t.notice=sourceNote+(t.id==='T-YLSH-0005'?' 本頁暫不使用未核實的個人活動照，先展示老師參與的實際作品。':' 班級照片不以外貌推定照片中人物姓名。');D.byTeacher[t.id]=t;T.push(t)});
 const k=D.byTeacher['T-YLSH-0001'];k.arrivalYear=1995;k.yearrange='1995 到校・既有畢冊專題';k.notice=sourceNote+' 108班兩筆只有導師記錄，未找到已確認班級合照，所以不把校景拿來當個人照片。';
 D.firstTen=['T-YLSH-0002','T-YLSH-0003','T-YLSH-0001','T-YLSH-0004','T-YLSH-0005','T-YLSH-0006','T-YLSH-0007','T-YLSH-0008','T-YLSH-0009','T-YLSH-0010'];
 D.selectionNote='舊聘期表到校日與115-1課表教師名單交叉核對；1999年8月1日五位同日到校，先做已取得原班級素材的四位，張雲翔老師同年資列下一批；不是以同日資料排名。';
 D.teachers.sort((a,b)=>{let i=D.firstTen.indexOf(a.id),j=D.firstTen.indexOf(b.id);return (i<0?100:i)-(j<0?100:j)});
 D.classes.sort((a,b)=>a.year-b.year||a.no.localeCompare(b.no));
 return D;
}
if(typeof module==='object'&&module.exports)module.exports=extend;else extend(root.MUSEUM);
})(typeof globalThis==='object'?globalThis:this);
