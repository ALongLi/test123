# RuleConfig 组件

> 递归的、树形的规则编辑组件 - 用于配置决策流程中的多层级规则

## 概述

RuleConfig 是从 `src/views/flow/indicator/Detail/RuleConfig.jsx` 复制而来的可复用组件。
它支持 IF/ELSE IF/DEFAULT 分支结构，每个分支可以配置条件和赋值规则。

## 文件结构

```
src/components/RuleConfig/
├── RuleConfig.jsx         # 主组件（递归支持）
├── RuleConfig.scss        # 主组件样式
├── AndOrConfig.jsx        # 条件编排子组件
├── AndOrConfig.scss       # 条件样式
├── AssignConfig.jsx       # 赋值配置子组件
├── AssignConfig.scss      # 赋值样式
├── transform.js           # 数据转换工具
├── index.js               # 导出文件
└── README.md              # 本文件
```

## 核心特性

### 1. 递归嵌套规则
- 支持多层级规则嵌套（通过 type=RULE 时递归调用自身）
- 每层可以有独立的 IF/ELSE IF/DEFAULT 分支

### 2. 分支类型
- **IF**：第一个分支，必须有条件
- **ELSE IF**：后续分支，必须有条件
- **DEFAULT**：最后一个分支，无条件

### 3. 条件编排（AndOrConfig）
- 两层嵌套结构：条件组 + 条件行
- 支持 AND/OR 逻辑组合
- 支持特征、属性、指标的选择
- 支持运算符过滤（根据数据类型）

### 4. 赋值配置（AssignConfig）
- 支持脚本赋值
- 支持决策表赋值
- 决策表支持入参映射和出参选择

### 5. 数据变换
- `formatDomData()`：提交前数据转换
- `formatBackDomData()`：加载时数据转换
- `generateCloneId()`：复制操作辅助
- `subtrfixGraphData()`：条件表达式转换

## 数据结构

单行数据包含以下字段：

```javascript
{
  // 基础信息
  id: "uuid-string",
  name: "rule-name",
  desc: "规则描述",
  collapsed: true,  // 折叠状态

  // 分支类型
  type: "ASSIGN" | "RULE",

  // IF/ELSE IF 分支的条件
  expressionJson: {
    logical: "AND" | "OR",
    conditions: [
      {
        id: "uuid",
        logical: "AND" | "OR",
        alias: "",
        conditions: [
          {
            id: "uuid",
            leftValue: "feature-xxx",
            leftType: "feature" | "attr" | "indicator",
            operator: "=",
            rightValue: "value",
            valueDataType: "string"
          }
        ]
      }
    ]
  },

  // 赋值节点
  assignmentNode: {
    name: "AS_xxx",
    expression: [
      {
        id: "uuid",
        leftValue: "indicator-name",  // 指标名称
        rightType: "script" | "decision_table",
        rightValue: "=condition_value" | {...决策表对象}
      }
    ]
  },

  // 递归嵌套的子规则
  ruleNode: [/* 同样的数据结构 */],

  // 用于 diff 显示
  _diffType: "add" | "delete" | "update"
}
```

## 使用示例

### 基础用法

```jsx
import { RuleConfig } from '@/components/RuleConfig'

function MyComponent() {
  return (
    <RuleConfig
      masterFlowNo="flow_001"
      masterDecisionFlowNo="decision_flow_001"
      operResult={operatorList}      // 运算符列表
      indicatorList={indicators}      // 指标列表
      assignList={assignList}         // 赋值列表
      attrList={attrList}             // 特征/属性列表
      attrResult={attrResult}         // 特征/属性详细信息
      level={1}                       // 嵌套层级
      mode="edit"                     // edit | view | diff
      hilightNodes={[]}               // 高亮的节点名称
      highlightID={{}}                // 条件执行结果
      nodeConditionMap={{}}           // 节点条件映射
      showRuntimeValue={false}        // 是否显示运行时值
    />
  )
}
```

### 与 ProForm 集成

```jsx
import { ProForm } from '@ant-design/pro-form'
import { RuleConfig } from '@/components/RuleConfig'

function MyForm() {
  return (
    <ProForm>
      <ProForm.Item name="ruleNode">
        <RuleConfig
          masterFlowNo="flow_001"
          // 其他 props...
        />
      </ProForm.Item>
    </ProForm>
  )
}
```

## 关键约束

| 约束 | 说明 |
|------|------|
| 最少 1 行 | 列表中至少保留一行 |
| 最多 30 条规则 | 防止列表过于庞大 |
| 默认分支不能下移 | DEFAULT 必须始终在最后 |
| 最后一行不能删除 | 至少保留一行 |

## ProFormList 配置

RuleConfig 使用 ProFormList 来管理规则数据：

```javascript
<ProFormList
  name="ruleNode"
  min={1}                      // 最少1行
  creatorButtonProps={false}   // 关闭默认新增按钮
  copyIconProps={false}        // 关闭默认复制按钮
  deleteIconProps={false}      // 关闭默认删除按钮
  actionGuard={{               // 操作前校验
    beforeRemoveRow: async (index, count) => {
      // 检查是否可以删除
    }
  }}
  creatorRecord={{             // 新增行的默认值
    name: generateid(),
    id: generateid(),
    type: 'ASSIGN',
    // ...
  }}
/>
```

## 与 ValidatorBranch 的关系

RuleConfig 是 ValidatorBranch 未来改进的参考设计：

| 方面 | ValidatorBranch | RuleConfig |
|------|-----------------|-----------|
| 数据管理 | 本地 state | ProFormList |
| 分支类型 | IF/ELSE IF/DEFAULT | IF/ELSE IF/DEFAULT + RULE |
| 条件支持 | 单层 AND | 两层嵌套 AND/OR |
| 递归支持 | 不支持 | 完全支持 |
| 赋值类型 | ENUM/REGEX/CUSTOM | 脚本/决策表 |

## 依赖关系

```
RuleConfig
├── AndOrConfig
│   ├── AttrFeatTreeSelect
│   ├── getAttrFeature()
│   ├── getAttrFeatureV2()
│   └── getOperators()
├── AssignConfig
│   ├── detail()
│   ├── getList()
│   └── ProTable
├── transform.js
│   └── (导出工具函数)
└── ProFormList (来自 @ant-design/pro-form)
```

## 注意事项

1. **层级限制**：建议不超过 3 层嵌套，否则 UI 会变得复杂
2. **性能**：大量数据时，建议使用虚拟列表
3. **表单验证**：AssignConfig 中的赋值条件需要完整填写
4. **决策表集成**：使用决策表时需要配置入参映射

## 扩展与改进

### 可能的改进方向

1. **精简化**：为 ValidatorBranch 场景创建简化版本（只支持单层）
2. **模板化**：预设常用的规则模板
3. **性能优化**：大数据量时的虚拟列表支持
4. **条件预设**：内置常用的条件组合

### 调用链

如果需要定制化改进，主要修改点包括：

- `RuleConfig.jsx`：主组件逻辑
- `AndOrConfig.jsx`：条件编排逻辑
- `AssignConfig.jsx`：赋值逻辑
- `transform.js`：数据转换逻辑

## 更新日志

- **2026-10-26**：从 `src/views/flow/indicator/Detail` 复制到 `src/components/RuleConfig`

## 相关文档

- [原始位置](../../../views/flow/indicator/Detail/)
- [ValidatorBranch 组件](../ValidatorBranch/)
- [EditTableScene 组件](../../views/contract/component/EditTableScene.jsx)
