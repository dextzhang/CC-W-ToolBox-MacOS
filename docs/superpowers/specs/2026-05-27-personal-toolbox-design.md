# 个人工具箱设计文档

*日期：2026-05-27*

## 目标概述
本项目旨在先实现一个 **纯前端 Web Demo**，展示笔记管理、快捷工具（新增笔记、页面截图）以及多媒体录制的基本交互；随后使用 **Tauri** 将该 Demo 打包为跨平台桌面应用，实现本地文件系统、剪贴板等原生能力。项目将采用 **轻量、可迭代** 的开发路径，确保快速交付原型并平滑迁移至完整桌面产品。

## 阶段划分
| 阶段 | 内容 | 关键技术 | 交付物 |
|------|------|----------|--------|
| **A** (Demo) | 纯 HTML/CSS/JS，实现笔记 CRUD、截图、媒体录制 | Tailwind CDN、Vanilla JS、Web Components、html2canvas、MediaRecorder、DOMPurify | `index.html`、`src/`、`README.md` 可在浏览器直接打开的 Demo |
| **B** (Tauri 打包) | 在 Tauri 项目中复用 Demo 代码，提供本地文件、剪贴板 API | Tauri、Rust、Tailwind JIT、Vite (可选) | 可执行的 Windows/macOS/Linux 二进制文件 |
| **C** (工程化) | CI/CD、版本发布、插件系统、主题切换 | GitHub Actions、Conventional Commits、Semantic Release | 自动化构建、发布到 GitHub Releases |

## 前端 Demo 技术选型
- **页面框架**：原生 HTML + **Vanilla JS（ESM）**，无需构建工具。
- **样式**：Tailwind CSS（通过 CDN 加载），实现快速 UI 迭代。
- **组件**：自定义 **Web Component**（`note-card`、`quick-tool`）实现可复用的 UI 单元。
- **状态管理**：`localStorage` + 简单封装 (`storage.js`)；使用 **DOMPurify** 防止 XSS。
- **截图**：`html2canvas`（CDN） 动态加载。
- **多媒体**：原生 **MediaRecorder** API 用于屏幕/摄像头录制。

## 文件结构（Demo）
```
CC-W-CC2ToolBox/
├─ index.html                # 入口页面（加载 Tailwind、DOMPurify）
├─ src/
│   ├─ components/
│   │   ├─ note-card.js      # 笔记卡片 Web Component
│   │   └─ quick-tool.js     # 快捷工具栏，提供新增笔记、截图按钮
│   ├─ utils/
│   │   └─ storage.js        # localStorage 简单封装
│   └─ main.js               # 主入口，渲染笔记、绑定事件
├─ docs/
│   └─ superpowers/specs/2026-05-27-personal-toolbox-design.md  # 本设计文档（即此文件）
└─ README.md                # 项目运行说明
```

## 关键交互流程
1. **打开页面** → `main.js` 读取 `localStorage` 中的笔记并渲染 `note-card` 列表。
2. **新增笔记** → `quick-tool` 中的 “+ 笔记” 按钮弹出对话框，保存后即时渲染。
3. **截图** → 调用 `html2canvas` 捕获当前页面，自动下载 PNG。
4. **多媒体录制**（未来实现） → 使用 `MediaRecorder` 捕获屏幕或摄像头，后期保存至本地文件系统（Tauri）或 `localStorage`（Demo 阶段）。

## 迁移至 Tauri 的落地步骤
1. **复制前端代码**：将 `index.html`、`src/`、`styles/` 直接放入 Tauri 项目 `src/` 目录。
2. **声明权限**：在 `tauri.conf.json` 中启用 `fs`、`clipboard`、`shell` 权限。
3. **后端桥接**：在 Rust 端实现读取/写入笔记 JSON、剪贴板交互的 API，前端通过 `@tauri-apps/api` 调用。
4. **构建发布**：使用 `tauri build` 生成跨平台可执行文件。

## 质量与安全要点
- **XSS 防护**：所有用户输入的 HTML 内容经过 `DOMPurify.sanitize` 处理后再写入 `innerHTML`。
- **文件写入安全**：Tauri 阶段仅允许写入 `appData` 目录，防止任意路径写入。
- **性能**：Demo 采用懒加载（`<script type="module" defer>`），首次加载体积 < 200 KB。
- **版本管理**：使用 **Conventional Commits**，首次提交标记为 `v1.0.0`。

---

> **后续**：完成此设计文档后，请执行 `git init`、首次提交并打标签 `v1.0.0`，随后即可进入实现阶段。
