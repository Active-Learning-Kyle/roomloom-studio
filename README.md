# 窩居 · Cozy Room
### V18.5 · Detail 25 — 公開虛構示例

把家，住成喜歡的樣子。Cozy Room 是一個以奶油色調呈現的互動式家居布置與虛擬小屋體驗。

[開啟獨立公開示例](https://active-learning-kyle.github.io/roomloom-studio/cozy-room-demo/) · [新版操作影片](https://active-learning-kyle.github.io/roomloom-studio/cozy-room-demo/media/) · [修改日誌](CHANGELOG.md) · [GitHub 專案](https://github.com/Active-Learning-Kyle/roomloom-studio)

> **版本說明：** 本公開示例的住宅格局、尺寸、模型與倉鼠小屋全為獨立創作的虛構示例，不是使用者的真實住宅，也不會載入或覆蓋其他版本的存檔。既有正式連結及歷史版本保留。私人住宅版本、私人媒體、原始照片及新自選音樂不屬於本公開包。

## 特色

- **開始大廳與動畫：** 真實 3D 家具逐區彈入、準備進度及輪換提示；完成後可旋轉／縮放，並選擇正常入屋或新手教學。入口才觸發大門開啟與入屋鏡頭。
- **立體布置：** 3D 鳥瞰、2D 平面、室內體驗；選擇與多選、群組拖動、旋轉、調整尺寸、家具改色、撤銷、重做、儲存及放棄修改。
- **物品庫與照片：** 家具、植物、燈飾、電器及原創藝術品分類，實際程序化模型縮圖。可選擇擺放的平面，將桌面物件附著至支承面。照片採用本機四視角輪廓估算及自動裁切，預覽、尺寸確認後才放入。這是近似 3D 外形，不是專業測量。
- **室內體驗：** WASD、滑鼠／觸控環視、右鍵蹲下、手機搖桿、跳躍、坐下及躺下。日夜切換、燈、門、投影幕、電器、洗手設備等示例互動。
- **倉鼠小屋：** 獨立虛構棲息場景及觀察鏡頭、食水、移動用品、個體作息、互動、配對與築巢。示意遺傳規則、隨機性別、成長、最多十位虛擬住客；離世先四腳朝天與 X 眼，再淡出及靈魂上升。生命時間僅在觀察時累積。此機制是虛擬遊戲，不是真實飼養或遺傳預測。
- **完整教學：** 22 步逐一操作，以高亮與向量小手指向目標；完成後使用者自行按繼續。練習方案與真實示例存檔隔離。
- **適應屏幕：** 桌面、手機直屏、手機橫屏；設定、可調減少動態、中文／English、手機安全區及局部情境工具列。
- **本機與離線：** 使用獨立示例存檔及獨立 PWA scope。首次載入後可離線開啟核心 3D 場景；背景配樂沿用原公開原創曲目《庭院微風》的已有 URL，不在本次提交音訊，未快取的音樂仍需網絡。

## 實際畫面

| 桌面大廳 | 手機直屏 | 手機橫屏 |
|---|---|---|
| ![Desktop](https://active-learning-kyle.github.io/roomloom-studio/cozy-room-demo/media/desktop-lobby.webp) | ![Portrait](https://active-learning-kyle.github.io/roomloom-studio/cozy-room-demo/media/portrait-lobby.webp) | ![Landscape](https://active-learning-kyle.github.io/roomloom-studio/cozy-room-demo/media/landscape-inside.webp) |

所有圖片與操作影片只錄製虛構示例。照片教學用的是獨立生成的幾何輪廓。

## 頁面與操作

- [開啟公開虛構示例](https://active-learning-kyle.github.io/roomloom-studio/cozy-room-demo/)
- [完整操作影片](https://active-learning-kyle.github.io/roomloom-studio/cozy-room-demo/media/)
- [既有 Detail 23 原版入口（保存不變）](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/)
- [Detail 23 回滾點](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail23)

## English

Cozy Room is a warm, interactive 3D home-design sandbox. This Detail 25 public demonstration uses an entirely fictional independent floorplan and habitat. It includes a preparation lobby, room and furniture editing, three view modes, local image silhouette reconstruction, simulated pet life and a 22-step hands-on tutorial. Its local plan and worker scope are separated from the previous edition. Real household measurements, original photographs, personal media and new private music are not included.

## 驗收

- 公開示例：7 項單元測試通過，桌面、手機直屏及橫屏各完整走完 22 步操作教學（共 66 步），三種佈局大廳、入屋、物品庫、倉鼠觀察與設定皆經瀏覽器測試。
- 合成 PNG、JPEG 及 EXIF 旋轉 JPEG 的匯入、取消、模型放置、保存與離線重開通過。
- 實體 iPhone 音訊輸出、相機、系統照片選擇器及 HEIC 尚待實機驗證。

## 開發

獨立示例源碼：[fictional-demo](fictional-demo/)。核心 3D 由 Three.js 驅動。參考該目錄的建置說明。MIT license for original code; see the Three.js license for its bundled dependency.
