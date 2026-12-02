<div align="center">

<img src="assets/logo.svg" width="88" height="88" alt="Antigravity Minimal Theme Logo" />

# Antigravity Minimal Theme

**清透极简 × 全主题动态配色 × 高清 Q 版动漫桌宠 — Google Antigravity 桌面端美化主题套件**

**简体中文 (当前)** · [中文镜像文档](./docs/README.zh-CN.md) · [修改记录 (NOTICE)](./NOTICE) · [第三方开源致谢](./THIRD_PARTY_NOTICES.md)

<p>
  <img src="https://img.shields.io/badge/Base-Obsidian%20Prism%20v1.0.9--beta.1-0ea5e9?style=flat-square" alt="Base Version" />
  <img src="https://img.shields.io/badge/Theme-Dynamic%20Glacier%20%7C%20Mono%20%7C%20Iris%20%7C%20Amber-38bdf8?style=flat-square" alt="Dynamic Themes" />
  <img src="https://img.shields.io/badge/Mascots-4%20Retina%20Anime%20Chibi%20(60fps)-8b5cf6?style=flat-square" alt="Anime Chibi Mascots" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-1e293b?style=flat-square" alt="Platform" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square" alt="License: GPL-3.0" /></a>
</p>

</div>

> **衍生声明与开源致谢（GPL-3.0）**
>
> 本仓库是面向 Google Antigravity 桌面端的社区定制衍生版，基于 [@RMvdesi](https://github.com/RMvdesi) 的开源项目 [Obsidian Prism (`RMvdesi/obsidian-prism`)](https://github.com/RMvdesi/obsidian-prism)（`GPL-3.0-only`）深度重构视觉配色、Q 版桌宠体系、现代选角舞台与个人样式扩展而来（最近更新：`2026-12-02`）。本项目非原项目官方发布，完整开源许可与修改记录完整保留于 [LICENSE](./LICENSE)、[NOTICE](./NOTICE) 与 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

---

## ✨ 核心特性与定制升级

### 1. 四位高清非像素 Q 版动漫桌宠 + 60fps 现代微交互

彻底告别旧版像素方块角色、像素道具与迷你小蟹脚，替换为四位 **Retina 高清透明底二次元 Q 版动漫角色**（纯本地 WebP Data URI 内嵌，零外网请求、零锯齿）：

| <img src="assets/chibi/whale.png" height="128" alt="DeepSeek 蓝色大肥鱼" /> | <img src="assets/chibi/cat.png" height="128" alt="Gemini 哈基米猫娘" /> | <img src="assets/chibi/clawd.png" height="128" alt="Claude 小克" /> | <img src="assets/chibi/dragon.png" height="128" alt="Codex 白龙娘" /> |
| :---: | :---: | :---: | :---: |
| **DeepSeek · 蓝色大肥鱼** | **Gemini · 哈基米猫娘** | **Claude · 小克** | **Codex · 白龙娘** |
| 蓝发女仆发带 · 鲸尾蓝裙 | 星空渐紫长发 · 猫耳四芒星 | 橘红长发 · 向日葵黑丝带 · 小书 | 雪白长发 · 优雅白龙角 · 龙翼 |

- **60fps 丝滑 Q 弹动画**：连续呼吸微缩放、流畅步行蹦跳、悬停轻浮倾头、打盹飘动矢量 `Zzz`、平滑矢量特效粒子（爱心 / 四芒星 / 汗滴），无低帧率像素抖动。
- **全套现代微交互 & 毛玻璃中文气泡**：
  - **鼠标悬停**：弹出角色专属毛玻璃名牌；
  - **单击摸头**：触发 Q 弹果冻形变、爱心/星光粒子与随机趣味台词；
  - **双击彩蛋**：触发高跳转圈与专属彩蛋吐槽台词；
  - **右键投喂**：弹出投喂反应与可爱气泡；
  - **拖拽丢放**：支持自由拖动与落地缓冲彩蛋台词。

### 2. 现代高清 60fps「桌宠选角舞台」（已移除迷你小蟹脚）

重构了 **设置 → 外观 → 打开桌宠选角舞台** 整个选角界面：
- **自适应现代演播厅舞台**：移除旧版暗黑像素酒馆与 WebGL 厚重图集，改为随当前主题与强调色自动适配的清透现代光影展示台，支持平滑指针视差、柔焦光斑、独立发光圆台与点击上场欢迎气泡；
- **彻底移除迷你小蟹脚**：全链路清理顶栏 `+3 迷你蟹` 胶囊、第 5 站位 `迷你小蟹角`、`四宠+三蟹` 预设及运行期迷你蟹渲染；
- **4 列圆形头像卡片 & 精简预设**：下方改为 4 列与舞台角色一一对齐的高清圆形头像名牌卡片，底部保留 **双宠经典 / 四宠同台 / 全员休息** 3 枚简洁预设（即便当前全员休息，打开舞台仍可完整预览立绘）。

### 3. 全主题动态配色系统（支持自由切换）

重构整套界面（行内代码、代码块、用户气泡、侧栏激活项与运行圆圈、导轨圆点、左上角 Logo、底部输入框、发送/停止按钮、Shadow DOM 弹窗进度条及 3D 液体试管），基于 `--primary` 与 `color-mix()` 实现**全界面动态联动**：

| 主题 / 强调色预设 | 配置值 | 视觉风格与色阶 | 适用场景 |
| :--- | :--- | :--- | :--- |
| **Codex 极简（一键复刻）** | `palette: "codex"` | 复刻 OpenAI Codex 桌面端：柔雾灰外壳 `#F7F7F8` + 纯白圆角悬浮画布 `#FFFFFF` + 柔灰圆角选中胶囊 + 22px 轻盈悬浮输入框 + 圆形发送按钮（支持深浅色自适应） | 极度清爽耐看、零视觉干扰 |
| **冰川浅蓝（默认）** | `palette: "obsidian"` + `accentTone: "cobalt"` | 纯白画布 `#FFFFFF` + 冰雾侧栏 `#F4FBFC` + 冰川浅蓝 `#0EA5E9 / #38BDF8` → 薄荷水青 `#5EEAD4` | 清透护眼、全天候日常开发 |
| **极简黑白灰** | `accentTone: "mono"` | Apple / Linear 纯净单色中性灰 (`#18181B / #E4E4E7`) + 磨砂银灰试管 | 零色彩干扰、极致克制极简 |
| **清透靛紫** | `accentTone: "iris"` | 柔光紫罗兰高光与靛紫渐变液柱 | 氛围感 / 暗色模式搭配 |
| **柔暖琥珀** | `accentTone: "amber"` | 柔和暖金琥珀色阶与暖白/暖炭底色 | 低蓝光夜间阅读 |

> 可随时在 **设置 → 外观 → 主题配色** 中一键切换 **`Codex 极简`** / `Obsidian 深空` / `Alabaster 暖岩` / `跟随当前主题`，以及 `Cobalt / Mono / Iris / Amber` 强调色与深浅模式，所有界面、输入框与 3D 试管均实时联动。

### 4. 美化底部实时遥测条 & 3D 液体试管弹窗

- **保留并重绘实时状态条**：完整保留 `5h / 周额度`、`tok/s` 吞吐速率、缓存命中率与上下文进度环（在 **设置 → 外观 → 底栏配额显示** 中可自由切换「紧凑单槽」或「双槽同时显示」）；
- **Shadow DOM 精细排版**：统一采用 `Noto Sans SC` + `Cascadia Code` 字体，重绘 **6px 扁平圆润进度条** 与柔滑苹果风格分段控件，移除生硬黑色粗边与暗影；
- **动态色阶 3D 试管**：WebGL2 与 2D 兜底着色器同步跟随当前主题，默认呈清透冰川水蓝 → 薄荷青渐变，切换 `mono` 时自动切换为透亮磨砂银灰液柱。

### 5. 支持 `custom.css` 热加载（升级零覆盖）

- 参考仓库内的 [custom.css.example](./custom.css.example)，在本地插件目录 `~/.gemini/config/plugins/obsidian-prism/custom.css` 创建个人样式表即可自动热编译注入；
- 内置 256 KiB 安全上限与符号链接防护，且执行插件升级时会自动保留你的 `custom.css` 不被覆盖。

---

## 🚀 快速安装与卸载

> 环境要求：**Node.js >= 22.0.0**（零第三方 `npm` 依赖，无需执行 `npm install`，纯源码审计透明）。

> [!IMPORTANT]
> **请在系统终端（PowerShell / Terminal）中自行执行以下命令，不要让 Antigravity 内的 AI 代理在对话中途重启宿主进程。**

```bash
# 1. 克隆本仓库
git clone https://github.com/gudaqi/antigravity-minimal-theme.git
cd antigravity-minimal-theme

# 2. 一键本地部署并启动后台守护进程（自动热生效，无需重启）
npm run install:plugin

# 3. 查看插件运行状态与连接自检
node tools/install-plugin.cjs --status

# 4. 如需彻底还原官方原版界面（一键无痕卸载）
node tools/install-plugin.cjs --uninstall
```

部署完成后，打开 Antigravity **「设置 → 外观」** 即可展开完整控制面板，自由调整主题色、底栏配额显示模式、Q 版桌宠阵容、思考过程翻译、2D/3D 周期表模型选择器与自定义壁纸等全部功能。

---

## 🧩 保留的完整上游增强能力

除上述定制升级外，本仓库完整保留了上游 Obsidian Prism 的全部高阶能力：
- **2D 扁平周期表模型选择器（默认）& 3D 键盘模式 (`Ch8`)**；
- **推理等级星辰滑块 & Orchestrator 切工水晶条**；
- **双模思考过程 & 会话标题翻译 (`Ch5`，默认关闭 0 B 注入)**，支持免配置机翻与 OpenAI 兼容流式转译、一键诊断及系统代理自动检测；
- **Omni 侧栏内置浏览器、流式检视台与行内 Diff 预览 (`Ch2` / `Ch6`)**；
- **侧栏项目三级分区 (`Ch17`)、Chat 对话模式与自定义静态/动态壁纸 (Beta · `Ch7`)**；
- **Wave P3 300Hz 零降质性能优化 & `0fps` 空闲自动休眠**。

---

## 📂 核心定制文件索引

| 文件路径 | 说明 |
| :--- | :--- |
| [style.css](./style.css) | 全主题动态 `color-mix()` 配色变量、冰川浅蓝/极简灰/靛紫/琥珀色阶、CJK 排版与 Q 版桌宠气泡样式 |
| [dual-mascot-rig.js](./dual-mascot-rig.js) | 四位高清 Q 版透明立绘内嵌、60fps 弹性动画、矢量粒子与悬停/点击/双击/右键/拖拽互动系统 |
| [settings-panel.js](./settings-panel.js) | 现代 60fps Retina 高清 Q 版桌宠选角舞台、4 列圆形头像卡片与去迷你蟹精简控制面板 |
| [vial-core.js](./vial-core.js) & [pulse-vial-bridge.js](./pulse-vial-bridge.js) | 动态主题色阶 3D 液体试管着色器与 Shadow DOM 6px 圆润进度条弹窗美化 |
| [src/channels/builders-addons.cjs](./src/channels/builders-addons.cjs) | 设置通道精简注入 Q 版立绘数据（移除重型像素酒馆图集） |
| [src/compiler/ch1-bundle.cjs](./src/compiler/ch1-bundle.cjs) & [custom.css.example](./custom.css.example) | 用户 `custom.css` 安全热加载编译器与示例模板 |
| [src/config/schema.cjs](./src/config/schema.cjs) & [config.example.json](./config.example.json) | 默认预设（`cobalt` 冰川浅蓝、`quad` 四位 Q 版桌宠、零环境光、`Noto Sans SC` + `Cascadia Code`） |
| [assets/chibi/](./assets/chibi/) | 四位高清透明底 Q 版角色原始 PNG 立绘素材 |

---

## 📜 开源协议与致谢（GPL-3.0-only）

本项目整体遵循 **[GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)** 开源，并严格遵守 [`NOTICE`](./NOTICE) 中的署名与衍生条款：

> Built upon [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) by [@RMvdesi](https://github.com/RMvdesi), licensed under [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html). Upstream component notices are preserved in `NOTICE` and `THIRD_PARTY_NOTICES.md`.

所有上游组件（`0DNANCY/agy-claude-style`、`ATtacK030130/antigrative-dashboard`、`LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider`、`yiheng8023/antigravity-chinese` 等）的版权声明与许可证均完整保留于 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。

> **商标与非官方免责声明**：本项目为独立的开源社区工程，与 Google LLC 及原项目官方团队无任何隶属或官方背书关系；文中提及的 “Antigravity” 与 “Google” 仅用于兼容性说明。
