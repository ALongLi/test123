# Implementation Plan: Platform Upgrade V2.1.3

## Overview

本实现计划将策略平台 V2.1.3 的设计方案拆解为可增量执行的编码任务。整体按照"服务层 → 共享组件 → 页面改造 → 新增页面 → 路由配置 → 集成联调"的顺序推进，确保每一步都有可验证的产出。技术栈为 React + Ant Design Pro（ProTable、ProForm、ProFormList）、Redux、React Router v6，请求封装使用 `requestNSE`。

## Tasks

- [ ] 1. 服务层接口封装
  - [ ] 1.1 新增 `src/services/cp-manager/attribute-validation.js` 属性校验配置服务
    - 创建文件，使用 `requestNSE` 封装以下 API：
      - `queryValidationConfigs(param)` — 查询属性校验配置列表
      - `saveValidationConfigs(param)` — 保存属性校验配置
      - `deleteValidationConfig(param)` — 删除属性校验配置
      - `queryMonitorMetrics(param)` — 查询属性校验监控指标
    - 遵循现有服务层模式：`async function` 导出、统一请求参数结构（url、method、param、showMsg）、`code === '0'` 响应判断
    - _Requirements: 11.1, 11.3_

  - [ ] 1.2 新增 `src/services/cp-manager/sub-contract-condition.js` 子契约条件服务
    - 创建文件，使用 `requestNSE` 封装以下 API：
      - `queryPageList(param)` — 条件列表分页查询（返回 `{ data, success, total }` 格式）
      - `getDetail(param)` — 条件详情查询
      - `save(param)` — 保存条件
      - `deleteById(param)` — 删除条件
      - `applyEnable(param)` — 上下线操作
      - `querySubContractOptions(param)` — 查询可选子契约列表（仅草稿启用状态）
    - _Requirements: 11.2, 11.3_

  - [ ] 1.3 扩展 `src/services/cp-manager/contract-business.js` 新增子契约相关 API
    - 新增以下接口函数：
      - `importJsonFields(param)` — JSON 报文导入字段
      - `checkDuplicateField(param)` — 字段编码查重（同接入点跨子契约）
      - `syncFieldToContracts(param)` — 字段属性同步到其他子契约
      - `querySimilarFields(param)` — 查询相似字段
    - _Requirements: 11.1, 11.3_

  - [ ] 1.4 扩展 `src/services/cp-manager/contract-manage.js` 新增聚合查询 API
    - 新增 `queryAggregatedFields(param)` — 查询接入点下所有子契约字段的去重聚合列表
    - _Requirements: 11.1, 11.3_

  - [ ] 1.5 扩展 `src/services/cp-manager/attrbute-script.js` 新增属性校验相关 API
    - 新增 `querySceneValidationStatus(param)` — 查询场景下属性校验配置状态（用于存量属性标识）
    - _Requirements: 11.1, 5.1, 5.2_

- [ ] 2. Checkpoint — 确认服务层接口封装完成
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. 属性校验配置组件开发（复用 ValidatorInput 模式）
  - [x] 3.1 创建 `AttributeValidationConfig` 属性校验配置主组件
    - 新建 `src/views/cp-manager/Components/AttributeValidationConfig/index.jsx`
    - 新建 `src/views/cp-manager/Components/AttributeValidationConfig/index.scss`
    - **参考 `src/views/contract/component/EditTableScene.jsx` 中 ValidatorInput 的集成方式**：
      - 直接复用现有 `ValidatorInput` 组件（`src/views/contract/component/ValidatorInput.jsx`）渲染校验器卡片列表（校验器下拉选择、参数模板渲染、条件字段 TreeSelect、常量参数输入、添加/删除校验器）
      - 复用现有 `validator-configuration` 服务（`src/services/business-contract/validator-configuration.js`）的 `queryList` API 获取可用校验器定义列表（与 EditTableScene 中 `useEffect` 调用 `queryList` 的方式一致）
    - 组件结构：
      - 接收 `value` / `onChange` 作为受控组件（可嵌入 ProForm 的 FormItem）
      - `value` 数据结构：`{ validate: Array<{ id, configNo }>, validatorConfigList: Array<{ configNo, constantParams: string[], expressionParams: string[] }> }`
      - 内部调用 `queryList({ pageNo: 1, pageSize: 1000 })` 获取 `validatorList`（校验器定义列表），传给 ValidatorInput
      - 将 ValidatorInput 的 `onChange(newValidate, newConfigList)` 回调转换为受控组件的 `onChange({ validate: newValidate, validatorConfigList: newConfigList })`
    - 支持 readOnly 模式（传递给 ValidatorInput 的 `readOnly` prop）
    - Props: `{ value, onChange, readOnly, epNo, validateType }`
    - 不再需要单独的 FieldPathSelector 和 ValidatorItem 组件 — ValidatorInput 已内置字段路径 TreeSelect（SmartTreeSelect）和校验器参数模板渲染
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1_

  - [x] 3.2 集成 AttributeValidationConfig 到 DetailsNew 的"属性校验" Tab
    - 修改 `src/views/cp-manager/AttrbuteScript/DetailsNew/index.jsx`
    - 替换 default 脚本 Collapse 内 Tabs 中"属性校验" tab 的 placeholder `<Input>` 为 `AttributeValidationConfig` 组件
    - FormItem name 保持 `validationConfigs`，传入 `readOnly={false}`, `epNo={当前epNo}`, `validateType="REQUEST"`
    - 同样在场景脚本的 ProFormList 中每个场景 Collapse 内增加"属性校验" Tab，嵌入 AttributeValidationConfig（限定当前场景）
    - _Requirements: 1.1, 1.2_

  - [x] 3.3 集成属性校验配置到 DetailsViewNew 查看页
    - 修改 `src/views/cp-manager/AttrbuteScript/DetailsViewNew/index.jsx`
    - 在对应位置嵌入 `AttributeValidationConfig` 组件（readOnly=true 模式）
    - _Requirements: 1.2_

  - [ ]* 3.4 编写 AttributeValidationConfig 组件单元测试
    - 测试编辑模式渲染：ValidatorInput 校验器添加/删除
    - 测试只读模式渲染：ValidatorInput readOnly=true
    - 测试空数据场景
    - _Requirements: 1.1, 1.2_

- [ ] 4. 属性校验保存逻辑与工具函数
  - [ ] 4.1 实现保存校验函数 `validateAttributeValidation`
    - 在 `src/views/cp-manager/AttrbuteScript/DetailsNew/` 目录下创建 `utils.js`（或在现有工具文件中添加）
    - 实现逻辑：判断属性脚本类型是否为非上游契约字段/拼接字段/数据合并字段；遍历已配置脚本的场景，检查每个场景是否有对应的校验配置（含 default 兜底）；返回缺失场景的错误提示数组
    - _Requirements: 3.1, 3.2_

  - [ ]* 4.2 编写保存校验函数属性测试 — Property 1
    - **Property 1: 保存校验正确识别缺失的属性校验配置**
    - 使用 fast-check 生成任意属性配置（含不同脚本类型、场景组合、校验配置组合）
    - 验证：对每个缺少校验配置的场景返回对应错误提示，不遗漏、不误报
    - **Validates: Requirements 3.1, 3.2**

  - [ ] 4.3 集成保存校验到 `AttrbuteScript/DetailsNew/index.jsx`
    - 修改 `submit` 函数：在现有校验逻辑后调用 `validateAttributeValidation`，校验不通过时阻止保存并展示提示
    - 修改 `holdSubmit`（暂存）函数：跳过属性校验检查，设置 `temporaryTag: true`
    - 在属性脚本配置 Card 下方新增"属性校验配置" Card，嵌入 `AttributeValidationConfig` 组件（编辑模式）
    - 传入 `scenes`、`attributeList`、`epNo`、`form` 等 props
    - _Requirements: 1.1, 3.1, 3.2, 3.3_

  - [ ] 4.4 集成属性校验配置到 `AttrbuteScript/DetailsViewNew/index.jsx`
    - 在查看页面中新增"属性校验配置"只读展示区域
    - 嵌入 `AttributeValidationConfig` 组件（readOnly 模式）
    - _Requirements: 1.2_

- [ ] 5. Checkpoint — 确认属性校验配置功能完成
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. 子契约管理页面改造（ContractBusiness）
  - [x] 6.1 实现子契约字段自动填充与相似字段检测工具函数
    - 在 `src/views/contract/component/EditTableScene.jsx` 文件中入参配置，出参配置，字段名称下拉框改为输入框
    - 实现 输入框输入后，防抖调用后端接口 `/bizContract/queryFieldListBySameLevel`，后端接口返回数据了，则填充数据，否则不填充数据
    ![alt text](img_v3_0211h_56a491d2-b53f-4b0b-a9af-5cb2449761bg.jpg) 接口参数如图
    如果是一级节点，name 和 path 相同，二级节点，path 等于 parentName.name 例如 eventBody.user
    - 如果后端没返回数据，则标记此行数据是新增
   
    - _Requirements: 6.5, 6.6, 6.7, 6.8, 6.9_

  - [ ]* 6.2 编写字段自动填充属性测试 — Property 2
    - **Property 2: 子契约字段自动填充完整性**
    - 使用 fast-check 生成任意字段编码和已有字段集合
    - 验证：当字段编码匹配时，自动填充的六项属性（编码、类型、是否必填、字段描述、枚举备注、校验规则）与源字段完全一致
    - **Validates: Requirements 6.5**

  - [ ]* 6.3 编写字段修改隔离性属性测试 — Property 3
    - **Property 3: 子契约本地字段修改隔离性**
    - 使用 fast-check 生成任意字段修改操作
    - 验证：对"是否必填"或"校验规则"的修改仅影响当前子契约数据
    - **Validates: Requirements 6.6**

  - [ ]* 6.4 编写字段修改同步性属性测试 — Property 4
    - **Property 4: 子契约共享字段修改同步性**
    - 使用 fast-check 生成任意字段属性修改
    - 验证：对"编码"、"类型"、"字段描述"或"枚举备注"的修改同步到所有引用该字段的子契约
    - **Validates: Requirements 6.7**

  - [ ] 6.5 改造 `ContractBusiness/index.jsx` — 列表页从树形改为平铺
    - 移除 EditTableTree 组件引用，改用 ProTable 平铺列表展示子契约
    - 配置 ProTable columns：子契约编号、名称、接入点、字段数量、状态、操作列
    - 操作列：查看、编辑、删除、上下线（使用 AuthWrapper 包裹权限控制）
    - 工具栏：新建按钮、JSON 报文导入按钮
    - _Requirements: 6.1, 6.2_

  - [ ] 6.6 改造 `ContractBusiness/Details/index.jsx` — 编辑页字段调整
    - 移除"条件"和"父级契约"配置项
    - 将子契约字段的选择方式从下拉选择改为输入填写
    - 集成字段自动填充逻辑：输入字段编码后调用 `checkDuplicateField` API，匹配时自动填充
    - 集成相似字段提醒：调用 `querySimilarFields` API，展示提醒弹窗供用户选择复用或新建
    - 集成字段同步逻辑：修改共享属性时调用 `syncFieldToContracts` API
    - _Requirements: 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9_

- [ ] 7. JSON 报文导入功能
  - [ ] 7.1 创建 `JsonImportModal` 组件
    - 新建 `src/views/cp-manager/Components/JsonImportModal/index.jsx`
    - 实现 Modal 弹窗：文本域输入 JSON 或文件上传
    - 实现前端 JSON 解析校验：格式无效时展示错误提示并阻止导入；解析字段为空时提示"未从报文中解析到有效字段"
    - 解析成功后调用 `importJsonFields` API 导入字段
    - Props: `{ visible, onClose, onSuccess, configNo, epNo }`
    - _Requirements: 7.1, 7.2, 7.3_

  - [ ]* 7.2 编写 JSON 报文解析属性测试 — Property 5
    - **Property 5: JSON 报文解析字段提取正确性**
    - 使用 fast-check 生成任意合法 JSON 对象
    - 验证：解析函数提取所有叶子节点字段，对提取结果进行 JSON 重建后，重建的 JSON 结构与原始输入在字段路径和类型上等价
    - **Validates: Requirements 7.2**

  - [ ] 7.3 集成 JsonImportModal 到 ContractBusiness 列表页
    - 在 `ContractBusiness/index.jsx` 工具栏添加"JSON 报文导入"按钮
    - 点击按钮打开 JsonImportModal，导入成功后刷新列表
    - _Requirements: 7.1_

- [ ] 8. Checkpoint — 确认子契约管理改造完成
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. 契约概览只读改造（business-contract）
  - [x] 9.1 改造 `src/views/contract/business-contract/index.jsx` — 改为只读模式
    - 操作列：仅保留"查看"链接，移除"编辑"和"复制"链接
    - 搜索栏：移除"新建"按钮
    - 工具栏：移除"批量申请上线"和"批量申请下线"按钮
    - 移除 rowSelection（行选择）配置，不再需要批量操作
    - 移除 `handleBatchONOFF` 等上下线相关函数
    - 移除 `online`、`offline` 的 import 引用
    - _Requirements: 8.1, 8.2_

  - [x] 9.2 改造契约概览查看页 — 移除删除和回退操作
    - 改造 `src/views/contract/component/history.jsx`：移除"回退"按钮、`rollback` 函数、`revert` API 引用、`ExclamationCircleOutlined` 图标引用及相关未使用的 import（`message`、`confirm`）
    - 改造 `src/views/contract/component/EditTableBus.jsx`：在操作列的删除按钮条件中增加 `type !== 'view'` 判断，确保查看模式下不显示删除操作
    - _Requirements: 8.1, 8.2_

  - [ ]* 9.3 编写契约概览聚合字段去重属性测试 — Property 6
    - **Property 6: 契约概览聚合字段去重正确性**
    - 使用 fast-check 生成任意子契约字段集合
    - 验证：聚合后每个字段编码恰好出现一次，聚合后字段总数等于所有子契约字段编码的去重计数
    - **Validates: Requirements 8.2**

- [x] 10. 子契约条件页面开发（SubContractCondition）
  - [x] 10.1 创建子契约条件 page 入口文件
    - 新建 `src/pages/cp-manager/sub-contract-condition/index.jsx` — 列表页入口，引用 SubContractCondition 视图组件
    - 新建 `src/pages/cp-manager/sub-contract-condition/details.jsx` — 编辑页入口
    - 新建 `src/pages/cp-manager/sub-contract-condition/detailsView.jsx` — 查看页入口
    - 遵循现有 pages 层模式（简单包装 views 组件）
    - _Requirements: 9.1, 10.2_

  - [x] 10.2 创建 `SubContractCondition/index.jsx` 条件列表页
    - 新建 `src/views/cp-manager/SubContractCondition/index.jsx`
    - 使用 ProTable 展示条件列表，columns：条件编号、接入点、关联子契约、条件表达式、优先级、状态、操作
    - 筛选：按接入点（epNo）筛选
    - 操作列：查看、编辑（AuthWrapper 包裹，权限码 `sub_contract_condition:view` / `edit`）
    - 工具栏：新建、批量删除、批量上下线（权限码 `sub_contract_condition:publish`）
    - _Requirements: 9.1, 9.3_

  - [x] 10.3 创建 `SubContractCondition/Details/index.jsx` 条件编辑页
    - 新建 `src/views/cp-manager/SubContractCondition/Details/index.jsx`
    - 使用 ProForm 实现条件编辑表单：接入点选择、子契约节点选择器（仅展示草稿启用状态的子契约）、条件表达式输入、优先级设置
    - 子契约选择器调用 `querySubContractOptions` API 获取可选列表
    - 保存调用 `save` API
    - _Requirements: 9.2, 9.4, 9.5_

  - [ ]* 10.4 编写子契约条件选择器状态过滤属性测试 — Property 7
    - **Property 7: 子契约条件选择器状态过滤正确性**
    - 使用 fast-check 生成任意子契约集合（含不同状态）
    - 验证：选择器仅包含草稿启用状态的子契约，不包含已下线或已删除状态的子契约
    - **Validates: Requirements 9.4**

  - [x] 10.5 创建 `SubContractCondition/DetailsView/index.jsx` 条件查看页
    - 新建 `src/views/cp-manager/SubContractCondition/DetailsView/index.jsx`
    - 以只读模式展示条件详情，复用编辑页布局但所有字段 disabled
    - _Requirements: 9.1_

- [ ] 11. Checkpoint — 确认子契约条件页面开发完成
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. 路由与菜单配置
  - [x] 12.1 更新 `src/routers/nse/nse-strategy.jsx` 路由配置
    - 在 `contract-manage` 的 children 中，将 `cp-manager/contract-business` 的 label 从"业务契约配置"改为"子契约管理"
    - 在 `contract-manage` 的 children 中新增子契约条件路由：
      - `cp-manager/sub-contract-condition` — 列表页，label "子契约条件"，role `['sub_contract_condition:view']`
      - `cp-manager/sub-contract-condition/detailsView` — 查看页，hidden: true，role `['sub_contract_condition:view']`
      - `cp-manager/sub-contract-condition/details` — 编辑页，hidden: true，role `['sub_contract_condition:edit']`
    - 使用 `lazyLoad(() => import('@/pages/...'))` 懒加载
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [ ] 13. 存量属性校验标识
  - [ ] 13.1 在标准属性列表页增加校验配置状态标识
    - 修改 `AttrbuteScript/index.jsx`（或 `AttrbuteScriptNew.jsx`），在列表 columns 中新增"校验配置"状态列
    - 调用 `querySceneValidationStatus` API 标识需要补充属性校验配置的属性记录
    - 对非原始契约字段、数据合并字段和拼接属性字段，标识是否已配置校验
    - _Requirements: 5.1, 5.2_

- [ ] 14. 集成联调与最终验证
  - [ ] 14.1 端到端功能串联验证
    - 验证属性校验配置完整流程：编辑页配置 → 保存校验 → 暂存跳过校验 → 查看页只读展示
    - 验证子契约管理完整流程：平铺列表 → 字段自动填充 → 相似字段提醒 → 字段同步 → JSON 导入
    - 验证契约概览只读聚合：字段去重展示、无编辑入口
    - 验证子契约条件完整流程：列表 → 新建/编辑 → 查看 → 上下线
    - 验证路由配置：菜单 label 更新、新增路由可访问、权限控制生效
    - _Requirements: 1.1-1.5, 3.1-3.3, 6.1-6.9, 7.1-7.3, 8.1-8.3, 9.1-9.5, 10.1-10.4_

- [ ] 15. Final Checkpoint — 确认所有功能完成
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property tests (Property 1-7) validate universal correctness properties defined in the design document, using fast-check library
- Unit tests validate specific examples, edge cases, and UI interactions
- 服务层 API 的具体 URL 路径需与后端对齐，当前使用设计文档中的占位路径
- 文件路径中的 `Attrbute`（非 `Attribute`）保持与项目现有命名一致
