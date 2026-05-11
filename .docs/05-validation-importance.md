# 给 Claude 验证自己工作的能力

> 官方最佳实践：这是提升质量最有效的单一策略。

## 为什么验证如此重要

Claude 在能够验证自己工作的时候表现远更好——可以运行测试、对比截图、校验输出。

没有明确的验证手段时，它可能产出看起来对但实际不工作的代码。你成了唯一的反馈回路，每个错误都需要你来发现。

```mermaid
flowchart LR
    subgraph left["✅ 有验证：Claude 自我纠正"]
        direction TB
        l1["Claude 写代码"] --> l2["Claude 运行测试"]
        l2 -- 失败 --> l3["Claude 自动修复"]
        l3 --> l2
        l2 -- 通过 --> l4["交付给你 ✅"]
    end

    subgraph right["❌ 无验证：你是唯一的反馈回路"]
        direction TB
        subgraph rank_fix[" "]
            direction LR
            dummy["&#8203;"]:::hidden
            r1["Claude 写代码"]
        end
        r1 --> r2["你手动检查"]
        r2 -- 发现问题 --> r3["告诉 Claude 修复"]
        r3 --> r1
        classDef hidden fill:none,stroke:none,stroke-width:0px
    end

    left ~~~ right

    style left fill:#e8f5e9,stroke:#4caf50,stroke-width:2px
    style right fill:#ffebee,stroke:#f44336,stroke-width:2px
    style rank_fix fill:none,stroke:none,stroke-width:0px
    classDef nodeBox fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
    class l1,l2,l3,l4,r1,r2,r3 nodeBox
```

> **Boris Pro Tip B2**：Boris 认为验证是让 Claude 产出质量提升 2-3 倍的关键。他的经验是：给 Claude 一个反馈循环，它就能自我纠正。不给反馈循环，它就在猜。

## 四种验证策略

| 策略            | 模糊做法 ❌               | 高效做法 ✅                                                   |
| --------------- | ------------------------ | ------------------------------------------------------------ |
| 提供测试用例    | "实现一个验证邮箱的函数" | "写一个 validateEmail 函数。测试: user@example.com → true, invalid → false, user@.com → false。实现后运行测试。" |
| UI 变更截图对比 | "让 dashboard 更好看"    | "[粘贴截图] 按这个设计实现。完成后截图对比原图，列出差异并修复。" |
| 根因修复        | "构建失败了"             | "构建失败，错误信息: [粘贴]。修复它并验证构建成功。解决根本原因，不要抑制错误。" |
| 指定验证命令    | "修改认证流程"           | "修改认证流程后，运行 npm test -- --testPathPattern auth 验证所有认证测试通过。" |

## 验证工具链

| 类别       | 工具                               | 适用场景                      |
| ---------- | ---------------------------------- | ----------------------------- |
| 📝 测试套件 | 单元测试、集成测试、E2E 测试       | 功能正确性验证                |
| 🔍 静态分析 | ESLint、tsc --noEmit、mypy         | 代码质量、类型安全            |
| 🚀 运行验证 | npm run build、截图对比、Bash 脚本 | 构建通过、UI 正确、自定义检查 |

### Chrome 扩展：UI 验证利器

Claude Code 的 Chrome 扩展可以打开浏览器新标签页、测试 UI、截图，然后迭代修改直到代码正确。对前端开发者来说，这是验证 UI 变更的最强工具。

## 验证驱动的开发模式

```mermaid
flowchart LR
    A["描述需求<br>+ 验证标准"] --> B["Claude 实现"]
    B --> C["Claude 自我验证"]
    C -- 通过 --> D["提交 ✅"]
    C -- 失败 --> E["Claude 自动修复"]
    E --> C

    style A fill:#e3f2fd,stroke:#1976d2,stroke-width:1px,color:#000
    style B fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
    style C fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
    style D fill:#e8f5e9,stroke:#4caf50,stroke-width:1px,color:#000
    style E fill:#e8eaf6,stroke:#5c6bc0,stroke-width:1px,color:#000
```

一个完整的验证驱动示例：

```text
为 @src/utils/date.ts 添加 formatRelativeTime 函数。

要求：
- 输入 Date，输出 "刚刚"、"3 分钟前"、"2 小时前"、"昨天"、"3 天前" 等
- 超过 7 天返回 YYYY-MM-DD 格式

验证：
1. 先为以上每种情况编写测试用例
2. 实现函数
3. 运行 `npm test -- formatRelativeTime`
4. 运行 `npm run typecheck`
5. 所有通过后告诉我结果
```

## 让验证变得坚如磐石

投资让你的验证机制更加可靠：

- **写好 CLAUDE.md 中的测试命令**，让 Claude 知道如何运行测试
- **用 Hooks 自动验证**（详见 @待引用），例如 Stop Hook 自动运行测试套件
- **在 Skills 中嵌入验证步骤**，确保工作流最后一步总是验证
- **如果你无法验证它，就不要发布它**

> **Boris Pro Tip**：Boris 使用 Chrome 扩展来验证 UI 变更，并配置了 Agent Stop Hook 在 Claude 完成响应后自动执行验证脚本。这让验证成为每次交互的自动环节，而非需要手动记住的步骤。