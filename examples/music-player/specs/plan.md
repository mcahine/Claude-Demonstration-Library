# 网页音乐播放器 技术方案

> - 基于：`spec.md`
> - 状态：已确认
> - 技术栈：纯 HTML5 + CSS3 + Vanilla JS（零构建、零依赖）

## 技术选型

| 类别 | 选型 | 理由 |
|------|------|------|
| 前端框架 | Vanilla JS | 项目规模小，无需框架 overhead；示例优先展示原生 API |
| 样式方案 | CSS3（Flexbox + Grid）| 原生支持，无构建步骤，易于理解 |
| 音频引擎 | HTML5 `<audio>` | 浏览器原生支持，API 简洁 |
| 构建工具 | 无 | 直接打开 HTML 即可运行，降低示例门槛 |
| 测试 | 人工验证 + 浏览器 DevTools | 纯前端演示项目，以视觉与交互验证为主 |

## 目录结构

```text
examples/music-player/
├── specs/
│   ├── spec.md          # 本目录：需求规范
│   ├── plan.md          # 本文件：技术方案
│   └── tasks.md         # 执行计划
├── src/
│   ├── index.html       # 页面结构
│   ├── style.css        # 视觉样式（暗色主题 + 动画）
│   └── app.js           # 播放器逻辑（Player 类 + DOM 绑定）
└── README.md            # 运行说明
```

## 数据模型

### Track 对象

```javascript
interface Track {
  id: number;           // 唯一标识
  title: string;        // 歌曲标题
  artist: string;       // 艺术家
  src: string;          // 音频 URL（网络或 blob URL）
  cover: string;        // 封面图片 URL
  duration: number;     // 时长（秒），加载后回填
  isLocal: boolean;     // 是否为本地文件
}
```

### Player 状态机

```javascript
const PlayerState = {
  idle: 'idle',         // 初始/无资源
  loading: 'loading',   // 加载中
  playing: 'playing',   // 播放中
  paused: 'paused',     // 暂停
  ended: 'ended',       // 当前曲目结束
  error: 'error'        // 加载/播放错误
};
```

### 播放模式

```javascript
const PlayMode = {
  sequence: 'sequence', // 顺序
  loop: 'loop',         // 列表循环
  single: 'single',     // 单曲循环
  random: 'random'      // 随机
};
```

## 架构设计

### 核心类：`MusicPlayer`

| 方法 | 职责 |
|------|------|
| `constructor()` | 初始化状态、绑定 DOM、绑定 audio 事件 |
| `loadTrack(index)` | 加载指定索引曲目，更新封面与信息 |
| `play()` / `pause()` / `toggle()` | 控制播放状态 |
| `prev()` / `next()` | 上一首/下一首（考虑播放模式） |
| `seek(time)` | 跳转到指定时间 |
| `setVolume(vol)` | 设置音量 |
| `setMode(mode)` | 切换播放模式 |
| `addLocalFiles(fileList)` | 将用户选择的本地文件追加到播放列表 |
| `_updateProgress()` | 根据 `audio.currentTime` 更新进度条 |
| `_onTrackEnded()` | 曲目结束时的策略处理 |

### 事件绑定

- `audio` 事件：`loadedmetadata`, `timeupdate`, `ended`, `error`, `play`, `pause`
- DOM 事件：按钮点击、进度条/音量条 `input`、键盘 `keydown`（空格）、文件选择 `change`

## 视觉实现要点

1. **封面旋转动画**：CSS `@keyframes rotate`，播放时添加 `.rotating` 类
2. **进度条自定义**：`input[type=range]` 配合 CSS 渐变背景实现进度填充
3. **毛玻璃效果**：`backdrop-filter: blur(16px)` + 半透明背景
4. **响应式**：桌面端左右分栏（封面+控制 | 列表），移动端上下堆叠

## 实施阶段

| 阶段 | 目标 | 涉及文件 |
|------|------|----------|
| 1 | 搭建 HTML 骨架与静态样式 | `index.html`, `style.css` |
| 2 | 实现 Player 核心逻辑 | `app.js`（状态机、播放控制） |
| 3 | 实现播放列表与模式切换 | `app.js`（列表渲染、模式策略） |
| 4 | 添加本地文件支持与边界处理 | `app.js`（文件读取、错误提示） |

## 风险评估

| 风险 | 可能性 | 影响 | 缓解措施 |
|------|--------|------|----------|
| 预置网络音频链接失效 | 中 | 中 | 提供本地文件添加功能作为兜底；README 中说明 |
| 移动端浏览器限制自动播放 | 高 | 低 | 首次交互后由用户触发播放，符合浏览器策略 |
| 大文件本地音频加载慢 | 中 | 低 | 显示加载状态；使用 `canplay` 事件后再播放 |
