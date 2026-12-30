# 宜中遊戲室 · 七合一卡帶 4.2.1

校園回收十關、墨彩對決、音符守護者、噶瑪蘭尼亞、線的另一端、抓住雅博渡口、閃閃造型師。

GitHub Pages 從 main 根目錄發布。首頁為 index.html。另有 play.html 可用於更新舊離線快取。遊戲存檔依網域與瀏覽器分開保存。

## 本機執行

在根目錄執行 `python -m http.server 8101`，開啟 http://localhost:8101/ 。

## 開發

各遊戲目錄包含遊戲程式及素材。共用選單與測試位於 _dev，重建時先將 _dev 內容複製到工作副本的根目錄，執行 npm ci、npm test、npm run build。更新任何遊戲後請執行 node offline.mjs 更新離線快取版本。請勿將 node_modules 發布到網站。

音符守護者的豎琴與過載電吉他取樣來源及授權見音符守護者/snd/tim-source.zip。

## 4.2.9 · 飛行紀元 福爾摩沙

新增第 11 張卡帶，連到現行民航飛行模擬站 https://sky-frontier-formosa.vercel.app/ 。需連線；飛行進度仍由該站儲存，合集僅保存收藏及開啟次數。噶瑪蘭尼亞維持建置中。首頁與 play.html 使用 runtime/deck-429-fly.js，舊版執行檔保留。執行 `node _dev/fly-regression.cjs` 驗證新增入口和原有卡帶路由。

## 4.3.0 · 閃閃造型師 星光預算挑戰

正式卡帶保持原 ID `star`，入口改為 `閃閃造型師/anime.html?v=040`。v0.4.0 含六款隨機通告前挑戰與 85 件光影衣飾。舊 `閃閃造型師/index.html` 原樣保留，舊版存檔可由新版首次啟動讀入；新版存檔與收藏鍵不變。存檔搬家支援新舊兩種造型記錄。首頁、play.html 使用 `runtime/deck-430-star.js`，目前正式執行檔為此檔，舊版 runtime 保留。離線快取換版並納入新版素材；離線預載有個別網路失敗時仍以線上為準。執行 `node _dev/star-regression.cjs` 驗證卡帶入口及既有路由。
