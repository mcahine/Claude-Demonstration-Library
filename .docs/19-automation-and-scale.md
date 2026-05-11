# 自动化与规模化

🔴 高级 | **官方最佳实践 #7**：当你用好了一个 Claude，用并行和自动化倍增你的产出。

## 从单会话到多会话

| 维度        | L3 单会话        | L4 多会话并行                 |
| ----------- | ---------------- | ----------------------------- |
| Claude 实例 | 1 个             | 3-5 个                        |
| 执行方式    | 串行             | 并行                          |
| 角色分工    | 通用             | 专业化（开发/审查/测试/修复） |
| 上下文      | 共享（容易污染） | 隔离（互不影响）              |
| 工作目录    | 同一目录         | 各自 Worktree                 |
| 产出效率    | 1x               | 3-5x                          |

## Headless 模式

### 概念：AI 即可编程函数

Headless 模式的本质是把 Claude 变成一个可编程函数：**f(输入) → 输出**。通过 `claude -p`，你可以在任何无交互环境中调用 Claude——CI 管道、pre-commit hooks、自动化脚本、定时任务。

> 官方已将编程接口统一归入 **Agent SDK**（含 CLI / Python SDK / TypeScript SDK 三种接入方式）。本节聚焦 CLI 的 `-p` 用法，其语法保持不变。

### 核心参数速查

| 参数                      | 作用                                            | 示例                                                      |
| ------------------------- | ----------------------------------------------- | --------------------------------------------------------- |
| -p "prompt"               | 以 Headless 模式运行                            | claude -p "解释这个项目"                                  |
| --output-format           | 输出格式（text/json/stream-json）               | --output-format json                                      |
| --allowedTools            | 免确认执行的工具列表                            | --allowedTools "Bash(git *)"                              |
| --json-schema             | 强制 AI 返回你定义的 JSON 结构                  | --json-schema '{"type":"object",...}'                     |
| --continue                | 继续当前目录最近一次会话                        | claude -p "继续分析" --continue                           |
| --resume                  | 恢复指定 session                                | --resume "$session_id"                                    |
| --append-system-prompt    | 追加系统提示词                                  | --append-system-prompt "只用中文回复"                     |
| --verbose                 | 显示调试信息（常配合 stream-json）              | --output-format stream-json --verbose                     |
| -include-partial-messages | token 级增量流式事件（需配合 -p + stream-json） | -p --output-format stream-json --include-partial-messages |

> 完整 CLI 参数列表见附录 B。

### 输入：两种方式

```bash
# 方式 1：参数传递 Prompt
claude -p "解释这个项目是做什么的"

# 方式 2：stdin 管道输入（适合传入文件内容、日志、diff 等）
cat build-error.txt | claude -p "解释根因" > diagnosis.txt
git diff HEAD~3 | claude -p "总结这些变更的影响"
```

管道输入的内容会作为上下文附加到 `-p` 的 prompt 之前，适合处理超长文本日志、diff 输出等。

### 输出：三种格式

| 格式         | 用途                           | 命令                                        |
| ------------ | ------------------------------ | ------------------------------------------- |
| text（默认） | 人类可读，直接输出到终端或文件 | claude -p "..." --output-format text        |
| json         | 程序解析，包含元数据           | claude -p "..." --output-format json        |
| stream-json  | 实时流式处理，逐行 JSON        | claude -p "..." --output-format stream-json |

**JSON 输出的关键字段**（元数据字段可能随版本变化）：

| 字段           | 说明                        |
| -------------- | --------------------------- |
| result         | Claude 的回复文本           |
| session_id     | 会话 ID，用于 --resume 继续 |
| total_cost_usd | 本次调用的费用（美元）      |
| usage          | Token 用量详情              |
| is_error       | 是否出错                    |

```bash
# 提取 JSON 中的回复文本
claude -p "列出所有 API 端点" --output-format json | jq -r '.result'

# 提取 session_id 用于后续调用
claude -p "分析代码" --output-format json | jq -r '.session_id'
```

### 权限控制：--allowedTools

在自动化场景中，你需要预先授权 Claude 可以使用哪些工具，避免交互式确认阻塞流程。

```bash
# 基本语法：逗号分隔工具名
claude -p "修复 lint 错误" --allowedTools "Edit,Bash(npm run lint)"

# 前缀匹配：空格 + * 表示"以此前缀开头的命令都允许"
claude -p "查看 git 状态并提交" \
  --allowedTools "Bash(git diff *),Bash(git log *),Bash(git status *),Bash(git commit *)"
```

> `Bash(git diff *)` 中的 `空格*` 表示前缀匹配——允许 `git diff`、`git diff --staged`、`git diff HEAD~3` 等所有以 `git diff `开头的命令。

**自动 commit 实战**：

```bash
# 一键自动 commit：Claude 查看 staged changes 并生成 commit message
claude -p "Look at my staged changes and create an appropriate commit" \
  --allowedTools "Bash(git diff *),Bash(git log *),Bash(git status *),Bash(git commit *)"
```

### 结构化输出：--json-schema

当你需要 Claude 返回固定格式的数据（而非自由文本），用 `--json-schema` 强制约束输出结构。

```bash
# 提取函数名列表，输出严格遵循 schema
claude -p "Extract the main function names from auth.py" \
  --output-format json \
  --json-schema '{"type":"object","properties":{"functions":{"type":"array","items":{"type":"string"}}},"required":["functions"]}'

# 用 jq 提取结构化输出
# JSON 响应中，结构化数据位于 structured_output 字段
claude -p "..." --output-format json --json-schema '...' | jq '.structured_output'
```

### 会话延续：--continue / --resume

多步骤工作流不需要每次都从零开始，可以链式调用同一会话。

```bash
# 方式 1：--continue 自动继续当前目录最近的会话
claude -p "Review this codebase for performance issues"
claude -p "Now focus on the database queries" --continue
claude -p "Generate a summary of all issues found" --continue

# 方式 2：--resume 指定 session_id（适合脚本中精确控制）
session_id=$(claude -p "Start a review" --output-format json | jq -r '.session_id')
claude -p "Continue that review" --resume "$session_id"
```

`--continue` 适合手动链式操作；`--resume` 适合脚本中需要精确控制会话的场景。

### 系统提示定制：--append-system-prompt

在 Headless 模式下追加系统提示词，用于注入额外约束或角色设定。

```bash
# PR diff 审查：注入审查规则
git diff main...HEAD | claude -p "Review this PR diff" \
  --append-system-prompt "Focus on security vulnerabilities and performance issues. \
Be concise. Use bullet points."
```

### 实战场景总结

| 场景         | 命令模式                       | 关键参数                     |
| ------------ | ------------------------------ | ---------------------------- |
| 日志分析     | cat log \| claude -p "..."     | --output-format text         |
| 自动 commit  | claude -p "create commit"      | --allowedTools "Bash(git *)" |
| PR 审查      | git diff \| claude -p "review" | --append-system-prompt       |
| 批量数据提取 | claude -p "extract..."         | --json-schema + jq           |
| 多步骤分析   | 链式 claude -p                 | --continue 或 --resume       |
| CI 管道集成  | 见 9.8 GitHub Actions          | --output-format json         |

## 多会话并行

运行并行会话的三种方式：

| 方式                    | 适用场景   | 特点                                 |
| ----------------------- | ---------- | ------------------------------------ |
| Desktop 应用            | 本地多会话 | 可视化管理，每个会话独立 worktree    |
| Web 版                  | 云端并行   | Anthropic 安全基础设施，隔离 VM      |
| Agent Teams（实验特性） | 自动化协调 | 多实例共享任务和消息传递，需手动启用 |

并行会话不只是加速——它还启用了质量导向的工作流。新上下文让代码审查更客观，因为 Claude 不会偏向自己刚写的代码。

## Writer/Reviewer 模式

使用两个独立会话，一个写代码一个审查：

![Writer/Reviewer 模式](./assets/writer-reviewer.png)

类似地，你可以让一个 Claude 写测试，另一个写代码让测试通过。

## Worktree 并行开发

Git Worktrees 为每个 Claude 会话创建独立的工作目录：

```text
# 终端 1：功能开发
claude --worktree feature-auth

# 终端 2：Bug 修复
claude --worktree bugfix-123

# 终端 3：测试编写
claude --worktree add-tests

# 自动生成名称
claude --worktree
```

Worktree 创建在 `<repo>/.claude/worktrees/<name>`，基于默认远程分支创建新分支。退出时：
- 无变更 → 自动删除 worktree 和分支
- 有变更 → 提示你保留或删除

将 `.claude/worktrees/` 加入 `.gitignore`。

**Boris Pro Tip B11**：Boris 日常同时维护 3-5 个 worktrees，每个运行独立的 Claude 会话。他最长的一次 Claude 运行持续了 42 小时。他的经验是：worktree 并行是目前"一个人当一个团队用"最实际的方法。

团队中有人设置 shell 别名 `za`/`zb`/`zc` 一键跳转 worktrees，还有人专门维护一个 **analysis worktree** 只用于读日志和跑数据查询，不做代码修改。

## Fan-out 批量处理

> 💡 **先试 /batch**：大多数批量迁移场景（框架升级、API 替换、全局重构）可直接使用内置的 `/batch` 技能（见 `.docs/13-creating-skills.md`），它会自动完成任务拆分、并行执行和 PR 生成。下面的手动 Fan-out 适合需要**自定义任务拆分逻辑**或**特殊并行策略**的高级场景。

对于大规模迁移或分析，将工作分发到多个并行 Claude 调用：

```text
# 1. 生成任务列表
claude -p "列出所有需要迁移的 Python 文件" > files.txt

# 2. 循环执行
for file in $(cat files.txt); do
  claude -p "将 $file 从 React 迁移到 Vue。返回 OK 或 FAIL。" \
    --allowedTools "Edit,Bash(git commit *)" &
done
wait
```

**最佳实践**：先在 2-3 个文件上测试，优化提示词，然后批量执行。`--allowedTools` 让指定工具免确认自动执行，无人值守时避免被权限提示阻塞。

## 长时间运行的任务

对于需要持续运行数小时的任务（Boris 最长记录是 42 小时），有几种策略避免 Claude 被权限提示阻塞：

| 策略                  | 做法                                              | 适用场景       |
| --------------------- | ------------------------------------------------- | -------------- |
| Background Agent 验证 | 提示 Claude 完成后用 background agent 自我验证    | 半自主任务     |
| Stop Hook             | 配置 Stop Hook 检查任务是否完成，未完成则自动继续 | 需要确定性控制 |
| ralph-wiggum 插件     | 社区插件，自动恢复被中断的 Claude 会话            | 超长运行任务   |
| dontAsk 模式          | --permission-mode=dontAsk 在沙箱中运行            | 受信环境       |

⚠️ `--dangerously-skip-permissions` 强烈建议仅在沙箱/隔离环境中使用（非产品硬限制，而是安全最佳实践）。日常开发用 `/permissions` 预批准 + `dontAsk` 模式。

## GitHub Actions 集成

### 快速设置

在 Claude Code 中运行：

```text
/install-github-app
```

### 手动设置

1. 安装 Claude GitHub App：[https://github.com/apps/claude](https://github.com/apps/claude)
2. 添加 `ANTHROPIC_API_KEY` 到仓库 Secrets
3. 创建工作流文件：

```text
# .github/workflows/claude.yml
name: Claude Code
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    steps:
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
```

### 自动 PR 审查

```text
name: Claude PR Review
on:
  pull_request:
    types: [opened, synchronize]
jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: "/review"
          claude_args: "--max-turns 5"
```

### Issue 自动修复

```text
name: Claude Fix Issue
on:
  issues:
    types: [labeled]
jobs:
  fix:
    if: github.event.label.name == 'claude-fix'
    runs-on: ubuntu-latest
    steps:
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: |
            修复 Issue #${{ github.event.issue.number }}。
            读取 Issue → 搜索代码 → 实现修复 → 编写测试 → 创建 PR
          claude_args: "--max-turns 15"
```

### 已知限制

> ⚠️ Claude GitHub App **不支持 push 事件触发**。上述示例（`issue_comment`、`pull_request`、`issues`）均可正常工作，但如果你需要在 push 时触发 Claude（如自动修复 lint 错误），需在 runner 中手动安装 Claude CLI 并配置环境变量，而非依赖 GitHub App。

### 在 PR/Issue 中使用

安装 GitHub App 后，在评论中 `@claude` 即可触发：

```text
@claude 根据 Issue 描述实现这个功能
@claude 修复用户面板组件中的 TypeError
@claude 审查这个 PR 的安全性
```
