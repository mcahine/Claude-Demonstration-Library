# 创建自定义子代理

子代理运行在独立的上下文窗口中，有自己的系统提示、工具访问和权限。

## 为什么需要子代理？

可以把主 Claude 会话想象成 **CTO**，子代理是各**部门总监**：

| 角色       | 类比     | 特点                             |
| ---------- | -------- | -------------------------------- |
| 主会话     | CTO      | 全局视野，协调任务               |
| 安全子代理 | 安全总监 | 专注安全审计，有自己的知识和工具 |
| 测试子代理 | QA 总监  | 专注测试覆盖，独立上下文         |
| 调试子代理 | 故障专家 | 专注根因分析，不受其他任务干扰   |

子代理的三个核心特质：

| 特质           | 解决的问题 | 机制                                      |
| -------------- | ---------- | ----------------------------------------- |
| 独立上下文窗口 | 上下文污染 | 独立内存空间，不读/不污染主会话           |
| 自定义系统提示 | 指令冲突   | 每个子代理有专属人格和领域知识            |
| 细粒度工具权限 | 权限过宽   | 最小权限原则（审查者只读、DevOps 可执行） |

## 子代理配置文件

在 `.claude/agents/` 下创建 Markdown 文件：

```text
# .claude/agents/security-reviewer.md
---
name: security-reviewer
description: 审查代码安全漏洞
tools: Read, Grep, Glob, Bash
model: opus
---

你是一名高级安全工程师。审查代码的：
- 注入漏洞（SQL、XSS、命令注入）
- 认证和授权缺陷
- 代码中的密钥或凭证
- 不安全的数据处理

提供具体行号引用和修复建议。
```

## 关键配置项

```text
---
name: db-reader
description: 执行只读数据库查询
tools: Bash                        # 可用工具
model: haiku                       # 控制成本
permissionMode: dontAsk            # 自动拒绝未允许的工具
maxTurns: 10                       # 限制最大轮次
memory: user                       # 启用跨会话持久记忆
background: true                   # 在后台运行
isolation: worktree                # 在独立 worktree 中工作
---
```

## 使用子代理的技巧

- 在任何请求后追加 **"use subagents"**，让 Claude 投入更多算力并行处理
- 将独立子任务分配给子代理，**保持主会话上下文窗口干净聚焦**
- 可以通过 Hook 将权限请求路由到 Opus 审批（详见 [Hooks 文档](https://link.zhihu.com/?target=https%3A//code.claude.com/docs/en/hooks%23permissionrequest)）
- 使用 `/agents` 可交互式管理子代理（创建、编辑、删除），无需手动编辑文件

## 内置子代理

| 子代理          | 模型          | 用途                     |
| --------------- | ------------- | ------------------------ |
| Explore         | Haiku（快速） | 只读代码搜索和分析       |
| Plan            | 继承          | Plan Mode 下的代码库研究 |
| general-purpose | 继承          | 复杂多步骤任务           |
| Bash            | 继承          | 独立上下文中执行命令     |
