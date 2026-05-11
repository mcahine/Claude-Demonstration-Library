# 先探索，再计划，再编码

> 官方最佳实践：将研究/规划与实现分离，避免解决错误的问题。

## 为什么需要分阶段

让 Claude 直接跳到编码可能产出解决错误问题的代码。使用 Plan Mode 将探索与执行分离。

推荐的工作流有四个阶段：

| 阶段   | 模式              | 做什么                   | 关键操作                   |
| ------ | ----------------- | ------------------------ | -------------------------- |
| 1️⃣ 探索 | Plan Mode（只读） | 理解代码库、定位相关文件 | Shift+Tab 进入 Plan Mode   |
| 2️⃣ 计划 | Plan Mode（只读） | 制定实施方案、确认范围   | Ctrl+G 在编辑器中编辑计划  |
| 3️⃣ 编码 | Normal Mode       | 按计划实现、运行测试     | Shift+Tab 切回 Normal Mode |
| 4️⃣ 提交 | Normal Mode       | 提交代码、创建 PR        | /commit-push-pr            |

> **Boris Pro Tip B3**：Boris 把 Plan Mode 视为基础操作而非可选步骤。他的日常流程是：先让 Claude 在 Plan Mode 下理解代码、生成计划，然后用第二个 Claude 会话审计这个计划的合理性，确认后才开始编码。

## 第一阶段：探索（Explore）

按 `Shift+Tab` 切换到 Plan Mode，让 Claude 只读地探索代码库：

```text
# 进入 Plan Mode 后
> 阅读 /src/auth 目录，了解我们如何处理会话和登录。
> 同时看看我们如何管理用于密钥的环境变量。
```

**Plan Mode 的特点**：
- Claude 只执行读取操作，不会修改任何文件
- 适合安全地探索不熟悉的代码
- 按 `Shift+Tab` 循环切换：Normal Mode → Auto-Accept Mode → Plan Mode

也可以从命令行启动：

```text
claude --permission-mode plan
```

## 第二阶段：计划（Plan）

让 Claude 在 Plan Mode 下创建详细的实施计划：

```text
> 我想添加 Google OAuth 登录。需要修改哪些文件？
> 会话流程是怎样的？创建一个实施计划。
```

**关键操作**：
- 按 `Ctrl+G` 在文本编辑器中打开计划，可以直接编辑
- 计划确认后再切换到 Normal Mode 执行
- 你可以修改计划中的任何部分，删除不需要的步骤，或添加额外约束

### 用第二个 Claude 审计计划

对于复杂任务，Boris 推荐的做法是：

```text
# 会话 A（Plan Mode）
> 分析 @src/auth 目录，制定添加 Google OAuth 的实施计划

# 会话 B（独立会话）
> 审查这个实施计划 [粘贴计划]。
> 指出遗漏的边界情况、潜在的安全问题、和更好的替代方案。
```

## 第三阶段：编码（Implement）

切换回 Normal Mode，让 Claude 按计划编码：

```text
> 按你的计划实现 OAuth 流程。
> 为回调处理器编写测试，运行测试套件并修复所有失败。
```

**增量开发技巧**：
- 写一个文件 → 测试 → 继续，尽早发现问题
- 如果 Claude 偏离方向，按 `Esc` 立即停止
- 按两次 `Esc` 或 `/rewind` 回到之前的检查点

## 第四阶段：提交（Commit）

```text
> 用描述性的消息提交更改并创建 PR
```

或直接使用自定义 Skill（详见第 6 节）：

```text
> /commit-push-pr
```

## 何时跳过计划直接编码

```mermaid
flowchart TD
    A["你要做什么？"] --> B{"能一句话<br/>描述 diff？"}
    B -- 否 --> E
    B -- 是 --> C{"修改范围<br/>≤ 1 个文件？"}
    C -- 否 --> F{"你熟悉<br/>这块代码？"}
    F -- 否 --> E

    subgraph bottom[" "]
        direction LR
        D["直接编码 ⚡"]
        E["使用 Plan Mode 📋"]
    end

    C -- 是 --> D
    F -- 是 --> D

    style A fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
    style B fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
    style C fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
    style D fill:#e8f5e9,stroke:#4caf50,stroke-width:1px,color:#000
    style E fill:#e3f2fd,stroke:#1976d2,stroke-width:1px,color:#000
    style F fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
    style bottom fill:none,stroke:none,stroke-width:0px
```

可以跳过计划的场景：

- 修复拼写错误
- 添加一行日志
- 重命名变量
- 你非常清楚要做什么，修改范围小

**经验法则**：当你不确定方案、修改涉及多个文件、或对代码不熟悉时，使用 Plan Mode。

## 实战：用规范驱动开发（SDD）做业务需求

之前介绍了通用的"探索→计划→编码→提交"流程。但面对**较大的业务需求**（新功能、新模块），直接在 Claude 的对话中口述需求往往不够——需求会散落在多轮对话中，Claude 的上下文窗口也可能装不下。

**规范驱动开发（Spec-Driven Development, SDD）** 提供了一种更结构化的做法：**先把需求写成 Markdown 规范文件，再用 Claude Code 逐步实现。**

### 核心理念

| 传统做法                     | SDD 做法                         |
| ---------------------------- | -------------------------------- |
| 口述需求 → Claude 直接写代码 | 先写 spec.md → Claude 按规范编码 |
| 需求散落在聊天记录中         | 规范集中在文件中，可版本管理     |
| 发现问题时改代码             | 发现问题时先改规范，再重新生成   |
| Claude 的理解随上下文衰减    | 每次通过 @spec.md 注入完整需求   |

**核心价值**：把"发现需求理解偏差"的成本从"改代码"左移到"改 Markdown"——代价低一个数量级。

### 三层产物

```text
specs/001-feature-name/
├── spec.md      ← WHAT：功能需求（用户故事、验收标准、边界情况）
├── plan.md      ← HOW：技术方案（架构设计、数据结构、接口定义）
└── tasks.md     ← DO：原子任务（逐步执行指令，每个任务改一个文件）
```

| 产物     | 定位                 | 核心内容                                         | 谁来写                    |
| -------- | -------------------- | ------------------------------------------------ | ------------------------- |
| spec.md  | 需求规范（WHAT/WHY） | 用户故事、验收标准、边界情况、MVP 范围           | 你主导，Claude 辅助提问   |
| plan.md  | 技术方案（HOW）      | 技术选型、目录结构、数据模型、接口设计、风险评估 | Claude 主导，你审核决策   |
| tasks.md | 执行计划（DO）       | 原子化任务列表、依赖关系、TDD 顺序               | Claude 生成，你审核完整性 |

### 在 Claude Code 中实操

**第一步：协作编写 spec.md**

```text
> 我想构建 [功能描述]。用采访模式对我进行详细提问，
> 帮我生成一份 spec.md，包含：用户故事、验收标准、边界情况。
> 不要写任何技术实现细节。
```

**第二步：生成 plan.md**

```text
> @specs/001-feature/spec.md
> 基于这份需求规范，生成技术方案 plan.md。
> 技术栈约束：[TypeScript / React / PostgreSQL]
> 包含：目录结构、核心数据模型、接口定义、实施阶段。
```

**第三步：分解 tasks.md**

```text
> @specs/001-feature/spec.md @specs/001-feature/plan.md
> 将技术方案分解为原子任务列表 tasks.md。
> 要求：每个任务只改一个文件，测试先行（奇数任务写测试，偶数任务写实现）。
```

**第四步：逐步执行**

```text
> @specs/001-feature/tasks.md
> 执行任务 T001-T006。严格按 TDD 顺序：先写测试（必须失败），再写实现（使测试通过）。
```

### TDD 防幻觉原则

这是 SDD 中最实用的洞察：

> ⚠️ **不要让 Claude 同时写代码和测试**。如果它先写了有 Bug 的代码，再写测试，它会写出"验证错误逻辑"的测试——一切绿色但全是错的。

正确做法：**测试先行，独立验证**。

```text
# ❌ 错误：同时生成
> 实现用户注册功能，并编写测试

# ✅ 正确：分步进行
> 第一步：为用户注册写测试用例，覆盖正常流程和边界情况。先不要实现。
> 第二步：现在实现代码，使所有测试通过。不要修改测试。
```

**防止 AI 偷改测试**：仅靠提示词说"不要修改测试"并不可靠。建议用三层防护：

1. **提示词约束**：在 CLAUDE.md 中写明 `严禁修改 *_test.go / *.test.ts 文件`
2. **权限控制**：在 `.claude/settings.json` 中配置 `"deny": ["Write(*_test.go)", "Write(*.test.ts)"]`
3. **Git 兜底**：先提交测试代码，实现完成后用 `git diff` 检查测试文件是否被意外修改

第 2 层是关键——即使 AI 忽略提示词，权限系统也会硬性阻止。

### 何时使用 SDD

| 场景                         | 推荐做法                           |
| ---------------------------- | ---------------------------------- |
| 修 Bug、小改动、单文件       | 直接编码（3.6 的流程）             |
| 明确的小功能（< 3 文件）     | Plan Mode → 编码（3.1-3.5 的流程） |
| 完整业务功能、新模块、多文件 | SDD 三层规范 → 逐步实现            |
| 大型重构、系统迁移           | SDD + worktree 并行（第 9 节）     |