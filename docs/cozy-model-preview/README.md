# 窩居 · Cozy Room — Detail 26.35

**[正式遊戲入口](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/)**

發布版本：`18.5-detail26-r35`。調整倉鼠臉頰、短絨毛、刨地動作及路線引導。

![26.29 實際桌面入口](../../assets/screenshots/cozy29-desktop-ready.webp)

## 在本機查看正式版

在倉庫根目錄執行：

```bash
python3 -m http.server 8000 --directory docs
```

開啟 [本機入口](http://localhost:8000/cozy-model-preview/)。此目錄已包含正式版的編譯資產；請保留上層住宅模型與資料檔。

## 開發與構建

```bash
npm ci
# 已附模型。如需重建，請先安裝 Python 3 和 NumPy，依序執行以下三個腳本。
python3 tools/bake-grounded-dig.py
python3 tools/bake-pudding.py
python3 tools/bake-cloudcoat.py
node tools/build-detail26-r35.mjs
npm test
```

26.35 使用獨立版本的主程式。Service worker 會在成功讀取新入口後切換快取。若短時間仍顯示舊頁，重新載入即可。

已附四個模型檔。若要從原始網格重建，先執行 `node tools/bake-hamster-poses.mjs`，再用已安裝 NumPy 和 SciPy 的 Python 執行 `python3 tools/bake-sleep-r3.py`。

## 存檔與音樂

遊戲進度依瀏覽器和網站來源分開儲存。在「設定 → 完整遊戲備份」可攜帶住宅方案、住客、照料及主題進度、遊戲偏好。自選本機音樂檔不包含在備份內。舊存檔沿用，無須清除網站資料。

開場《Amberlight》、進屋原鋼琴及倉鼠世界《Echoes Of Home》共用音量與開關。原曲從房內鏡頭穩定後的第一個音開始；受瀏覽器限制時，正常操作或音樂按鈕可重試有聲播放。

[主 README 與最新實際畫面](../../README.md) · [完整更新紀錄](../../CHANGELOG.md) · [音樂授權](audio-LICENSE.md) · [家具授權](catalog-LICENSE.md)
