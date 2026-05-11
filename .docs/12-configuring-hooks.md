# 配置 Hooks

Hooks 在 Claude 工作流的特定节点自动执行脚本。与 CLAUDE.md 中的建议性指令不同，**Hooks 是确定性的，保证操作一定发生**。

## Hooks vs CLAUDE.md 规则

| 维度     | CLAUDE.md 规则        | Hooks                                            |
| -------- | --------------------- | ------------------------------------------------ |
| 驱动模型 | 建议性（AI 可能忽略） | 事件驱动，确定性执行                             |
| 类比     | 团队规范文档          | 自动化传感器                                     |
| 执行保证 | 不保证                | 退出码 0 = 继续，退出码 2 = 阻止（限可阻止事件） |
| 适用场景 | 代码风格、架构决策    | 格式化、保护文件、通知、验证                     |
| 经验法则 | "Claude 应该做"       | "必须发生"                                       |

## Hook 生命周期

部分事件只在会话开始/结束时触发一次，另一些在 **Agentic Loop（代理循环）** 内随每次工具调用反复触发。理解这个结构是配置 Hooks 的基础：

> **异步事件**（不在主流程中，随时可能触发）：`Notification`、`ConfigChange` **独立事件**（Setup/Teardown）：`WorktreeCreate`、`WorktreeRemove`

## Hook 如何解析（以 PreToolUse 为例）

假设你配置了一个 PreToolUse Hook 来阻止危险的 shell 命令。当 Claude 决定执行 `Bash "rm -rf /tmp/build"` 时，以下是完整的解析流程：

![img](./assets/v2-7115052e2bf359794fa4ad50232e73b4_1440w.jpg)

## 完整事件类型

| 事件               | 位置     | 触发时机                  | Matcher 过滤                 | 典型用途               |
| ------------------ | -------- | ------------------------- | ---------------------------- | ---------------------- |
| SessionStart       | 会话级   | 会话开始或恢复            | startup/resume/clear/compact | 注入上下文、初始化环境 |
| UserPromptSubmit   | 会话级   | 提交提示词后              | 不支持 matcher               | 预处理或验证输入       |
| PreToolUse         | 循环内   | 工具调用前（可阻止）      | 工具名：Bash、Edit\|Write    | 阻止危险操作、权限校验 |
| PermissionRequest  | 循环内   | 权限对话框出现时          | 工具名                       | 自动批准/拒绝          |
| PostToolUse        | 循环内   | 工具调用成功后            | 工具名                       | 自动格式化、运行 lint  |
| PostToolUseFailure | 循环内   | 工具调用失败后            | 工具名                       | 错误日志、告警         |
| SubagentStart      | 循环内   | 子代理启动时              | Agent 类型名                 | 建立连接、准备环境     |
| SubagentStop       | 循环内   | 子代理完成时              | Agent 类型名                 | 清理连接、收集结果     |
| TaskCompleted      | 循环内   | 任务标记完成时            | 不支持 matcher               | 验证完成度             |
| Stop               | 会话级   | Claude 完成响应（可阻止） | 不支持 matcher               | 验证任务、强制继续     |
| TeammateIdle       | 会话级   | Agent Team 成员即将空闲   | 不支持 matcher               | 分配新任务             |
| PreCompact         | 会话级   | 上下文压缩前              | manual/auto                  | 注入必须保留的上下文   |
| SessionEnd         | 会话级   | 会话终止时                | clear/logout/other           | 清理资源               |
| Notification       | 异步     | 需要用户注意时            | 通知类型                     | 桌面通知               |
| ConfigChange       | 异步     | 配置文件变更时            | 配置来源                     | 热重载                 |
| WorktreeCreate     | Setup    | 创建 worktree 时          | 不支持 matcher               | 替换默认 git 行为      |
| WorktreeRemove     | Teardown | 移除 worktree 时          | 不支持 matcher               | 清理 worktree          |

## Hook 退出码

| 退出码 | 行为                                                         |
| ------ | ------------------------------------------------------------ |
| 0      | 操作继续。stdout 可注入上下文（仅 exit 0 时解析 JSON 输出）  |
| 2      | 阻止操作（仅限可阻止事件：PreToolUse、UserPromptSubmit、Stop 等）。stderr 作为反馈发送给 Claude。对于不可阻止事件（PostToolUse、Notification 等），exit 2 仅显示 stderr |
| 其他   | 操作继续。stderr 记入日志                                    |

> **注意**：exit 2 的具体行为取决于事件类型。例如 PreToolUse 中 exit 2 阻止工具调用，Stop 中 exit 2 阻止 Claude 停止（强制继续），PostToolUse 中 exit 2 仅将 stderr 显示给 Claude（工具已执行，无法阻止）。

**Boris Pro Tip B7**：Boris 配置了 PostToolUse Hook 在每次文件编辑后自动运行 Prettier 格式化。这保证了所有 Claude 写的代码都自动符合项目格式规范，无需在 CLAUDE.md 中写格式化规则。

## 实用 Hook 示例

### 文件编辑后自动格式化

```text
{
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

### 阻止编辑受保护文件

```text
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/protect-files.sh"
          }
        ]
      }
    ]
  }
}
```

### 桌面通知（macOS）

```text
{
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
  }
}
```

### Stop Hook：验证任务完成度

```text
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "prompt",
            "prompt": "检查所有任务是否已完成。如果没有，返回 {\"ok\": false, \"reason\": \"剩余工作描述\"}。"
          }
        ]
      }
    ]
  }
}
```

Claude 也可以帮你写 Hooks：

```text
写一个 Hook，在每次文件编辑后运行 eslint
写一个 Hook，阻止对 migrations 目录的写入
```

运行 `/hooks` 可以交互式配置，或直接编辑 `.claude/settings.json`。
