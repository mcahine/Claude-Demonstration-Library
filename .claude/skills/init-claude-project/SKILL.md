---
name: init-claude-project
description: 初始化符合规范的 Claude Code 项目结构
disable-model-invocation: true
---
根据项目规范（参考 .docs/01-project-structure.md），为当前仓库初始化或补全 Claude Code 配置结构。

## 执行步骤

1. **检查根目录基础文件**
   - 若不存在 `CLAUDE.md`，从模板创建（包含：项目简介、构建命令、代码规范、工作流、安全规则）
   - 若已存在，跳过并提示

2. **创建 .claude/ 目录结构**
   - `.claude/settings.json` — 团队共享设置（权限、插件、环境变量）
   - `.claude/settings.local.json` — 个人本地设置（空模板，默认 gitignore）
   - `.claude/CLAUDE.md` — 项目级指令（可选，与根目录 CLAUDE.md 等效）
   - `.claude/rules/` — 模块化规则目录（预留 code-style.md、testing.md、security.md）
   - `.claude/agents/` — 自定义子代理目录（预留 reviewer、debugger）
   - `.claude/skills/` — 自定义技能目录
   - `.claude/hooks/` — Hook 脚本目录

3. **检查 .gitignore**
   确保包含以下忽略规则：
   - `CLAUDE.local.md`
   - `.claude/settings.local.json`
   - `.claude/worktrees/`

4. **检查 AGENTS.md 索引（仅本示范库）**
   - 若当前仓库存在 `AGENTS.md`，确认 `.docs/` 新增文档已在目录结构树和索引表中注册
   - 若未注册，提醒同步更新

5. **输出清单**
   以表格形式列出：文件/目录 | 状态（新建 / 已存在 / 跳过）| 说明

## 安全约束

- **绝不覆盖**已有文件，仅创建缺失项
- 涉及密钥、Token 的字段一律留空或使用 `${ENV_VAR}` 占位符
- 本地配置文件（settings.local.json）自动加入 .gitignore，禁止提交
