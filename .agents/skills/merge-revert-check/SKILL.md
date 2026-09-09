---
name: merge-revert-check
description: 智能合并分析 - 收集 Git 合并数据，AI 进行结构化分析（关键发现、风险等级、测试建议）。识别大规模修改、导出变更、高风险模块。
allowed-tools:
  - Bash(./.agents/skills/merge-revert-check/merge-revert-check.sh *)
  - Bash(./.agents/skills/merge-revert-check/analyze.sh *)
  - Read(merge-revert-check-report.md)
  - Edit(merge-revert-check-report.md)
---

# Git 合并代码智能分析工具

**重要**：此 Skill 的工作流包含两个阶段：
1. **脚本执行阶段**（自动）- 收集原始数据
2. **AI 分析阶段**（由当前 AI 工具自动执行） - 生成结构化分析

## 工作流程

1. **数据收集** → 脚本运行 `.sh`，生成 `merge-revert-check-report.md`（原始数据）
2. **AI 分析** → 当前 AI 工具自动读取数据文件，进行智能分析（这是 Skill 的关键责任）
3. **写入报告** → AI 将分析结果写入 `merge-revert-check-report.md` 的 `## 🤖 AI 智能分析总结` 部分
4. **完成** → 用户获得完整的报告文件（AI 分析 + 汇总统计 + 原始数据）

## 快速开始

```bash
/merge-revert-check 39676db2
```

**工作过程**：
1. 脚本自动收集合并数据，生成初始报告
2. **AI 自动分析**（Skill 的职责）
3. AI 将分析结果写入 `merge-revert-check-report.md` 文件
4. 返回用户包含完整分析的报告

**生成结果**：
- `merge-revert-check-report.md` - 完整报告（按以下顺序排列）
  - 🤖 AI 智能分析总结（**AI 自动生成** ← Skill 的核心职责）
  - 📊 汇总统计（脚本自动生成）
  - 数据收集（脚本自动生成所有修改文件详情）

## AI 分析要点

### 🔄 AI 自动执行流程（Skill 阶段）

**第一步**：脚本执行完成后，AI 自动读取 `merge-revert-check-report.md` 文件

**第二步**：根据原始数据进行多维度分析（见下文）

**第三步**：使用 Edit 工具将分析结果写回文件，替换 `## 🤖 AI 智能分析总结` 部分
- 保留原始数据不变
- 仅更新分析总结部分
- 确保报告格式完整

### 输入数据结构

脚本生成的 `merge-revert-check-report.md` 包含：
- 合并元信息（OURS/THEIRS/时间）
- 每个文件的修改统计 (+/-行数)
- 新增/删除的函数、变量、export 列表
- 汇总统计 (总新增/删除/净增长)
- 大型文件标记 (>200行改动)

### 分析维度

AI 应在读取数据后进行以下分析：

#### 🔴 关键发现（需要重点关注）

分类标准：
- **新增导出项** - export 声明被新增，可能是 missing import 的来源
  - 检查是否在其他文件中被正确导入
  - 关联历史 issue（如 isAutoCreatedOptions）

- **大规模新增功能** - 单个文件 >500 行新增
  - 标记涉及的模块（experiment/api-platform/contract 等）
  - 提示需要功能测试

- **删除的导出项** - export 被移除
  - 标记可能的引用断裂
  - 检查替代方案

#### 🟡 需要验证的修改

标记需要重点测试的情况：
- 复杂业务逻辑的大量修改（>300 行）
- 核心模块改动（services/publish/workflow）
- 数据结构/字段映射变更
- 路由/流程处理逻辑变更

#### 🟢 低风险修改

识别可以快速跳过的改动：
- 格式化/风格调整（无逻辑变化）
- 配置文件更新（工具链升级）
- 变量重命名（符号重构）
- 注释变更

#### ⚠️ 关键问题排查清单

根据分析结果生成：
- ✅ **已解决** - 在本次合并中修复的已知问题
- 📋 **需要测试** - 应该执行测试的模块
- 🔗 **需要验证** - 需要确认的引用/对接

---

### 📝 输出格式要求

**重要**：AI 分析完成后，必须使用 Edit 工具**将分析结果写入报告文件**

操作步骤：
1. 读取 `merge-revert-check-report.md` 文件
2. 生成完整的分析内容（见下面的格式示例）
3. 使用 Edit 工具，将新的分析内容替换原文件中的：
   ```markdown
   ## 🤖 AI 智能分析总结

   *数据已收集，正在进行 AI 分析...*
   ```

4. 确保文件包含：
   - 原始的"## 数据收集"部分（保持不变）
   - 原始的"## 📊 汇总统计"部分（保持不变）
   - **新的**"## 🤖 AI 智能分析总结"部分（AI 生成）

```markdown
## 🤖 AI 智能分析总结

### 🔴 关键发现

#### 新增导出项（需要验证引用）
- **src/config/bypass.js**
  `export const isAutoCreatedOptions` 
  ↳ 关联问题: src/pages/publish/release/index.jsx 中缺失导入
  ↳ 状态: ✅ 已恢复

#### 大规模新增功能（需要功能测试）
- **src/views/Experiment/Details/index.jsx** - 1350 行新增
  实验处理、场景配置、规则批量操作
  风险等级: ⚠️ 中等（新功能需要验证）

- **src/pages/api-platform/tag-library/index.jsx** - 554 行新增
  标签管理、树形操作、分层搜索
  风险等级: ⚠️ 中等

### 🟡 需要验证的修改

- **src/views/contract/contract-scene/Details/index.jsx** - 315 行新增，73 行删除
  字段映射去重、相似字段检查逻辑 → 需要测试数据一致性

- **src/services/dataproxy/index.js** - 新增缓存、熔断、限流 API
  需要验证后端接口对接情况

### 🟢 低风险修改

- 工具链升级 (Vite/PostCSS → UnoCSS)
- 变量重命名 (featureHi → featureHis)
- 代码格式化

### ⚠️ 关键检查清单

已解决:
✅ isAutoCreatedOptions 导入问题

需要测试:
📋 实验平台 1350 行新增功能
📋 API 平台标签管理树形操作  
📋 SubContractCondition 流程处理
📋 DataProxy 新增 API 后端对接

建议行动:
🔧 运行单元测试（experiment/api-platform 模块）
🔧 测试发布流程完整链路
🔧 验证 DataProxy 服务 API 可用性
```

## 技术细节

- 分析 `.js`, `.ts`, `.jsx`, `.tsx` 文件
- 无需代码 diff 输出，只需分析要点
- 按风险等级和影响范围分类
- 生成可操作的测试建议

---

## ⚠️ 重要：两阶段工作流（工具无关）

### 工作流设计

此 Skill 是一个**两阶段、工具无关的设计**：

| 阶段 | 职责 | 实现方式 |
|------|------|--------|
| **第1阶段** | 数据收集 | `merge-revert-check.sh <commit>` |
| **第2阶段** | AI 分析 | 任何支持 Read/Edit 的工具（Claude/Cursor/其他AI）|

### 执行流程

```
用户执行: /merge-revert-check <commit>
         ↓
    运行 merge-revert-check.sh
         ↓
    生成 merge-revert-check-report.md（原始数据）
         ↓
    脚本完成，等待 AI 分析
         ↓
    当前 AI 工具检测到报告，自动执行分析
         ↓
    AI 工具读取报告 → 分析 → 更新报告
         ↓
    返回完整的分析报告
```

### 关键设计原则

1. **工具无关**：skill 本身不依赖特定 AI 工具
2. **脚本驱动**：第1阶段（数据收集）由脚本自动完成
3. **工具协作**：第2阶段（分析）由任何支持Read/Edit的工具完成
4. **自动流转**：脚本完成后自动尝试触发分析阶段

### 实现细节

脚本在完成数据收集后：
1. 输出成功消息和报告位置
2. 等待当前 AI 工具（Claude/Cursor/其他）接管分析阶段
3. AI 工具应该自动：
   - 检测 `merge-revert-check-report.md` 存在
   - 读取报告中的原始数据
   - 执行多维度分析
   - 使用 Edit 工具更新 AI 分析总结部分

这样设计的好处：
- ✅ 任何支持 Read/Edit 的 AI 工具都能支持该工作流
- ✅ 脚本和 AI 分析完全解耦
- ✅ 易于在不同工具间迁移