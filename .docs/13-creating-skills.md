# 创建 Skills

Skills 是存放在 `.claude/skills/` 下的可重用工作流或领域知识。与 CLAUDE.md 的全量常驻不同，Skills 采用**两级加载**：description 常驻（占上下文预算约 2%，用于 AI 自动发现），完整内容仅在调用时加载。设置 `disable-model-invocation: true` 的 Skill，description 也不会常驻。

## 指令 vs 技能：范式转换

> **注意**：当前版本中，自定义 Slash Commands 已并入 Skills 体系（`.claude/commands/` 作为兼容方式保留）。下表用于理解两种思维模型的区别，而非两套独立机制。

| 维度     | Slash Commands（指令） | Skills（技能）             |
| -------- | ---------------------- | -------------------------- |
| 本质     | 命令式："去做这件事"   | 声明式："我是一种能力"     |
| 发起者   | 用户主动调用           | AI 自发现匹配任务          |
| 示例     | /gen-test myfile.go    | "我是一个 Go 代码审查技能" |
| 发现机制 | 用户记住命令名         | AI 扫描技能库自动匹配      |
| 核心价值 | 执行效率               | 渐进式知识加载             |

**关键洞察**：Skills 解决的核心问题是"如何在保持上下文窗口轻量的同时提供大量专业知识"——答案是 AI 按需加载，只在需要时才读取。

## SKILL.md 结构

```text
# .claude/skills/fix-issue/SKILL.md
---
name: fix-issue
description: 修复 GitHub Issue
disable-model-invocation: true
---
分析并修复 GitHub Issue: $ARGUMENTS。

1. 使用 `gh issue view` 获取 Issue 详情
2. 理解问题描述
3. 搜索代码库找到相关文件
4. 实现必要的修改
5. 编写并运行测试验证修复
6. 确保代码通过 lint 和类型检查
7. 创建描述性的提交消息
8. 推送并创建 PR
```

## 团队实用 Skill/Command 创意

来自 Claude Code 团队的真实用法：

- **/techdebt**：每次会话结束时运行，自动发现和清理重复代码
- **上下文聚合 Skill**：同步过去 7 天的 Slack、GDrive、Asana、GitHub 到一个上下文中，快速获取项目全貌
- **数据分析 Skill**：封装 BigQuery / bq CLI 查询能力，团队成员直接在 Claude Code 中跑分析（Boris 说他 6 个月没写过一行 SQL）
- **analytics-engineer 代理**：编写 dbt 模型、审查代码、在 dev 环境测试变更

**经验法则**：如果一个操作你每天做超过一次，就该把它变成 Skill 或 Slash Command。

**调用方式**：

```text
/fix-issue 1234
```

## frontmatter 参数

| 参数                     | 说明                                                         |
| ------------------------ | ------------------------------------------------------------ |
| name                     | 技能名称（调用时用 /name）                                   |
| description              | 描述（默认常驻加载到上下文用于 AI 自动发现，保持简短；设 disable-model-invocation: true 时不常驻） |
| disable-model-invocation | 设为 true 表示需要手动调用（有副作用的工作流）               |
| $ARGUMENTS               | 占位符，接收 /skill-name 后的参数                            |

## 更多 Skill 示例

### 代码审查 Skill

```text
# .claude/skills/review/SKILL.md
---
name: review
description: 代码审查当前变更
---
审查当前分支相对于 main 的所有变更。

1. 运行 `git diff main --name-only` 列出变更文件
2. 逐个审查
3. 检查：安全漏洞、性能、错误处理、边界情况、风格一致性
4. 按严重度分类输出
```

### 创建 PR Skill

```text
# .claude/skills/pr/SKILL.md
---
name: pr
description: 创建格式化的 PR
disable-model-invocation: true
---
为当前分支创建 Pull Request。

1. `git log main..HEAD --oneline` 获取提交历史
2. `git diff main --stat` 获取变更统计
3. 编写 PR 标题和描述
4. 使用 `gh pr create` 创建
5. 输出 PR URL
```

**Boris Pro Tip B8**：Boris 的 `/commit-push-pr` Skill 是他每天用几十次的命令——提交、推送、创建 PR 一步到位。他认为将重复性工作流封装成 Skill 是 Claude Code 最被低估的功能之一。

> ⚠️ **安全提醒**：Skills 可执行任意 shell 命令。安装第三方 Skill 前，务必审查 SKILL.md 中的脚本内容，确认没有恶意命令。建议结合权限系统（`deny` 规则）限制 Skill 的工具访问范围。

## 内置技能：/simplify 与 /batch

除了自定义 Skills，Claude Code 还内置了两个强大的技能（v2.1.63+），覆盖代码审查和大规模迁移两大高频场景。

## /simplify —— 自动化代码审查

`/simplify` 是一个**并行代码审查技能**，会同时启动 3 个专项审查代理（subagent），从不同维度分析你最近的代码变更：

| 审查代理     | 关注点                     | 典型发现                                                     |
| ------------ | -------------------------- | ------------------------------------------------------------ |
| code reuse   | 重复代码、可提取的公共逻辑 | "这三个文件有相似的错误处理，可提取为 handleApiError() 工具函数" |
| code quality | 代码规范、可读性、潜在 bug | "变量命名不一致：userId vs user_id；缺少边界检查"            |
| efficiency   | 性能问题、不必要的计算     | "循环内重复查询数据库，可移到循环外批量获取"                 |

![img](./assets/v2-85680ff507852a03e2c3a8d72648406b_1440w.jpg)

**调用方式**：

```bash
# 审查所有近期变更（最常用）
/simplify

# 聚焦特定方面
/simplify focus on error handling patterns
/simplify check the new authentication module
```

**最佳使用时机**：

- ✅ Feature 完成后、提交 PR 前——最后一道自动化质量关卡
- ✅ Bug fix 后——确认修复没有引入新的代码异味
- ✅ 重构后——验证重构是否真的简化了代码
- ❌ 写了两行代码——杀鸡用牛刀，`/simplify` 适合有一定体量的变更

> `/simplify` 不替代 linter 或团队 code review，它是**补充层**——关注更高层次的设计模式和代码组织，而非格式问题。

## /batch —— 大规模并行迁移

`/batch` 是一个**大规模代码库迁移技能**，自动将一个高层指令分解为多个独立任务并行执行，每个任务生成独立的 PR。

**三阶段工作流**：

```text
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  1. 研究     │ →  │  2. 执行     │ →  │  3. 追踪     │
│  分析代码库  │    │  并行处理    │    │  汇总结果    │
│  生成任务列表│    │  每个任务独立│    │  状态看板    │
│  人工审批    │    │  独立 PR     │    │  失败重试    │
└─────────────┘    └─────────────┘    └─────────────┘
```

**调用示例**：

```bash
# 框架迁移
/batch Migrate all React class components to functional components with hooks

# API 版本升级
/batch Update all API calls from v2 to v3, following the migration guide in docs/v3-migration.md

# 全局重构
/batch Replace all console.log with structured logger from @/lib/logger
```

**适用 vs 不适用**：

| ✅ 适用                               | ❌ 不适用                  |
| ------------------------------------ | ------------------------- |
| 框架迁移（React Class → Hooks）      | 需要跨文件协调的重构      |
| API 版本升级                         | 涉及数据库 schema 变更    |
| 全局模式替换（console.log → logger） | 需要人工判断的逻辑修改    |
| 依赖升级后的 breaking changes 修复   | 少于 5 个文件的小规模修改 |

> 💡 `/batch` 与 9.6 节 Fan-out 的关系：`/batch` 是内置的、开箱即用的批量处理方案；Fan-out 是更灵活的自定义方案。大多数批量迁移场景下，**先试 /batch**，如果需要自定义任务拆分逻辑或特殊的并行策略，再用 Fan-out。

## /simplify vs /batch 速览

| 维度     | /simplify                      | /batch                            |
| -------- | ------------------------------ | --------------------------------- |
| 目的     | 代码审查——发现并修复质量问题   | 大规模迁移——批量变更代码库        |
| 输入     | 自动检测近期变更（或指定范围） | 一条高层迁移指令                  |
| 并行方式 | 3 个审查代理同时分析同一段代码 | N 个执行代理各自处理不同文件/模块 |
| 输出     | 问题列表 + 自动修复建议        | 每个任务一个独立 PR               |
| 适合频率 | 每次 PR 前                     | 每次大规模迁移时                  |
| 难度     | 🟡                              | 🔴                                 |
