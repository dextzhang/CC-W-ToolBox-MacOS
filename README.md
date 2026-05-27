# CC‑W‑CC2ToolBox Demo

## 介绍
这是一个 **纯 HTML/CSS/JS** 的交互式 Demo，实现了笔记管理、快捷工具（新增笔记、截图）以及多媒体录制的雏形。后续计划使用 **Tauri** 打包为跨平台桌面应用。

## 目录结构
```
CC-W-CC2ToolBox/
├─ index.html                # 入口页面（加载 Tailwind、DOMPurify）
├─ src/
│   ├─ components/
│   │   ├─ note-card.js      # Web Component，用于展示单条笔记
│   │   └─ quick-tool.js     # 快捷工具栏，提供新增笔记、截图按钮
│   ├─ utils/
│   │   └─ storage.js        # localStorage 封装，读取/写入笔记
│   └─ main.js               # 主入口，渲染笔记、绑定事件
├─ docs/
│   └─ superpowers/specs/2026-05-27-personal-toolbox-design.md  # 本设计文档
└─ README.md                # 本文件
```

## 快速运行
1. 在浏览器打开 `index.html`（直接双击即可）。
2. 点击右上角 **+ 笔记** 按钮，新建笔记并保存到 `localStorage`。刷新页面后仍可看到。
3. 点击 **截图** 按钮，会自动下载当前页面的 PNG（使用 `html2canvas`）。

## 后续计划
- 使用 **Tauri** 将此 Demo 包装为桌面应用，提供本地文件系统、剪贴板原生支持。
- 引入 **Tailwind JIT** 与 **Vite** 进行构建，提升开发体验。
- 实现云同步、主题切换等高级功能。
