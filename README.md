# 风控决策管理平台

基于 React + Vite 构建的企业级风控决策引擎管理系统，提供规则引擎、特征工程、流程编排、模型管理等核心能力。

## 技术栈

### 核心框架
- **React 18.2** - UI框架
- **Vite 6.4** - 构建工具
- **Redux Toolkit** - 状态管理
- **React Router 6** - 路由管理
- **TypeScript** - 类型系统

### UI组件
- **Ant Design 5.22** - 企业级UI组件库
- **Ant Design Pro Components** - 高级业务组件
- **Ant Design X** - AI交互组件
- **UnoCSS** - 原子化CSS引擎

### 可视化
- **AntV G6** - 图可视化引擎
- **AntV X6** - 流程图/拓扑图
- **AntV G2** - 数据可视化
- **ECharts** - 图表库

### 编辑器
- **Monaco Editor** - 代码编辑器
- **WangEditor** - 富文本编辑器
- **React Markdown** - Markdown渲染

### 工具库
- **ahooks** - React Hooks工具集
- **dayjs** - 日期处理
- **lodash-es** - 工具函数库
- **axios** - HTTP客户端
- **xlsx** - Excel处理

## 功能模块

### 核心功能
- **决策流程编排** - 可视化流程设计器，支持拖拽编排
- **决策表管理** - 规则表配置与执行
- **特征工程** - 特征管理、宽表配置
- **黑白名单** - 名单库管理与查询
- **规则引擎** - 表达式编辑、脚本测试
- **模型平台** - 模型接入与管理

### 运维监控
- **实时监控** - 事实监控、指标监控
- **熔断配置** - 服务熔断与降级
- **执行日志** - 异步任务与挂起任务
- **血缘分析** - 数据血缘关系图

### 系统管理
- **权限管理** - 用户、角色、权限组
- **审批中心** - 我的申请、我的审批
- **应用管理** - 应用配置与Token管理
- **配置迁移** - 跨环境配置迁移

## 环境要求

- **Node.js** >= 14.16.0
- **pnpm** >= 9.6.0

## 本地开发

### 1. Host配置

在本地 hosts 文件中添加以下映射：

```
127.0.0.1 test.jd.fat78.qa.nt.ctripcorp.com
127.0.0.1 test.nse.fat78.qa.nt.ctripcorp.com
127.0.0.1 test.sc.fat78.qa.nt.ctripcorp.com
```

### 2. 安装依赖

```bash
# 安装 pnpm（如未安装）
npm install -g pnpm

# 安装项目依赖
pnpm install
```

### 3. 启动开发服务器

```bash
# 默认模式启动
pnpm start

# 或使用 dev 命令
pnpm dev

# SC环境模式
pnpm dev:sc

# Mock模式（无代理）
pnpm start:mock
```

访问 http://localhost:5173

### 4. 构建生产版本

```bash
# 默认构建
pnpm build

# JD环境构建
pnpm build:jd

# SC环境构建
pnpm build:sc
```

### 5. 预览构建结果

```bash
pnpm serve
# 或
pnpm pre
```

## 代码规范

### 格式化代码

```bash
pnpm prettier
```

### 代码检查

```bash
pnpm lint
```

## 项目结构

```
├── public/              # 静态资源
│   ├── static/         # Excel模板等
│   └── img/            # 图片资源
├── src/
│   ├── assets/         # 项目资源文件
│   ├── components/     # 通用组件
│   │   ├── FlowChart/     # 流程图组件
│   │   ├── AndOr/         # 与或逻辑编辑器
│   │   ├── CodeEditor/    # 代码编辑器
│   │   ├── Graph2/        # 图表组件
│   │   └── ...
│   ├── pages/          # 页面组件
│   │   ├── flow/          # 流程管理
│   │   ├── decision-table/ # 决策表
│   │   ├── feature-manage/ # 特征管理
│   │   ├── bwlist/        # 黑白名单
│   │   └── ...
│   ├── services/       # API服务
│   ├── config/         # 配置文件
│   ├── utils/          # 工具函数
│   ├── store/          # Redux状态
│   ├── routers/        # 路由配置
│   ├── views/          # 复杂视图组件
│   └── hooks/          # 自定义Hooks
├── functions/          # 云函数
├── mock/              # Mock数据
├── scripts/           # 构建脚本
└── dist/              # 构建输出

```

## 核心依赖说明

| 依赖 | 版本 | 用途 |
|------|------|------|
| react | 18.2.0 | UI框架 |
| antd | 5.22.4 | UI组件库 |
| @antv/x6 | 1.35.1 | 流程图引擎 |
| monaco-editor | 0.46.0 | 代码编辑器 |
| echarts | 5.5.1 | 图表库 |
| axios | 0.27.2 | HTTP客户端 |
| ahooks | 3.7.0 | React Hooks |
| dayjs | 1.11.19 | 日期处理 |

## 浏览器支持

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

## 许可证

Private
