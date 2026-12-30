# 閃閃造型師 v0.4.0 星光預算挑戰
2026-12-30｜使用者希望每次通告前先玩不同的短小遊戲，達成目標賺預算、採買精品衣物、提升通告評分。保留 v0.3.2 的 85 件完整光影精繪素材、13 通告、髮型/染色、照片、角色與舊存檔。新版未修改任何既有圖集。

流程：接通告 → 6 種遊戲抽選 → 達標後獎勵 55–106 遊戲金幣 → 衣櫃購物 → 依風格標籤及客戶願望得到 1–3 星 → 原拍照／演戲／走秀作為表演關卡。表演另有 10–35 元小額酬金，收入核心改為預備挑戰。也能從首頁星光工作室自由接單或於衣櫃再賺預算。未達標不扣既有金幣，不給獎勵，可重玩或換種類；沒有付費、廣告、真實金錢、體力。提示每局兩次。

六種玩法：
- 寶石三消：相鄰交換、三連消除、重力連鎖、無解時洗牌。無效交換不扣步。
- 星光轉珠：一條最多十二次相鄰交換的路徑，放手結算所有匹配；累積連組。
- 布料拼圖：選擇布片後放置，完整行列消除，三件一組補貨。
- 精品合成：4×4 滑動，兩個同值升階，於限定步數合成 32/64。
- 配件記憶：6–8 對精繪服飾，由 85 件衣櫃隨機取樣，翻牌配對。
- 色彩連線：同色相鄰含對角、至少三顆的一筆路徑，消除後補珠。

不使用第三方原作美術、程式、名稱或音樂。機制研究：
- Candy Crush 官方關卡目標與交換：https://candycrush.zendesk.com/hc/en-us/articles/360000754897-Which-game-modes-will-I-find
- 神魔之塔官方轉珠規則：https://en.towerofsaviors.com/tutorial/
- 2048 開源參考：https://github.com/gabrielecirulli/2048
- 記憶配對：https://github.com/taniarascia/memory
- 10block 觸控/方塊拼圖：https://github.com/viliceq/10block
- SameGame 群組重力機制：https://github.com/triqui/samegame-engine
所有新增規則為新寫的 dependency-free JS，CSS 原創寶石材質，無直接拷貝開源程式。

抽選使用一組六款洗牌的 bag，跨輪避免立即重複。每局以不同種子生成盤面；剩餘 bag、已領收入小票及進度同原 v0.3 存檔 key（starstylist-shoujo-v03）；本地儲存不等同跨裝置同步，舊分頁可能覆寫新狀態，不要同時使用。未完局重新開頁從首頁繼續，已達標獎勵即寫入、重覆點擊不會重複支付。

驗收：6 模式 × 5 難度 × 180 種子共 5,400 局規則模擬，600 次抽選；模擬是策略求解器，不代表真人通關率，較高階合成為較難的挑戰。390px Chromium 六模式實玩達成目標、一次入帳、買金色皇冠、重新整理確認保留原進度。320px 視窗與輸掉不扣幣及咖啡店完整通告（預算→購衣→三星評價）另做實際瀏覽器測試。真 iPhone 滑動操作待驗。
源碼：budget-engine.js（純規則、CommonJS 測試）、budget.css、budget-v040-rebuild/budget-ui.js（UI/交易）、build.py（搭配前版 base.html）與測試。執行 npm 的 Playwright 用實際 Chromium；不需要打包伺服器，使用靜態 HTTP 開啟，勿直接 file://。原 v0.3.2 Git pin 5399f9e 保存。

重建方法：從固定舊版 git blob 取得 base.html（在 rebuild/ 下執行 git show 5399f9e170f881f0bf21cebb91c07d7015088005:閃閃造型師/anime.html > base.html），執行 python build.py 產生 anime.html；將核對後的版本放回遊戲目錄才部署。搭配同版本 budget-engine.js 和 budget.css。規則測試：node test-budget.cjs；有本機 Chromium/Playwright 與 repo root 的 HTTP 測試伺服器時，可從 rebuild/ 執行 UI 測試（8733 連接埠及路徑見程式）。balance.json 是策略求解模擬完整統計。
