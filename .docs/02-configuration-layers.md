# Claude Code 分层配置系统

Claude Code 使用分层配置系统，优先级从高到低：

| 优先级 | 层级         | 位置                        | 作用范围       | 是否共享       |
| ------ | ------------ | --------------------------- | -------------- | -------------- |
| 最高 | 托管策略     | 系统级路径（IT 部署）       | 组织内所有用户 | 是             |
| ↓      | 命令行参数   | CLI flags                   | 当前会话       | 否             |
| ↓      | 本地项目设置 | .claude/settings.local.json | 你在此项目     | 否             |
| ↓      | 共享项目设置 | .claude/settings.json       | 所有协作者     | 是（提交 Git） |
| 最低 | 用户设置     | ~/.claude/settings.json     | 你的所有项目   | 否             |

> **规则**：高优先级覆盖低优先级。托管策略不可覆盖。

## 配置示例

### `.claude/settings.json`（共享项目设置）

此文件提交到 Git，团队所有成员共享：

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(npm run test *)",
      "Bash(git commit *)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Bash(curl *)"
    ]
  },
  "enabledPlugins": {
    "example-skills@anthropic-agent-skills": true,
    "context7@claude-plugins-official": true
  },
  "alwaysThinkingEnabled": true,
  "env": {
    "CLAUDE_CODE_EFFORT_LEVEL": "high"
  }
}
```

### `.claude/settings.local.json`（本地项目设置）

此文件不提交到 Git，仅影响你当前项目。通常只放个人偏好的**差异项**：

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "env": {
    "CLAUDE_CODE_EFFORT_LEVEL": "maximum"
  }
}
```

> **提示**：添加 `$schema` 字段可以在 VS Code / Cursor 中获得自动补全。
> 
> `.gitignore` 中应加入 `CLAUDE.local.md`、`.claude/settings.local.json` 和 `.claude/worktrees/` 以忽略个人本地配置。
