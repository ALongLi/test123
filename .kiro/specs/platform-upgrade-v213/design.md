# Design Document: Platform Upgrade V2.1.3

## Overview

本设计文档描述策略平台 V2.1.3 版本的前端技术方案，涵盖两个核心功能模块：

1. **属性一致率配置**（R1-R5）：在标准属性管理的编辑/查看页面中新增属性校验配置区域，支持按场景配置校验逻辑，保存时进行校验完整性检查，并自动生成监控指标。
2. **契约管理功能优化**（R6-R10）：将业务契约配置改为子契约平铺管理，契约概览改为只读聚合视图，新增子契约路由条件页面。
3. **前端工程需求**（R10-R11）：路由/菜单配置变更、服务层接口封装。

技术栈：React + Ant Design Pro（ProTable、ProForm、ProFormList）、Redux、React Router v6、SCSS Modules。请求封装使用 `requestNSE`。

### 设计决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 属性校验配置 UI | ProFormList 嵌套在现有 Card 下方 | 复用现有表单结构，保持页面一致性 |
| 子契约列表结构 | 移除 EditTableTree，改用 ProTable 平铺 | 减少层级嵌套，降低误改风险 |
| 契约概览模式 | 移除编辑入口，保留只读查看 | 聚合视图不适合直接编辑 |
| 子契约条件页面 | 新建独立页面组件 | 与子契约管理解耦，职责清晰 |
| 字段同步策略 | 前端调用后端同步 API | 字段关联关系由后端维护，前端仅触发 |

## Architecture

### 整体架构

```mermaid
graph TB
    subgraph 路由层
        R1[cp-manager/attrbute-script/details]
        R2[cp-manager/attrbute-script/detailsView]
        R3[cp-manager/contract-business]
        R4[cp-manager/contract-manage]
        R5[cp-manager/sub-contract-condition]
    end

    subgraph Pages层
        P1[attrbute-script/details page]
        P2[attrbute-script/detailsView page]
        P3[contract-business page]
        P4[contract-manage page]
        P5[sub-contract-condition page]
    end

    subgraph Views层
        V1[AttrbuteScript/DetailsNew - 编辑]
        V2[AttrbuteScript/DetailsViewNew - 查看]
        V3[ContractBusiness/index - 子契约列表]
        V4[ContractManage/index - 契约概览只读]
        V5[SubContractCondition/index - 条件列表]
        V6[SubContractCondition/Details - 条件编辑]
        V7[SubContractCondition/DetailsView - 条件查看]
    end

    subgraph 新增组件
        C1[AttributeValidationConfig - 属性校验配置]
        C2[ValidatorItem - 单个校验器]
        C3[FieldPathSelector - 字段路径选择器]
        C4[JsonImportModal - JSON报文导入弹窗]
        C5[SubContractFieldEditor - 子契约字段编辑器]
    end

    subgraph Services层
        S1[attrbute-script.js - 扩展]
        S2[contract-business.js - 扩展]
        S3[contract-manage.js - 扩展]
        S4[attribute-validation.js - 新增]
        S5[sub-contract-condition.js - 新增]
    end

    R1 --> P1 --> V1
    R2 --> P2 --> V2
    R3 --> P3 --> V3
    R4 --> P4 --> V4
    R5 --> P5 --> V5

    V1 --> C1
    V2 --> C1
    C1 --> C2
    C2 --> C3
    V3 --> C4
    V3 --> C5

    V1 --> S1
    V1 --> S4
    V3 --> S2
    V4 --> S3
    V5 --> S5
    V6 --> S5
end
```

### 数据流

```mermaid
sequenceDiagram
    participant User
    participant EditPage as 标准属性编辑页
    participant ValidationConfig as 属性校验配置组件
    participant API as requestNSE
    participant Backend as 后端服务

    User->>EditPage: 打开编辑页面
    EditPage->>API: getDetail(ruleNo)
    API->>Backend: standardAttribute/detail
    Backend-->>API: 属性详情(含validationConfigs)
    API-->>EditPage: 详情数据
    EditPage->>ValidationConfig: 传入 validationConfigs + scenes

    User->>ValidationConfig: 添加/编辑校验配置
    User->>EditPage: 点击保存
    EditPage->>EditPage: 校验逻辑(检查非上游字段是否配置校验)
    alt 校验不通过
        EditPage-->>User: 提示"场景{名称}需要补充属性校验配置"
    else 校验通过
        EditPage->>API: save(含validationConfigs)
        API->>Backend: standardAttribute/save
        Backend-->>API: 保存成功
        API-->>EditPage: 成功响应
    end
```

## Components and Interfaces

### 文件变更清单

#### 修改的现有文件

| 文件路径 | 变更内容 |
|----------|----------|
| `src/routers/vl/index.jsx` | 更新"业务契约配置"label 为"子契约管理"；新增子契约条件路由 |
| `src/views/cp-manager/AttrbuteScript/DetailsNew/index.jsx` | 替换"属性校验" Tab 的 placeholder 为 AttributeValidationConfig 组件；修改保存逻辑增加校验检查 |
| `src/views/cp-manager/AttrbuteScript/DetailsViewNew/index.jsx` | 新增只读模式的属性校验配置展示 |
| `src/views/cp-manager/ContractBusiness/index.jsx` | 移除树形结构，改为 ProTable 平铺列表；新增 JSON 导入按钮 |
| `src/views/cp-manager/ContractBusiness/Details/index.jsx` | 移除"条件"和"父级契约"字段；字段选择改为输入填写；增加字段自动填充和相似字段提醒逻辑 |
| `src/views/contract/business-contract/index.jsx` | 改为只读模式：操作列仅保留"查看"，移除"编辑"/"复制"；移除"新建"按钮；移除批量上下线操作和行选择 |
| `src/views/contract/component/history.jsx` | 移除"回退"按钮及 `rollback` 函数，清理 `revert` API 引用和未使用的 import |
| `src/views/contract/component/EditTableBus.jsx` | 操作列删除按钮增加 `type !== 'view'` 判断，查看模式下隐藏删除操作 |
| `src/services/cp-manager/attrbute-script.js` | 新增属性校验配置相关 API |
| `src/services/cp-manager/contract-business.js` | 新增 JSON 报文导入、字段查重、字段同步 API |
| `src/services/cp-manager/contract-manage.js` | 新增聚合字段查询 API |

#### 新增文件

| 文件路径 | 说明 |
|----------|------|
| `src/views/cp-manager/Components/AttributeValidationConfig/index.jsx` | 属性校验配置组件（复用 ValidatorInput，编辑/只读模式） |
| `src/views/cp-manager/Components/AttributeValidationConfig/index.scss` | 样式文件 |
| `src/views/cp-manager/Components/JsonImportModal/index.jsx` | JSON 报文导入弹窗 |
| `src/views/cp-manager/SubContractCondition/index.jsx` | 子契约条件列表页 |
| `src/views/cp-manager/SubContractCondition/Details/index.jsx` | 子契约条件编辑页 |
| `src/views/cp-manager/SubContractCondition/DetailsView/index.jsx` | 子契约条件查看页 |
| `src/pages/cp-manager/sub-contract-condition/index.jsx` | 子契约条件列表 page 入口 |
| `src/pages/cp-manager/sub-contract-condition/details.jsx` | 子契约条件编辑 page 入口 |
| `src/pages/cp-manager/sub-contract-condition/detailsView.jsx` | 子契约条件查看 page 入口 |
| `src/services/cp-manager/attribute-validation.js` | 属性校验配置 API 服务 |
| `src/services/cp-manager/sub-contract-condition.js` | 子契约条件 API 服务 |

### 组件接口设计

#### AttributeValidationConfig

属性校验配置组件，复用现有 `ValidatorInput` 组件（`src/views/contract/component/ValidatorInput.jsx`），嵌入标准属性管理的编辑/查看页面的"属性校验" Tab 中。

**设计决策**：不再单独创建 FieldPathSelector 和 ValidatorItem 组件。ValidatorInput 已内置完整的校验器交互（校验器类型下拉选择、参数模板渲染、字段路径 TreeSelect、常量参数输入、添加/删除校验器），直接复用可保持与契约场景页面一致的交互体验。

```jsx
/**
 * 属性校验配置组件 — 封装 ValidatorInput 为受控组件
 * 
 * 内部逻辑：
 * 1. useEffect 调用 queryList({ pageNo: 1, pageSize: 1000 }) 获取 validatorList（校验器定义列表）
 * 2. 将 value 拆分为 validate 和 validatorConfigList 传给 ValidatorInput
 * 3. 将 ValidatorInput 的 onChange 回调合并为受控组件的 onChange
 * 
 * @param {Object} props
 * @param {Object} props.value - 受控值 { validate: Array<{id, configNo}>, validatorConfigList: Array<{configNo, constantParams, expressionParams}> }
 * @param {Function} props.onChange - 值变更回调
 * @param {boolean} props.readOnly - 是否只读模式（传递给 ValidatorInput）
 * @param {string} props.epNo - 当前接入点编码（传递给 ValidatorInput 用于字段路径查询）
 * @param {string} props.validateType - 校验类型 REQUEST/RESPONSE（传递给 ValidatorInput）
 */
function AttributeValidationConfig({ value, onChange, readOnly, epNo, validateType }) {
  // 1. 获取校验器定义列表
  const [validatorList, setValidatorList] = useState([])
  useEffect(() => {
    queryList({ pageNo: 1, pageSize: 1000 }).then(res => {
      if (res.code === '0') setValidatorList(res.body.data)
    })
  }, [])

  // 2. 渲染 ValidatorInput
  return (
    <ValidatorInput
      value={value?.validate || []}
      validatorConfigList={value?.validatorConfigList || []}
      validatorList={validatorList}
      readOnly={readOnly}
      epNo={epNo}
      validateType={validateType}
      onChange={(newValidate, newConfigList) => {
        onChange?.({ validate: newValidate, validatorConfigList: newConfigList })
      }}
    />
  )
}
```

#### JsonImportModal

JSON 报文导入弹窗。

```jsx
/**
 * @param {Object} props
 * @param {boolean} props.visible - 是否显示
 * @param {Function} props.onClose - 关闭回调
 * @param {Function} props.onSuccess - 导入成功回调
 * @param {string} props.configNo - 当前子契约编号
 * @param {string} props.epNo - 当前接入点编码
 */
function JsonImportModal({ visible, onClose, onSuccess, configNo, epNo }) {
  // 文本域输入 JSON 或文件上传
  // 解析校验 + 调用导入 API
}
```

#### SubContractCondition 列表页

```jsx
/**
 * 子契约条件列表页
 * 使用 ProTable 展示条件列表
 * 支持按接入点筛选
 * 操作：查看、编辑、上下线
 * 权限码：sub_contract_condition:view / edit / publish
 */
function SubContractConditionList(props) {
  // ProTable + AuthWrapper
  // rowKey: conditionNo
  // 筛选：epNo
  // 操作列：查看、添加到待验证清单
  // 工具栏：新建、批量删除、批量上下线
}
```

### 保存校验逻辑（R3）

在 `AttrbuteScript/DetailsNew/index.jsx` 的 `submit` 函数中增加校验：

```javascript
const validateAttributeValidation = (values, scenes) => {
  const errors = []
  // 判断当前属性是否为"非上游契约字段、拼接字段或数据合并字段"
  // 如果是，检查每个有脚本配置的场景是否都有对应的校验配置
  const configuredScenes = [
    'default',
    ...(values.scenesGroupConfigures || []).flatMap(s => s.sceneCodes || [])
  ]

  for (const sceneCode of configuredScenes) {
    const hasValidation = (values.validationConfigs || []).some(
      vc => vc.sceneCode === sceneCode || vc.sceneCode === 'default'
    )
    if (!hasValidation) {
      const sceneName = scenes.map[sceneCode] || sceneCode
      errors.push(`场景${sceneName}需要补充属性校验配置`)
    }
  }
  return errors
}
```

暂存（`holdSubmit`）跳过此校验，直接提交 `temporaryTag: true`。

### 子契约字段自动填充与同步逻辑（R6.5-R6.9）

```mermaid
flowchart TD
    A[用户输入字段编码] --> B{同接入点其他子契约是否存在该编码?}
    B -->|是| C[自动填充: 编码/类型/必填/描述/枚举备注/校验规则]
    B -->|否| D{是否存在含义相似的字段?}
    D -->|是| E[展示提醒: 建议复用已有字段]
    D -->|否| F[正常新建]
    E --> G{用户选择}
    G -->|复用| C
    G -->|坚持新建| F

    H[用户修改字段属性] --> I{修改的是哪些属性?}
    I -->|是否必填/校验规则| J[仅当前子契约生效]
    I -->|编码/类型/描述/枚举备注| K[调用同步API, 同步到所有引用子契约]
```

### 契约概览只读聚合（R8）

```mermaid
flowchart LR
    A[契约概览页面] --> B[调用聚合API]
    B --> C[后端聚合所有子契约字段]
    C --> D[相同字段编码去重]
    D --> E[返回去重后的字段列表]
    E --> F[ProTable只读展示]
```

### 路由配置变更

在 `src/routers/vl/index.jsx` 的 `contract-manage` children 中：

```javascript
// 1. 修改现有路由 label
{
  path: 'cp-manager/contract-business',
  label: '子契约管理',  // 从"业务契约配置"改为"子契约管理"
  role: ['risk_contract:view'],
  element: lazyLoad(() => import('@/pages/cp-manager/contract-business')),
},

// 2. 新增子契约条件路由
{
  path: 'cp-manager/sub-contract-condition',
  label: '子契约条件',
  role: ['sub_contract_condition:view'],
  element: lazyLoad(() => import('@/pages/cp-manager/sub-contract-condition')),
},
{
  path: 'cp-manager/sub-contract-condition/detailsView',
  label: '子契约条件-查看',
  role: ['sub_contract_condition:view'],
  hidden: true,
  element: lazyLoad(() => import('@/pages/cp-manager/sub-contract-condition/detailsView')),
},
{
  path: 'cp-manager/sub-contract-condition/details',
  label: '子契约条件-编辑',
  role: ['sub_contract_condition:edit'],
  hidden: true,
  element: lazyLoad(() => import('@/pages/cp-manager/sub-contract-condition/details')),
},
```

### 权限配置

| 权限码 | 说明 | 使用位置 |
|--------|------|----------|
| `standard_attribute:view` | 属性校验配置查看（复用） | AttributeValidationConfig readOnly |
| `standard_attribute:edit` | 属性校验配置编辑（复用） | AttributeValidationConfig 编辑模式 |
| `sub_contract_condition:view` | 子契约条件查看 | 列表页、查看页路由 |
| `sub_contract_condition:edit` | 子契约条件编辑 | 编辑页路由、新建/编辑按钮 |
| `sub_contract_condition:publish` | 子契约条件发布（含上下线） | 上线/下线按钮 |

## Data Models

### 属性校验配置数据结构

```typescript
interface ValidationConfig {
  sceneCode: string           // 场景编码，'default' 表示默认配置
  validators: Validator[]     // 校验器列表
}

interface Validator {
  validatorType: string       // 校验器类型：'CONDITIONAL_REQUIRED' | 'NOT_EMPTY' | 'RANGE' | 'REGEX' 等
  fieldPath?: string          // 字段路径（从属性列表选择）
  params?: Record<string, any> // 校验参数（根据校验器类型不同）
  errorMessage?: string       // 自定义错误提示
}
```

扩展现有 `standardAttribute/save` 接口的请求体：

```typescript
interface StandardAttributeSaveRequest {
  // ... 现有字段
  code?: string
  epNo: string
  attributeCode: string
  attributeName: string
  valueScript: string
  scenesGroupConfigures?: SceneGroupConfig[]
  // 新增字段
  validationConfigs?: ValidationConfig[]  // 属性校验配置列表
}
```

### 子契约数据结构（调整后）

```typescript
interface SubContract {
  configNo: string            // 子契约编号
  epNo: string                // 接入点编码
  name: string                // 子契约名称
  fields: SubContractField[]  // 字段列表（平铺）
  draftEnable: boolean        // 草稿/启用状态
  // 移除: parentConfigNo, condition
}

interface SubContractField {
  fieldCode: string           // 字段编码（输入填写）
  fieldType: string           // 字段类型
  required: boolean           // 是否必填（子契约独立维护）
  description: string         // 字段描述
  enumRemark?: string         // 枚举备注
  validationRule?: string     // 校验规则（子契约独立维护）
}
```

### 子契约路由条件数据结构

```typescript
interface SubContractCondition {
  conditionNo: string         // 条件编号
  epNo: string                // 接入点编码
  subContractNo: string       // 关联的子契约编号
  conditionExpression: string // 条件表达式
  priority: number            // 优先级
  draftEnable: boolean        // 草稿/启用状态
}
```

### 契约概览聚合数据结构

```typescript
interface AggregatedContractField {
  fieldCode: string           // 字段编码（去重后）
  fieldType: string           // 字段类型
  description: string         // 字段描述
  subContractNames: string[]  // 所属子契约名称列表
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: 保存校验正确识别缺失的属性校验配置

*For any* 标准属性配置，若其脚本类型为非上游契约字段、拼接字段或数据合并字段，且存在已配置脚本的场景，则保存校验函数应当对每个缺少属性校验配置的场景返回对应的错误提示，且不遗漏、不误报。

**Validates: Requirements 3.1, 3.2**

### Property 2: 子契约字段自动填充完整性

*For any* 子契约中新增的字段编码，若该编码在同接入点的其他子契约中已存在，则自动填充应当完整复制该字段的编码、类型、是否必填、字段描述、枚举备注和校验规则六项属性，且填充后的值与源字段完全一致。

**Validates: Requirements 6.5**

### Property 3: 子契约本地字段修改隔离性

*For any* 子契约中对"是否必填"或"校验规则"属性的修改，该修改仅影响当前子契约的数据，不会传播到同接入点下引用相同字段编码的其他子契约。

**Validates: Requirements 6.6**

### Property 4: 子契约共享字段修改同步性

*For any* 子契约中对"编码"、"类型"、"字段描述"或"枚举备注"属性的修改，该修改应当同步到同接入点下所有引用该字段的其他子契约，且同步后各子契约中该字段的这四项属性值一致。

**Validates: Requirements 6.7**

### Property 5: JSON 报文解析字段提取正确性

*For any* 合法的 JSON 对象，解析函数应当提取所有叶子节点字段，且对提取结果进行 JSON 重建后，重建的 JSON 结构与原始输入在字段路径和类型上等价。

**Validates: Requirements 7.2**

### Property 6: 契约概览聚合字段去重正确性

*For any* 接入点下的子契约集合，聚合后的字段列表中每个字段编码应当恰好出现一次，且聚合后的字段总数等于所有子契约字段编码的去重计数。

**Validates: Requirements 8.2**

### Property 7: 子契约条件选择器状态过滤正确性

*For any* 接入点下的子契约集合，子契约条件页面的节点选择器应当仅包含草稿启用状态的子契约，且不包含任何已下线或已删除状态的子契约。

**Validates: Requirements 9.4**

## Error Handling

| 场景 | 处理方式 | 用户提示 |
|------|----------|----------|
| 保存时缺少属性校验配置 | 阻止保存，高亮缺失场景 | "场景{场景名称}需要补充属性校验配置" |
| JSON 报文格式无效 | 阻止导入，关闭弹窗前展示错误 | "JSON 格式无效，请检查报文内容" |
| JSON 报文解析字段为空 | 阻止导入 | "未从报文中解析到有效字段" |
| 字段编码与已有字段相似 | 弹窗提醒，用户可选择复用或新建 | "检测到相似字段 {fieldCode}，建议复用已有字段" |
| 子契约条件保存冲突（多条件命中同一请求） | 后端校验返回错误 | 展示后端返回的错误信息 |
| API 请求失败（网络/服务端错误） | 使用 antd message/notification 展示 | 展示 `res.message` 或默认错误文案 |
| 权限不足 | AuthWrapper 隐藏操作按钮 | 按钮不可见或 disabled |
| 暂存时跳过校验 | 允许保存，设置 `temporaryTag: true` | 保存成功，列表页显示"暂存"标签 |

## Testing Strategy

### 测试方法

本项目采用**单元测试 + 属性测试**双轨策略：

- **单元测试**：覆盖具体示例、边界条件、UI 交互
- **属性测试**：覆盖核心业务逻辑的通用正确性属性

### 属性测试（Property-Based Testing）

使用 **fast-check** 作为属性测试库（适配 JavaScript/React 生态）。

每个属性测试配置最少 **100 次迭代**，并通过注释标注对应的设计属性：

```javascript
// Feature: platform-upgrade-v213, Property 1: 保存校验正确识别缺失的属性校验配置
fc.assert(fc.property(
  arbitraryAttributeConfig,
  (config) => { /* ... */ }
), { numRuns: 100 })
```

**属性测试覆盖范围：**

| 属性 | 测试文件 | 验证内容 |
|------|----------|----------|
| Property 1 | `__tests__/validation-check.property.test.js` | 保存校验函数对各种属性配置+场景组合的正确性 |
| Property 2 | `__tests__/field-autofill.property.test.js` | 字段自动填充的完整性 |
| Property 3 | `__tests__/field-isolation.property.test.js` | 本地字段修改的隔离性 |
| Property 4 | `__tests__/field-sync.property.test.js` | 共享字段修改的同步性 |
| Property 5 | `__tests__/json-import.property.test.js` | JSON 解析的字段提取正确性 |
| Property 6 | `__tests__/field-dedup.property.test.js` | 聚合字段去重正确性 |
| Property 7 | `__tests__/condition-selector-filter.property.test.js` | 选择器状态过滤正确性 |

### 单元测试覆盖范围

| 测试类型 | 覆盖内容 |
|----------|----------|
| 组件渲染 | AttributeValidationConfig 编辑/只读模式渲染 |
| UI 交互 | 添加/删除校验配置项、场景选择、字段路径选择 |
| 表单校验 | 暂存跳过校验、保存触发校验 |
| 路由配置 | 新增路由正确注册、label 更新 |
| 权限控制 | AuthWrapper 正确包裹操作按钮 |
| 错误处理 | 无效 JSON 导入、API 错误响应 |
| 边界条件 | 空场景列表、空校验配置、重复字段编码 |
