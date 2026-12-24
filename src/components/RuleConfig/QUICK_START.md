# RuleConfig 组件 - 快速参考

## 文件清单 (9 个文件，总计 ~90KB)

```
src/components/RuleConfig/
├── RuleConfig.jsx              (635 行) - 主组件
├── RuleConfig.scss             (样式)
├── AndOrConfig.jsx             (801 行) - 条件编排子组件
├── AndOrConfig.scss            (样式)
├── AssignConfig.jsx            (522 行) - 赋值配置子组件
├── AssignConfig.scss           (样式)
├── transform.js                (208 行) - 数据转换工具
├── index.js                    (导出接口)
└── README.md                   (详细文档)
```

## 导入使用方式

### 方式 1：从 index.js 导入（推荐）
```jsx
import { RuleConfig } from '@/components/RuleConfig'
```

### 方式 2：直接导入
```jsx
import RuleConfig from '@/components/RuleConfig/RuleConfig'
```

## 核心概念速查

| 组件 | 职责 | 关键方法 |
|------|------|--------|
| **RuleConfig** | 规则树管理、递归支持 | ProFormList action (add/remove/move) |
| **AndOrConfig** | 条件编排 AND/OR | handleSearch、filterOperator |
| **AssignConfig** | 赋值配置（脚本/决策表） | changeTable、changeTableOutput |
| **transform.js** | 数据转换 | formatDomData、formatBackDomData |

## 常见问题速解

**Q：如何使用 ProFormList？**
A：RuleConfig 已经内置了 ProFormList，无需额外配置。直接传入 props 即可。

**Q：如何支持递归嵌套？**
A：在第 541 行，当 type='RULE' 时，RuleConfig 会递归调用自身。

**Q：如何处理数据提交？**
A：使用 `formatDomData()` 进行提交前转换，使用 `formatBackDomData()` 进行加载时转换。

**Q：为什么有那么多的外部依赖？**
A：因为这是决策流程系统的完整方案，涉及特征、属性、指标、决策表等多个领域。

## ValidatorBranch 改进建议

基于 RuleConfig 的设计，ValidatorBranch 可以考虑：

1. **采用 ProFormList** 替代本地 state
2. **支持 type 选择** (ASSIGN 或 RULE)
3. **补充数据转换函数** (formatDomData、formatBackDomData)
4. **添加执行结果可视化** (绿/红边框)

## 依赖关系图

```
RuleConfig
├── ProFormList (@ant-design/pro-form)
├── AndOrConfig
│   ├── AttrFeatTreeSelect (@/components/AttrFeatTreeSelect)
│   ├── getAttrFeatureV2 (@/services/graph/andOrNew)
│   └── 其他工具函数
├── AssignConfig
│   ├── ProTable (@ant-design/pro-table)
│   ├── decision-table 服务
│   └── 其他工具函数
└── transform.js
    └── 纯函数，无外部依赖
```

## 关键代码片段

### 如何获取当前行数据
```javascript
{(f, index, action, count) => {
  const rowData = action.getCurrentRowData()
  // rowData 包含完整的分支数据
}}
```

### 如何更新行数据
```javascript
action.setCurrentRowData({
  collapsed: !collapsed,
  // 其他字段...
})
```

### 如何添加新行
```javascript
action.add?.(
  {
    desc: '',
    name: generateid(),
    type: 'ASSIGN',
    // 其他默认值...
  },
  index + 1  // 插入位置
)
```

### 如何复制行
```javascript
const row = action?.getCurrentRowData()
const cloneData = cloneDeep(row)
generateCloneId(cloneData)  // 递归重新生成所有 ID
action.add?.({ ...cloneData }, index + 1)
```

## 性能提示

- 大规模数据时（>100 行），考虑虚拟列表
- 复制操作使用 `generateCloneId()` 而非简单深拷贝
- AndOrConfig 的左值搜索使用防抖（1000ms）

## 生成时间

- **复制时间**：2026-10-26 11:10:00
- **原始位置**：src/views/flow/indicator/Detail/
- **新位置**：src/components/RuleConfig/
- **文件状态**：✅ 完整、✅ 导入路径已验证、✅ 可直接使用
