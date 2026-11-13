# 使用 merge-revert-check Skill

## 快速开始

### 方式 1: 直接运行（当前推荐 ⭐）

```bash
# 第1步：收集合并数据
./.agents/skills/merge-revert-check/merge-revert-check.sh 39676db2

# 第2步：执行AI分析并更新报告
bash .agents/skills/merge-revert-check/analyze.sh merge-revert-check-report.md
```

**工作流**:

1. ✅ 脚本收集合并数据 → `merge-revert-check-report.md`
2. ✅ 脚本完成数据收集
3. ✅ 执行分析脚本，当前 AI 工具完成分析并更新报告
4. ✅ 输出完整的结构化报告

**报告包含**：

- 🤖 AI 智能分析总结（关键发现、风险等级、测试建议）
- 📊 汇总统计（总新增/删除/净增长）
- 📁 数据收集（所有修改文件详情）

### 方式 2: 仅收集数据（手动分析模式）

如果只需要收集数据，不需要AI分析：

```bash
./.agents/skills/merge-revert-check/merge-revert-check.sh 39676db2
```

然后手动查看 `merge-revert-check-report.md` 中的数据收集部分。

## 何时使用

### 场景 1: 合并后功能消失

```javascript
// 你在 branch A 添加了新功能
export function calculateDiscount(price, rate) {
  return price * (1 - rate);
}

// 但合并后代码不见了，运行时报错：
// ReferenceError: calculateDiscount is not defined
```

**使用此 skill**：

```bash
./.agents/skills/merge-revert-check/merge-revert-check.sh <commit-hash>
bash .agents/skills/merge-revert-check/analyze.sh merge-revert-check-report.md
```

AI 会：

- ✅ 识别丢失的 export 项
- ✅ 标记为"新增导出项"分类
- ✅ 提示需要验证引用

### 场景 2: 大规模改动评估

```bash
./.agents/skills/merge-revert-check/merge-revert-check.sh 39676db2
bash .agents/skills/merge-revert-check/analyze.sh merge-revert-check-report.md
```

AI 会：

- 识别 >200 行改动的文件
- 按风险等级分类（🔴/🟡/🟢）
- 生成测试建议清单

### 场景 3: 新增 API 验证

```bash
./.agents/skills/merge-revert-check/merge-revert-check.sh <commit>
bash .agents/skills/merge-revert-check/analyze.sh merge-revert-check-report.md
```

AI 工具会：

- 抽取新增的 export 声明
- 检查是否在其他文件中被正确导入
- 关联历史 issue（如 isAutoCreatedOptions）

## 输出解释

### 🔴 关键发现 - 新增导出项

```
### 新增导出项（需要验证引用）
- **src/config/bypass.js**
  `export const isAutoCreatedOptions`
  ↳ 关联问题: src/pages/publish/release/index.jsx 中缺失导入
  ↳ 状态: ✅ 已恢复
```

**含义**：新增的 export 声明，需要确认所有依赖文件都已更新导入。

**检查步骤**：

```bash
# 搜索所有导入该符号的地方
grep -r "isAutoCreatedOptions" src/

# 确认是否有缺失的导入
grep -r "from.*bypass" src/
```

### 🔴 关键发现 - 大规模新增功能

```
#### 大规模新增功能（需要功能测试）
- **src/views/Experiment/Details/index.jsx** - 1350 行新增
  实验处理、场景配置、规则批量操作
  风险等级: ⚠️ 中等（新功能需要验证）
```

**含义**：单个文件 >500 行新增，需要功能测试验证。

**检查步骤**：

```bash
# 运行相关模块的单元测试
npm test -- src/views/Experiment

# 手动测试关键流程
# 1. 测试实验新增功能
# 2. 测试场景配置
# 3. 测试规则批量操作
```

### 🟡 需要验证的修改

```
- **src/views/contract/contract-scene/Details/index.jsx** - 315 行新增，73 行删除
  字段映射去重、相似字段检查逻辑 → 需要测试数据一致性
```

**含义**：有大量删除和新增，可能存在逻辑变更。

**检查步骤**：

```bash
# 查看具体的修改
git show <commit> -- src/views/contract/contract-scene/Details/index.jsx | head -100

# 测试相关功能
npm test -- src/views/contract
```

### 🟢 低风险修改

```
- 工具链升级 (Vite/PostCSS → UnoCSS)
- 变量重命名 (featureHi → featureHis)
- 代码格式化
```

**含义**：无逻辑变化，可以放心使用。

## 风险等级定义

- 🟢 **极低/无风险**：格式化、注释、配置调整、导出顺序调整
  - 示例：ab6886bd（仅±14行，全是格式化）
- 🟡 **中风险**：中等规模功能修改(100-500行)、字段映射调整、部分逻辑重构
  - 需要单元测试验证
- 🔴 **高风险**：大型重构(>500行)、核心API变更、多模块引用丢失、关键业务逻辑改动
  - 示例：39676db2（256个文件，+12,838行，包含Experiment/DataProxy重构）
  - 需要全面的单元测试 + 端到端测试 + 代码审查

## 常见问题

### Q: 脚本没有执行权限怎么办?

A: 运行以下命令给脚本加权限

```bash
chmod +x .agents/skills/merge-revert-check/*.sh
```

### Q: 分析结果中"格式化或其他修改"是什么意思?

A: 表示该文件只有空格/缩进/换行符调整，**没有功能逻辑改动**，风险极低。

### Q: 如何查看具体的代码diff?

A: 在报告中找到文件名，使用git命令查看详细改动

```bash
git show <commit> -- <filename>

# 例如
git show 39676db2 -- src/pages/publish/release/index.jsx
```

### Q: 报告显示新增了某个export，但我找不到导入?

A: 使用grep搜索，可能是：

1. 导入确实缺失（需要添加）
2. 导入使用了不同的路径别名
3. 导入在其他分支已合并

```bash
grep -r "isAutoCreatedOptions" src/          # 搜索引用
grep -r "from.*bypass" src/                  # 搜索导入路径
git log --all --grep="isAutoCreatedOptions"  # 搜索历史提交
```

## 与 merge-reference-check 的关系


| Skill                           | 检测对象                  | 使用时机                               |
| ------------------------------- | --------------------- | ---------------------------------- |
| **merge-reference-check**       | import/export 层面的引用丢失 | 当发现 "imported but not defined" 错误时 |
| **merge-revert-check**（本 skill） | 函数/变量被覆盖 + 深度分析       | 当需要全面评估合并质量时                       |


两个工具互补：merge-reference-check 快速定位引用错误，merge-revert-check 提供全面的质量评估。