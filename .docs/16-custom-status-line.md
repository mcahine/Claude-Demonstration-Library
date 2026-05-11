# 自定义状态栏（Status Line）

状态栏显示在输入框正下方，让你在工作时随时看到关键信息——当前模型、工作目录、剩余上下文、已花费 token 等。

```text
/statusline
```

运行后进入交互式配置界面，选择要显示的信息项。配置保存在 `settings.json` 中：

```text
// ~/.claude/settings.json
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/statusline.sh"   // 脚本通过 stdin 接收会话 JSON 数据
  }
}
```

也可以直接内联命令，不写脚本文件：

```text
{
  "statusLine": {
    "type": "command",
    "command": "jq -r '\"[\\(.model.display_name)] \\(.context_window.used_percentage // 0)% context\"'"
  }
}
```

> **提示**：更简单的方式是运行 `/statusline`，用自然语言描述你想看到的信息，Claude 会自动生成配置脚本。

**Boris Pro Tip B13**：Claude Code 团队里每个人的状态栏配置都不一样——有人盯 token 成本，有人盯剩余上下文，有人显示当前 Git 分支。用 `/statusline` 找到最适合你工作习惯的组合。

![img](./assets/v2-80e6ee8a61d4960c012dee88fca9ae4b_1440w.jpg)
