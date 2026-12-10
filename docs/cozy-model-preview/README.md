# 窩居 · Cozy Room — 開發說明

[正式體驗](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/)

## 本地構建
```bash
npm ci
COZY_MODEL_PREVIEW=1 node tools/build-cozy-preview.mjs
npm test
python -m http.server 8000 --directory docs
```
以 `/cozy-model-preview/` 進入同一正式住宅。原公開住宅模型檔及原方案儲存識別碼保持不變。最新正式構建為 **18.5-detail26-r16（Detail 26.16）**；版本化入口、離線資源及保存識別碼相容。版本歷史與測試詳見 [CHANGELOG](../../CHANGELOG.md)，配樂與第三方家具授權另見 [audio-LICENSE](audio-LICENSE.md)、[catalog-LICENSE](catalog-LICENSE.md)。歷史正式版由 Git 提交保留，不另建立第二套正式住宅網站。

正式連結已統一使用 Detail 26.16；舊版本可透過 Git 歷史回滾。
