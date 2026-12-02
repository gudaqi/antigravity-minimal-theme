<div align="center">

<img src="../assets/logo.svg" width="88" height="88" alt="Antigravity Minimal Theme Logo" />

# Antigravity Minimal Theme · 简体中文说明

**清透极简 × 全主题动态配色 × 高清 Q 版动漫桌宠 — Google Antigravity 桌面端美化主题套件**

[主说明文档 (README)](../README.md) · **简体中文镜像** · [修改记录 (NOTICE)](../NOTICE) · [第三方开源致谢](../THIRD_PARTY_NOTICES.md)

</div>

> **衍生声明（GPL-3.0）**
>
> 本仓库基于 [@RMvdesi](https://github.com/RMvdesi) 的 [Obsidian Prism (`RMvdesi/obsidian-prism`)](https://github.com/RMvdesi/obsidian-prism)（`GPL-3.0-only`）深度定制而来（更新日期：`2026-12-02`），非原项目官方发布。完整版权、署名条款与第三方开源声明请查阅 [LICENSE](../LICENSE)、[NOTICE](../NOTICE) 与 [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)。

---

## 核心定制亮点

### 1. 四位高清非像素 Q 版动漫桌宠（60fps 现代交互）

| <img src="../assets/chibi/whale.png" height="120" alt="DeepSeek 蓝色大肥鱼" /> | <img src="../assets/chibi/cat.png" height="120" alt="Gemini 哈基米猫娘" /> | <img src="../assets/chibi/clawd.png" height="120" alt="Claude 小克" /> | <img src="../assets/chibi/dragon.png" height="120" alt="Codex 白龙娘" /> |
| :---: | :---: | :---: | :---: |
| **DeepSeek · 蓝色大肥鱼** | **Gemini · 哈基米猫娘** | **Claude · 小克** | **Codex · 白龙娘** |

- 替换全部旧版像素桌宠与像素道具，内置 Retina 高清透明底立绘（纯本地零外网请求）；
- 支持 60fps 柔顺呼吸与 Q 弹动效、平滑矢量粒子（爱心 / 四芒星 / Zzz / 汗滴），以及 **悬停名牌 / 单击摸头气泡 / 双击彩蛋转圈 / 右键投喂 / 拖拽落地台词** 完整微交互。

### 2. 重构现代高清「桌宠选角舞台」（已彻底移除迷你小蟹脚）

- 移除旧版暗黑像素酒馆背景与迷你小蟹脚（移除 `+3 迷你蟹` 胶囊、`迷你小蟹角` 槽位与 `四宠+三蟹` 预设）；
- 全新 60fps Retina 自适应光影展示台 + 4 列圆形头像卡片 + 3 枚精简预设（`双宠经典 / 四宠同台 / 全员休息`），切换上场时附带弹跳涟漪、粒子特效与头顶毛玻璃欢迎气泡。

### 3. 全主题动态配色 & 3D 试管弹窗美化

- **`cobalt`（默认）**：纯白画布 (`#FFFFFF`) + 清爽冰雾侧栏 (`#F4FBFC`) + 冰川浅蓝 (`#0EA5E9 / #38BDF8`) → 薄荷水青 (`#5EEAD4`)；
- **`mono`**：Apple / Linear 极简黑白灰与透亮磨砂银灰试管；
- **`iris` / `amber` / 深浅模式**：侧栏、行内代码、气泡、输入框、发送/停止按钮、Shadow DOM 6px 圆润进度条及 3D 液体试管全面动态跟随；
- 保留底部 `5h / 周额度 · tok/s · 缓存 · 上下文圆环` 遥测条，并支持在设置中切换「紧凑单槽」或「双槽同时显示」。

### 4. 支持 `custom.css` 热加载

参考 [custom.css.example](../custom.css.example)，在插件目录 `~/.gemini/config/plugins/obsidian-prism/custom.css` 中编写个人样式即可热加载生效，升级不覆盖。

---

## 快速安装（Node.js >= 22.0.0）

```bash
git clone https://github.com/gudaqi/antigravity-minimal-theme.git
cd antigravity-minimal-theme
npm run install:plugin                    # 一键部署并启动后台守护进程
node tools/install-plugin.cjs --status    # 状态自检
node tools/install-plugin.cjs --uninstall # 一键无痕卸载还原
```

详细功能索引、上游能力列表与开源许可请见根目录 [README.md](../README.md)。
