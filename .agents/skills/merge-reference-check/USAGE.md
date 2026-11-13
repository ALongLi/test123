# 使用 merge-reference-check Skill

## 什么时候使用

这个 skill 提供两种独立的检测方式：

### 方式 1: 离线检测指定合并提交 ⭐ 推荐

- 检测已完成的合并提交中的引用问题
- 无需处于合并状态
- 支持快速排查历史合并问题

### 方式 2: 当前合并状态检测

- 在合并过程中检测问题
- 可与 pre-merge-commit hook 配合使用

## 快速开始

### 检测指定合并提交（离线模式）

```bash
# 检查某个合并提交
./.agents/skills/merge-reference-check/merge-check.sh 39676db2

# 使用完整哈希
./.agents/skills/merge-reference-check/merge-check.sh 39676db248c55dc725ea49e288e325203a3ea243

# 查看帮助信息
./.agents/skills/merge-reference-check/merge-check.sh -h
```

**优势**：

- ✅ 快速检测历史合并提交
- ✅ 无需处于合并状态
- ✅ 可用于代码审查
- ✅ 已验证的实例：39676db2 isAutoCreatedOptions 问题

