# 使用 CLI 工具

CLI 工具是与外部服务交互最节省上下文的方式。

```text
# Claude Code 直接调用已安装的 CLI
用 gh 创建一个 PR
用 aws s3 ls 查看桶列表
用 sentry-cli 查看最近的错误
```

Claude 也善于学习不熟悉的 CLI 工具：

```text
用 'foo-cli-tool --help' 学习 foo 工具的用法，然后用它完成 A、B、C
```

**为什么 CLI 优于 MCP**：CLI 工具无常驻上下文成本，只在调用时产生输出。而 MCP 服务器的工具定义默认常驻占用上下文空间（新版本的 Tool Search 机制可延迟加载，但仍建议控制 MCP 工具数量）。
