# Requirements Document

## Introduction

策略平台升级 V2.1.3 版本，核心目标是为决策引擎平台新增属性一致率校验能力，优化契约管理流程。本次升级包含两个核心功能模块：

1. **属性一致率配置**：在标准属性管理中新增属性校验配置能力，支持异步引擎执行校验、自动生成监控指标。
2. **契约管理功能优化**：将子契约从树形结构改为平铺维护，优化契约管理为只读聚合视图，新增子契约路由条件页面。

项目前端技术栈为 React + Ant Design Pro（ProTable、ProForm），使用 Redux 进行状态管理，React Router v6 进行路由管理。代码组织采用 pages（页面入口）+ views（视图组件）+ services（API 服务层）三层结构。

## Glossary

- **Platform**：策略平台前端应用，基于 React + Ant Design Pro 构建
- **Attribute_Validation_Config**：属性校验配置模块，在标准属性管理的编辑/查看页面中新增的校验配置区域
- **Attribute_Script_Page**：标准属性管理页面，路径为 `cp-manager/attrbute-script`，包含列表页、编辑页（details）和查看页（detailsView）
- **Contract_Business_Page**：业务契约配置页面（即将更名为"子契约管理"），路径为 `cp-manager/contract-business`
- **Contract_Manage_Page**：契约概览页面，路径为 `cp-manager/contract-manage`
- **Sub_Contract_Condition_Page**：子契约条件页面，新增页面，用于配置子契约路由条件
- **Validator**：校验器，用于执行属性校验逻辑的组件，支持条件必填、非空等校验规则
- **Entry_Point**：接入点（epNo），决策引擎的业务接入标识
- **Scene**：场景（sceneCode），接入点下的业务场景划分
- **Sub_Contract**：子契约，接入点下按业务维度划分的契约字段集合
- **ProTable**：Ant Design Pro 提供的高级表格组件，项目中广泛使用
- **ProForm**：Ant Design Pro 提供的高级表单组件
- **requestNSE**：项目封装的 NSE 服务请求方法，位于 `@/config/request`
- **AuthWrapper**：项目权限控制组件，位于 `src/components/AuthWrapper`
- **isCanOption**：权限判断工具函数，用于检查用户是否具有指定权限码
- **CommonStatus**：通用状态展示组件，用于显示草稿/启用等状态

## Requirements

### Requirement 1: 属性校验配置区域

**User Story:** As a 解决方案配置人员, I want to 在标准属性管理的编辑和查看页面中配置属性校验逻辑, so that 属性取值的一致性可以被系统自动校验。

#### Acceptance Criteria

1. WHEN 用户打开 Attribute_Script_Page 的编辑页面（details）, THE Platform SHALL 在属性脚本配置区域下方展示"属性校验配置"区域。
2. WHEN 用户打开 Attribute_Script_Page 的查看页面（detailsView）, THE Platform SHALL 以只读模式展示"属性校验配置"区域。
3. THE Platform SHALL 复用现有的 `standard_attribute:view` 权限控制属性校验配置的查看，复用 `standard_attribute:edit` 权限控制属性校验配置的编辑。
4. WHEN 用户在一个属性脚本框中配置属性校验, THE Platform SHALL 允许配置多套属性校验逻辑。
5. WHEN 校验器中涉及字段路径参数, THE Platform SHALL 提供下拉选择器供用户从当前属性列表中选择字段。

### Requirement 2: 属性校验配置场景执行逻辑

**User Story:** As a 解决方案配置人员, I want to 按场景配置属性校验逻辑, so that 不同场景下的事件可以命中对应的校验配置。

#### Acceptance Criteria

1. THE Platform SHALL 支持为每个属性校验配置关联一个场景条件。
2. WHEN 一笔事件到达异步引擎, THE Platform SHALL 根据事件的场景匹配对应的属性校验配置，场景优先匹配，default 配置作为兜底。
3. THE Platform SHALL 确保一笔事件在一个属性下仅执行一个校验配置。

### Requirement 3: 属性配置保存校验

**User Story:** As a 解决方案配置人员, I want to 在保存属性配置时被提醒补充校验配置, so that 经过策略加工的属性字段都有对应的校验逻辑。

#### Acceptance Criteria

1. WHEN 某场景下的属性逻辑为非上游契约字段、拼接字段或数据合并字段, THE Platform SHALL 在保存时校验该场景是否已配置属性校验。
2. IF 需要补充属性校验配置但用户未配置, THEN THE Platform SHALL 阻止保存操作并展示提示文案"场景{场景名称}需要补充属性校验配置"。
3. WHEN 用户点击"暂存"按钮, THE Platform SHALL 允许保存未配置属性校验的属性配置。

### Requirement 4: 属性校验监控自动生成

**User Story:** As a 运营分析人员, I want to 在配置属性校验后自动生成监控指标, so that 可以实时监控属性校验通过率。

#### Acceptance Criteria

1. WHEN 某接入点下的属性校验配置被保存, THE Platform SHALL 自动生成该接入点维度的属性校验监控。
2. THE Platform SHALL 在监控面板中展示以下五项指标：总量、接入点属性校验通过事件量、接入点属性校验通过率（通过事件量/总量）、场景属性校验不通过数（多场景展示多条曲线）、场景属性校验通过率（场景通过事件量/场景总量）。
3. WHEN 接入点下存在多个场景, THE Platform SHALL 为"场景属性校验不通过数"指标展示多条曲线，每个场景一条。

### Requirement 5: 存量属性校验配置补充

**User Story:** As a 系统管理员, I want to 识别需要补充属性校验配置的存量属性, so that 历史配置的属性也能纳入一致性校验体系。

#### Acceptance Criteria

1. THE Platform SHALL 提供存量属性校验配置补充范围的识别能力，范围为非原始契约字段、数据合并字段和拼接属性字段（即经过策略加工的字段）。
2. WHEN 系统管理员查看存量属性列表, THE Platform SHALL 标识出需要补充属性校验配置的属性记录。

### Requirement 6: 子契约平铺维护

**User Story:** As a 契约配置人员, I want to 以平铺结构维护子契约, so that 契约配置更直观、减少层级嵌套带来的误改和漏改。

#### Acceptance Criteria

1. THE Platform SHALL 将 Contract_Business_Page 的页面名称从"业务契约配置"更改为"子契约管理"。
2. THE Platform SHALL 将 Contract_Business_Page 的列表展示从树形结构改为平铺结构（ProTable 列表）。
3. THE Platform SHALL 移除子契约的"条件"和"父级契约"配置项。
4. THE Platform SHALL 将子契约字段的选择方式从下拉选择调整为输入填写，接入点下各子契约字段各自维护。
5. WHEN 用户在某子契约下新增一个字段，且该字段编码在同接入点其他子契约中已存在, THE Platform SHALL 自动将该字段的相关信息（编码、类型、是否必填、字段描述、枚举备注、校验规则）填充到当前表单中。
6. WHEN 用户修改已关联字段的"是否必填"或"校验规则"属性, THE Platform SHALL 仅对当前子契约数据生效，不同步到其他子契约。
7. WHEN 用户修改已关联字段的"编码"、"类型"、"字段描述"或"枚举备注"属性, THE Platform SHALL 将修改同步到所有引用该字段的子契约。
8. WHEN 用户在某子契约下新增一个字段，且该字段与同接入点其他子契约中已有字段含义相似但编码不同（如 uid 与 UID）, THE Platform SHALL 展示提醒信息建议复用已有字段，用户可选择复用或坚持新建。
9. WHEN 用户在同一子契约下新增一个字段，且该字段与当前子契约中已有字段含义相似但编码不同, THE Platform SHALL 在保存时展示提醒信息建议复用已有字段，用户可选择复用或坚持新建。

### Requirement 7: 子契约报文导入

**User Story:** As a 契约配置人员, I want to 通过 JSON 报文导入子契约字段, so that 可以快速批量配置子契约。

#### Acceptance Criteria

1. THE Platform SHALL 在子契约管理页面提供 JSON 报文导入功能。
2. WHEN 用户上传有效的 JSON 报文文件, THE Platform SHALL 解析报文内容并将字段信息导入到当前子契约中。
3. IF 用户上传的 JSON 报文格式无效, THEN THE Platform SHALL 展示错误提示信息并阻止导入操作。

### Requirement 8: 契约管理只读聚合

**User Story:** As a 契约配置人员, I want to 在契约管理页面查看所有子契约字段的聚合视图, so that 可以快速了解接入点下的完整契约信息。

#### Acceptance Criteria

1. THE Platform SHALL 将 Contract_Manage_Page 调整为只读模式，移除编辑功能。
2. THE Platform SHALL 在 Contract_Manage_Page 中聚合展示所有子契约下的字段，相同字段去重展示。
3. THE Platform SHALL 确保 Safetrip 网关服务配置继续按总契约管理数据拉取。
4. THE Platform SHALL 在契约概览查看页（detailsView）中移除"回退"操作按钮，仅保留"版本差异"查看功能。
5. THE Platform SHALL 在契约概览查看页（detailsView）中隐藏字段列表的"删除"操作按钮，确保查看模式下无数据修改入口。

### Requirement 9: 子契约路由条件

**User Story:** As a 契约配置人员, I want to 配置子契约的路由条件, so that 一笔请求可以根据条件路由到正确的子契约。

#### Acceptance Criteria

1. THE Platform SHALL 在菜单《接入管理-契约管理》下新增"子契约条件"页面（Sub_Contract_Condition_Page）。
2. THE Platform SHALL 在路由配置中注册 Sub_Contract_Condition_Page 的路由路径，遵循现有 `cp-manager/` 前缀模式。
3. THE Platform SHALL 新建以下三个权限码并在 NSE 权限体系中管理：子契约条件查看、子契约条件编辑、子契约条件发布（含上下线操作）。
4. WHEN 用户配置子契约路由条件, THE Platform SHALL 提供子契约节点选择器，仅展示同接入点下草稿启用状态的子契约。
5. THE Platform SHALL 确保一笔请求根据路由条件仅命中一个子契约。

### Requirement 10: 路由与菜单配置

**User Story:** As a 前端开发人员, I want to 正确配置新增页面的路由和菜单, so that 用户可以通过导航访问新功能页面。

#### Acceptance Criteria

1. THE Platform SHALL 在 `src/routers/vl/index.jsx` 的 `contract-manage` 菜单组下更新 Contract_Business_Page 的 label 从"业务契约配置"为"子契约管理"。
2. THE Platform SHALL 在 `src/routers/vl/index.jsx` 的 `contract-manage` 菜单组下新增 Sub_Contract_Condition_Page 的路由配置，包含列表页、查看页和编辑页。
3. THE Platform SHALL 为 Sub_Contract_Condition_Page 配置对应的权限码（查看、编辑、发布）。
4. THE Platform SHALL 遵循现有路由配置模式：列表页使用 `lazyLoad(() => import('@/pages/...'))` 进行懒加载，查看页和编辑页设置 `hidden: true`。

### Requirement 11: 服务层接口封装

**User Story:** As a 前端开发人员, I want to 按照项目现有模式封装新增的 API 接口, so that 接口调用方式统一且易于维护。

#### Acceptance Criteria

1. THE Platform SHALL 在 `src/services/cp-manager/` 目录下新增属性校验配置相关的 API 接口封装，使用 `requestNSE` 方法。
2. THE Platform SHALL 在 `src/services/cp-manager/` 目录下新增子契约条件相关的 API 接口封装。
3. THE Platform SHALL 遵循现有服务层模式：使用 `async function` 导出、统一的请求参数结构（url、method、param、showMsg）、统一的响应处理逻辑（code === '0' 判断）。
