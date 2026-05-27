# CC‑W‑CC2ToolBox macOS Premium Edition (v1.1.0)

## 介绍
这是一个 **纯 HTML/CSS/JS** 的拟真 **macOS 桌面导航与个人辅助工具箱**。项目采用无服务器（Serverless）设计，**完全支持离线本地直接双击打开** 运行（通过 `file://` 协议），并针对页面渲染性能和窗口拖拽帧率进行了专项 GPU 硬件加速优化。

## 目录结构
```
CC-W-CC2ToolBox/
├─ index.html                # 入口页面（包含 macOS 顶部菜单栏、桌面壁纸与应用 Dock 栏）
├─ src/
│   ├─ components/
│   │   └─ note-card.js      # 拟真 macOS 笔记卡片 Web Component（用于展示单条笔记）
│   ├─ utils/
│   │   └─ storage.js        # localStorage 封装，读取/写入笔记与主题
│   ├─ macos.css             # 核心样式文件（磨砂玻璃质感、系统字体、Dock 栏放大特效与 GPU 渲染加速）
│   └─ main.js               # 核心交互逻辑（Draggable 窗口管理、实时时钟、及 16 个工具渲染逻辑）
├─ docs/
│   └─ superpowers/specs/2026-05-27-personal-toolbox-design.md  # 本设计文档
└─ README.md                # 本文件
```

## 功能特点
1. **🚀 启动台 (Launchpad)**：一键唤醒应用矩阵，集成全部 16 种开发与效率应用。
2. **💻 macOS 拟真环境**：顶部状态菜单栏（含实时时间、网络信号和电池状态）、底部智能 Dock 栏（支持悬停放大微动效和活跃程序指示点）、支持层级管理与拖拽的高级毛玻璃窗口系统。
3. **🔋 性能高度优化**：
   - 移除背景高重绘率渐变动画，采用 0% CPU 消耗的静态高保真 Mesh 渐变。
   - 开启 `will-change` 与 `translate3d` GPU 复合层加速。
   - 窗口拖拽由 `requestAnimationFrame` 帧率限制，防止卡顿。
4. **🎨 16 种超实用内置小工具**：
   - 📝 笔记本 / ✅ 提醒事项 / ⏱️ 番茄钟 / 📅 日历 / 📋 剪贴板历史 / 🔗 常用导航
   - 🔑 随机密码与 UUID 生成器 / 🧮 进制与存储单位换算 / ✍️ 字数统计与多维度文本分析 / 🌐 JSON 格式化与校验 / 🛠️ Base64 与 URL 编解码器 / 🎨 调色板与单色色谱推荐 / ⏳ 倒数纪念日追踪 / 🌧️ 本地实时合成白噪音播放器（雨声、营火声） / 🖌️ 手写涂鸦画板 / 🔌 网络状况与 Ping 测速器

## 快速运行
1. 双击 `index.html` 直接使用任何现代浏览器（Chrome / Edge / Firefox / Safari）打开。
2. 无需执行 `npm install`，无需搭建本地服务器，彻底离线，保护您的输入隐私。
