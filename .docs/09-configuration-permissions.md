# 配置权限

默认情况下，Claude Code 对可能修改系统的操作请求权限。这很安全但频繁打断你。

## 权限允许列表

```text
{
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(npm run test *)",
      "Bash(git commit *)",
      "Bash(git push *)"
    ],
    "ask": [
      "Bash(git push --force *)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)",
      "Bash(curl *)",
      "Bash(rm -rf *)"
    ]
  }
}
```

## 规则评估顺序

当 Claude 发起工具请求时，权限系统按以下顺序评估规则：

![权限评估流程](./assets/permissions-flow.png)

**优先级**：`deny` 优先 → 然后 `ask` → 然后 `allow` → 首次匹配生效。

- 若匹配 **deny**，直接阻止操作
- 若匹配 **ask**，暂停并提示用户确认
- 若匹配 **allow**，自动允许执行
- 若均未匹配，默认提示用户（与 ask 行为一致）

## 沙箱隔离

沙箱提供 OS 级别的文件系统和网络隔离：

```text
/sandbox
```

沙箱定义的是边界，而非绕过所有检查。启用沙箱后 Claude 可以更自由地工作。

**Boris Pro Tip B6**：Boris 使用 `/permissions` 预批准安全的常用命令（如 lint、test、git 操作），而不是用 `--dangerously-skip-permissions` 跳过所有权限。他的原则是：**预批准而非跳过权限**——前者是有意识的安全决策，后者是关闭安全门。

## 权限模式

| 模式              | 说明                 | 切换方式                                                     |
| ----------------- | -------------------- | ------------------------------------------------------------ |
| default           | 标准权限检查         | 默认                                                         |
| acceptEdits       | 自动接受文件编辑     | Shift+Tab                                                    |
| plan              | 只读模式             | Shift+Tab / --permission-mode plan                           |
| dontAsk           | 自动拒绝未允许的工具 | CLI 参数                                                     |
| bypassPermissions | 跳过所有检查         | --dangerously-skip-permissions（强烈建议仅在沙箱/隔离环境中使用） |
