/**
 * PreToolUse Hook：阻止编辑受保护的本地配置文件
 *
 * 受保护文件：
 * - .claude/settings.local.json（个人本地设置）
 * - CLAUDE.local.md（个人本地笔记）
 * - .env / .env.*（环境变量/密钥）
 */

const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const filePath = input.tool_input?.file_path || input.tool_input?.path || '';

const protectedPatterns = [
    /\.claude[\/\\]settings\.local\.json$/,
    /CLAUDE\.local\.md$/,
    /\.env(\.|$)/,
];

const matched = protectedPatterns.some(p => p.test(filePath));

if (matched) {
    console.error(`[Hook] 阻止编辑受保护文件：${filePath}`);
    console.error('[Hook] 本地配置文件（settings.local.json、CLAUDE.local.md、.env）应手动维护，禁止 Claude 自动修改。');
    process.exit(2);
}
