# 必备 CLI 工具

Claude Code 可以调用任何已安装的 CLI 工具。以下工具强烈建议提前安装：

```bash
# GitHub CLI（Claude Code 用它操作 PR、Issue）
brew install gh
gh auth login

# jq（Hooks 脚本中解析 JSON 必备）
brew install jq

# ripgrep（高速代码搜索）
brew install ripgrep
```

> **关键**：CLI 工具是与外部服务交互最节省上下文的方式。例如 `gh`、`aws`、`gcloud`、`sentry-cli` 等。
