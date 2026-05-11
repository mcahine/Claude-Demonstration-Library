# 编写有效的 CLAUDE.md

CLAUDE.md 是一个特殊文件，Claude 在每次会话开始时读取它。写入 Bash 命令、代码风格、工作流规则等**Claude 无法从代码中推断**的信息。

## 什么该写，什么不该写

| 该写 ✅                         | 不该写 ❌                    |
| ------------------------------ | --------------------------- |
| Claude 猜不到的 Bash 命令      | Claude 读代码就能知道的信息 |
| 与默认不同的代码风格规则       | 标准语言规范（Claude 已知） |
| 测试指令和首选测试框架         | 详细的 API 文档（链接即可） |
| 仓库约定（分支命名、PR 格式）  | 频繁变化的信息              |
| 项目特有的架构决策             | 长篇教程或解释              |
| 开发环境怪癖（必需的环境变量） | 逐文件的代码库描述          |
| 常见陷阱和非显而易见的行为     | "写干净的代码"之类的废话    |

**格式自由但保持精炼**，例如：

```text
# Code style
- Use ES modules (import/export), not CommonJS (require)
- Destructure imports when possible

# Workflow
- Be sure to typecheck when you're done making a series of code changes
- Prefer running single tests, not the whole test suite, for performance
```

## CLAUDE.md 的检验标准

对每一行问自己：**"如果删掉这行，Claude 会犯错吗？"** 如果不会，就删掉它。

臃肿的 CLAUDE.md 会导致 Claude 忽略你真正重要的指令。如果 Claude 反复不遵守某条规则，CLAUDE.md 可能太长了，规则被淹没了。像对待代码一样对待 CLAUDE.md——出问题时审查它、定期修剪、通过观察 Claude 行为来测试变更。

## 分层加载机制

CLAUDE.md 文件可以放在多个位置，自动按层级加载：

| 优先级 | 层级           | 位置                                                  | 管理者            | 加载时机            |
| ------ | -------------- | ----------------------------------------------------- | ----------------- | ------------------- |
| 最高 🔴 | 企业托管策略   | /Library/.../ClaudeCode/CLAUDE.md                     | IT/DevOps         | 启动时，不可覆盖    |
| ↓      | 项目级         | ./CLAUDE.md 或 .claude/CLAUDE.md + .claude/rules/*.md | 团队（Git）       | 启动时自动          |
| ↓      | 项目级（个人） | ./CLAUDE.local.md                                     | 个人（gitignore） | 启动时自动          |
| ↓      | 用户级         | ~/.claude/CLAUDE.md + ~/.claude/rules/*.md            | 个人              | 启动时自动          |
| 最低   | 自动记忆       | ~/.claude/projects/<project>/memory/MEMORY.md         | Claude 自动       | 前 200 行自动       |
| 按需   | 子目录         | 任意子目录的 CLAUDE.md                                | 团队              | Claude 访问该目录时 |

优先级规则：

- 企业策略不可覆盖
- 更具体的指令优先——项目级覆盖用户级
- 所有层级累加贡献内容
- 子目录 CLAUDE.md 按需加载（只在 Claude 访问该目录的文件时加载）

## 模块化 rules/ 目录

对大型项目，使用 `.claude/rules/` 组织规则：

```text
.claude/rules/
├── code-style.md        # 代码风格
├── testing.md           # 测试规范
├── security.md          # 安全要求
├── frontend/
│   ├── react.md         # React 特定规则
│   └── styles.md        # 样式规范
└── backend/
    ├── api.md           # API 设计
    └── database.md      # 数据库规范
```

规则文件支持通过 YAML frontmatter 限定作用路径：

```text
---
paths:
  - "src/api/**/*.ts"
  - "lib/**/*.ts"
  - "src/**/*.{ts,tsx}"       # brace expansion：同时匹配 .ts 和 .tsx
---

# API 开发规范
- 所有 API 端点必须包含输入验证
- 使用标准错误响应格式
```

**用户级 rules/**：`~/.claude/rules/` 下的规则应用于你所有项目，优先级低于项目级 `.claude/rules/`。适合存放个人编码偏好、通用工作流等。

**Symlinks 共享规则**：rules/ 目录支持符号链接，可跨项目复用规则文件：

```bash
# 链接共享规则目录
ln -s ~/shared-claude-rules .claude/rules/shared

# 链接单个规则文件
ln -s ~/company-standards/security.md .claude/rules/security.md
```

## @ 导入语法

CLAUDE.md 支持通过 `@` 语法导入其他文件：

```text
# 项目概览见 @README.md，可用命令见 @package.json

# 额外指令
- Git 工作流：@docs/git-instructions.md
```

规则：

- 支持相对路径和绝对路径
- 导入可递归，最大深度 5 层
- 代码块中的 `@` 不会触发导入
- 注意：`@` 导入会把被引用文件的完整内容拉入上下文。避免导入大文件，改为让 Claude 按需读取

## 自动记忆（Auto Memory）

除了手动编写的 CLAUDE.md，Claude 还有自动记忆系统：

```text
~/.claude/projects/<project>/memory/
├── MEMORY.md              # 索引文件（前 200 行自动加载）
├── debugging.md           # 调试模式笔记
└── api-conventions.md     # API 设计决策
```

> `<project>` 由 git 仓库根路径决定——同一 repo 的子目录共享同一个 memory 目录；非 git 项目按工作目录区分。

- Claude 在会话中自动记录有用信息
- `MEMORY.md` 的前 200 行在每次会话启动时注入系统提示；其余 topic 文件（如 `debugging.md`）不自动加载，Claude 按需读取
- 使用 `/memory` 命令可在编辑器中直接编辑
- 你可以主动让 Claude 记住信息：`"记住我们使用 pnpm 而不是 npm"`
- **Worktree 隔离**：Git worktrees 各自拥有独立的 memory 目录，互不影响（与 9.5 Worktree 并行开发配合使用）

**关闭 Auto Memory**（默认开启）：

| 方式         | 配置                                                  | 作用范围                 |
| ------------ | ----------------------------------------------------- | ------------------------ |
| /memory 菜单 | 交互式开关                                            | 当前用户                 |
| 用户设置     | ~/.claude/settings.json 中 "autoMemoryEnabled": false | 所有项目                 |
| 项目设置     | .claude/settings.json 中 "autoMemoryEnabled": false   | 当前项目                 |
| 环境变量     | CLAUDE_CODE_DISABLE_AUTO_MEMORY=1                     | 优先级最高，覆盖以上所有 |

> CI/CD 环境建议用环境变量关闭，避免自动记忆污染 runner。

## 三大记忆系统对比

Claude Code 有三套独立的记忆机制，各有适用场景：

| 维度     | CLAUDE.md                    | Auto Memory                                   | Session Memory        |
| -------- | ---------------------------- | --------------------------------------------- | --------------------- |
| 存储位置 | 项目根目录 / ~/.claude/      | ~/.claude/projects/<project>/memory/          | 会话内存（不持久化）  |
| 谁来写   | 人工编写，提交到 Git         | Claude 自动记录                               | Claude 会话中自动管理 |
| 作用范围 | 团队共享（项目级）或个人全局 | 个人 + 项目级                                 | 仅当前会话            |
| 加载方式 | 每次会话自动注入系统提示     | MEMORY.md 前 200 行自动注入；其余文件按需读取 | 始终在上下文中        |
| 典型内容 | 编码规范、项目架构、团队约定 | 调试经验、个人偏好、项目特有模式              | 当前任务的中间状态    |
| 适合存放 | "团队所有人都该知道的"       | "我个人反复遇到的"                            | "这次任务需要的"      |

**选择原则**：团队规范 → CLAUDE.md；个人经验 → Auto Memory；临时上下文 → 自然语言告诉 Claude。

## Auto Memory 最佳实践

1. **保持 MEMORY.md 精简**：前 200 行是"黄金区域"，每次会话自动加载。放最重要的索引信息，详细内容拆到 topic 文件
2. **语义化组织 topic 文件**：按主题而非时间组织——`debugging.md`、`api-conventions.md` 比 `day1.md`、`day2.md` 更有用
3. **定期清理过时记忆**：项目演进后旧记忆可能误导 Claude。用 `/memory` 定期审查，删除不再适用的内容
4. **主动引导记忆**：遇到 Claude 反复犯同一个错时，直接说 `"记住：这个项目的测试必须用 vitest 而不是 jest"`
5. **Worktree 隔离意识**：每个 Git worktree 有独立的 memory 目录（见 9.5）。如果在 worktree 中积累了有价值的记忆，记得迁移回主 worktree

## /memory 命令完整功能

`/memory` 不只是编辑器——它是 Auto Memory 的管理中心：

| 功能             | 说明                                                         |
| ---------------- | ------------------------------------------------------------ |
| 编辑 MEMORY.md   | 在系统编辑器中打开，直接修改自动记忆内容                     |
| 查看加载状态     | 显示当前会话加载了哪些记忆文件及其来源路径                   |
| 开关 Auto Memory | 交互式切换当前用户的 Auto Memory 启用/禁用状态               |
| 查看记忆目录     | 显示 ~/.claude/projects/<project>/memory/ 的完整路径和文件列表 |

> 💡 **调试技巧**：当 Claude 的行为不符合预期时，先运行 `/memory` 查看加载了哪些文件——问题可能出在过时的自动记忆覆盖了 CLAUDE.md 的规则。

![img](./assets/v2-185b4aa0aa97e257817e90a857f9fdfe_1440w.jpg)

## 使用强调语法提高遵从度

```text
# 重要规则
- **IMPORTANT**: 所有 API 响应必须包含 `request_id` 字段
- **YOU MUST**: 在提交前运行 `npm run typecheck`
- **NEVER**: 不要修改 migrations/ 目录下的已有文件
```

**Boris Pro Tip B5**：Boris 的做法是让团队共同维护 CLAUDE.md，提交到 Git，像维护代码一样维护它。当 Claude 犯错时，他会让 Claude 自己更新 CLAUDE.md：`"@claude 更新 CLAUDE.md，添加这条规则以避免这个错误再次发生"`。这让规则库随着团队经验自然增长。

**进阶做法**：当项目知识超出 CLAUDE.md 的合理长度时，可拆分到 `notes/` 目录，由 CLAUDE.md 引用。例如：在 CLAUDE.md 中写 `详细的 API 约定见 @notes/api-conventions.md`，保持主文件精简的同时让 Claude 在需要时按需读取深度知识。

## CLAUDE.md 模板集

### 最小可用模板

```text
# 构建
- 安装：`npm install`
- 测试：`npm test`
- Lint：`npm run lint`

# 规范
- TypeScript strict 模式
- 提交消息使用 Conventional Commits
```

### 通用项目模板

```text
# 项目：[项目名]
[一句话描述]。技术栈：[列出关键技术]。

# 构建与测试
- 安装：`pnpm install`
- 开发：`pnpm dev`
- 构建：`pnpm build`
- 测试全部：`pnpm test`
- 测试单个：`pnpm test -- path/to/test`
- 类型检查：`pnpm typecheck`
- Lint：`pnpm lint`

# 代码规范
- 使用 ES modules（import/export）
- 函数参数 >3 个时使用对象参数
- 错误处理使用 AppError 类（@src/lib/errors.ts）
- API 路径 kebab-case，JSON 属性 camelCase

# 架构
- 状态管理：Zustand（不是 Redux）
- ORM：Drizzle（不是 Prisma）
- API：tRPC

# 工作流
- **IMPORTANT**: 修改代码后运行 `pnpm typecheck`
- **NEVER**: 不要修改 migrations/ 下的已有文件
- 提交遵循 Conventional Commits

# 压缩指令
When compacting, preserve:
- 修改过的文件完整列表
- 测试命令和结果
- 未完成的任务
```

### 前端项目模板

```text
# 构建命令
- 开发：`pnpm dev`（端口 3000）
- 构建：`pnpm build`
- 测试：`pnpm test`（Vitest）
- E2E：`pnpm e2e`（Playwright）

# 代码规范
- 函数式组件 + hooks
- Tailwind CSS（不用 CSS modules）
- 导入顺序：React → 第三方 → 本地 → 类型 → 样式

# 组件结构
- 页面：`src/app/`（Next.js App Router）
- 组件：`src/components/`
- 参考：`src/components/ui/Button.tsx`

# 测试
- 优先运行单个测试文件
- UI 变更后截图对比验证
```
