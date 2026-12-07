<div align="center">
  <img src="docs/icon.svg" width="76" alt="Roomloom Studio 标志" />
  <h1>Roomloom Studio</h1>
  <p><strong>在浏览器中重新布置家，提前感受每一种生活方案。</strong></p>
  <p>A local-first, interactive 3D home layout studio for desktop and mobile.</p>
  <p>
    <a href="https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail21"><strong>窩居 · Cozy Room 最新体验</strong></a> ·
    <a href="https://active-learning-kyle.github.io/roomloom-studio/latest/">旧版 Roomloom Studio</a> ·
    <a href="#快速开始">快速开始</a> ·
    <a href="#使用指南">使用指南</a> ·
    <a href="#本地运行与开发">本地运行</a> ·
    <a href="#english">English</a>
  </p>
  <p>
    <a href="https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail21"><img src="https://img.shields.io/badge/Cozy_Room-online-C7A98C" alt="Cozy Room 在线体验"></a>
    <img src="https://img.shields.io/badge/version-1.21.0-2E493D" alt="v1.21.0">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-C2A47C" alt="MIT license"></a>
    <img src="https://img.shields.io/badge/Three.js-WebGL-263732" alt="Three.js">
  </p>
</div>

![Roomloom Studio v1.16.0 全屋 3D 鸟瞰](assets/screenshots/whole-home.png)

## 项目简介

Roomloom Studio 是一个开源的、面向日常家居布置的 **3D 家居模拟与家具编辑器**。项目起源于对一套真实小户型住宅的数字化复原，把空间、家具、灯光及可交互的生活物件放进同一个可自由探索的虚拟家。

它想解决一个实际问题：**买新家具、换配色或重新布置之前，怎样先看看结果？** 不安装专业建模软件，也不必反复搬动真实家具。打开网页，便可比较不同摆法、检查尺寸、走进房间、开关灯并保存方案。

- **内置六个空间的可编辑示例住宅**：客厅、卧室、衣帽间、走廊、厨房和卫生间。
- **电脑和手机皆可使用**，支持简体中文及 English。
- **本地优先**：无需账户、付费 API 或独立后端；支持浏览器本地保存、JSON 备份、跨设备分享和离线使用。

当前版本从已有示例住宅开始，重点是家具布置和室内体验，而不是自动识别户型图、从零绘制建筑图或施工测绘。

## 窩居 · Cozy Room — 正式发布

**[当前公开入口（18.5-detail21）](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail21)**

以下说明包含 Detail 16–21 的已发布改进：

- 奶油风品牌与连续真实 3D 布置动画；资源加载及家具落位完成后停留在缓慢自动旋转的完整全屋鸟瞰，出现「進入小窩」「新手教學」两个入口。可随时拖动或双指缩放，停止操作后缓慢恢复旋转。初始资源准备采用「把家，住成喜歡的樣子。」的奶油风品牌页、基于原客厅布置重新设计的轻量 3D 风插画（不含练习凳）及真实进度；首个真实模型画面出现后，顶部居中放大操作提示，底部入口与进度栏统一布局，并为手机直屏和横屏适配。
- 点击任一入口，先转至大门在下方的正向鸟瞰，再从房屋外侧平滑下降到正对已关闭的家门，先打开铁栅门再打开木门并走入；新手教学循序引导实际操作，包括拍照/上传物品、尺寸设置及近似模型生成。照片仅在浏览器内处理，单张图片并非精确扫描。
- 卧室与衣帽间比例校正、梳妆台旋转及摆放；可收放投影幕、仓鼠笼动画、真实柜门铰链及双开的水槽下柜、水槽上方加宽为左右两扇的铝框窗（按实拍估算比例，保留排气扇）、四分之一圆复古拼花地垫。
- 保留三种编辑界面、漫游、家具多选、精准拖动、撤销/重做/保存以及交互操作。
- C 游戏大厅：无外框的大号操作提示与统一底部入口；电脑版视角保留在顶部；手机端的客厅／物品和右侧控制固定于安全区顶部，三种视角独立固定于底部，移动、蹲下／坐下、跳跃及测距等控件位于其上方；操作提示可展开指南。拖动或调整时隐藏保存浮层，松手后就近避开其他控件、家具和教学提示显示撤销／重做／保存／放弃修改。
- 添加物品统一入口：先选地面、墙面、天花板或家具台面（可直接在场景点选），再按类别、样式和搜索选择；加入 27 款 [Kenney Furniture Kit（CC0）](https://kenney.nl/assets/furniture-kit) 的低多边形模型，保留各自材质与可变色主体。钢琴琴键及金属细节不随琴身改色。
- 物品库全部 98 款均采用实际模型渲染的缩略图；新添加的家具默认匹配现有奶油白、浅木色与中性色，既有存档不受影响。另加入 24 幅原创挂画、16 款陶瓷与雕塑等艺术摆件。
- 门、柜门与灯光的交互按钮出现在实际鼠标/触控点击点附近；走廊门上方修正为一整块磨砂半透明玻璃，保留外木框。
- 欢迎到家与普通场景提示统一使用较大的奶油风通知卡，停留后淡出；保留设备独立的通知位置设置。
- 22 步交互教学（照片流程含独立确认）：从当前真实方案复制所有房间和家具（含已调整的地毯位置、尺寸及材质），增加独立练习物品；退出教学完整恢复原方案与修改历史。点击真实灯罩/门板的正确位置，镜头自动推近或拉远；在目标附近放大引导卡与手指，轻微灰黑遮罩只亮出实际操作区域；用低矮圆润的奶油风茶几（直径 66 cm、高 32 cm）作为放置面添加植物，双击多选圆桌和编织地毯共同拖动（桌上植物随动），只删除桌上植物，再撤销恢复和重做删除；每步完成后高亮「完成动作·继续」，必须亲自点击才前进。实际练习夜间切换、灯罩开灯、切回日间。
- 照片添加支持正面、右侧、背面和顶面，使用本地轮廓相交重建近似体积与可见孔洞（非精确摄影测量；需纯色背景、合适裁剪，正面与右侧至少各一张）。无需 API 密钥，不上传原图。
- 修正物理 WASD 按键、右键蹲下/坐下、选中多件物品的共同拖动提示与实际教学；新物品定位并选中，台面吸附按真实承托平面求交。桌面/手机竖屏/横屏保留响应式布局。

此正式版本沿用原窩居体验入口，旧版链接、存储标识和已有浏览器方案不变。可利用设置中的 JSON 备份功能导入或导出方案；新示例布局不会自动覆盖旧方案。公开程序只包含模型数值、程序化纹理、生成的界面素材及已确认的原创循环配乐，不包含原始实拍照片、视频或个人存档。模型用于布置体验，不是施工测绘数据。

[版本说明与构建方法](docs/cozy-model-preview/README.md) · [旧版体验](https://active-learning-kyle.github.io/roomloom-studio/latest/) · [旧开场预览](https://active-learning-kyle.github.io/roomloom-studio/cozy-preview/?v=18.5)

## 正式更新 · 18.5-detail20

- 室內體驗靠近床、沙發、椅子或馬桶可顯示當前可用的坐／躺／開關操作。移動時隱藏；仍可點擊互動。坐躺時以實際家具高度確定視點，可環視，站起或跳躍回到行走狀態；一般右鍵只切換蹲下。
- 電視、電腦屏幕開啟為白色、關閉回復原暗色；空調、水龍頭、廚房排氣扇有獨立開關和可運行的視覺效果，冰箱開門亮燈。馬桶蓋以實際模型的鉸鏈旋轉，保留靠淋浴一側的邊線；另一側減少約 7.7 cm 的間隙，47 cm 為照片比例估算，不代表實測尺寸。
- 手機與桌面沿用 detail16 防重疊佈局及原方案複製教學。已採用確認的 A 自然圓潤造型。初始只有灰色爸爸與白色媽媽；虛擬活動時間累積後，可逐步出現最多兩隻身形約為成年 57% 的小寶寶（白、灰黑或隱藏金黃），空間不足時延後，沒有無限繁衍或第二代。這是遊戲內的外觀解鎖事件，不是現實餵養或繁殖機制。四肢連續網格、生活動畫及安全追逐保留。
- 原本不連通的裝飾管已重建成一條真正中空、連續、兩端開口的透明管道，內部有連續踏面及兩端斜坡。七段管道加兩段斜坡共九段，兩端由籠內地面連接；可從任一端爬入、沿共同幾何路線穿越上方、下降及回到墊料，避開其他虛擬寵物後可沿地面繞回。保留單一通行預約與碰撞間距。籠內少量用品位置為通行留空，外部籠尺寸、位置、家居布局和存檔鍵不變。虛擬家庭及動畫狀態只在目前遊戲工作階段內存在，不寫入原方案。每個身體姿態約 7,800–8,200 三角形，採預生成網格及動態渲染間隔，遠離視野時暫停。私密照片不包含在構建內。
- 靠近籠子可選「觀察倉鼠」，鏡頭沿避障路徑降低至籠前，進入專用全屏觀察視圖。可拖動環繞、滾輪或雙指縮放、按鈕縮放和歸位；展示的是當前場景中持續活動的同一個實際籠模型，不更動家具位置。返回後還原入場前的相機、朝向和室內控制。
- 籠內新增分區墊料、兩級連續承托平台和有開口的遮蔽區，保留可通行的閉環管路。虛擬倉鼠獨立隨機選擇探索、休息、跑輪、進食飲水與等待時長；小寶寶可進入較小的藏身處。遊戲場景不代表現實飼養或繁殖建議。
- 配樂採用已確認的原創《Quiet Afternoon｜小窩的午後》（72 BPM），40 秒的無縫循環。預設開啟、音量 24%，在第一次進入的使用者手勢中啟動；若瀏覽器阻擋，提供播放按鈕。設定中可隨時關閉及更改音量，獨立記憶音樂偏好，切換空間、教學或觀察時不疊播。背景暫停、回前景按原偏好恢復。首次成功完成離線資源快取後可離線載入模型與音樂。
- 164 項自動化測試通過（含線上更新及回滾的離線快取測試）；電腦及模擬手機直／橫屏已完成觀察模式、完整 22 步教學和配樂設定的互動驗收。實體 iPhone Safari 音訊中斷仍需實機確認。正式入口及既有存檔鍵保持不變。上一個正式版本保留於 Git 回滾分支 [cozy-room-18.5-detail15](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail15)，可回滾。

## Detail 21 · iPhone 音訊相容性修復

- 《Quiet Afternoon｜小窩的午後》使用單一原生 HTML 音訊播放器，首次點擊／觸控進入時同步請求播放，支援播放中斷及明確重試；不再依賴可能在 iOS 無聲的 Web Audio 輸出。完整音訊先下載到穩定的本地 Blob，避開串流在 Service Worker 接管時的讀取失敗，並保留直接 URL 重試途徑。
- 背景音樂預設開啟、24%。電腦支援連續音量；iPhone／iPad 採用已核對音量的同一首曲目分段資源（0、12、24、50、75、100%），因此不依賴 iOS 不可靠的網頁音量屬性。也可使用裝置媒體音量鍵。原音樂偏好及方案存檔不清除。
- 顯示實際播放時間進展、載入、暫停、靜音與失敗／重試；設定內一直有重新播放入口。切換房間及教學不疊播，背景暫停並按原偏好恢復。
- 更新離線快取版本，支援音訊 206 Range、HEAD 及完整檔案，避免把分段資料寫成完整快取。重開教學時收起尚未消失的歡迎提示；轉屏期間隱藏舊座標浮層，移動手勢開始立即收起附近操作提示。
- [完整修改日誌與實機驗收方式](CHANGELOG.md)。保留 [Detail 20 回滾分支](https://github.com/Active-Learning-Kyle/roomloom-studio/tree/cozy-room-18.5-detail20)。

## 旧版稳定入口 · v1.21.0

- **互动新手教学**：首次正常打开时，在开场结束后进入十步实际操作练习；电脑键鼠与手机触屏采用各自的操作说明及实时指向。完成行走、环视、交互、鸟瞰、双击选中、拖动、旋转/缩放、添加家具、撤销、保存的真实动作后，自动确认并进入下一步。可以随时跳过，或在「设置 → 重新播放新手教学」中再次练习。[直接体验教学](https://active-learning-kyle.github.io/roomloom-studio/latest/?tutorial=1&intro=0)。教学使用独立样板，所有练习改动均不写入正式方案；已有方案的用户不会被强制要求首次教学。
- **小家日记开场预览**：[独立预览](https://active-learning-kyle.github.io/roomloom-studio/opening-c/) —— 奶油色背景、实际房间轮廓逐个出现、家具小图案依次弹出，再开门飞入住宅。进度对应资源加载里程碑。此预览与现有正式开场独立，供设计确认。

- **选中物品后自由行走**：手机浮动摇杆直径扩大为原来的两倍（172–216 CSS px）。按住移动提示也可以直接唤起摇杆；单选、多选及打开属性面板时继续行走，跨房间保持选择。拖动已选物品或移动手柄接近画面边缘时，镜头轻缓转动，松手即停止；减少动态效果设置下不自动转动。碰撞检查、独立拖动和自然步速不变。

- **开场镜头与品牌加载页**：每次正常打开时先显示 Roomloom 加载页，然后用实际 3D 镜头从全屋鸟瞰平滑下降至客厅的第一人称视角；动画约 3.2 秒，加载完成后开始。支持跳过、Esc、设置中关闭开场以及系统减少动态效果。明确指定 2D 平面或 3D 鸟瞰的链接直接进入该视角。
- **实际界面预览**：[电脑、手机竖屏、手机横屏与新开场截图](https://active-learning-kyle.github.io/roomloom-studio/ui-preview.html)。编辑界面保持 v1.19.0 的三套布局。

| 品牌加载页 | 全屋鸟瞰开场 |
| --- | --- |
| ![Roomloom 加载页](docs/ui-preview/loading.jpg) | ![真实开场镜头](docs/ui-preview/opening-overview.jpg) |

- **单击互动、双击编辑与累积多选**：单击场景物品仅提供相应动作；双击加入或移除编辑选择。双击显示器、键盘和鼠标后可整组拖动，支持碰撞检查、撤销和保存。原键鼠组合已拆成独立网格。
- **直角旋转吸附**：每 90° 自动锁定，继续转动越过释放阈值后恢复自由旋转；到达直角用视觉环提示，无需弹出度数。支持设备可轻震。
- **三套界面布局**：电脑、手机竖屏和手机横屏分别保存位置，横屏默认侧停靠属性面板。
- **模型精修**：小风扇有圆形防护网、五片叶片与底座；两个房间的窗机使用客厅窗机相同几何与尺寸，位于窗户右上侧，窗帘在空调处避让；默认绿植统一尺寸与叶片模板。核对固定洗手台、淋浴、厨房水槽与独立电器的编辑权限。

| 卧室窗机与小风扇 | 衣帽间窗机与窗帘 |
| --- | --- |
| ![卧室窗户右上侧的统一窗机与梳妆台小风扇](assets/screenshots/bed-window.png) | ![衣帽间窗户右上侧的同款窗机与避让窗帘](assets/screenshots/closet-window.png) |

- **L 形双滑门淋浴隔断**：左侧门沿洗手台侧轨道滑动约 47.2 cm，右侧门沿马桶侧轨道滑动约 39.3 cm，两扇门独立开合，全部拉开时没有固定转角立柱挡住入口。门扇滑动路径与实际位置参与碰撞检查；现有淋浴地台、隔断外轮廓和其他家具保持原位。

- **界面布局**：设置中可分别为电脑和手机选择面板位置。浮层支持九宫格，桌面侧栏支持左右停靠，手机属性面板支持上、中、下停靠；可预览、保存、取消、单项恢复或重置当前设备。

- **精准拖动**：默认 2 cm 网格；可切换 1 / 2 / 5 / 10 cm 或自由移动，支持智能直线辅助与指定轴锁定。
- **位移反馈**：按轴显示自拖动起点实际移动的格数与厘米数。移动到新网格时有视觉步进提示；支持标准震动 API 的触屏设备可请求短促轻震，碰撞拒绝时不触发。
- **浮动摇杆**：手机室内体验中，左下移动区域的首次触点即为摇杆中心，松手隐藏；右手可同时环视。
- **挂件和交互模型**：墙面、门板挂件可沿安装面上下左右移动；长镜默认居中，随门开关而移动。厨房柜门、卫生间、客厅家具及光照等已多轮调整。
- **统一草稿**：连续编辑时可撤销、重做或放弃，最后统一保存。现有方案升级时尽量保留用户自定义的布局和状态。

## 核心功能

| 功能 | 说明 |
| --- | --- |
| 3D 鸟瞰 / 2D 平面 / 室内体验 | 查看全屋或单个房间；测距、旋转平面、显示或隐藏墙体、天花板及顶灯位置。 |
| 家具与装饰编辑 | 添加、选中后拖动、独立旋转与缩放、单面拉伸、输入尺寸与坐标、换色、复制、隐藏、收纳和删除。 |
| 精准摆放 | 可调细网格、移动轴锁、格数及厘米读数、视觉步进及可选触屏轻震。 |
| 安装与碰撞 | 门板或墙面挂件、桌面与搁板吸附、吸顶灯、地毯层级、承托物品跟随移动；检查墙面、门框、家具重叠与边界。 |
| 分类与批量操作 | 按房间、类别查找，通过清单勾选多件物品，批量平移、显隐、换色及删除。 |
| 自由漫游 | 自然步速、第一人称环视、跳跃、蹲下和全屏；手机浮动摇杆，电脑键鼠操作。 |
| 可交互生活物件 | 独立灯具、房门、铁门、窗帘、电视与显示器、镜柜、柜门、冰箱、洗衣机前门和抽屉等。 |
| 日夜光照 | 白天自然光，切换夜间默认熄灯，独立开关、暖光与白光，考虑房间墙体的光线遮挡。 |
| 照片转物品 | 拍照或选图、裁剪、去背景、正侧背轮廓融合、结构模板、实物尺寸与可编辑 3D 预览。 |
| 方案管理 | 浏览器本地保存、撤销 / 重做、重命名、副本、JSON 备份、跨设备链接和离线使用。 |

## 快速开始

1. 在现代浏览器打开 **[Roomloom Studio 最新版](https://active-learning-kyle.github.io/roomloom-studio/latest/)**。
2. 加载后自动播放鸟瞰到室内的开场动画；可点跳过，或在设置中关闭。然后从左侧空间列表选择房间（手机点击左上角房间名）。在 **3D 鸟瞰、2D 平面、室内体验** 中选择需要的视角。
3. 双击场景家具，或在物品清单中点选条目，进入编辑选择；连续双击其他物品可累积多选，拖动任意一个选中的物品移动整组。单击场景物品仅提供交互提示，不进入编辑。
4. 按需要调整吸附步长、移动轴、尺寸、角度和颜色；遇到不合法的位置，编辑器会提示并保留最后合法状态。
5. 一批修改完成后点击 **保存**。如要比较多个布置，进入「设置 → 方案与分享」另存为副本。

## 使用指南

### 1. 查看空间与室内漫游

<table>
  <tr>
    <td width="50%"><img src="assets/screenshots/floor-plan.png" alt="全屋 2D 平面视图"><br><strong>2D 平面</strong> · 检查家具间距与动线</td>
    <td width="50%"><img src="assets/screenshots/walkthrough.png" alt="客厅第一人称室内体验"><br><strong>室内体验</strong> · 观察家具、灯光与空间比例</td>
  </tr>
</table>

电脑使用顶部的视角按钮；手机打开左上空间菜单即可切换视角，室内体验时也可通过房间全貌按钮返回鸟瞰。

| 操作 | 电脑 | 手机 |
| --- | --- | --- |
| 3D 鸟瞰 | 拖动空白区域环绕，滚轮缩放 | 拖动空白区域、双指缩放 |
| 2D 平面 | 拖动空白区域平移，滚轮缩放 | 手势平移、双指缩放 |
| 前后左右行走 | `W A S D` 或方向键 | 按住左下移动区域，随首次触点出现浮动摇杆 |
| 转向 / 抬头 / 低头 | 拖动画面空白处；`Q / E` 转向；点「鼠标环视」后移动鼠标 | 右侧空白区域手指滑动，可与左手摇杆同时使用 |
| 跳跃 | `Space` | 右下「跳跃」 |
| 蹲下 / 站起 | `C` | 右下「蹲下」 |
| 退出鼠标环视 | `Esc` | — |
| 全屏 / 退出全屏 | 右上双箭头按钮 | 右上双箭头按钮 |

在鸟瞰的「图层」中，可隐藏墙体、显示半透明天花板或顶灯与中心线。使用测距工具时，依次点击平面上的起点与终点，读取水平距离。**室内体验的相机允许穿过墙和物体；家具编辑的碰撞检查仍然有效。**

### 自定义界面布局

![电脑端界面布局设置](assets/screenshots/layout-desktop.png)

打开「设置 → 界面布局」，选择「电脑」「手机竖屏」或「手机横屏」，再选左侧面板名称和右侧位置。电脑侧栏、属性区、编辑工具栏可左右停靠；手机顶部导航可上中下停靠，竖屏属性采用底部/上中下停靠，横屏属性采用左右侧停靠。物品快捷条、跳跃/蹲下、精准移动、通知、位移反馈、交互按钮、悬停提示等浮层可选择九宫格位置。提示默认为跟随物品或原始位置。

![手机端界面布局设置](assets/screenshots/layout-mobile.png)

![手机横屏侧边属性面板与独立工具栏](assets/screenshots/landscape-properties.png)

修改会在当前设备实时预览，点击「保存布局」将偏好保存在当前浏览器；取消不会保存。每个面板可单独恢复自动位置，也可恢复当前设备默认布局。电脑、手机竖屏及横屏的配置独立，布局偏好不修改家具方案、不会进入方案历史。若自定义面板重叠，设置会提示风险；屏幕底部的小布局图标仍可打开调整界面，电脑也支持 Alt+Shift+L。浮动摇杆仍从左侧移动区域的实际触点出现，不受提示文字位置影响。

### 2. 添加、移动和编辑家具

![选中电视柜后显示编辑手柄、精准移动入口与属性](assets/screenshots/furniture-edit.png)

1. 从当前房间的「＋ 添加物品」选择家具、地毯、挂画、植物、灯具或其他物件；手机也可打开「物品」抽屉中的添加入口。
2. 双击（手机快速轻点两次）将物品加入编辑选择，再双击同一件取消选择。选中后直接拖动模型移动；累计多选时拖动任意已选物，组内相对位置保持不变。地毯与墙面挂件还提供专用移动手柄。
3. 独立手柄负责 **旋转、整体缩放、单面拉伸**。直角旋转在 90° 倍数处吸附，继续拖过释放阈值脱离；旋转和移动是不同操作。
4. 在属性面板中输入长宽高（cm）、房内 X / Z（cm）及旋转角度，选择或自定义颜色；墙面挂件改用「底边离地 cm」控制高度。启用锁定比例可联动三个尺寸。
5. 用眼睛图标隐藏物品，或使用「复制」「移入收纳箱」「删除物品」。隐藏保留位置；收纳可跨房间重新放置。
6. 连续编辑后点击「保存」统一提交。

**累积选择与直角吸附：**

![显示器、键盘和鼠标独立选择后整组移动](assets/screenshots/group-edit.png)

![旋转手柄的直角吸附提示](assets/screenshots/rotation-snap.png)

**整体缩放与单面拉伸：**

- 整体缩放按比例修改三个尺寸。
- 单面拉伸：点选中物品旁的拉伸按钮，选择包围盒的一个面，再拖动垂直于该面的箭头。只修改这个方向，另一端保持原位；受安装面或碰撞限制的方向不会无限拉伸。再次点按钮或按 `Esc` 退出。
- 改变尺寸、角度及位置后仍需满足边界和碰撞规则。

![2D 平面中的独立单面拉伸模式](assets/screenshots/face-stretch.png)

### 3. 精准移动 · 网格、轴向与轻震

<table>
  <tr>
    <td width="64%"><img src="assets/screenshots/precision-desktop.png" alt="电脑端网格吸附和横轴位移读数"><br><strong>电脑</strong> · 临时网格、轴锁和位移反馈</td>
    <td width="30%"><img src="assets/screenshots/precision-mobile.png" alt="手机端门板挂件的格数和厘米位移读数"><br><strong>手机</strong> · 墙面上下移动，显示 +3 格 / +6 cm</td>
  </tr>
</table>

选中可移动物品后，场景左上会出现 **「吸附 2 cm」** 按钮。打开它即可调整：

| 设置 | 效果 |
| --- | --- |
| 网格步长 | 1 / 2（默认）/ 5 / 10 cm；自由移动时不做网格量化。 |
| 智能吸附 | 接近水平或垂直轴向的拖动自动保持直线，明显的斜向拖动仍可自由移动。 |
| 横向（X） | 锁定到水平移动轴；墙面挂件对应安装面的横向。 |
| 纵向 / 上下 | 地面对应 Z 轴；墙挂或门挂件对应安装面的竖直向。 |
| 关闭直线辅助 | 允许在两个方向移动，仍可保留选定的网格步长。 |
| 步进轻震 | 支持的触屏浏览器可开启/关闭短促震动请求；视觉读数不受开关影响。 |

网格以**本次拖动的起点**为基准，不会突然把原有家具吸到无关的全局网格。拖动时显示临时网格和轴线，浮层按两轴显示 **相对起点的净位移**，例如 `X +3 格 / +6 cm`、`Z 0 格 / 0 cm`；遇到安装边界而只移动不足一格时，读数可显示小数。自由移动显示实际厘米数。

**震动与兼容性**：对于有标准 `navigator.vibrate()` 的触屏浏览器，每次进入新的合法网格位置可请求一次 18 ms 脉冲，脉冲至少间隔 60 ms；快速跨多格时合并请求，不排队、不连续震动。停在原格、无效碰撞、自由移动的网格步进、关闭开关或鼠标拖动均不请求震动。旋转到新直角时另请求一次 22 ms 轻震；持续锁定不重复触发。

iPhone Safari 不支持标准 Vibration API；添加到主屏幕的 Web App 也不能保证实体震动。Roomloom 会显示兼容提示，并保留数字和视觉步进反馈。即使 API 存在，实际硬件、系统设置、浏览器权限仍可能影响震动。已在移动 Chromium 的模拟 API 与无 API 回退环境测试请求逻辑，**不声称已在真实 iPhone 或 Android 马达上验证**。参见 [Can I use · Vibration API](https://caniuse.com/vibration) 与 [MDN · Navigator.vibrate](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate)。

### 4. 安装面、碰撞与批量整理

<div align="center">
  <img src="assets/screenshots/collision-mobile.png" alt="电视柜触墙时保留最后一次合法位置的位移读数" width="32%">
</div>

- 地毯允许放在家具下方，并按厚度承托相应物品；植物、摆件、台灯可吸附到可用的水平面，也可在「放置面」选择桌面或搁板。
- 挂画、墙搁板、壁灯及可挂镜子沿墙面移动；门上长镜和门饰可沿门板上下左右移动，仍随门开关。镜子可以取下并改挂墙面，或收纳到其他房间。
- 吸顶灯使用天花板安装面，支持对齐房间中心。
- 对家具的移动、旋转、缩放及保存进行边界和碰撞检查：碰到实际门框、墙体、其他物品或越界时出现红色提示。拖动读数停在最后合法位置，不产生新的步进轻震。
- 勾选物品清单右侧的方框可逐件或分类多选。批量平移使用输入的位移数值；还可批量显隐、换色及删除。跨房间移动时，可将家具放入收纳箱，再加入目标房间。

布局是用于家居参考的近似空间，并不是建筑安全、门扇扫掠或真实施工的精确工程仿真。

### 5. 手机触屏与草稿操作

<div align="center">
  <img src="assets/screenshots/mobile-walk.png" alt="手机第一人称浮动摇杆" width="29%">
  <img src="assets/screenshots/mobile-items.png" alt="手机物品抽屉" width="29%">
  <img src="assets/screenshots/mobile-properties.png" alt="手机属性底部面板" width="29%">
</div>
<p align="center"><sub>浮动摇杆 · 物品抽屉 · 可展开或收起的属性面板</sub></p>

- 轻触左上「物品」或下拉按钮打开物品抽屉，点击缩图选择，亦可进入分类清单勾选。
- 室内体验：左下按住移动区域，以手指落点为中心出现摇杆。手指偏离中心控制方向和速度；松手即停止并隐藏摇杆。右侧手指环视，已选可编辑物品的直接拖动及独立手柄仍用于编辑。
- 点选物品后，快捷条提供相应交互、隐藏、属性与取消选择。点击「属性」打开底部面板，拖动顶部把手或点「展开全部」查看更多设置。
- 收起属性时，**顶部快捷条**仍可撤销、重做和保存；展开属性时，保存与历史操作在属性面板底部。
- 右上双箭头切换全屏，右下跳跃与蹲下按钮仅用于漫游。

### 6. 灯光、柜门和生活交互

<table>
  <tr>
    <td width="50%"><img src="assets/screenshots/night-lighting.png" alt="夜间室内体验，客厅顶灯开启"><br><strong>夜间灯光</strong> · 独立开关与光色</td>
    <td width="50%"><img src="assets/screenshots/cabinet-doors.png" alt="冰箱旁三扇等宽独立吊柜门"><br><strong>独立柜门</strong> · 厨房三扇柜门可单独操作</td>
  </tr>
</table>

单击可互动的场景物品（不进入编辑），点击场景操作提示、手机快捷条或属性里的按钮，例如开灯/关灯、拉开窗帘、打开电视或开合柜门。电脑悬停时也会显示相应提示。

切换日间/夜间时灯具重置为熄灭；夜间按需要点亮各空间主灯、落地灯和台灯，白光与暖光可分别选择。独立灯光面板中有「白光主灯」「只留暖光小灯」两个组合。示例顶灯位置与空间中心对齐，并考虑实体墙对光线的遮挡。

真实的铰链及滑轨模型可开合，包括卧室、衣帽间、走廊、卫生间、入户木门、入户铁门、浴室镜柜、厨房吊柜、冰箱门、洗衣机前门、抽屉、收纳凳与淋浴区两扇相互垂直的玻璃滑门。房门及淋浴滑门开合若被家具阻挡会提示；示例厨房靠冰箱的浅灰吊柜当前为三扇等宽门。

**淋浴双滑门：** 选择卫生间的「铝框玻璃隔断」，在属性中点击「打开左侧淋浴门」或「打开右侧淋浴门」；两门分别沿相邻两面轨道平移，不会转动。也可以直接点选活动门扇，再使用其交互按钮；同时打开便形成转角入口。门扇宽度由现有隔断比例估算，非施工测量值。关门时若有物品占据移动路径，系统会阻止并提示。

| 双门关闭 | 双门打开 |
| --- | --- |
| ![两扇淋浴玻璃门关闭](assets/screenshots/shower-closed.png) | ![两扇玻璃门各沿轨道打开，转角无固定立柱](assets/screenshots/shower-open.png) |

<img src="assets/screenshots/shower-mobile-open.png" width="285" alt="手机版室内体验：两扇门打开后的转角入口" />


### 7. 从照片创建自己的家具

![从虚构商品轮廓创建尺寸可调的家具，左图与右侧三维预览](assets/screenshots/photo-model.png)

1. 点击「照片物品」或「添加物品 → 从照片添加物品」。
2. 上传或拍摄正面图片，可补充侧面、背面以改善轮廓。
3. 使用裁剪、去背景、背景容差分离物体；点击图片可取色。
4. 选择合适的物品类型、轮廓模型或结构模板（圆形单柱桌、开放搁架、无靠背凳等），填写 **左右宽、前后深、总高（cm）**，设置名称与颜色。
5. 拖动 3D 预览观察，再选择房间并「放进房间」。如果暂无合适空间，可以先放入收纳箱。

> 这是本地的几何近似和结构模板，不是云端 AI 三维扫描或摄影测量。复杂曲面、材质纹理和不可见结构只能近似，不能替代商品的实测尺寸。本页截图使用程序绘制的虚构示例轮廓，不包含私人实拍照片。

### 8. 保存、撤销和跨设备分享

<div align="center">
  <img src="assets/screenshots/mobile-edit.png" width="32%" alt="手机编辑后显示未保存修改，撤销、重做与保存">
</div>
<p align="center"><sub>一组连续编辑草稿，随时回退，最后统一保存。</sub></p>

| 功能 | 使用方式 |
| --- | --- |
| 撤销 | 点击 ↶，或 `Ctrl+Z`（macOS: `Cmd+Z`） |
| 重做 | 点击 ↷，或 `Ctrl+Y` / `Ctrl+Shift+Z`（macOS: `Cmd+Shift+Z`） |
| 保存 | 点击「保存」，或 `Ctrl+S`（macOS: `Cmd+S`） |
| 放弃修改 | 恢复到最近一次保存的方案 |
| 重命名 | 双击方案名称；手机双击空间菜单中的方案名 |
| 新方案与副本 | 「设置 → 方案与分享」中的「从原始示例新建」或「另存为副本」 |
| 导出 / 导入 | 「设置」中导出和导入 JSON 备份 |
| 跨设备链接 | 「设置 → 方案与分享 → 跨设备链接」，在另一设备中打开独立副本 |

日夜、物品状态和家具编辑均可纳入草稿。保存数据位于当前浏览器，电脑与手机**不会自动同步**。跨设备链接含当前布局的压缩副本，收到链接的人可以查看其中的布局；只分享给你愿意提供布局的人。较大的方案可用 JSON 文件传递。清除浏览器存储或切换设备前建议先导出备份。

## 常见问题

- **仍看到旧版本？** 使用顶部 [在线体验](https://active-learning-kyle.github.io/roomloom-studio/latest/) 地址并刷新，在「设置」中核对版本。
- **画面不能加载？** 确认浏览器支持 WebGL 2 和硬件加速，建议采用较新的 Chrome、Edge 或 Safari。
- **iPhone 无震动？** 这是浏览器 API 限制，不是模型或网格故障；位移读数、视觉步进和保存仍可使用。
- **家具不能放在某处？** 检查红色碰撞提示、边界、承托面、相邻家具及当前尺寸。可调整为 1 cm 或自由移动以微调合法位置。
- **无法拍照？** 浏览器需要相机权限，通常要求 HTTPS 或 localhost；也可直接选择已有图片。
- **布局不见了？** 方案属于当前浏览器与站点的本地存储。检查是否换了设备、浏览器、无痕模式或清除了数据；可导入此前导出的 JSON 备份。

## 隐私与离线使用

- 不需要账户、付费 API 或照片上传服务器。图像处理、近似建模和布局编辑在浏览器本地完成。
- 浏览器方案及导出文件保存布局、模型参数、颜色、位置和交互状态等，不包含原始上传照片。
- 支持 Service Worker 的浏览器在首次成功加载并完整缓存后，可离线运行。也可构建为一个独立 HTML 文件。
- 本公开仓库包含经授权发布的示例数字模型、材料参数与编辑器界面截图。本文截图为 **v1.16.0–v1.21.0 实际程序渲染与操作**，照片建模演示使用自行绘制的虚构图形。仓库不公开家庭原始实拍照片、视频或标注参考图。

## 本地运行与开发

### 直接运行已有构建

如果只想在本机体验，不需要重新打包。克隆仓库后启动静态 HTTP 服务（需要 Python 3）：

```bash
git clone https://github.com/Active-Learning-Kyle/roomloom-studio.git
cd roomloom-studio
python -m http.server 8000 --directory docs
```

打开 [http://localhost:8000/](http://localhost:8000/) 即可使用。

### 修改代码与重新构建

建议 Node.js 22 或更新版本：

```bash
npm ci
npm test
npm run build
python -m http.server 8000 --directory docs
```

生成可以双击打开的离线 HTML 单文件：

```bash
node tools/build.mjs roomloom-offline.html
```

GitHub Pages 从 `main` 分支的 `/docs` 发布；`/latest/` 是稳定的最新版入口。项目采用原生 JavaScript、Three.js、WebGL、Pointer Events、Service Worker 与 esbuild，无需独立后端。

### 测试与兼容性

`npm test` 运行 Node.js 自动化测试；v1.21.0 的 76 项测试通过，覆盖摆放、碰撞、支持面、层级、灯光、独立门扇、方案迁移、照片模型、浮动摇杆、精准步进、位移读数以及可选震动逻辑、界面布局偏好、双滑门、直角吸附、累积多选、键鼠网格、风扇及窗机修订，开场镜头与直接进入策略，拖动边缘的比例转向，以及首次教学判定和动作识别。发布前还运行了电脑/移动 Chromium 的实际交互测试，并模拟无震动 API 的手机环境。模拟请求不等于实体震动马达测试；浏览器、系统与设备兼容性仍需实机验证。

### 目录结构

```text
roomloom-studio/
├── src/                   # 编辑器、场景、家具、灯光、触屏与照片建模
│   ├── precision.js       # 网格吸附、轴向辅助和偏好
│   ├── step-feedback.js   # 合法步进读数与可选震动请求
│   └── wall-move.js       # 门板和墙面挂件的安装面移动
├── docs/                  # 静态网页、GLB、JSON 与离线缓存
│   └── latest/            # 最新版入口
├── tools/                 # 资源处理与构建脚本
├── tests/                 # 模型、摆放、交互与方案迁移测试
├── assets/screenshots/    # README 的实际操作截图
├── README.md
└── LICENSE
```

场景以米为内部单位（Y 轴竖直），界面以厘米显示。可以修改 `docs/home.json` 和对应场景资产，或继续开发自己的示例住宅。淋浴隔断的两扇门由 `src/shower-layout.js` 的数值几何和 `src/shower-model.js` 的 Three.js 网格生成，在运行时替换基础 GLB 中原始单门隔断模板；渲染与碰撞共用同一组尺寸。键鼠拆分与窗机复制使用原始公开 GLB 的数值网格，在 `src/stock-mesh-revisions.js` 运行时生成；`src/desk-fan.js` 重建小风扇。几何整理脚本位于 `tools/`，需要 NumPy，部分后处理还需 SciPy 和相应源模型；使用和构建现有编辑器不需要源模型。

## 贡献与许可

欢迎通过 [Issues](https://github.com/Active-Learning-Kyle/roomloom-studio/issues) 反馈功能、浏览器适配与操作体验，也欢迎 Pull Request。提交功能修改前请运行 `npm test` 与 `npm run build`。

本项目和内置示例采用 [MIT License](LICENSE)。3D 渲染使用 [Three.js](https://github.com/mrdoob/three.js)（[许可](docs/Three-LICENSE.txt)）；户型编辑交互参考 [Blueprint3D](https://github.com/furnishup/blueprint3d) 的平面和 3D 视图设计。

---

## English

**Cozy Room** is the newest publicly accessible edition of Roomloom Studio. [Open the newest edition](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail21). Its independently saved sample plan features the new welcome experience with a gently revolving interactive overview and a direct front-door transition, 22-step hands-on tutorial, refined room layout, interactive cabinets and appliances, furniture-specific sitting and lying poses, the live hamster habitat observation mode, and the approved looping soundtrack “Quiet Afternoon.” Existing saved plans are retained; soundtrack preferences are independent. Reference photographs, videos and personal saved plans are not included. The older stable edition remains available and the previous Cozy Room release is preserved by branch `cozy-room-18.5-detail20`, with the Detail 15 branch also retained.

**Roomloom Studio** is an open-source, local-first 3D home layout editor for desktop and mobile. Explore a furnished six-space sample home, rearrange existing furniture, preview potential purchases, experiment with lighting and walk through rooms. It starts from the supplied home rather than importing arbitrary floor plans or performing survey-grade reconstruction.

**[Try the v1.21.0 live demo](https://active-learning-kyle.github.io/roomloom-studio/latest/)** — select English in the interface.

First-time visitors get a ten-step, action-verified walkthrough with a pointing hand and distinct desktop/touch directions. Skip anytime or replay through Settings. Practice edits occur in a disposable sample and never replace your saved plan. [Try the tutorial directly](https://active-learning-kyle.github.io/roomloom-studio/latest/?tutorial=1&intro=0). A separate [Little Home opening design preview](https://active-learning-kyle.github.io/roomloom-studio/opening-c/) shows animated room and furniture illustrations during loading.

On normal visits, a branded loading screen leads into a real-time, approximately 3.2-second camera flight from the overview to the first-person living-room view. Skip with the on-screen button or Escape, disable the intro in Settings, or use `?intro=0`. Reduced-motion preferences and explicit plan/overview links bypass the flight. [View the three actual UI layouts and opening screenshots.](https://active-learning-kyle.github.io/roomloom-studio/ui-preview.html)

### Explore and edit

| Feature | How to use |
| --- | --- |
| Views | Switch between 3D overview, 2D floor plan and first-person walkthrough; measure horizontal distances, rotate the plan and show/hide architectural layers. |
| Select and move | Click/tap once to reveal an interaction; double-click/tap to add or remove an item from edit selection. Double-click multiple objects, then drag any selected object to move the group. Rugs and mounted items have a dedicated move grip. Use separate rotate, scale and face-stretch handles; a face stretch changes one side/dimension rather than scaling the entire object. |
| Properties | Edit dimensions and room-relative coordinates in centimetres, rotation, colour and proportional locking. Wall or door fittings move along their mounting plane; set height above the floor, detach the hallway mirror and rehang it, or store an item to place it in another room. |
| Placement | Attach small objects to suitable tabletops and shelves, rugs under furniture and lamps to the ceiling. Mounted door decorations follow their door. Collisions, wall/door-frame intersections and room/ceiling boundaries reject invalid edits; the last legal position is retained. |
| Bulk editing | Filter by room/category, tick multiple items, translate by entered offsets, hide/show, recolour or delete them. |
| Walkthrough | WASD or arrow keys move, Q/E turn, drag an empty area or use mouse-look, Space jumps and C toggles crouch. On touch devices, the lower-left movement area creates a **floating joystick at the first touch point**; let go to stop and hide it. The stick is twice its previous diameter (172–216 CSS px); the movement hint is also a direct touch control, and remains accessible with properties open. A second finger on the right looks around. Furniture selection persists while walking between rooms; dragging an object or its move handle near the screen edge gently turns the camera until release. Double-tap to select editable objects and drag the selection. Full screen, jump and crouch are also available. Furniture collision rules do not restrict the walkthrough camera. |
| Interact | Operate individual room/entry doors, the sliding iron gate, cabinet doors, drawers, mirror cabinet, two independent perpendicular shower sliders, fridge, washer, curtains, TV and monitors. Day/night switching resets lights to off; toggle each lamp and select warm or white light independently. |

### Precision feedback

Select an editable object and open the **Snap 2 cm** chip. Choose 1, 2, 5 or 10 cm, or Free move; use Smart lock, Horizontal (X), Depth/Height or Off for axis assistance. Snapping is **relative to the drag origin**, not an unrelated global grid. During a drag, temporary guides and the two-axis readout show actual signed net displacement (cells and cm, or cm alone in free move); vertical fittings use across/height. Blocked placements show the last valid readout and no new haptic pulse.

**Optional step vibration:** touch pointers on browsers exposing the standard Vibration API can request a short 18 ms pulse at a newly accepted grid cell, with a minimum 60 ms interval. Rapid events are coalesced rather than queued. Rejected or repeated cells, grid-free motion, mouse editing and the disabled setting do not request vibration. Accepted right-angle rotation detents request one 22 ms pulse and hold until the release threshold; no numeric overlay is shown.

**iPhone compatibility:** Safari on iOS does not support the standard [Vibration API](https://caniuse.com/vibration); a home-screen web app does not guarantee hardware haptics either. Numerical and visual step feedback remain available. The request logic and absent-API fallback were tested in mobile Chromium/simulated environments, not on physical iPhone or Android vibration motors. See [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate).

### Add from photos, save and share

Choose or capture front photos (side/back are optional), crop, remove background, choose a silhouette or furniture template and enter real dimensions. Preview and place the result. This is browser-side geometric approximation, **not** cloud AI scanning.

In the bathroom, select the glass enclosure and open either the left or right shower door independently. These slide along perpendicular tracks, away from the corner toward the sink and toilet respectively. Both open to form a real corner entrance with no permanent upright post. Dimensions are estimated from the existing enclosure; a blocked slide is rejected. The sample uses a numeric Three.js template for this fixture, replacing the original single-leaf mesh at runtime, while preserving the surveyed tray and outer envelope.

Use **Settings → Interface layout** to customize each control group or panel. Desktop sidebars and the editing rail can dock on either side; mobile navigation can move vertically; portrait properties use a sheet and landscape properties dock to a side; floating tools, interaction buttons, hints, movement feedback, warnings and stance controls can use nine screen anchors. Desktop, phone portrait and phone landscape preferences are independent and saved in this browser, separate from furniture history. Preview, save, cancel or reset individually; reset the device profile to restore defaults. The recovery icon or Alt+Shift+L reopens the layout editor.

Keep editing in one draft, undo/redo with the buttons or Ctrl/Cmd+Z (redo with Ctrl+Y or Ctrl/Cmd+Shift+Z), and save with the Save button or Ctrl/Cmd+S; Discard restores the last saved plan. On mobile, the history/save bar is above the scene when details are collapsed and at the bottom of the property sheet when opened. Double-click/tap the plan name to rename, create copies in Settings → Plans & sharing, export/import JSON or share a compressed layout link. Devices do not automatically synchronize.

### Development and privacy

The commands in [Local development](#本地运行与开发) run the existing build or rebuild it with Node.js 22+, `npm ci`, `npm test` and `npm run build`. Use `python -m http.server 8000 --directory docs` to serve locally. The 76 automated tests passed for v1.21.0, including double sliders, rotation detents, cumulative selection, independent input-device mesh extraction, fixed facilities, window AC geometry, and cinematic camera endpoints, entry preferences, proportional edge turning and first-run tutorial action recognition. The project is [MIT-licensed](LICENSE) and uses Three.js, WebGL, Pointer Events and esbuild. No account, API key, image-upload server or dedicated backend is required. Plans are stored locally in the browser; links/exports contain layout data, so share them deliberately. The public demo consists of approximate numerical geometry and actual interface captures, not raw private home photos or videos. The supplied photo example is a self-drawn fictional object. Offline use is available after a successful cache or as a built single-file HTML.

<div align="center">
  <strong>Roomloom Studio</strong> · Make your space feel like home.
</div>
