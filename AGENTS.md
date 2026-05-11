# AGENTS.md — AI Agent 使用指南

> 本文件为 AI 助手（如 Claude Code、Kimi CLI 等）提供项目背景、编码约定和工作流程指引。阅读本文件前，AI Agent 对项目一无所知。

## 项目概述

- **项目名称**: Claude Code 实践示范库
- **用途**: 学习和演示 AI 辅助编程的各种场景与最佳实践
- **核心内容**: 项目配置、分层设置、CLI 工具、验证策略及示例模板
- **风格**: 教学演示，代码与文档应清晰、注释充分、易于理解
- **技术栈**: 以 Markdown 文档和 JSON 配置为主，无构建系统依赖。`examples/music-player/` 为纯前端零构建示例（HTML/CSS/JS），可直接在浏览器中运行

## 目录结构（实际状态）

```text
.
├── .claude/                    # Claude Code 配置
│   ├── settings.json           # ⚙️ 共享项目设置（提交 Git）
│   ├── settings.local.json     # 👤 本地项目设置（已 gitignore）
│   ├── hooks/                  # 🪝 Hooks 脚本（protect-files.js）
│   ├── skills/                 # ⚡ 自定义技能
│   │   └── init-claude-project/
│   │       └── SKILL.md
│   └── agents/                 # 🤖 自定义子代理
│       └── doc-reviewer.md
├── .docs/                      # 📚 文档中心
│   ├── assets/                       # 文档配图（AskUserQuestion 截图等）
│   ├── 01-project-structure.md       # 项目目录结构全景
│   ├── 02-configuration-layers.md    # 分层配置系统与示例
│   ├── 03-essential-cli-tools.md     # 必备 CLI 工具
│   ├── 04-quick-config-validation.md # 快速验证配置
│   ├── 05-validation-importance.md   # 验证的重要性与策略
│   ├── 06-plan-mode-and-sdd.md       # Plan Mode 工作流与规范驱动开发
│   ├── 07-specific-context.md        # 提供具体的上下文与结构化提示
│   ├── 08-writing-effective-claude-md.md   # 编写有效的 CLAUDE.md
│   ├── 09-configuration-permissions.md     # 配置权限
│   ├── 10-using-cli-tools.md               # 使用 CLI 工具
│   ├── 11-configuring-mcp-servers.md       # 配置 MCP 服务器
│   ├── 12-configuring-hooks.md             # 配置 Hooks
│   ├── 13-creating-skills.md               # 创建 Skills
│   ├── 14-creating-subagents.md            # 创建自定义子代理
│   ├── 15-extension-components-comparison.md   # 五大扩展组件对比
│   ├── 16-custom-status-line.md            # 自定义状态栏
│   ├── 17-effective-communication.md       # 有效沟通
│   ├── 18-managing-sessions.md             # 管理你的会话
│   ├── 19-automation-and-scale.md          # 自动化与规模化
│   ├── 20-avoiding-common-pitfalls.md      # 避免常见陷阱
│   └── 21-appendix.md                      # 附录：配置模板、快捷键速查、提示词速查表
├── .github/workflows/          # CI/CD 工作流配置（当前为空，仅含 .gitkeep）
├── examples/                   # 示例项目集合
│   └── music-player/           # 🎵 SDD 实践：网页音乐播放器（HTML/CSS/JS）
├── templates/                  # 项目模板
│   ├── sdd/                    # SDD 规范驱动开发模板（spec/plan/tasks）
│   └── prompts/                # 结构化提示模板集（功能开发 / Bug 修复 / 代码审查等）
├── tests/                      # 测试代码（当前为空，仅含 .gitkeep）
│   ├── unit/                   # 单元测试占位
│   └── integration/            # 集成测试占位
├── .gitignore                  # Git 忽略规则
├── .mcp.json                   # MCP 服务器配置（项目级）
├── AGENTS.md                   # 本文件：AI Agent 指南
└── README.md                   # 项目总览与快速开始
```

## 关键配置文件说明

### `.claude/settings.json`

共享的 Claude Code 项目设置，已提交到 Git。当前配置：

- **权限规则**:
  - 允许: `Bash(npm run lint)`, `Bash(npm run test *)`, `Bash(git commit *)`
  - 拒绝: `Read(./.env)`, `Read(./.env.*)`, `Bash(curl *)`
- **Hooks**:
  - `PreToolUse(Edit|Write)`：阻止编辑 `.claude/settings.local.json`、`CLAUDE.local.md`、`.env` 等受保护文件
  - `PostToolUse(Edit|Write)`：提醒同步更新 `AGENTS.md` 索引（当修改 `.docs/` 文档时）
- **已启用插件**: `example-skills@anthropic-agent-skills`, `context7@claude-plugins-official`
- **其他**: `alwaysThinkingEnabled: true`, 环境变量 `CLAUDE_CODE_EFFORT_LEVEL=high`

### `.claude/settings.local.json`

本地个人设置，**不提交到 Git**。当前内容与 `settings.json` 相同，实际使用时应仅存放个人偏好的差异项（如覆盖 `CLAUDE_CODE_EFFORT_LEVEL`）。

### `.mcp.json`

项目级 MCP（Model Context Protocol）配置，已提交到 Git。当前仅配置 GitHub MCP 服务器，用于仓库 Issue/PR 管理。Token 通过环境变量注入，不硬编码。

### `.claude/skills/init-claude-project/SKILL.md`

示范 Skill，用于初始化符合规范的 Claude Code 项目结构。基于 `.docs/01-project-structure.md` 规范，可检查并补全 `CLAUDE.md`、`.claude/settings.json`、`.claude/rules/` 等标准配置。运行 `/init-claude-project` 调用。

### `.claude/agents/doc-reviewer.md`

示范子代理，用于审查项目文档的格式规范、结构完整性和索引一致性。检查 Markdown 格式、AGENTS.md 索引同步、图片引用等。Claude 可通过语义匹配自动委托文档审查任务给它。

### `.gitignore`

已忽略的本地文件：

- `CLAUDE.local.md`
- `.claude/settings.local.json`
- `.claude/worktrees/`

## 构建、测试与部署

- **无全局构建系统**: 仓库根目录没有 `pyproject.toml`、`package.json` 等构建配置文件。`examples/music-player/` 为纯前端零构建示例，直接用浏览器打开即可运行
- **测试占位**: `tests/` 当前仅含 `.gitkeep` 占位文件，尚未填充具体测试
- **无部署流程**: `.github/workflows/` 当前仅含 `.gitkeep`
- **验证方式**: 修改后主要通过人工阅读检查 Markdown 格式与内容正确性；涉及代码示例时，在浏览器或 Node 中验证语法和运行效果

## 编码约定

### 通用
- 使用 UTF-8 编码
- 使用 4 空格缩进（Python）或 2 空格（前端）
- 优先使用英文命名变量和函数，注释可用中文
- 保持函数简短，单一职责

### Markdown 文档
- 标题层级清晰，避免跳级
- 代码块标注语言类型
- 使用相对路径引用仓库内文件

### 配置文件
- `.claude/settings.json` 只放团队共享配置
- `.claude/settings.local.json` 只放个人差异项
- 涉及密钥、Token 的内容严禁提交到 Git

## 安全注意事项

- `.claude/settings.json` 中已明确禁止读取 `.env` 文件和执行 `curl` 命令
- 任何涉及密钥、Token、个人敏感信息的内容必须放入 `.claude/settings.local.json` 或 `CLAUDE.local.md`，并确保它们在 `.gitignore` 中
- 禁止将本地配置文件提交到 Git

## 工作流程

1. **分析需求**: 明确用户想要实现的功能或修改
2. **查看上下文**: 先查看 `.docs/` 中的相关指南和项目目录结构
3. **编写/修改代码**: 遵循上述编码约定
4. **添加测试**: 如有必要，为新增功能在 `tests/` 下编写测试
5. **更新文档**: 修改相关 `.docs/` 文档或 README/AGENTS

## 文档索引

| 文档 | 主题 |
|------|------|
| `.docs/01-project-structure.md` | Claude Code 项目目录结构全景 |
| `.docs/02-configuration-layers.md` | 分层配置系统、`settings.json` / `settings.local.json` 示例 |
| `.docs/03-essential-cli-tools.md` | 强烈建议安装的 CLI 工具（gh、jq、ripgrep 等） |
| `.docs/04-quick-config-validation.md` | 快速验证配置：常用 Claude Code 内置指令 |
| `.docs/05-validation-importance.md` | 为什么验证如此重要、四种验证策略、验证工具链 |
| `.docs/06-plan-mode-and-sdd.md` | Plan Mode 分阶段工作流与规范驱动开发（SDD） |
| `.docs/07-specific-context.md` | 提供具体上下文、结构化提示模板与采访模式 |
| `.docs/08-writing-effective-claude-md.md` | 编写有效的 CLAUDE.md：分层加载、rules/ 目录、记忆系统与模板 |
| `.docs/09-configuration-permissions.md` | 配置权限：允许列表、规则评估顺序、沙箱隔离与权限模式 |
| `.docs/10-using-cli-tools.md` | 使用 CLI 工具：为什么 CLI 优于 MCP、如何学习新工具 |
| `.docs/11-configuring-mcp-servers.md` | 配置 MCP 服务器：架构速览、少即是多原则、添加与配置方式 |
| `.docs/12-configuring-hooks.md` | 配置 Hooks：生命周期、事件类型、退出码与实用示例 |
| `.docs/13-creating-skills.md` | 创建 Skills：SKILL.md 结构、内置 /simplify 与 /batch 技能 |
| `.docs/14-creating-subagents.md` | 创建自定义子代理：独立上下文、配置文件、使用技巧与内置代理 |
| `.docs/15-extension-components-comparison.md` | 五大扩展组件对比：Slash Commands、Skills、Hooks、子代理、MCP |
| `.docs/16-custom-status-line.md` | 自定义状态栏：Status Line 配置、交互式设置与内联命令示例 |
| `.docs/17-effective-communication.md` | 有效沟通：沟通模式选择、采访模式深度用法、常见误区与团队建议 |
| `.docs/18-managing-sessions.md` | 管理你的会话：上下文窗口、压缩策略、子代理隔离、Token 效率目标 |
| `.docs/19-automation-and-scale.md` | 自动化与规模化：Headless 模式、多会话并行、Worktree、GitHub Actions |
| `.docs/20-avoiding-common-pitfalls.md` | 避免常见陷阱：五大失败模式、团队级反模式、自我改进循环 |
| `.docs/21-appendix.md` | 附录：配置模板、快捷键与斜杠命令速查、提示词速查表、精选资源 |

## 注意事项

- 本库为教学目的，代码应优先考虑可读性而非极致性能
- 添加新示例时，请在 `README.md` 中更新索引，并在 `.docs/` 补充相关说明
- 修改 `.claude/settings.json` 后，应检查是否仍需兼容 `settings.local.json` 的覆盖逻辑
- `examples/` 和 `templates/` 已填充内容，添加新示例时请保持独立、减少跨目录依赖
- `tests/` 和 `.github/workflows/` 仍为占位状态，如需填充请先确认需求
