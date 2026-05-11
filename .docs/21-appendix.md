# 附录

## 附录 A 配置模板

### A.1 settings.json 模板

#### 个人全局设置

```text
// ~/.claude/settings.json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Bash(git status)",
      "Bash(git diff *)",
      "Bash(git log *)",
      "Bash(git add *)",
      "Bash(git commit *)"
    ]
  },
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "osascript -e 'display notification \"Claude Code 需要你的注意\" with title \"Claude Code\"'"
          }
        ]
      }
    ]
  },
  "env": {
    "CLAUDE_CODE_EFFORT_LEVEL": "high"
  }
}
```

#### 项目共享设置

```text
// .claude/settings.json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(npm run test *)",
      "Bash(npm run build)",
      "Bash(npm run typecheck)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)",
      "Bash(rm -rf *)",
      "Bash(curl *)"
    ]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write 2>/dev/null || true"
          }
        ]
      }
    ]
  }
}
```

#### 企业托管策略

```text
// /Library/Application Support/ClaudeCode/managed-settings.json (macOS)
{
  "allowManagedHooksOnly": true,
  "allowManagedPermissionRulesOnly": true,
  "disableBypassPermissionsMode": "disable",
  "permissions": {
    "deny": [
      "Bash(curl *)",
      "Bash(wget *)",
      "Read(./**/*.pem)",
      "Read(./**/*.key)",
      "Read(./**/.env*)"
    ]
  }
}
```

### A.2 Hook 脚本模板

#### protect-files.sh

```text
#!/bin/bash
# .claude/hooks/protect-files.sh
# 阻止编辑受保护的文件

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

PROTECTED_PATTERNS=(
  ".env"
  "package-lock.json"
  "pnpm-lock.yaml"
  ".git/"
  "migrations/"
  ".pem"
  ".key"
)

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "Blocked: $FILE_PATH matches protected pattern '$pattern'" >&2
    exit 2
  fi
done

exit 0
```

#### filter-test-output.sh

```text
#!/bin/bash
# ~/.claude/hooks/filter-test-output.sh
# 过滤测试输出，只显示失败

input=$(cat)
cmd=$(echo "$input" | jq -r '.tool_input.command')

if [[ "$cmd" =~ ^(npm\ test|pnpm\ test|pytest|go\ test|bun\ test) ]]; then
  filtered_cmd="$cmd 2>&1 | grep -A 5 -E '(FAIL|ERROR|error:)' | head -100"
  jq -n --arg cmd "$filtered_cmd" \
    '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"allow","updatedInput":{"command":$cmd}}}'
else
  echo "{}"
fi
```

### A.3 GitHub Actions 模板

#### 基础 @claude 响应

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

#### 定时报告

```text
name: Daily Report
on:
  schedule:
    - cron: "0 9 * * *"
jobs:
  report:
    runs-on: ubuntu-latest
    steps:
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: "生成昨天的提交总结和未关闭 Issue 报告"
```

## 附录 B 键盘快捷键与斜杠命令速查

### 键盘快捷键

| 快捷键           | 操作                                        |
| ---------------- | ------------------------------------------- |
| Enter            | 发送消息                                    |
| Shift+Tab        | 切换权限模式（Normal → Auto-Accept → Plan） |
| Esc              | 停止 Claude 当前操作（保留上下文）          |
| Esc + Esc        | 打开 Rewind 菜单                            |
| Ctrl+G           | 在外部编辑器中编写多行输入                  |
| Ctrl+C           | 中断当前输入或生成                          |
| Ctrl+D           | 退出 Claude Code                            |
| fn + fn（macOS） | 语音输入                                    |

所有快捷键均可自定义：运行 `/keybindings` 重新映射任意按键，设置即时生效。

### 斜杠命令

#### 会话与上下文管理

| 命令            | 说明                         | 使用场景                                  |
| --------------- | ---------------------------- | ----------------------------------------- |
| /clear          | 清空对话上下文               | 🟢 切换不相关任务时用，最常用命令之一      |
| /compact [指令] | 手动压缩上下文               | 🟡 上下文快满但需要保留历史时              |
| /cost           | 查看当前会话 token 用量      | 🟢 监控消耗，判断是否需要清理              |
| /context        | 查看上下文消耗分布           | 🟡 诊断哪些内容占了最多空间                |
| /btw <问题>     | 侧边快速提问，不进入会话历史 | 🟢 Claude 工作时也能用，不打断不污染上下文 |
| /rewind         | 打开回退菜单                 | 🟢 回退到检查点、撤销错误操作              |
| /resume         | 恢复之前的会话               | 🟢 继续昨天的工作                          |
| /rename         | 重命名当前会话               | 🟡 像 Git 分支一样管理多个工作流           |

#### 环境与配置

| 命令            | 说明                                 | 使用场景                                                     |
| --------------- | ------------------------------------ | ------------------------------------------------------------ |
| /init           | 自动生成 CLAUDE.md                   | 🟢 新项目引入 AI 协作的最快启动方式                           |
| /memory         | 在编辑器中编辑记忆文件               | 🟡 调试工具：怀疑 AI 没遵循规范时，查看 AI "脑中"的规则到底是什么 |
| /config         | 查看/修改全局配置（含 Output Style） | 🟢 调整全局设置、切换输出风格                                 |
| /permissions    | 查看/修改权限规则                    | 🟢 预批准安全的常用命令                                       |
| /hooks          | 交互式配置 Hooks                     | 🟡 配置事件驱动的自动化                                       |
| /model          | 切换模型或调整 Effort Level          | 🟡 根据任务复杂度切换                                         |
| /mcp            | 查看和管理 MCP 服务器                | 🟡 禁用不用的 MCP 节省上下文                                  |
| /keybindings    | 自定义所有键绑定                     | 🟡 重新映射快捷键，即时生效                                   |
| /terminal-setup | 配置终端兼容性                       | 🟢 在 IDE 终端/Warp/Alacritty 中启用 Shift+Enter 换行         |

#### 项目与协作

| 命令                | 说明                                                      | 使用场景                                                     |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| /review             | 代码审查（需安装对应 skill/插件）                         | 🟢 比自然语言"帮我审查代码"意图更明确，可能触发专门的审查子代理 |
| /pr_comments        | 获取 PR 中的所有评论（需安装对应 skill/插件，非内置命令） | 🟡 不用切换到浏览器，直接在终端看同事的审查意见，然后说"根据第二条评论修改 @main.go" |
| /simplify [focus]   | 并行启动 3 个代理审查代码质量、复用、效率                 | 🟡 每次 PR 前运行，自动化最后一道质量关卡                     |
| /batch <指令>       | 大规模并行代码库迁移，每个单元独立 PR                     | 🔴 框架迁移、API 升级、全局重构                               |
| /sandbox            | 开启沙箱隔离                                              | 🔴 需要 OS 级文件系统隔离时                                   |
| /statusline         | 自定义状态栏                                              | 🟡 持续监控上下文使用情况                                     |
| /stats              | 查看使用统计与历史                                        | 🟢 查看用量和配额                                             |
| /install-github-app | 安装 Claude GitHub App                                    | 🔴 配置 GitHub Actions 集成                                   |
| /plugin             | 浏览插件市场                                              | 🟡 插件可打包 LSP、MCP、Skills、Agents、Hooks 为一体化能力包；团队可将常用插件配置纳入版本控制，确保成员环境一致 |

### CLI 启动参数

| 参数                                        | 说明                                                         | 常用度 |
| ------------------------------------------- | ------------------------------------------------------------ | ------ |
| claude                                      | 交互式启动                                                   | 🟢      |
| claude -p "prompt"                          | Headless 模式                                                | 🟡      |
| claude --continue                           | 继续当前目录最近的会话                                       | 🟢      |
| claude --resume                             | 选择并恢复会话                                               | 🟢      |
| claude --teleport                           | 将 Web 会话拉回本地终端                                      | 🟡      |
| claude --permission-mode plan               | 以 Plan Mode 启动                                            | 🟡      |
| claude --worktree [name]                    | 在 worktree 中启动                                           | 🔴      |
| claude -p "..." --output-format json        | JSON 输出（需配合 `-p`）                                     | 🟡      |
| claude -p "..." --output-format stream-json | 流式 JSON 输出（需配合 `-p`）                                | 🔴      |
| claude --allowedTools "Edit,Bash(*)"        | 指定工具免确认执行（不是限制可用工具；限制用 --tools 白名单或 --disallowedTools 黑名单） | 🔴      |
| claude --verbose                            | 调试输出                                                     | 🟡      |
| claude --dangerously-skip-permissions       | 跳过权限（强烈建议仅限隔离环境）                             | 🔴      |

## 附录 C 提示词速查表

| 场景         | 提示词模板                                                   | 难度 |
| ------------ | ------------------------------------------------------------ | ---- |
| 新项目探索   | 给我一个这个代码库的概览                                     | 🟢    |
| 理解架构     | 解释 @src/auth 目录的认证架构                                | 🟢    |
| 查找代码     | 找到处理用户认证的文件                                       | 🟢    |
| Bug 修复     | 错误信息: [粘贴]。找到根因，写失败测试，修复它               | 🟢    |
| 写测试       | 为 @path/to/file 编写测试，覆盖边界情况。不用 mock           | 🟢    |
| 代码审查     | 审查 @path/to/file 的安全性、性能和一致性                    | 🟢    |
| 重构         | 将 @path/to/file 重构为使用 [新模式]，保持行为不变           | 🟡    |
| 创建 PR      | 用描述性消息提交更改并创建 PR                                | 🟢    |
| 性能分析     | 分析 @path/to/file 的性能瓶颈并建议优化                      | 🟡    |
| 文档生成     | 为 @src/api/ 的公共函数添加 JSDoc 注释                       | 🟢    |
| 子代理调查   | 用子代理调查 [模块A] 和 [模块B] 的交互                       | 🟡    |
| 并行研究     | 使用独立的子代理并行研究 [A]、[B]、[C]                       | 🔴    |
| 采访模式     | 我想构建 [功能]。用 AskUserQuestion 对我进行详细采访         | 🟡    |
| 挑战方案     | grill me on these changes and don't make a PR until I pass your test | 🟡    |
| 证明有效     | prove to me this works. diff main 和 feature branch 的行为差异 | 🟡    |
| 推倒重来     | knowing everything you know now, scrap this and implement the elegant solution | 🟡    |
| 零切换修 Bug | 这是 Slack 上的 bug report：[粘贴]。Fix it.                  | 🟡    |
| 修 CI        | Go fix the failing CI tests.                                 | 🟢    |
| 并行算力     | [你的请求]。Use subagents.                                   | 🟡    |
| Git 历史     | 查看 @file 的 git 历史，总结它的 API 如何演变                | 🟡    |
| 深度思考     | /model → 调高 effort level → 输入复杂任务描述                | 🔴    |
| 批量 Lint    | claude -p "检查相对 main 的变更，报告拼写错误"               | 🔴    |

## 附录 D 精选资源

### 官方文档（必读）

| 资源           | 说明                                |
| -------------- | ----------------------------------- |
| Best Practices | 官方最佳实践，本文档的主线来源      |
| CLAUDE.md 指南 | 记忆系统详解                        |
| 常用工作流     | 调试、测试、PR 等实操指南           |
| Hooks 指南     | 钩子系统详解                        |
| Skills 系统    | 自定义技能详解                      |
| Sub-agents     | 子代理详解                          |
| Settings       | 完整配置参考                        |
| GitHub Actions | CI/CD 集成                          |
| 功能扩展总览   | Skills/Hooks/MCP/Subagents 选择指南 |

### 官方博客

| 资源                                | 说明                                               |
| ----------------------------------- | -------------------------------------------------- |
| How Anthropic Teams Use Claude Code | 内部团队案例                                       |
| Using CLAUDE.md Files               | CLAUDE.md 使用指南                                 |
| Skills explained                    | Skills 与 Prompts、Projects、MCP、Subagents 的对比 |

### 社区精选

| 资源                               | 说明                                                         |
| ---------------------------------- | ------------------------------------------------------------ |
| everything-claude-code             | 完整配置集合（50K+ Stars）                                   |
| claude-code-best-practice          | practice made claude perfect                                 |
| Superpowers                        | 一套让 AI 编码代理自动遵循 TDD、设计评审、子代理协作等工程最佳实践的可组合技能框架 |
| Boris Cherny's Workflow (Thread 1) | Claude Code 之父Boris的的工作流分享（12 条推文）             |
| Boris Cherny's Tips (Thread 2)     | Claude Code 之父Boris的进阶技巧分享                          |
| Boris Cherny's Tips (Thread 3)     | Claude Code 之父Boris的最新实践分享                          |
| Shipping Faster with Worktrees     | incident.io 的 worktree 实战                                 |

## 附录 E 使用哲学速查卡

### 核心心法

```text
1. 验证 > 信任
   给 Claude 验证手段，不要盲目信任输出

2. 上下文是最贵的资源
   /clear 是你最好的朋友，子代理是你的上下文防火墙

3. 具体 > 模糊
   一次精准的指令胜过三次模糊的修正

4. 先探索再编码
   Plan Mode 不是开销，是投资

5. 配置是长期杠杆
   在 CLAUDE.md / Hooks / Skills 上花的时间，每次会话都在回报你

6. 预批准而非跳过权限
   /permissions 白名单 > --dangerously-skip-permissions

7. 犯错后更新规则
   每个错误都是改进 CLAUDE.md 的机会
```

### 成长路径速览

![成长路径速览](./assets/growth-path.png)
