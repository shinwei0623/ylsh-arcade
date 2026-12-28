# 《折翼之後》卷一　遊戲原始碼

打包時間：2026-12-28（Asia/Taipei）
對應線上版本：artifact 1797946577-bb87

## 資料夾

- `game/`：可以直接玩的遊戲
  - `index.html`：全部程式（HTML、CSS、JavaScript 都在這一個檔案）
  - `sprites/`：人物動作圖、紙娃娃立繪
  - `props/`：房舍、車馬、陶甕、樹等道具圖
  - `tex/`：地面材質與台灣地形遠山全景
- `tools/`：重新製作美術用的工具（不玩遊戲不需要）
  - `bake/`：three.js 烘圖頁（bake.html 人物、bake2.html 道具），`model/` 是 Quaternius CC0 模型
  - `blender/`：Blender 水墨風烘圖腳本（chars.py 主角、chars2.py 配角、doll.py 紙娃娃、props.py 道具、export.py 從 three.js 匯出 GLB）
  - `dem/render.py`：內政部 20 m 地形 → 遠山全景
  - `test/`：自動試玩機器人與截圖腳本（Playwright）

## 怎麼在自己電腦上玩

瀏覽器不允許直接雙擊開啟時讀取圖片，所以要開一個本機伺服器：

```
cd game
python -m http.server 8000
```

再用瀏覽器開 http://localhost:8000
字型（思源宋體、霞鶩文楷）從 Google Fonts 載入，離線時會改用系統字型。

也可以把 `game/` 整個資料夾放上 GitHub Pages 或任何靜態網站空間。

## 重新烘圖（進階）

- Blender 腳本：`pip install bpy`（Blender 5.x 的 Python 模組），在 `tools/blender` 執行 `python chars.py`，輸出到 `/tmp/ink/out`（路徑寫在腳本開頭，可自行修改）
- three.js 烘圖：在 `tools/bake` 執行 `npm install`，再用本機伺服器開 bake.html / bake2.html

## 素材授權

- 人物模型與動作：Quaternius Universal Animation Library 1、2（CC0）
- 馬：Quaternius（CC0）
- 材質：Poly Haven（CC0）
- 遠山地形：內政部 20 公尺數值地形模型（政府資料開放授權條款，需標示出處；正式發行前請再確認）
- 字型：Noto Serif TC、LXGW WenKai TC（SIL OFL）

## GitHub Pages 版

遊戲入口為 `after-the-fall/index.html`，支援本機關卡檢查點存檔。戰鬥途中重開會從該關簡報開始。
原始美術工具存於 `_dev/after-the-fall-tools/`；大型烘圖模型原檔留在使用者提供的 ZIP，本次不隨網頁發布。
