# 窩居 · Cozy Room — 開發說明

[正式體驗](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/)

## 本地構建
```bash
npm ci
COZY_MODEL_PREVIEW=1 node tools/build-cozy-preview.mjs
npm test
python -m http.server 8000 --directory docs
```
以 `/cozy-model-preview/` 進入同一正式住宅。原公開住宅模型檔及原方案儲存識別碼保持不變。本次構建為 **18.5-detail26-r18-unified（Detail 26.18）**；版本化入口、離線資源及保存識別碼相容。版本歷史與測試詳見 [CHANGELOG](../../CHANGELOG.md)，配樂與第三方家具授權另見 [audio-LICENSE](audio-LICENSE.md)、[catalog-LICENSE](catalog-LICENSE.md)。歷史正式版由 Git 提交保留，不另建立第二套正式住宅網站。


唯一正式入口：[窩居 · Cozy Room](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/)。

- 設定新增「完整遊戲備份」與上份存檔恢復，舊房屋 JSON 保持獨立相容。完整備份保留遊戲資料和個人偏好，不會上傳或包含本機音樂檔。
