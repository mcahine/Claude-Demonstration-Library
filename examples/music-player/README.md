# 示例：网页音乐播放器（SDD 实践）

> 本示例完整演示了 SDD（规范驱动开发）方法论在实际项目中的应用。
> 详见 `.docs/06-plan-mode-and-sdd.md`。`

## 项目结构

```text
examples/music-player/
├── specs/
│   ├── spec.md          # 需求规范（WHAT/WHY）
│   ├── plan.md          # 技术方案（HOW）
│   └── tasks.md         # 执行计划（DO）
├── src/
│   ├── index.html       # 页面结构
│   ├── style.css        # 暗色主题 + 动画
│   └── app.js           # MusicPlayer 核心类
└── README.md            # 本文件
```

## 功能特性

- 🎵 播放 / 暂停 / 上一首 / 下一首（支持空格键快捷键）
- ⏱ 实时进度条，支持拖拽跳转
- 🔊 音量调节
- 📋 播放列表（点击切换、高亮当前曲目）
- 🔁 四种播放模式：顺序 / 列表循环 / 单曲循环 / 随机
- 📁 添加本地音乐文件（MP3 等）
- 🎨 暗色毛玻璃主题，播放时封面旋转动画
- 📱 响应式布局（桌面端左右分栏，移动端上下堆叠）

## 快速运行

无需构建，直接用浏览器打开：

```bash
# 进入示例目录
cd examples/music-player/src

# macOS
open index.html

# Windows
start index.html

# 或直接将 index.html 拖到浏览器中
```

> **注意**：预置音频使用网络链接（SoundHelix 公开示例），若链接失效，点击 ➕ 按钮添加本地音乐即可继续体验。

## 技术栈

- HTML5 Audio API
- CSS3（Flexbox / Grid / 自定义 Range / 动画）
- Vanilla JavaScript（ES6+ Class）

零依赖、零构建步骤，直接运行。

## SDD 实践要点

1. **spec.md 先行**：明确用户故事、验收标准、边界情况，再动手编码
2. **plan.md 定架构**：技术选型、数据模型、状态机设计，避免编码时返工
3. **tasks.md 逐步执行**：按 T001 → T006 顺序，每个任务聚焦单一文件
4. **测试先行（TDD）**：虽然纯前端以人工验证为主，但逻辑上仍遵循"先定义行为，再实现"
