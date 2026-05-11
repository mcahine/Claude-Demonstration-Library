# SDD（规范驱动开发）模板

> 详见 `.docs/06-plan-mode-and-sdd.md`。

## 文件说明

| 文件 | 定位 | 填写人 | 何时填写 |
|------|------|--------|----------|
| `spec.md` | 需求规范（WHAT/WHY） | 你主导，Claude 辅助提问 | 项目启动时 |
| `plan.md` | 技术方案（HOW） | Claude 主导，你审核决策 | spec 确认后 |
| `tasks.md` | 执行计划（DO） | Claude 生成，你审核完整性 | plan 确认后 |

## 使用流程

```text
1. 复制模板
2. 编写 spec.md（需求）
3. 让 Claude 基于 spec.md 生成 plan.md
4. 让 Claude 基于 spec.md + plan.md 生成 tasks.md
5. 按 tasks.md 逐步执行，测试先行，严格按编号顺序

> @specs/001-feature/tasks.md
> 执行任务 T001-T006。严格按 TDD 顺序：先写测试（必须失败），再写实现（使测试通过）。
```

