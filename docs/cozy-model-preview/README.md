# 窩居 · Cozy Room — Detail 26.28

**[正式遊戲入口](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/)**

發布版本：`18.5-detail26-r28`（2026-12-14）。全屏四季載入、真實家具逐件出場、約 1.8 秒漸變、進度條內粒子及減少動態模式。無手門鈴及鐵閘使用專案擁有者的實錄，木門沿用原聲，鋼琴以原生媒體輸出，在真正進屋後從零開始。依浴室照片更新淋浴配件，開場和鳥瞰預設顯示全高牆體；原住宅布局、固定場景、住客及存檔相容。

![26.28 實際桌面入口](../../assets/screenshots/cozy28-desktop-ready.webp)

## 在本機查看正式版

在倉庫根目錄執行：

```bash
python3 -m http.server 8000 --directory docs
```

開啟 [本機入口](http://localhost:8000/cozy-model-preview/)。此目錄已包含正式版的編譯資產；請保留上層住宅模型與資料檔。

## 開發與構建

```bash
npm ci
node tools/build-detail26-r28.mjs
npm test
```

26.28 使用獨立版本的主程式、更新門鈴與鐵閘實錄和 r26 未改動的歡迎頁樣式與提示程式，service worker 會在成功讀取新入口後切換快取。不重新編碼三首配樂，保持原有音檔和儲存鍵。若短時間仍顯示舊頁，重新載入即可。

## 存檔與音樂

遊戲進度依瀏覽器和網站來源分開儲存。在「設定 → 完整遊戲備份」可攜帶住宅方案、住客、照料及主題進度、遊戲偏好。自選本機音樂檔不包含在備份內。舊存檔沿用，無須清除網站資料。

開場《Amberlight》、進屋原鋼琴及倉鼠世界《Echoes Of Home》共用音量與開關。原曲從房內鏡頭穩定後的第一個音開始；受瀏覽器限制時，正常操作或音樂按鈕可重試有聲播放。

[主 README 與最新實際畫面](../../README.md) · [完整更新紀錄](../../CHANGELOG.md) · [音樂授權](audio-LICENSE.md) · [家具授權](catalog-LICENSE.md)
