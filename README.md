# Claude Code 实践示范库

> 本仓库是一个用于学习和实践 Claude Code 的示范库，涵盖项目配置、CLI 工具、验证策略、工作流模板及可运行示例，帮助你快速上手 AI 辅助编程。

## 📁 目录结构

```text
.
├── .claude/                    # Claude Code 项目配置
│   ├── settings.json           # ⚙️ 共享项目设置（提交 Git）
│   └── settings.local.json     # 👤 本地项目设置（gitignore）
├── .docs/                      # 📚 文档中心
│   ├── assets/                      # 文档配图
│   ├── 01-project-structure.md      # 项目目录结构全景
│   ├── 02-configuration-layers.md   # 分层配置系统与示例
│   ├── 03-essential-cli-tools.md    # 必备 CLI 工具
│   ├── 04-quick-config-validation.md # 快速验证配置
│   ├── 05-validation-importance.md  # 验证的重要性与策略
│   ├── 06-plan-mode-and-sdd.md      # Plan Mode 工作流与规范驱动开发
│   └── 07-specific-context.md       # 提供具体的上下文与结构化提示
├── .github/workflows/          # CI/CD 工作流配置
├── examples/                   # 示例项目集合
│   └── music-player/           # 🎵 SDD 实践：网页音乐播放器（HTML/CSS/JS）
├── templates/                  # 项目模板
│   ├── sdd/                    # SDD 规范驱动开发模板（spec/plan/tasks）
│   └── prompts/                # 结构化提示模板集（功能开发 / Bug 修复 / 代码审查等）
├── tests/                      # 测试代码
│   ├── unit/                   # 单元测试
│   └── integration/            # 集成测试
├── .gitignore
├── AGENTS.md                   # 🤖 AI Agent 使用指南
└── README.md                   # 📋 本文件
```

## 📚 文档索引

| 文档 | 主题 |
|------|------|
| `.docs/01-project-structure.md` | Claude Code 项目目录结构全景 |
| `.docs/02-configuration-layers.md` | 分层配置系统、`settings.json` / `settings.local.json` 示例 |
| `.docs/03-essential-cli-tools.md` | 强烈建议安装的 CLI 工具（gh、jq、ripgrep 等） |
| `.docs/04-quick-config-validation.md` | 快速验证配置：常用 Claude Code 内置指令 |
| `.docs/05-validation-importance.md` | 为什么验证如此重要、四种验证策略、验证工具链 |
| `.docs/06-plan-mode-and-sdd.md` | Plan Mode 分阶段工作流与规范驱动开发（SDD） |
| `.docs/07-specific-context.md` | 提供具体上下文、结构化提示模板与采访模式 |

## 🚀 快速开始

1. 阅读 `.docs/01-project-structure.md` 了解推荐的目录结构
2. 查看 `.docs/02-configuration-layers.md` 并检查 `.claude/settings.json` 的配置
3. 参考 `.docs/03-essential-cli-tools.md` 安装所需工具
4. 阅读 `.docs/06-plan-mode-and-sdd.md` 掌握 Plan Mode 与 SDD 工作流
5. 浏览 `templates/prompts/` 获取结构化提示模板，提升指令质量
6. 进入 `examples/music-player/` 查看 SDD 完整实践案例

## 🛠️ 常用入口

```bash
# 启动 Claude Code
claude

# 在 Claude Code 中运行
> /init          # 自动生成 CLAUDE.md
> /config        # 查看/修改全局配置
> /permissions   # 查看/修改权限规则
> /cost          # 查看当前会话 token 用量
> /context       # 查看上下文消耗分布
```

## 🛠️ 模板与示例索引

| 类型 | 路径 | 说明 |
|------|------|------|
| SDD 模板 | `templates/sdd/` | 规范驱动开发三层产物：spec.md / plan.md / tasks.md |
| 提示模板 | `templates/prompts/` | 6 套可复制粘贴的结构化提示（功能开发 / Bug 修复 / 代码审查 / 重构 / 测试 / 采访模式） |
| 示例项目 | `examples/music-player/` | SDD 端到端实践：暗色主题音乐播放器（HTML/CSS/JS，零依赖） |

## 📝 实践建议

- `.docs/` 中的文档按序号递进，建议按顺序阅读
- 尝试用自然语言描述需求，让 AI 帮你生成、修改和优化代码
- 善用验证策略（详见 `.docs/05-validation-importance.md`）——给 Claude 反馈循环，让它自我纠正
- 写提示词前，先到 `templates/prompts/` 复制对应模板，替换占位符后使用
- 学习 SDD 时，对照 `examples/music-player/specs/` 中的 spec/plan/tasks 文档阅读源码

## 📄 License

MIT
