<div align="center">
  <img src="docs/icon.svg" width="76" alt="Roomloom Studio 标志" />
  <h1>Roomloom Studio</h1>
  <p><strong>在浏览器中重新布置家，提前感受每一种生活方案。</strong></p>
  <p>A local-first, interactive 3D home layout studio for desktop and mobile.</p>
  <p>
    <a href="https://active-learning-kyle.github.io/roomloom-studio/latest/"><strong>在线体验 · Live Demo</strong></a> ·
    <a href="#快速开始">快速开始</a> ·
    <a href="#本地运行与开发">本地运行</a> ·
    <a href="#english">English</a>
  </p>
  <p>
    <a href="https://active-learning-kyle.github.io/roomloom-studio/latest/"><img src="https://img.shields.io/badge/demo-online-2E493D" alt="在线体验"></a>
    <img src="https://img.shields.io/badge/version-1.16.0-2E493D" alt="v1.16.0">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-C2A47C" alt="MIT license"></a>
    <img src="https://img.shields.io/badge/Three.js-WebGL-263732" alt="Three.js">
  </p>
</div>

![Roomloom Studio 的全屋 3D 鸟瞰图](assets/screenshots/whole-home.png)

## v1.16.0 更新

- 拖动实时显示两个轴从起点实际移动的格数和厘米数。撞到墙或家具时保留最后一次合法读数，不触发震动。
- 支持 Vibration API 的触屏设备可开关短促网格轻震（10ms，至少间隔60ms；快拖跨多格合并）。iPhone Safari、主屏幕 Web App 不保证支持该 API，始终提供数字和视觉步进提示。桌面不请求震动。

## v1.15.0 更新

- 精准拖动：默认 2 cm 网格吸附，选中家具后可以改为 1/5/10 cm 或自由移动，支持自动与固定轴向辅助。拖动时才显示临时网格和轴线。
- 走廊门镜子默认居中，淋浴区向马桶侧加深约 7.5 cm、马桶在剩余区域居中。

## v1.14.0 更新

- 手机室内体验：左下区域以首次触点为摇杆中心，松手即消失；右侧可同时环视，已选家具仍可直接拖动。
- 排气窗旁转角柜改为相反铰链；冰箱侧浅灰吊柜由四门改为等宽三门。

## v1.13.0 更新

- 门板和墙面挂件可以沿实际安装面上下左右拖动；选中后也可以输入离地高度。
- 修正镜柜、转角柜的右侧转轴、转角接缝、淋浴玻璃的平行滑轨和热水器位置。
- 挂件超出门板或房间边界、穿入墙体时不能保存；已有方案会保留自定义位置和开关状态。

## 项目简介

Roomloom Studio 是一个开源的、面向日常家居布置的 **3D 家居模拟与家具编辑器**。项目起源于对一套真实小户型住宅的数字化复原，把空间、家具、灯光与可交互的生活物件放进同一个可以自由探索的虚拟家。

它想解决一个实际问题：**买新家具、换配色或重新布置之前，怎样先看看结果？** 不用安装专业建模软件，也不必反复搬动真实家具。打开网页，就可以尝试不同摆法、查看尺寸是否合适、走进房间、开关灯并保存方案。

- **内置可编辑的全屋示例**：客厅、卧室、衣帽间、走廊、厨房和卫生间共六个空间。
- **电脑及手机均可操作**，支持简体中文与 English。
- **无需注册、API 密钥或专用后端**，可在浏览器本地保存方案，也支持导出备份和离线使用。

目前以已经建好的示例住宅为起点，主要面向家具布置与室内体验；不包含自动识别户型图或从零绘制建筑平面图的功能。示例是用于体验的近似模型，并非施工测绘成果。

## 核心功能

| 功能 | 说明 |
| --- | --- |
| 3D 鸟瞰 / 2D 平面 / 室内体验 | 在全屋布局、平面位置和第一人称视角之间切换；测距、旋转平面、显示或隐藏墙体、天花板和顶灯位置。 |
| 家具与装饰编辑 | 添加、移动、旋转、等比缩放、单面拉伸，输入长宽高、调整位置与颜色；复制、隐藏、收纳和删除。 |
| 合理摆放 | 墙面和天花板安装规则、桌面与搁板吸附、地毯垫在家具下、多物品跟随移动、碰撞与越界检查。 |
| 分类与批量操作 | 按房间和物品分类查找，逐件或按类别勾选；批量移动、显隐、换色和删除。 |
| 沉浸式漫游 | 自然步速、环视、跳跃、蹲下、全屏；手机虚拟摇杆，电脑键鼠操作。 |
| 可交互物件 | 开关独立灯具、房门、窗帘、电视、镜柜与柜门；示例中的房门、铁门、镜柜、冰箱、洗衣机及吊柜门可操作。 |
| 日夜光照 | 白天自然光，夜间由用户独立开灯，可切换暖光 / 白光，并考虑房间之间的光线遮挡。 |
| 照片转物品 | 拍照或选图，裁剪、去背景、正侧背轮廓融合或结构模板，输入实际尺寸后生成可编辑的近似 3D 模型。 |
| 方案管理 | 连续编辑后统一保存、撤销 / 重做、方案改名、另存副本、JSON 备份和跨设备链接。 |

## 快速开始

1. 在支持 WebGL 的现代浏览器打开 **[Roomloom Studio 最新版](https://active-learning-kyle.github.io/roomloom-studio/latest/)**。
2. 找到左侧空间列表（手机点击左上角房间名），进入想布置的房间。
3. 用 **3D 鸟瞰** 看空间全貌，或用 **2D 平面** 调整布局；想观察实际人的视角时进入 **室内体验**。
4. 点击家具选中，直接拖动；也可以从物品清单或「＋ 添加物品」选择家具。
5. 完成一批修改后点击 **保存**。为了比较不同布置，可以在「设置 → 方案与分享」另存为副本。

尝试移动一件家具、给它换色，再从室内体验观察结果，是最简单的入门方式。

## 使用指南

### 1. 查看空间和室内漫游

<table>
  <tr>
    <td width="50%"><img src="assets/screenshots/floor-plan.png" alt="全屋 2D 平面视图"><br><strong>2D 平面</strong> · 检查家具间距与动线</td>
    <td width="50%"><img src="assets/screenshots/walkthrough.png" alt="客厅第一人称室内体验"><br><strong>室内体验</strong> · 走进房间观察真实比例感</td>
  </tr>
</table>

| 操作 | 电脑 | 手机 |
| --- | --- | --- |
| 鸟瞰环视 | 拖动空白区域，滚轮缩放 | 手指拖动、双指缩放 |
| 2D 平面 | 拖动空白区域平移，滚轮缩放 | 手势平移与双指缩放 |
| 行走 | `W A S D` 或方向键 | 左下虚拟摇杆 |
| 转向 / 抬头 / 低头 | 拖动画面、触控板；点「鼠标环视」直接转头，`Q / E` 转向 | 滑动画面空白处 |
| 跳跃 | `Space` | 右下「跳跃」 |
| 蹲下 / 站起 | `C` | 右下「蹲下」 |
| 退出鼠标环视 | `Esc` | — |
| 全屏 | 右上双箭头按钮 | 右上双箭头按钮 |

在鸟瞰中点击「图层」，可以按需隐藏墙体、显示半透明天花板或顶灯与中心线。室内体验中的「房间全貌」可以快速返回当前房间鸟瞰。使用测距工具时，依次点击平面上的起点和终点即可读取水平距离。

### 2. 添加和编辑家具

![在 3D 鸟瞰中选中电视，右侧显示尺寸、颜色和位置属性](assets/screenshots/furniture-edit.png)

1. 从当前房间的「＋ 添加物品」选择家具、地毯、挂画、植物、灯具或其他物件。
2. 点击物件或物品列表选中它，再拖动模型本体移动。旋转、缩放和单面拉伸有独立的控制按钮。
3. 右侧属性面板（手机点击「属性」）可精确输入厘米尺寸、房内 X / Z 坐标、旋转角度，选择或自定义颜色。
4. 用眼睛图标隐藏物品，或使用「移入收纳箱」「复制」「删除物品」。隐藏保留原位置；收纳可以将物品重新放进任意房间。
5. 点击「保存」提交一批修改，而不是每个动作都确认一次。

**单面拉伸与整体缩放的区别：**

- 等比缩放会同时改变长、宽、高的比例。
- 单面拉伸：点击选中物品旁的拉伸按钮，选择一个面，再沿垂直箭头拖动；只调整这一方向，另一端保持原位。再次点击按钮或按 `Esc` 退出。
- 房间边界、实际伸入室内的门框、天花板和家具重叠检查仍然生效；无效摆放会出现红色提示并保留合法位置。仅室内漫游视角可以穿过墙体。

![在 2D 平面视图中进入单面拉伸模式](assets/screenshots/face-stretch.png)

**摆放与批量操作：** 地毯可以直接拖到家具下方，并在厚度范围内承托家具。灯、植物和摆件可吸附到可用的水平表面，也能通过「放置面」选择桌面、搁板等；挂画安装在墙上，吸顶灯安装在天花板。选中房间物品清单右侧的方框，可进行整类或多件家具的显隐、换色、平移与删除。跨房间移动时将家具移入收纳箱，再加入目标房间。

### 3. 手机触屏操作

<div align="center">
  <img src="assets/screenshots/mobile-walk.png" alt="手机室内漫游与摇杆" width="29%">
  <img src="assets/screenshots/mobile-items.png" alt="手机物品抽屉" width="29%">
  <img src="assets/screenshots/mobile-properties.png" alt="手机家具属性面板和保存历史" width="29%">
</div>
<p align="center"><sub>第一人称漫游 · 物品抽屉 · 可收起和展开的底部属性面板</sub></p>

- 点左上「物品」或下拉该按钮，展开物品抽屉；点击缩图选中后即可触摸并拖动家具。
- 点「属性」打开底部面板，拖动顶部把手或点「展开全部」查看更多设置。
- 底部的撤销、重做、保存随时可用；收起属性面板时仍保留快捷操作条。
- 漫游时左手控制摇杆，右手滑动环视，使用右下方跳跃和蹲下按钮。

### 4. 操作灯光、柜门和其他生活物件

<table>
  <tr>
    <td width="50%"><img src="assets/screenshots/night-lighting.png" alt="夜间模式下客厅主灯开启"><br><strong>夜间灯光</strong></td>
    <td width="50%"><img src="assets/screenshots/cabinet-doors.png" alt="厨房吊柜独立开合的操作面板"><br><strong>独立柜门</strong></td>
  </tr>
</table>

选中有交互能力的物品后，点击场景中的操作提示或属性面板的按钮，例如开灯、关灯、拉开窗帘、打开电视、打开柜门。电脑将鼠标悬停在物品上可查看操作提示。

点击日夜切换按钮进入夜间模式时，所有灯默认熄灭；按需要打开各空间主灯、落地灯和台灯，并可选择暖光或白光。「灯光」面板可以独立控制所有灯具或应用灯光组合。示例中的灯具位置尽量与各房间天花板中心对齐。

新版的卧室、衣帽间、走廊、卫生间及入户木门可绕实际铰链开关，入户铁门沿门轨滑动。若家具挡住门扇，编辑器会提示；浴室镜柜、厨房吊柜、冰箱两扇门、洗衣机前门、抽屉、收纳凳及淋浴玻璃门也支持各自开合。走廊门上的长镜可以单独拖移或收纳后挂到其他墙面。

### 5. 从照片创建自己的家具

![照片建模界面，包括正侧背照片、尺寸和旋转预览](assets/screenshots/photo-model.png)

如果准备买一件新物品，可以直接用商品图片、自己拍的照片或简单轮廓图创建一个尺寸准确的近似模型：

1. 点击「照片物品」或「添加物品 → 从照片添加物品」。
2. 上传或拍摄正面照片；可补充侧面、背面以改善轮廓。
3. 使用裁剪、去除背景和背景容差，将物体和背景分离。点击照片可取色。
4. 选择适合的物品类型（例如轮廓模型、圆形单柱桌、开放式搁架或无靠背凳），填写 **左右宽、前后深、总高（cm）**。
5. 在 3D 预览中拖动观察，确认颜色、结构和比例，选择房间并点击「放进房间」。如果暂时没有空间，物件会进入收纳箱。

> **关于建模精度：** 这不是云端 AI 三维扫描或摄影测量服务。它使用图像轮廓、手动尺寸和结构模板在本地生成可编辑几何体。复杂曲面、纹理及不可见结构属于近似结果，不应代替真实商品的实测尺寸。截图使用自行绘制的示例轮廓，并非私人照片。

### 6. 保存、撤销和跨设备分享

<div align="center">
  <img src="assets/screenshots/mobile-edit.png" width="32%" alt="手机端编辑时的撤销、重做和保存快捷条">
</div>
<p align="center"><sub>一个连续编辑草稿，随时撤销、重做，最后统一保存。</sub></p>

| 功能 | 使用方式 |
| --- | --- |
| 撤销 | 面板中的 ↶，或 `Ctrl+Z`（macOS: `Cmd+Z`） |
| 重做 | 面板中的 ↷，或 `Ctrl+Y` / `Ctrl+Shift+Z` |
| 保存 | 面板中的「保存」，或 `Ctrl+S`（macOS: `Cmd+S`） |
| 放弃修改 | 恢复到最近一次保存的方案 |
| 重命名 | 双击左上方方案名称 |
| 新方案与副本 | 「设置 → 方案与分享」中的「从原始示例新建」或「另存为副本」 |
| 导出 / 导入 | 「设置」中导出和导入 JSON 备份 |
| 跨设备链接 | 「设置 → 方案与分享 → 跨设备链接」，在另一台设备打开独立副本 |

保存数据位于当前浏览器，不会自动在电脑与手机之间同步。跨设备链接包含当前方案的压缩副本，收到链接的人也能查看其中的布局；仅分享给你愿意提供布局的人。较大的方案请通过 JSON 文件传递。清理浏览器存储、换浏览器或重装系统前，建议先导出备份。

### 常见问题

- **还是看到旧版本？** 请使用顶部的「在线体验」入口，刷新页面后在设置中查看版本。
- **画面不能加载？** 确认浏览器支持 WebGL 2、启用了硬件加速；建议使用现代 Chrome、Edge 或 Safari。
- **无法拍照？** 摄像头权限需要浏览器授权（通常需要 HTTPS 或 localhost）；也可直接选择照片。
- **布局不见了？** 方案属于当前浏览器与站点的存储，请检查是否更换浏览器、清除了数据或进入了无痕模式；可恢复此前导出的 JSON 备份。

## 隐私与离线使用

- 不需要账户、付费 API 或上传照片的服务器。照片处理、建模和布局编辑均在浏览器中完成。
- 保存使用浏览器本地存储；方案文件保存模型参数、颜色、位置等数据，而不是原始照片。
- 支持 Service Worker 的浏览器在首次成功加载并完成缓存后，可离线打开编辑器。也能在本地构建为单文件 HTML。
- 公共仓库中的截图为示例模型和实际编辑器界面（部分为 v1.11 实测截图）；不附原始住宅实拍照片。

## 本地运行与开发

### 直接运行已有构建

如果只是想在本机体验，不需要重新打包。克隆仓库后运行静态 HTTP 服务（需要 Python 3）：

```bash
git clone https://github.com/Active-Learning-Kyle/roomloom-studio.git
cd roomloom-studio
python -m http.server 8000 --directory docs
```

打开 [http://localhost:8000/](http://localhost:8000/) 即可使用。

### 修改代码与重新构建

开发环境建议使用 Node.js 22 或更新版本：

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

GitHub Pages 可从 `main` 分支的 `/docs` 发布。项目采用原生 JavaScript、Three.js、WebGL、Pointer Events 和 esbuild，无需独立后端。

### 目录结构

```text
roomloom-studio/
├── src/                   # 编辑器源码：界面、场景、家具、灯光、照片建模
├── docs/                  # 静态网页、GLB 模型、JSON 场景和离线缓存
│   └── latest/            # 最新版体验入口
├── tools/                 # 资源处理与构建脚本
├── tests/                 # 模型、摆放、交互规则与方案迁移测试
├── assets/screenshots/    # README 中使用的实际操作截图
├── README.md
└── LICENSE
```

场景以米为内部单位，Y 轴为竖直方向；界面以厘米显示家具尺寸。可以修改 `docs/home.json` 和对应的场景资产，或继续开发自己的示例住宅。完整几何整理脚本位于 `tools/`（需要 NumPy；互动几何后处理还需要 SciPy），重新整理示例需要相应的源模型；使用和构建现有编辑器不需要源模型。

## 贡献与许可

欢迎通过 [Issues](https://github.com/Active-Learning-Kyle/roomloom-studio/issues) 反馈功能建议、适配问题或操作体验，也欢迎提交 Pull Request。提交功能修改前请运行 `npm test` 和 `npm run build`。

本项目和内置示例采用 [MIT License](LICENSE)。3D 渲染使用 [Three.js](https://github.com/mrdoob/three.js)（[许可](docs/Three-LICENSE.txt)）；户型编辑交互参考 [Blueprint3D](https://github.com/furnishup/blueprint3d) 的平面与 3D 视图设计。

---

## English

**Roomloom Studio** is an open-source, browser-based home layout editor. It includes a furnished six-space demo home and lets you explore it in 3D, edit furniture in 2D or 3D, walk through rooms, experiment with lighting, and build approximate furniture models from photos and user-entered dimensions.

**[Try the live demo](https://active-learning-kyle.github.io/roomloom-studio/latest/)** — switch to English in the interface.

- **Edit:** click to select, drag to move, and use the separate rotate, scale and face-stretch controls. Change dimensions and colours in the properties panel; objects can attach to shelves, walls and ceilings, and rugs may sit under furniture.
- **Explore:** use WASD or arrow keys to move, drag to look around, Space to jump and C to crouch. On mobile, use the joystick and swipe the scene. Switch between 3D, floor plan and first-person views.
- **Interact:** open individual cabinet doors, curtains and the TV; toggle warm or white light independently in each room.
- **Add from photos:** choose or capture photos, crop and remove the background, select a shape or furniture template, set real dimensions, preview and place the model. This is local geometric approximation, not cloud AI scanning.
- **Save:** undo and redo multiple edits, then save to the current browser. Export a JSON backup or share a compressed layout link; devices do not automatically synchronize.

The current release starts from a fixed sample home rather than importing arbitrary floor plans. No account, API key or backend is required. Run locally using the commands above; the project is MIT-licensed.

<div align="center">
  <strong>Roomloom Studio</strong> · Make your space feel like home.
</div>