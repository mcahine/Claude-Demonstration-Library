# 结构化提示模板集

> 复制任意模板到 Claude Code 输入框，替换 `[占位符]` 后使用。详见 `.docs/07-specific-context.md`。

## 模板清单

| 模板 | 文件名 | 适用场景 |
|------|--------|----------|
| 功能开发 | `feature-development.md` | 新功能、新模块、增量需求 |
| Bug 修复 | `bug-fix.md` | 问题排查、根因修复、回归验证 |
| 代码审查 | `code-review.md` | 人工审查前/后的系统性检查 |
| 重构优化 | `refactor.md` | 代码清理、性能优化、债务偿还 |
| 测试编写 | `test-writing.md` | 补充测试、TDD、边界覆盖 |
| 采访模式 | `interview-mode.md` | 大型需求对齐、方案选型、盲区排查 |

## 使用原则

1. **不要直接发送模板原文**——先替换所有 `[占位符]` 为具体内容
2. **按需裁剪**——小型改动可删除部分章节，保留核心约束和验证标准
3. **上下文先行**——优先用 `@` 引用相关文件，再粘贴模板主体
4. **验证闭环**——每个模板都包含"验证"章节，确保 Claude 执行后自我确认

## 快速复制

```bash
# 复制单个模板到剪贴板（macOS）
cat templates/prompts/feature-development.md | pbcopy

# 复制单个模板到剪贴板（Windows）
Get-Content templates\prompts\feature-development.md | Set-Clipboard
```
