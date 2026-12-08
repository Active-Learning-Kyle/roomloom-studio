<div align="center">
  <img src="docs/cozy-model-preview/brand-a2.png" width="94" alt="窩居 Cozy Room 品牌標誌">
  <h1>窩居 · Cozy Room</h1>
  <p><strong>把家，住成喜歡的樣子。</strong></p>
  <p>在瀏覽器裡布置自己的家、感受日夜生活，讓每一個想法先在 3D 空間中實現。</p>
  <p>A local-first, interactive 3D home design and life simulator for desktop and mobile.</p>
  <p>
    <a href="https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail26-r4"><strong>立即體驗 / Play now →</strong></a> ·
    <a href="#快速開始">快速開始</a> ·
    <a href="#功能與操作">功能與操作</a> ·
    <a href="#english">English</a> ·
    <a href="CHANGELOG.md">更新日誌</a>
  </p>
  <p>
    <a href="https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail26-r4"><img src="https://img.shields.io/badge/Cozy_Room-18.5_Detail_26.4-A87C5C" alt="Cozy Room 18.5 Detail 26.4"></a>
    <img src="https://img.shields.io/badge/tests-214%2F214-526D58" alt="214 of 214 release tests passed">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-C2A47C" alt="MIT"></a>
    <img src="https://img.shields.io/badge/Three.js-WebGL-263732" alt="Three.js WebGL">
  </p>
</div>

## 最新正式版 · 18.5 Detail 26.4

**2026-12-08** · [立即進入原本的小窩](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail26-r4)

本專案的正式住宅始終使用原來的住宅。原本的住宅、牆體及平面模型檔案完全不變，選定的 B 款夢幻遊樂小鎮僅替換倉鼠小屋本身。其他家具、格局與既有方案不另行更換。

![原住宅實際大廳（住宅與 HIG 佈局維持不變）](assets/screenshots/detail26-original-home.webp)

![已確認的 B 款倉鼠小屋](assets/screenshots/detail26-original-habitat.webp)

- 延續已確認的桌面與手機直橫屏介面、22 步新手教學、設定、沉浸操作、家具及藝術品庫、照片近似模型、臥室與廚房等既有修正。
- 倉鼠小屋：B 款精細奶油風夢幻遊樂小鎮、原有連通管道、跑輪、照料與移動用品、獨立個體作息、配對、虛擬出生與成長、四腳朝天貼面 X 眼和靈魂告別；新增造景不宣稱已具有各項乘坐動畫。
- Detail 26.1：單一保存／撤銷／重做／放棄操作，避免工具列重複。Detail 26.2：三毛色連續胖圓睡眠姿態、鼻尖呼吸泡及醒來破裂。
- **Detail 26.4**：新增真正連續步行、減速停步、降低重心、側身蜷曲入睡及隨呼吸的鼻泡；觸碰喚醒時破泡。手機點按依可見身體取樣。 [觀看連續入睡動畫（MP4）](assets/videos/detail26-4-hamster-walk-to-sleep.mp4)。
- **新鋼琴配樂**：採用專案擁有人最新提供、曲目及錄音已獲公開發布授權的鋼琴演奏。58.752 秒循環，載入時即嘗試播放；保留持久化音量、開關及重試。
- 已批准的原住宅模型檔案及其公開 Git 物件不變。舊版本升級測試確認 96 件非投影幕物品的原位置、顏色、尺寸不變；原始方案鍵、離線資源及住客資料保留。投影幕新開場依要求收起。
- Detail 26.4 已通過 214 項自動化回歸測試；包括連續蜷睡、配對生命週期、HIG 介面、舊方案及音訊。新配樂在桌面、手機直屏及橫屏實際驗證載入播放、循環、音量及關閉記憶；倉鼠觸碰喚醒在三種佈局實際驗證。詳見 [修改日誌](CHANGELOG.md)。新版實際 Service Worker 從 26.2 升級並離線播放新曲；96 件非投影幕家具的儲存位置、顏色與尺寸完全不變。實體 iPhone 尚未驗證。



## 關於窩居

**窩居（Cozy Room）** 是一個開源、以家居布置與沉浸式生活體驗為核心的 3D 網頁應用。不用安裝專業建模軟體，就能重新擺放家具、配色、檢查尺寸、在房間裡走動，亦能開關燈、坐在沙發上或觀察小倉鼠。

- 內置一套由真實小戶型住宅建模的可編輯示例：客廳、臥室、衣帽間、走廊、廚房、衛生間。
- 電腦、手機直屏與橫屏皆有專屬介面；繁體品牌、中文介面及 English。
- 本地優先，無需註冊帳戶、獨立後端或付費 API。支援本地方案、JSON 備份、分享與完整資源快取後的離線體驗。
- 這是一個生活與室內布置模擬器，不是施工測繪工具，也不是從零自動識別或繪製任何戶型的建築軟體。

## 歷史更新 · 18.5 Detail 23

**2026-12-07** · [在線正式版](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail26-r4) · [發布程式碼快照](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail23) · [完整 CHANGELOG](CHANGELOG.md)

Detail 23 延續「窩居 · Cozy Room」的統一品牌，以更安靜的操作介面、自然的生活互動及全新原創配樂為重點。保留既有模型、22 步互動教學、方案格式及存檔。

| 更新 | 說明 |
| --- | --- |
| 庭院微風 | 原創 84 BPM、45.714 秒無縫循環；最初載入頁即初始化播放器並嘗試播放，瀏覽器限制時首次有效觸碰即啟動。 |
| 保存工具 | 不再每次編輯都自動跳出保存提示；有未保存修改才顯示暖色小點，點磁碟圖示可展開撤銷、重做、保存與放棄，拖動時收起。 |
| 導覽與設定 | 手機右上語言及日夜切換；電腦與手機齒輪直接進入設定，集中燈光、房間全貌、歸位、收納箱及全屏。 |
| 投影幕 | 新方案預設收起、中性灰幕布，保留開關動畫；已保存的開關狀態不覆蓋。 |
| 附近操作 | 靠近且面向可見物件、短暫停留才提示，移動、轉頭或遠離即收起，保留直接點擊途徑。 |
| 音樂設定 | 預設開啟、24%；持久化音量和開關、播放狀態、重試；亦可選擇本機合法音檔，僅在本次使用，不上傳。 |

> 發布驗收：176/176 自動化測試通過；桌面、手機直屏及橫屏的操作介面、保存與近距離互動均以真實 Chromium 驗證。**實體 iPhone/Safari 有聲輸出尚待確認**；模擬手機不等於真機測試。見 [修改日誌](CHANGELOG.md)。

## 快速開始

1. 打開 [窩居正式入口](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail26-r4)，建議使用支援 WebGL 的瀏覽器。
2. 品牌準備頁顯示真實載入狀態；模型可渲染後，以同一套 3D 住宅逐區推近、家具彈入、拉遠轉場，同步推進布置進度。頂部大字圖文 Tips 自動輪換。
3. 等全部布置完成，大廳的全屋模型會慢慢旋轉；可以拖動環繞、滾輪或雙指縮放，但不能在大廳更改家具。
4. 選擇 **「進入小窩」** 正常體驗，或 **「新手教學」** 練習真實操作。兩條路線均先轉至大門在下方的正向鳥瞰，自外側下降至門前，鐵柵門及木門依序打開，再走入客廳。
5. 進入室內後可切換視角、探索或布置。若不熟悉操作，可在設定重播教學。使用「保存」保留修改。

已保存的方案不會因更新示例布局或進入教學而被覆蓋。首次使用建議完成教學；新方案的預設名稱為「我的溫馨小家」。

## 功能與操作

### 1. 三種視圖與跨裝置介面

| 3D 鳥瞰 | 2D 平面 | 室內體驗 |
| --- | --- | --- |
| 旋轉及縮放房間、查看家具與層次 | 檢查平面布局、間距及動線 | 第一人稱漫遊、環視及生活互動 |

![電腦：全屋 3D 鳥瞰及編輯面板](assets/screenshots/detail21-overview.webp)

- 電腦視角切換位於頂部；手機空間、物品、語言及日夜控制固定安全區頂部，三種視角位於底部，與搖杆、蹲下、跳躍等分開。右上齒輪直接進入設定，窄屏全屏入口集中於設定。
- 圖層可控制牆體、半透明天花板、頂燈及中心線；測距工具依序選擇起終點，讀取實際水平距離。
- 設定 → 介面布局可分別調整電腦、手機直屏、手機橫屏的面板停靠及九宮格浮層位置，預覽、保存或恢復預設。若控件被誤移到難以操作的位置，可用介面恢復入口，電腦快捷鍵為 `Alt+Shift+L`。
- 視圖選擇與常用操作提示常駐；通知以統一的奶油風樣式在指定位置出現，停留後淡出。

| 動作 | 電腦 | 手機 |
| --- | --- | --- |
| 環繞／縮放 | 3D 中拖動空白處、滾輪 | 拖動、雙指縮放 |
| 平移平面 | 2D 中拖動空白處 | 手勢平移 |
| 前後左右行走 | `W A S D` 或方向鍵 | 左下觸點喚起浮動搖杆 |
| 環視 | 左鍵拖動畫面空白處，`Q / E` 轉向；亦可啟用鼠標環視 | 右側滑動畫面，可與搖杆同時操作 |
| 蹲下／站起 | 鼠標右鍵或 `C` | 蹲下按鈕 |
| 跳躍／自坐躺起身 | `Space` | 跳躍按鈕 |
| 退出鼠標環視 | `Esc` | — |
| 全屏 | 全屏按鈕（視瀏覽器支援） | 同左 |

室內漫遊的相機允許穿過牆與物件，並不等同建築碰撞或安全仿真；家具編輯仍有碰撞檢查。

### 2. 家具庫與自訂物件

![統一添加物品：分類、樣式、實際模型縮略圖](assets/screenshots/detail21-catalog.webp)

- **98 款物品的實際模型縮略圖**，包含原有家具、27 款 Kenney CC0 家具、24 幅原創掛畫和 16 款陶瓷／雕塑等藝術擺件；依放置面篩選時只顯示適合的物品。
- 「添加物品」整合現成家具及照片生成，不再分成兩個重複入口。支援分類、搜尋及不同樣式。
- 先選地面、牆面、天花板或家具台面，亦可直接點選場景中的實際承托面，再選物件及確認放置；新物件加入後自動定位和選取。
- 預設配色與原家居一致：奶油白、淺木色、暖中性色。可自訂適合改色的材質，例如改琴身而保留琴鍵與金屬細節；既有物件顏色不被新預設覆蓋。
- 可編輯長、寬、高、位置、旋轉、整體縮放、鎖定比例及單面拉伸；也能複製、隱藏、收納至收納箱、跨房間移動或刪除。

### 3. 精準擺放、吸附與多選

| 功能 | 行為 |
| --- | --- |
| 累積多選 | 雙擊物件加入／解除選取，或勾選清單；拖動已選物件可整組移動，支援批量位移、換色、顯隱與刪除。 |
| 安裝與承托 | 植物、台燈、擺件吸附至桌面等有效水平面；地毯可位於家具下方，桌上物品隨桌移動。 |
| 掛件 | 掛畫、擱板、壁燈及鏡子沿安裝面移動；門掛鏡隨門開合，可取下再放置。吸頂燈可對齊房間中心。 |
| 檢查 | 根據牆、門框、物件與安裝面檢查移動、旋轉、縮放及保存；越界或碰撞時提示，拖動保留最近合法位置。 |
| 格點 | 預設 2 cm，另可選 1 / 5 / 10 cm 或自由移動；以當次拖動起點為基準，顯示實際格數及厘米。 |
| 軸向 | 智能直線、指定 X/Z 軸及牆面水平／垂直方向；亦可關閉輔助。 |
| 旋轉 | 每 90° 直角吸附及視覺提示，越過釋放閾值後恢復自由旋轉。 |

支援標準震動 API 的觸屏瀏覽器可選步進輕震（18 ms、間隔至少 60 ms）及直角輕震（22 ms）。碰撞、自由移動或停在原格不產生重複步進震動。iPhone Safari 不支援標準 Vibration API，數字與視覺回饋仍保留；不保證實體裝置有震感。

桌面使用單一頂部保存／撤銷／重做工具組；手機在編輯面板或情境歷史浮層擇一顯示，拖動時不遮擋。保留未存狀態、保存與放棄入口；轉屏時保留選取與未存修改。

### 4. 沉浸生活與真實家居互動

在同一房間、靠近並面向實際可見的互動物件，停留約 280 ms 才出現合適操作；轉頭、離開或開始移動便隱藏。也可以直接點擊物件，開關門及燈的按鈕在鼠標／手指點擊位置附近出現。單擊用於互動，雙擊用於編輯選取。

| 物件 | 可用互動 |
| --- | --- |
| 床、沙發、椅子、馬桶 | 床可躺下；客廳及衣帽間沙發可坐／躺；椅子、凳子和馬桶可坐。以家具高度形成視點，可自由環視，站起或跳躍退出。 |
| 燈具 | 點燈罩／燈泡附近開關，日夜模式、獨立燈具及燈光預設。 |
| 門、櫃門及收納 | 實際門板與鉸鏈動畫，鐵柵門、木門、廚房及水槽雙門、鏡櫃、抽屜等。 |
| 電視、電腦、曲面屏 | 開啟白屏、關閉恢復暗屏。 |
| 電器 | 空調開啟柔和風效、排氣扇旋轉；冰箱開門亮燈、關門熄燈；保留洗衣機等設備。 |
| 浴室與廚房 | 水龍頭連續水流、馬桶蓋開合、L 形淋浴隔斷兩扇獨立滑門。 |
| 生活細節 | 窗簾、預設收起的中性灰可收放投影幕、隨門移動的鏡子及各房間的實際家具。 |

模型迭代校正了臥室、衣帽間、梳妝台、梁及凹位，門上方一整片磨砂半透明玻璃、廚房雙窗與櫃門、四分之一圓復古拼花地毯、奶油純色沙發等。淋浴隔斷滑門保留兩條獨立軌道，開放轉角，路徑參與碰撞檢查。馬桶及其他未測尺寸採照片比例估算，並非施工實測。

### 5. 倉鼠觀察模式

![窩居中的實際 3D 倉鼠遊樂小鎮觀察模式](assets/screenshots/detail26-original-habitat.webp)

靠近籠子點「觀察倉鼠」，鏡頭平滑靠近並降低，進入專用觀察視角；可以拖動環繞、滾輪／雙指或按鈕縮放、歸位，退出還原原本的室內相機、朝向及控制。

- 初始灰色爸爸與白色媽媽，最多 10 位虛擬住客。性別、示意雙位點遺傳、配對、築巢、出生、成長與自然離世形成持續的小世界；每次新增一隻幼鼠，避免直系及同胞配對。新方案可自動配對，舊存檔保持其選擇。
- 倉鼠具有獨立活動和隨機停留行為：探索、食物、飲水、跑輪、休息及安全玩耍。正常步行慢慢停下、側躺彎成 C 字蜷睡，鼻泡隨呼吸變化，觸碰喚醒時破裂；自然離世四腳朝天、貼合面部的 X 眼、淡出與靈魂上升。
- 多層平台、不同墊料、躲藏區；透明中空管道七段與兩端斜坡共九段，兩端開口連接地面，能雙向穿管並返回籠內。
- 觀察的是場景中同一個持續活動的籠子，非播放錄像；不更改家具。採預生成連續網格及按可見性更新動畫，住客、用品與遊戲狀態儲存在本機；不在背景離線期間無限制推進生命週期。

此為虛擬寵物遊戲機制，並非現實倉鼠混養、繁殖或飼養指引。

### 6. 鋼琴配樂與背景音樂設定

**鋼琴配樂｜Piano Theme** · 最新授權演奏錄音，44.1 kHz，58.752 秒接縫循環。[音樂授權及致謝](docs/cozy-model-preview/audio-LICENSE.md)。



![最新鋼琴配樂設定（實際介面）](assets/screenshots/detail26-4-music.webp)

- 預設開啟，音量 24%。在最初載入階段即嘗試播放，不必等到 3D 模型或入屋動畫；若瀏覽器阻擋有聲自動播放，第一次有效點擊／觸碰時直接啟動，亦可點「點一下播放音樂」。
- 音樂開關、音量獨立保存；關閉後刷新或切換房間不會自行恢復。全屋、教學及倉鼠觀察共享同一播放器，不疊播。
- 電腦為連續音量；iPhone/iPad 使用 0 / 12 / 24 / 50 / 75 / 100% 音量段，同一曲目維持循環進度；裝置實體音量亦可調整。
- 在設定中可選擇自己的合法本機音檔，本次會話內播放，不上傳、不公開；亦可恢復內置最新鋼琴曲目。
- 背景暫停，回到前景依偏好重新播放。狀態以實際媒體時間前進為準；有錯誤或逾時時可重試。完整快取後可以離線播放。

**iPhone 沒有聲音？** 先在載入畫面點一下播放音樂，或在設定中確認音樂已開啟；查看實際播放狀態，調至 75%，點重新播放，再檢查實體音量及 AirPlay／藍牙輸出。無需清除網站資料，詳細說明見 [修改日誌](CHANGELOG.md)。

### 7. 22 步交互新手教學

![最新窩居：22 步新手教學與聚光指引](assets/screenshots/detail21-tutorial.webp)

完整遊戲式指引會自動調整鏡頭，灰色聚光遮罩只保留目標區域；手指、鼠標左／右鍵、操作提示及確認按鈕指向實際控件。

**教學順序：** 1 歡迎 → 2 走動 → 3 環視 → 4 蹲下／站起 → 5 房門 → 6 櫃門 → 7 夜間 → 8 開燈 → 9 日間 → 10 鳥瞰 → 11 選取 → 12 移動 → 13 旋轉 → 14 縮放 → 15 添加 → 16 多選 → 17 整組拖動 → 18 刪除 → 19 撤銷 → 20 重做 → 21 保存 → 22 照片物件。

- 練習走動、環視、蹲下／站起、開關門與櫃門、夜間模式開燈及切回日間。
- 使用 66 cm 直徑、32 cm 高的低圓茶几與真實方案中的地毯練習選取、精準移動、旋轉、縮放及多選共同拖動。
- 添加植物至茶几平面，移動茶几時植物隨動；引導單獨選中並刪除植物，撤銷／重做，保存以及照片添加流程。
- **每完成一個真實動作，使用者須親自點「完成動作・繼續」才進入下一步。** 可返回上一步、跳過，或從設定重開。
- 教學由目前完整方案建立獨立練習副本，包含使用者已調整的地毯與家具；完成或退出後恢復原方案及歷史，不將練習物件寫入正式存檔。

### 8. 從照片建立近似 3D 模型

1. 打開「添加物品」，選擇放置面，再選從照片建立物品。
2. 拍照或上傳正面、右側、背面、頂面；至少需要正面及右側，其他方向可以改善可見輪廓。拒絕相機權限時可改用本地檔案。
3. 裁剪、調整背景容差／去背景，可由圖片取色；輸入實際寬、深、高（cm）、名稱、類別或結構模板。
4. 以本地輪廓相交及幾何模板生成可編輯近似模型；旋轉預覽、確認後放入所選空間，亦可放入收納箱。

圖片在瀏覽器內處理，無需付費 API，不會將原始圖上傳至伺服器。這不是雲端 AI 的精確掃描或攝影測量；複雜曲面、材質、不可見結構及細小差異只能近似。建議使用乾淨背景、正交角度和已知尺寸。JPEG/PNG 可用；實體 iPhone 相機選擇器及 HEIC 仍待真機驗收。

### 9. 方案、歷史、隱私與離線

| 功能 | 方式 |
| --- | --- |
| 撤銷／重做 | ↶ / ↷，`Ctrl/Cmd+Z`、`Ctrl+Y` 或 `Ctrl/Cmd+Shift+Z` |
| 保存 | 保存按鈕，`Ctrl/Cmd+S` |
| 放棄修改 | 恢復上次保存的方案 |
| 改名、新方案及副本 | 方案名稱或設定 → 方案與分享 |
| JSON 備份 | 設定 → 匯出／匯入 |
| 跨裝置分享 | 設定 → 方案與分享 → 跨裝置連結，開啟獨立副本 |

- 未保存修改以暖色小點提示，不再每次操作都彈出通知；點磁碟圖示展開保存、放棄、撤銷、重做。拖動時收起工具列，草稿及歷史仍保留。
- 支援連續草稿及其歷史；日夜、物品狀態和家具編輯可保存。電腦與手機沒有自動雲同步，請以 JSON 或分享連結傳送，分享連結含方案布局資料。
- 原站址、存檔鍵及既有方案保持相容，更新不自動覆寫個人布局。清除瀏覽器儲存或更換裝置前先匯出備份。
- 首次在線完整載入及 Service Worker 快取成功後支援離線。瀏覽器儲存空間不足或系統清理快取可能影響離線；無需為更新清除存檔。
- 公開版只含建模數值、公開／原創模型、程序化紋理、生成的介面素材及獲准配樂；不含原始住宅實拍照片、影片或個人存檔。README 新圖為實際程式示例場景截圖。

## 測試與相容性

Detail 23 已通過 176 項自動化測試；使用實際 Chromium 電腦、手機直屏、橫屏驗證低干擾保存工具、設定與語言、灰色投影幕、互動距離及視線、倉鼠籠觀察等；完整 22 步教學及既有方案恢復亦已回歸。新版音訊在三種佈局均確認載入階段原生播放及實際媒體時間前進；手機直／橫屏驗證跨循環播放、75% 音量與關閉／再次開啟；真實 Service Worker 由 Detail 22 升級 Detail 23 後成功播放新曲並移除舊快取。前版完整功能驗收（詳細紀錄見 [CHANGELOG.md](CHANGELOG.md)）：

- 169/169 自動化測試，包括碰撞、吸附、家具模型、方案遷移、教學、倉鼠及音訊快取。
- 真實 Chromium 電腦及手機直／橫屏：完整開場、22 步教學、舊版保存方案、手動繼續、視角、格點、拖動、保存及放棄、四角度照片上傳、生活互動、倉鼠觀察及九段雙向管道。
- 原生 MP3 實際解碼、媒體時間前進、循環、音量、靜音、重試、快取從 Detail 20 更新與離線播放；正式站 30 個發布資源核對及五個 MP3 的 HTTP Range 驗證。
- 測試使用手機尺寸、觸控與 iPhone UA 模擬，**未在實體 iPhone 上驗證音訊輸出、相機／HEIC、系統音訊中斷、震動或實際幀率**。模型與布置動畫耗時視網路和裝置性能而異。

## 本地運行與開發

已有 GitHub 構建可直接使用，不必重新打包：

```bash
git clone https://github.com/Active-Learning-Kyle/roomloom-studio.git cozy-room
cd cozy-room
python -m http.server 8000 --directory docs
```

打開 [http://localhost:8000/cozy-model-preview/](http://localhost:8000/cozy-model-preview/) 體驗最新窩居。修改及重新構建建議 Node.js 22+：

```bash
npm ci
npm test
COZY_MODEL_PREVIEW=1 node tools/build-cozy-preview.mjs
python -m http.server 8000 --directory docs
```

使用原生 JavaScript、Three.js、WebGL、Pointer Events、Service Worker 及 esbuild，場景內部單位為米（Y 軸垂直），介面顯示厘米。GitHub Pages 從 `main` 分支的 `docs/` 發布。Cozy Room 的入口為 `/cozy-model-preview/`；原 GitHub 專案路徑及本地儲存識別碼為相容性用途而保持不變。舊網址 `/latest/` 預設導向唯一正式小窩；只有明確加入 `?classic=1` 才進入經典版歷史預覽。

```text
cozy-room/
├── src/                   # 場景、模型、編輯器、操作、照片與精準擺放
├── tools/
│   ├── build-cozy-preview.mjs   # 窩居構建
│   └── build.mjs                # 經典版構建
├── docs/
│   ├── cozy-model-preview/      # 現行正式版、資源及離線快取
│   └── latest/                  # 舊版穩定入口
├── tests/                       # 自動化回歸測試
├── assets/screenshots/          # README 實際界面截圖
├── CHANGELOG.md
└── README.md
```

開發詳情見 [Cozy Room 構建及版本說明](docs/cozy-model-preview/README.md)。幾何整理工具在 `tools/`，部分需要 NumPy、SciPy 和源模型；使用已公開構建不需要原始模型檔案。

## 版本與歷史

| 版本 | 入口及說明 |
| --- | --- |
| **Cozy Room 18.5 Detail 26.4** | [正式在線體驗](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail26-r4) · [目前程式碼](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/main) |
| Detail 26.2 | [回滾程式碼快照](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/b47fd57ad683c0295ec874da888ad01844027ce2) |
| Detail 22 | [回滾程式碼快照](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail22)：統一產品品牌與原有資料相容 |
| Detail 21 | [回滾程式碼快照](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail21)：音訊及手機介面修正 |
| Detail 20 | [回滾程式碼快照](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail20)：沉浸互動、倉鼠觀察與配樂 |
| Detail 15 | [回滾程式碼快照](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail15) |
| Cozy Room 經典版 v1.21.0 | [舊版穩定入口](https://active-learning-kyle.github.io/roomloom-studio/latest/?classic=1) · [舊版十步教學](https://active-learning-kyle.github.io/roomloom-studio/latest/?classic=1&tutorial=1&intro=0) |
| 開場設計歷史 | [Cozy Room 舊版開場](https://active-learning-kyle.github.io/roomloom-studio/cozy-preview/?v=18.5) · [小家日記](https://active-learning-kyle.github.io/roomloom-studio/opening-c/) · [舊版介面預覽](https://active-learning-kyle.github.io/roomloom-studio/ui-preview.html) |

回滾程式碼分支並非不同的公開運行網址。舊版仍可用 `npm run build` 重建，或用 `node tools/build.mjs cozy-room-offline.html` 生成舊版單檔 HTML；最新 Cozy Room 不是單一 HTML。完整版本變動見 [CHANGELOG](CHANGELOG.md) 與 [技術說明](docs/cozy-model-preview/README.md)。


## 貢獻與授權

歡迎透過 [Issues](https://github.com/Active-Learning-Kyle/roomloom-studio/issues) 回報問題，並提供裝置、瀏覽器、具體操作與版本；亦歡迎 Pull Request。功能修改請先執行測試與對應版本構建。

本項目採用 [MIT License](LICENSE)。渲染使用 [Three.js](https://github.com/mrdoob/three.js)（[授權](docs/Three-LICENSE.txt)）；平面與 3D 交互設計參考 [Blueprint3D](https://github.com/furnishup/blueprint3d)。物品庫包含 [Kenney Furniture Kit](https://kenney.nl/assets/furniture-kit)（CC0；[物品庫授權](docs/cozy-model-preview/catalog-LICENSE.md)）。原創掛畫、程序化紋理及已授權的背景音樂與項目一同發布。程式碼 MIT 授權不自動延伸至錄音的其他再利用方式。[配樂及音源致謝](docs/cozy-model-preview/audio-LICENSE.md)。

---

## English

**Cozy Room (窩居)** is an open-source, browser-based 3D home layout editor and cozy life simulator. Arrange furniture, explore a six-space sample home, customize lighting, sit or lie down, and watch a virtual hamster habitat.

**Latest production: [18.5 Detail 26.4 — Play now](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail26-r4)** · [Current source](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/main) · [Changelog](CHANGELOG.md)

- **Welcome lobby:** cream-themed branded loading experience, live sequential furniture placement, enlarged rotating tips and an interactive orbitable whole-home view. Choose Enter Home or Tutorial; both use a continuous camera approach through the entrance gate and door.
- **Desktop and mobile:** 3D orbit, 2D floor plan and first-person exploration; separate portrait, landscape and desktop layouts. Desktop WASD/arrow keys, left-mouse look, right-click/C crouch, Space jump; mobile floating joystick, touch look, bottom mode tabs and contextual draft controls.
- **Furniture:** 98 rendered catalog thumbnails, including 27 Kenney CC0 models, 24 original wall artworks and 16 decorative artworks. Unified Add Items flow with floor, wall, ceiling or furniture-surface selection; search and category filters; material-aware recoloring, dimensions, rotation, stretch, multi-select and group drag, storage, duplicate and delete.
- **Precision:** relative 1/2/5/10 cm or free movement, axis assistance, displacement readouts, 90° rotation snapping, surface support and collision feedback. Optional vibration only where the browser supports it.
- **Live home:** doors, cabinets, curtains, lamps, day/night, electrical screens, AC, fridge lights, running water, exhaust fans, toilet lid and sliding shower doors. Approach and face visible furniture for contextual sitting/lying or device controls; look around while resting, then stand or jump to resume walking.
- **Hamster habitat:** two initial adult virtual pets, up to ten residents, virtual pair bonding / nesting / inherited colors and gender / aging, independent activity, continuous walking-to-curled-side-sleep, nose bubble breathing and tap-to-wake, a connected tube route and dedicated live observation mode. Game-only behavior, not real pet-care advice.
- **Music:** the newly authorized *Piano Theme* recording, a 58.752-second native audio loop, enabled at 24% by default. Playback is attempted during initial loading; when blocked, the first permitted gesture immediately retries. Persistent volume and mute, status and retry, iPhone/iPad volume steps, offline media caching and optional session-local audio files.
- **Tutorial:** 22 interactive steps, spotlight highlights, contextual gestures and camera framing. Perform each real action and explicitly press Continue. Practice with a copy of the current home, including table/rug group movement, tabletop plant placement/deletion, undo/redo, day/night and photo workflow; original saves are restored on exit.
- **Photo objects:** front and right-side photos required, back and top optional; crop, remove background, enter dimensions, preview and confirm approximate local geometry. Not precise scanning or a cloud AI reconstruction service.
- **Local-first:** undo/redo, save/discard, named plans, JSON backup and compressed share links; offline after successful resource caching. No accounts, paid APIs or automatic cloud sync. No original private home photos, videos or user saves are included.

### Release verification

214/214 automated tests passed for Detail 26.4. Detail 23 previously passed 176/176 tests. Real Chromium desktop and mobile-sized touch/portrait/landscape runs verified the 22-step tutorial, editing, saved-plan migration, photo files, room interactions, live hamster observation, native MP3 decoding/playback and offline updates. Physical iPhone audio output, system interruptions, hardware camera/HEIC, vibration and hardware frame rates remain unverified. See [the full changelog](CHANGELOG.md).

### Run locally

```bash
git clone https://github.com/Active-Learning-Kyle/roomloom-studio.git cozy-room
cd cozy-room
npm ci
npm test
COZY_MODEL_PREVIEW=1 node tools/build-cozy-preview.mjs
python -m http.server 8000 --directory docs
```

Open [localhost:8000/cozy-model-preview/](http://localhost:8000/cozy-model-preview/). See the [technical release and build notes](docs/cozy-model-preview/README.md). The [classic Cozy Room v1.21.0 edition](https://active-learning-kyle.github.io/roomloom-studio/latest/?classic=1) remains available separately. Code is MIT-licensed; see [catalog licenses](docs/cozy-model-preview/catalog-LICENSE.md) for third-party model credits.
