/* v0.9: local stable IDs, original assets only. No connection to a live roster. */
(function(root){
 const registry={};
 const add=(id,file,title,source,year,kind,cohort=null)=>registry[id]={id,file,title,source,year,kind,cohort};
 const scans=[1,11,8,8,7,7,8,1,1,8,9,10,9,10,11,20,21,21,21,21];
 const views=['綠色封頁','校舍前的樹影','操場邊的紅磚樓','棕櫚樹下','光落在白牆上','草地與老樹','幾座熟悉的校門','門廊的輪廓','校史頁下的校舍','花開在走廊邊','藍色長廊','樹下的教室','沿著樹蔭走','校門與校徽','散落的校園相片','樹梢與屋頂','校徽下的入口','穿過紅色廊柱','天色漸晚','留一面牆，給光'];
 const years=views.map((title,i)=>{let year=1996+i,term=84+i,id='book-campus-'+term;add(id,'c'+term+'.jpg',title,term+' 學年度・第 '+(49+i)+' 屆畢業紀念冊｜校景原頁，館藏檔序 '+String(scans[i]).padStart(3,'0'),year,'畢冊校景');return {year,term,edition:49+i,id,title}});
 const pairs=[
 {id:'gate',name:'校門',oldTerm:97,old:'past1',now:'now1',source:'97 學年度畢冊掃描 010・校門局部',note:'從校徽到校門口，兩個年代留下不同角度的入口。'},
 {id:'arch',name:'拱形立面',oldTerm:97,old:'past4',now:'now4',source:'97 學年度畢冊掃描 010・拱形立面局部',note:'注意建築的弧線和舊照中的水池。'},
 {id:'unity',name:'全校一家',oldTerm:98,old:'past52',now:'now52',source:'98 學年度畢冊掃描 011・全校一家局部',note:'那四個字，同樣連著不同年代的校園。'},
 {id:'column',name:'藍牆白柱',oldTerm:103,old:'past43',now:'now43',source:'103 學年度畢冊檔序 021・白柱局部',note:'從另一個角度再看看白柱與藍牆。'}];
 pairs.forEach(p=>{add(p.old,p.old+'.jpg',p.name+'・當年',p.source,p.oldTerm+1912,'舊校景');add(p.now,p.now+'.jpg',p.name+'・114學年度','114 學年度畢冊廠商校景 '+p.now.slice(3),2026,'近年校景')});
 add('trees','now13.jpg','下課，樹蔭裡的路','114 學年度畢冊廠商校景 13',2026,'近年校景');
 add('window','now55.jpg','窗外的午後','114 學年度畢冊廠商校景 55',2026,'近年校景');
 const c305='2007-95-305',c306='2010-98-306',c108a='2008-96-108',c108b='2014-102-108';
 add('trip305','trip305.jpg','班級合照・再靠近一點','95 學年度・2007 畢冊 305 班掃描 040',2007,'班級合照',c305);
 add('day305','day305.jpg','班級活動・那天的陽光','95 學年度・2007 畢冊 305 班掃描 039',2007,'班級活動',c305);
 add('roll305','roll305.jpg','305 班原始班級頁','95 學年度・2007 畢冊 305 班第 68 頁',2007,'班級頁',c305);
 add('field306','field306.jpg','306 班草地合照','98 學年度・2010 畢冊 306 班第 88 頁',2010,'班級合照',c306);
 add('class306','class306.jpg','306 班級合照','98 學年度・2010 畢冊 306 班第 88 頁',2010,'班級合照',c306);
 add('roll306','roll306.jpg','306 班原始班級頁','98 學年度・2010 畢冊 306 班第 88 頁',2010,'班級頁',c306);
 add('teacher-96-108','96.jpg','96 學年度 108 班導師原照（證據）','96 學年度・第61屆教師頁，館藏掃描目錄檔序 007',2008,'教師原照',c108a);
 add('teacher-102-108','102.jpg','102 學年度 108 班導師原照（證據）','102 學年度・第67屆教師頁，畢冊 PDF 第16個檔案頁',2014,'教師原照',c108b);
 const classes=[
 {id:c305,year:2007,term:95,no:'305',title:'再靠近一點',cover:'trip305',assets:['trip305','day305','roll305'],context:'book-campus-95',body:'有人站著、有人蹲著，有人乾脆躺在最前排。把這些班級活動與合照留在一起，才有那一屆的味道。',teacher:'T-YLSH-0001'},
 {id:c108a,year:2008,term:96,no:'108',title:'另一個開學日',cover:'book-campus-96',assets:[],evidence:['teacher-96-108'],context:'book-campus-96',body:'該冊教師資料記載康立曄老師擔任108班導師。展示的是該冊校園原頁，不是108班合照。',teacher:'T-YLSH-0001'},
 {id:c306,year:2010,term:98,no:'306',title:'大家看鏡頭',cover:'field306',assets:['field306','class306','roll306'],context:'book-campus-98',body:'原始班級頁寫下「班導兼英文老師」。草地合照與班級頁，保留了學生看向鏡頭的那個瞬間。',teacher:'T-YLSH-0001'},
 {id:c108b,year:2014,term:102,no:'108',title:'六年後，再讀到108',cover:'book-campus-102',assets:[],evidence:['teacher-102-108'],context:'book-campus-102',body:'與2008年不同屆別。該冊同樣記載康立曄老師擔任108班導師。校園原頁僅提供時代背景，未找到可確認的班級合照。',teacher:'T-YLSH-0001'}
 ];
 const teachers=[
 {id:'T-YLSH-0001',name:'康立曄',department:'英文科',description:'從305班到306班，再到兩次108班。翻開原始畢冊，看同一位老師和不同屆學生一起留下的校園記憶。',cover:'trip305',yearrange:'1996–2015 既有試作史料',yearStart:1996,yearEnd:2015,cohorts:[c305,c108a,c306,c108b],kind:'rich',real:true,film:'summer-return.html',notice:'本頁由既有試作所核對的原始畢冊資料編排；展示年份不是任教年限的認定。尚未取得個別照片對外公開授權。',externalId:null},
 {id:'DEMO-SPARSE',name:'單頁故事樣板',department:'合成測試',description:'如果只找到一張可靠的原頁，也可以保留一段簡短、完整而有質感的故事。不需放大人物肖像或填造經歷。',cover:'book-campus-95',yearrange:'版型測試・非真實教師',kind:'sparse',real:false,cohorts:[],notice:'此處使用共用校園原頁示範構圖，沒有聲稱照片和特定教師有關。'},
 {id:'DEMO-NOPHOTO',name:'無個人照片樣板',department:'合成測試',description:'尚未找到可核對的人物照片時，保留簡潔的文字編輯頁。資料未核對前不產出公開故事。',cover:null,yearrange:'版型測試・非真實教師',kind:'none',real:false,cohorts:[],notice:'尚無確認的個人史料。示範不對應任何實際老師。'}
 ];
 const data={assets:registry,years,pairs,classes,teachers,byClass:Object.fromEntries(classes.map(c=>[c.id,c])),byTeacher:Object.fromEntries(teachers.map(t=>[t.id,t]))};
 if(typeof module==='object'&&module.exports)module.exports=data;else root.MUSEUM=data;
})(typeof globalThis==='object'?globalThis:this);
