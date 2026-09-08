---

## name: merge-reference-check

description: 检测 Git 合并时被静默回退的导出/导入引用。当发现合并后导出丢失或导入无法解决时使用。

# Git 合并引用完整性检查

**支持两种独立检测模式**：

- ✅ 离线检测指定合并提交（推荐）
- ✅ 当前合并状态检测

## 检测脚本命令

```bash
# 离线检测指定合并提交（最常用）
./.agents/skills/merge-reference-check/merge-check.sh 39676db2

# 检测当前合并状态（合并过程中）
./.agents/skills/merge-reference-check/merge-check.sh

# 查看帮助
./.agents/skills/merge-reference-check/merge-check.sh -h
```

## 检测脚本特性

**模式 1: 离线检测**

- 直接指定合并提交哈希
- 无需处于 git 合并状态
- 可检测已完成的合并提交
- 输出详细的问题报告

**模式 2: 当前合并检测**

- 在 `git merge` 后运行
- 检测当前合并状态
- 可与 pre-merge-commit hook 配合

## 问题描述

Git 在自动合并时有时会无声地丢失一个引用（导出、导入、函数定义），即使这个引用在两个分支和 merge base 中都存在。Git 不会将其标记为冲突，导致问题在代码审查中容易被忽视。

### 常见场景

```
merge base:   export const isAutoCreatedOptions = [...]
branch A:     export const isAutoCreatedOptions = [...]; export const newOption = [...]
branch B:     export const isAutoCreatedOptions = [...]
merged:       export const newOption = [...]  ← isAutoCreatedOptions 被丢失了！
```

## 检测机制

### 问题类型 1: 导出被无声丢失 (Export Revert)

- **症状**：某个导出在 merge base + 两个分支都存在，但在合并结果中消失
- **后果**：依赖该导出的导入会在运行时失败
- **检测**：比对各版本中导出标识符的出现情况

### 问题类型 2: 导入缺少导出源 (Import-Export Mismatch)

- **症状**：导入语句尝试导入的标识符在源文件中已经消失
- **后果**：module not found 或 undefined reference 错误
- **检测**：验证导入语句能否指向有效的导出

### 问题类型 3: 导入被无声回退但代码仍使用 (Silent Import Revert)

- **症状**：某个导入在 OURS 中存在，在 THEIRS 中不存在，合并后被丢失，但代码仍然使用该变量
- **场景**：常见于分支A新增功能使用新的导入，分支B较旧没有该导入，合并时选择了B的版本
- **后果**：`ReferenceError: XX is not defined` 运行时错误
- **检测**：在同一文件中对比OURS和MERGED的导入列表，检查被移除的导入是否在代码中被使用

## 输出文档说明

### 检测报告格式

脚本执行后会输出详细的检测报告，包括以下部分：

#### 1. 合并信息部分

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Git Merge Reference Integrity Analyzer
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

模式: 离线检测指定合并提交

Merge Information:
  Merge Commit: 39676db
  OURS:         f2a161d
  THEIRS:       ebf4264
  Merge Base:   434c4a3
```

显示合并相关的四个关键哈希：

- **Merge Commit**: 要检测的合并提交
- **OURS**: 合并时的目标分支 (HEAD)
- **THEIRS**: 被合并的分支
- **Merge Base**: 三路合并的基准版本

#### 2. 合并结构检查

```
Step 1: Checking merge structure
✓ This is a valid merge commit
```

验证是否为有效的合并提交（必须有2个父节点）。

#### 3. 修改文件分析

```
Step 2: Analyzing modified files
Modified JavaScript/TypeScript files:
  • src/pages/publish/release/index.jsx
  • src/config/bypass.js
  • src/views/contract/contract-scene/DetailsView/index.jsx
  • ...
```

列出在合并中被修改的所有JavaScript/TypeScript文件。

#### 4. 引用检测结果

```
Step 3: Analyzing references
✗ src/config/bypass.js: export 'isAutoCreatedOptions' was lost
    Base: 2, Ours: 2, Theirs: 2, Current: 0

✗ src/pages/publish/release/index.jsx: import 'isAutoCreatedOptions' removed but still used
    Usage count: 1 (actual references, excluding method calls)
```

显示检测到的具体问题，包括：

- 文件路径
- 问题类型（导出丢失、导入被移除等）
- 各版本中的出现次数
- 使用次数统计

#### 5. 问题汇总和建议

```
Step 4: Summary
⚠ Found 2 potential issue(s)

Issues:
  • src/pages/publish/release/index.jsx: import 'isAutoCreatedOptions' was removed but still used (1 times)
  • ...

Recommended actions:
  1. Review the affected files
  2. Compare versions to understand the issue
  3. Decide on the correct resolution
  4. If in merge state: fix and commit
  5. If analyzing past commit: create a new fix commit
```

总结找到的所有问题并提供建议的修复步骤。

### 输出示例

**无问题的输出**：

```
Reference integrity check passed (12 files checked)
✓ No reference integrity issues detected!

Files checked: 12
```

**检测到问题的输出**：

```
Found 2 reference integrity issues (checked 156 files)

Issues:
  • src/pages/publish/release/index.jsx: import 'isAutoCreatedOptions' was removed but still used (1 times)

Recommended actions:
  1. Review the affected files
  2. Compare versions to understand the issue
  3. Decide on the correct resolution
  4. If in merge state: fix and commit
  5. If analyzing past commit: create a new fix commit
```

### 退出码说明

- **0**: 检测完成，未发现问题
- **1**: 检测完成，发现引用完整性问题
- **其他**: 脚本执行错误（如合并提交不存在）

