# Claude Code 实践示范库

教学演示项目，以 Markdown 文档和零构建前端示例为主。

## 项目结构

- `.docs/` — 文档中心，编号排序（`01-`、`02-`…）
- `examples/music-player/` — 纯前端示例（HTML/CSS/JS），零构建，浏览器直接打开 `index.html` 运行
- `templates/` — SDD 模板与结构化提示模板
- `AGENTS.md` — 项目级 AI Agent 指南（优先阅读）
- `tests/` — 当前仅占位，尚未填充具体测试

## 编码规范

- **Markdown**：标题层级不跳级，代码块标注语言，引用仓库内文件用相对路径
- **前端示例**（`examples/music-player/`）：2 空格缩进，优先英文命名，注释可用中文
- **配置**：`.claude/settings.json` 只放团队共享配置；密钥/Token 放入 `.claude/settings.local.json` 或 `CLAUDE.local.md`，严禁提交 Git
- **通用**：函数保持简短、单一职责

## 工作流

- **修改文档后**：同步更新 `AGENTS.md` 索引表和 `README.md` 相关章节
- **添加新示例**：在 `README.md` 更新索引，在 `.docs/` 补充说明，保持示例独立、减少跨目录依赖
- **测试**：`tests/` 和 `.github/workflows/` 为占位状态，填充前请先确认需求

## 安全与权限

- **禁止**读取 `./.env` 或 `./.env.*`
- **禁止**执行 `curl` 命令
- 本地个人配置（`.claude/settings.local.json`、`CLAUDE.local.md`）必须留在 `.gitignore`

## 常见陷阱

- `examples/music-player/` 无构建步骤，不要引入 npm/webpack；验证方式是在浏览器中直接打开
- 仓库根目录没有 `package.json`，不要假设存在 Node.js 构建流程
- 新增 `.docs/` 文档时，按编号顺序命名，并在 `AGENTS.md` 索引表中注册
