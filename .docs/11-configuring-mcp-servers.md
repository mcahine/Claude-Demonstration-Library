# 配置 MCP 服务器

MCP（Model Context Protocol）让 Claude 连接外部数据源——Notion、Figma、数据库等。

## MCP 架构速览

MCP 基于三个角色协作：

| 角色             | 位置       | 职责                             | 示例                         |
| ---------------- | ---------- | -------------------------------- | ---------------------------- |
| Host（宿主）     | 中心编排器 | 管理连接、路由请求               | Claude Code                  |
| Client（客户端） | 连接器     | 1:1 会话管理、协议翻译、安全边界 | 每个 Server 一个内部实例     |
| Server（服务器） | 能力提供方 | 暴露 Tools / Resources / Prompts | GitHub Server, Notion Server |

MCP Server 提供三种能力：

| 能力类型              | 说明            | 示例                         |
| --------------------- | --------------- | ---------------------------- |
| Tools（行动能力）     | AI 可执行的操作 | create_issue、query_database |
| Resources（参考数据） | AI 可引用的数据 | @github:issue://123          |
| Prompts（工作流模板） | 封装好的提示词  | /mcp__github__list_prs       |

**安全模型**：AI 模型永远不接触 API Key/Token。凭证由 Host 在运行时通过环境变量注入。

## 少即是多原则

每个 MCP 服务器都向上下文中添加工具定义，**默认即使空闲也占用空间**（新版 Tool Search 机制可延迟加载超阈值的工具，但仍建议主动控制数量）。

✅ 推荐做法：

- CLI 优先：能用 `gh`、`aws`、`gcloud` 完成的，不用 MCP
- 按需启用：只添加确实需要的 MCP 服务器
- 定期审计：用 `/mcp` 查看并禁用未使用的服务器
- 用 `/context` 监控：了解每个 MCP 服务器的上下文消耗

**❌ 避免做法**：

- 一次性添加十几个 MCP 服务器
- 安装后不管——默认空闲也占上下文空间

## 添加服务器

```text
claude mcp add <server-name> -- <command>
```

## 配置文件

```text
// .mcp.json（项目级）
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}"
      }
    }
  }
}
```

| 位置                    | 作用域             |
| ----------------------- | ------------------ |
| .mcp.json（项目根目录） | 项目级，所有协作者 |
| ~/.claude.json          | 用户级，所有项目   |
