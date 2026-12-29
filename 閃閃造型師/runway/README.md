# 閃閃造型師・光影秀場 v0.1
2026-12-30 Asia/Taipei｜PixiJS 精品原創美術試作

- 入口：`/閃閃造型師/runway/`，原先 `/閃閃造型師/` 的 103KB 遊戲原封不動。
- 採原創透明角色圖及分離上衣／裙裝／飾品的 RGBA 圖層，原版有不同角色設計；共 9 種上衣與裙裝搭配、3 種場景及 3 種額外飾品選擇。不同色款保留同一衣版，不是 9 個不同模型。
- PixiJS 8.16.0 MIT (本機 vendor；npm sha1 46335d01a80074a5b619fddeccb4a1e06930e7db)。官方 https://pixijs.com/2d 及 https://github.com/pixijs/pixijs 。WebGL/WebGPU 啟用 MeshPlane 網格，無 GPU 時降級至 PixiJS Canvas Sprite；降級不做局部網格變形。模型走秀為 2D 擺動、鏡頭推進及定格挑戰，不是完整骨架步態，沒有外部音樂或 API。
- 9.4 秒三次定格挑戰，照片下載與最多六張本機作品；獨立 localStorage key `ylsh-fashion-atelier-v01`，不碰既有遊戲或雲端資料。
- 原創角色由內建 image generation 產生，提示：transparent sprite sheet, identical adult fashion model with ivory blouse and midnight teal midi skirt, warm eyes, chestnut hair, painterly anime fashion concept art, no logos or text; second alternate blush rose blouse and taupe skirt. 保留可編輯源圖於 _source，交付時使用第一角色加獨立遮罩變色；第二角色非實際遊戲素材。prepare_assets.py 文件供後續繼續精修（來源以高品質 WebP 保存，重新執行輸出可能略有壓縮差異）。
- 驗收：Node 語法通過；Chrome 真實網頁 Canvas Sprite 降級成功，衣服混配、晨光、金色胸針、拍照、3/3 定格、2 張作品及重新載入留存通過。GPU 網格與 iPhone 真機尚未驗收。
