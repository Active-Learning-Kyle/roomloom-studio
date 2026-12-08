<div align="center">
  <img src="docs/cozy-model-preview/brand-a2.png" width="96" alt="窩居 Cozy Room">
  <h1>窩居 · Cozy Room</h1>
  <p><strong>把家，住成喜歡的樣子。</strong></p>
  <p>在自己的小窩裡，布置家具、感受日夜，照顧可愛的小住客。</p>
  <p><a href="https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/"><strong>立即體驗 · Play now →</strong></a>　·　<a href="#如何開始">如何開始</a>　·　<a href="#english">English</a>　·　<a href="CHANGELOG.md">更新日誌</a></p>
</div>

![Cozy Room 小窩大廳](assets/screenshots/detail26-original-home.webp)

## 關於窩居

窩居是一款在瀏覽器中運行的 3D 家居布置與生活模擬遊戲。你可以重新搭配家具與配色，在房間裡自在走動，也可以在倉鼠遊樂小鎮陪伴小住客。不需要註冊或下載專業建模軟體，電腦和手機皆可體驗。

## 你可以做什麼？

| 功能 | 體驗 |
| --- | --- |
| 家居布置 | 挑選家具、掛畫及藝術品；移動、旋轉、調整尺寸與材質色彩，支援多選與整組拖動。 |
| 三種視圖 | 在 3D 鳥瞰、2D 平面及室內體驗之間自由切換。 |
| 沉浸生活 | 開關門、燈、電器與日夜模式；走近家具坐下、躺下或休息。 |
| 倉鼠小屋 | 探索遊樂小鎮、觀察住客的作息與成長，補充食水、調整用品、輕點與牠們互動。 |
| 相片物件 | 上傳多角度照片，在本機建立可編輯的近似 3D 物件。 |
| 個人方案 | 保存、撤銷、重做、匯出備份及分享方案；完整資源快取後支援離線。 |

![倉鼠遊樂小鎮](assets/screenshots/detail26-original-habitat.webp)

倉鼠小世界是虛擬遊戲玩法，並非現實飼養指南。

## 如何開始

1. 打開 [窩居](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/)。
2. 等小窩準備好，拖動全屋預覽，選擇「進入小窩」或「新手教學」。
3. 完成實際操作引導後，開始布置你的溫馨小家；記得保存修改。

| 操作 | 電腦 | 手機 |
| --- | --- | --- |
| 轉動視角 | 左鍵拖動 | 滑動畫面 |
| 前後左右移動 | WASD / 方向鍵 | 左下浮動搖杆 |
| 縮放 | 滾輪 | 雙指縮放 |
| 蹲下 / 站起 | 右鍵 / C | 蹲下按鈕 |
| 跳躍 / 起身 | Space | 跳躍按鈕 |
| 編輯物件 | 雙擊 | 雙擊 |
| 生活互動 | 點擊或靠近物件 | 輕點或靠近物件 |

設置中可重播教學、切換語言、日夜模式、調整音樂及介面布局。背景鋼琴配樂預設開啟；若瀏覽器限制有聲自動播放，首次正常操作即可啟動。音量及開關會記住你的偏好。

## 保存與隱私

方案與倉鼠遊戲資料保存在自己的瀏覽器。換裝置或清除網站資料前，請先匯出備份。照片物件在本機處理，不會將原始照片上傳到伺服器。

## 開發與授權

使用 Three.js、WebGL 和 JavaScript。本地運行：

```bash
git clone https://github.com/Active-Learning-Kyle/roomloom-studio.git cozy-room
cd cozy-room
python -m http.server 8000 --directory docs
```

開啟 [localhost:8000/cozy-model-preview/](http://localhost:8000/cozy-model-preview/)。技術構建及版本細節見 [開發說明](docs/cozy-model-preview/README.md) 和 [CHANGELOG](CHANGELOG.md)。程式採 MIT 授權；另見 [家具模型](docs/cozy-model-preview/catalog-LICENSE.md) 及 [配樂](docs/cozy-model-preview/audio-LICENSE.md) 的授權。

## English

**Cozy Room** is a browser-based 3D home design and life simulation game. Arrange furniture and artwork, explore a furnished home, enjoy interactive lights and appliances, or care for the little residents of the hamster playground.

- Switch between 3D, 2D floor plan, and first-person views.
- Edit furniture, colors, dimensions, and placement; save or export your layouts.
- Explore the live hamster habitat, care for residents, and watch their daily routines.
- Follow the interactive tutorial and enjoy the piano soundtrack with adjustable volume.

[Play Cozy Room](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/) on desktop or mobile. Your plans stay in your browser. See the [changelog](CHANGELOG.md) for updates and [build notes](docs/cozy-model-preview/README.md) for development.
