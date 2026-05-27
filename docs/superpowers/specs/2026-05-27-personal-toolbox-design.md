# 个人工具箱设计文档 (v1.1.0)

*日期：2026-05-27*

## 目标概述
本项目旨在先实现一个 **纯前端 Web Demo (macOS Premium Edition)**，展示笔记管理、快捷工具以及多媒体录制的基本交互；随后使用 **Tauri** 将该 Demo 打包为跨平台桌面应用，实现本地文件系统、剪贴板等原生能力。项目已针对 **免服务本地双击运行** 进行了重构，并接入了 16 种超高频小工具。

## 阶段划分
| 阶段 | 内容 | 关键技术 | 交付物 |
|------|------|----------|--------|
| **A** (Demo v1.0.0) | 纯 HTML/CSS/JS，实现笔记 CRUD、截图、媒体录制 | Tailwind CDN、Vanilla JS、Web Components、DOMPurify | `index.html`、`src/` 等初版 Demo |
| **A+** (优化与扩展 v1.1.0) | 性能优化（GPU 加速、帧率节流）、免本地服务器运行、全面接入 10 个新工具、UI 重构为 macOS 精致扁平渐变图标风格 | requestAnimationFrame、GPU 硬件层加速、Outfit & Inter 字体加载、Web Audio 离线合成白噪音、Canvas 涂鸦板 | 免服务器双击打开的 v1.1.0 完美性能版 |
| **B** (Tauri 打包) | 在 Tauri 项目中复用 Demo 代码，提供本地文件、剪贴板 API | Tauri、Rust、Tailwind JIT、Vite (可选) | 可执行的 Windows/macOS/Linux 二进制文件 |
| **C** (工程化) | CI/CD、版本发布、插件系统、主题切换 | GitHub Actions、Conventional Commits | 自动化构建、发布到 GitHub Releases |

## 前端 Demo 技术选型 (v1.1.0)
- **页面框架**：原生 HTML + **Vanilla JS（非 ESM 模块加载）**，以规避本地 `file://` 协议的安全沙箱 CORS 限制，双击即可无缝运行。
- **样式**：Tailwind CSS (CDN) 与 `src/macos.css`，实现精美磨砂玻璃、Dock 悬停放大和 macOS 渐变圆角图标。
- **组件**：自定义 **Web Component** (`note-card`），去掉 Shadow DOM 隔离以完美接收 Tailwind 样式。
- **状态管理**：`localStorage` + 简单封装 (`storage.js`)。
- **动画与手写**：HTML5 Canvas 手写板、Web Audio API 纯离线白噪音合成引擎。

## 文件结构（v1.1.0）
```
CC-W-CC2ToolBox/
├─ index.html                # 入口页面（加载 Tailwind、DOMPurify、字体、状态栏与 Dock 栏）
├─ src/
│   ├─ components/
│   │   └─ note-card.js      # 笔记卡片 Web Component（黄便签风格）
│   ├─ utils/
│   │   └─ storage.js        # localStorage 简单封装（已移除 module 导出）
│   ├─ macos.css             # 精致 macOS 卡片、Dock 与 GPU 加速样式
│   └─ main.js               # 主入口（Draggable 窗体引擎、时钟、16 种小工具渲染）
├─ docs/
│   └─ superpowers/specs/2026-05-27-personal-toolbox-design.md  # 本设计文档（即此文件）
└─ README.md                # 项目运行说明
```

## 关键交互流程
1. **打开页面** → `main.js` 加载 `localStorage`，初始化壁纸，时钟开始更新。
2. **应用调用** → 双击桌面快捷方式或点击 Dock 栏上的 **启动台 🚀** 图标，打开磨砂玻璃质感应用列表，点击任意应用将启动一个独立且可拖拽的 macOS 标准浮窗。
3. **窗口拖拽与置顶** → 在标题栏按住鼠标移动，触发 `requestAnimationFrame` 缓动；点击任意窗口时，自动增加其 `z-index` 置顶显示。
4. **性能防护** → 避免了任何高开销的渐变位置循环重绘，使 GPU 处理图层更加顺畅，低配设备也能维持 60 FPS 满帧。

---

> **后续**：已于 2026-05-27 完成 v1.1.0 版本的功能开发与体验优化，推送到远端仓库并准备打包 Tauri 桌面应用。

