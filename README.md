# SWIND / UE 交互实验室

三个 Unreal Engine 交互原型的静态作品集网站。无需构建工具，直接部署到 GitHub Pages 即可访问。

线上地址：<https://swind223.github.io/ue-showcase/>

![网站首页预览](docs/preview.jpg)

## 项目与素材对应关系

| 项目 | 原始素材编号 | 演示视频 | 截图 |
| --- | --- | --- | --- |
| 01 兽变 WILD MORPH | C01 + C03（同一项目） | `wild-morph.mp4`（源：video-part2） | 关卡视图、DeerStag 静态网格、BP_Player 事件图 |
| 02 拆械 WEAPON ASSEMBLY | C02 | `weapon-assembly.mp4`（源：video-part1） | 关卡视图、内容浏览器、BP_KT 事件图 |
| 03 极氪 ZEEKR STUDY | C04 | `zeekr-study.mp4`（源：video-part3） | 关卡视图、BP_Zeekr 组件视口、BP_Camera 事件图 |

视频均为无声实机画面，已统一压制为 1280×720、CRF 26 的 H.264 MP4，并开启 faststart；截图由原始 2560×1412 PNG 转为 1920px 宽的 WebP。

## 本地预览

在仓库根目录运行：

```powershell
python -m http.server 4173
```

然后打开 <http://127.0.0.1:4173/>。页面全部使用相对路径，也可以直接双击 `index.html` 做基础浏览。

## 目录结构

```text
.
├─ index.html                 单页内容与项目文案
├─ favicon.svg
├─ assets/
│  ├─ css/style.css           全部样式与响应式规则
│  ├─ js/main.js              入场动画、视频播放、截图灯箱
│  ├─ images/                 9 张编辑器截图（WebP）
│  ├─ video/                  3 段演示视频（MP4）
│  ├─ posters/                3 张视频封面
│  └─ fonts/                  自托管字体及 OFL 许可
├─ .nojekyll                  跳过 GitHub Pages 的 Jekyll 处理
└─ README.md
```

## 本地修改

- **改文案 / 标题 / 链接**：编辑 `index.html`。
- **改主题色**：编辑 `assets/css/style.css` 顶部的 `:root` 变量；三个项目各自的强调色在 `.project--morph`、`.project--assembly`、`.project--zeekr` 中。
- **替换素材**：保持 `index.html` 中的文件路径不变，替换 `assets/images`、`assets/video`、`assets/posters` 下的同名文件即可。
- 视频封面与 `<video poster>` 使用同一张图；替换视频时请同步替换封面。

## 交互说明

- 视频默认只加载封面，点击后开始播放；视频播放结束后按钮会变为「重播演示」。同一时间只保留一条激活的视频，切换时会释放上一条的加载，避免后台占用带宽；加载失败后可直接点击重试。
- 截图点击后进入灯箱，支持左右方向键切换、`Esc` 关闭；关闭后焦点会回到触发按钮。
- 页面支持键盘操作、`prefers-reduced-motion` 减弱动效，以及在 JavaScript 不可用时的基础浏览（视频封面自动隐藏，使用原生控件）。

## 部署

仓库为纯静态站点，已启用 GitHub Pages（`main` 分支根目录）。推送到 `main` 后几秒到一分钟内自动更新。

## 素材与许可

- 项目截图、演示视频及 Unreal Engine 界面内容来自作者提供的原始素材，仅用于本作品集展示。
- 界面字体 Space Grotesk、Bebas Neue 均以 SIL Open Font License 1.1 授权，许可文本位于 `assets/fonts/`。
- 项目 03 是基于极氪汽车模型的非官方交互练习，与相关品牌方无关。
