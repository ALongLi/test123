# 依赖说明

## 核心依赖

本组件需要以下依赖才能正常运行，大部分依赖项目中已经安装。

### 已安装的依赖 ✅

根据项目的 `package.json`，以下依赖已经安装：

```json
{
  "@antv/x6": "^1.35.1",
  "@antv/x6-react-shape": "1.6.2",
  "@antv/x6-react-components": "^1.1.20",
  "antd": "5.22.4",
  "react": "18.2.0",
  "react-dom": "18.2.0",
  "sass": "^1.80.6"
}
```

### 依赖说明

#### 1. @antv/x6 (^1.35.1)
**用途**：X6 是 AntV 旗下的图编辑引擎，提供了强大的图编辑能力。

**主要功能**：
- 节点和边的渲染
- 拖拽交互
- 连线规则
- 自动布局
- 事件系统

**官方文档**：https://x6.antv.vision/

---

#### 2. @antv/x6-react-shape (1.6.2)
**用途**：支持使用 React 组件作为 X6 节点。

**主要功能**：
- React 节点注册
- JSX 语法支持
- React 生命周期管理

---

#### 3. @antv/x6-react-components (^1.1.20)
**用途**：X6 的 React 组件库，提供侧边栏、小地图等辅助组件。

**主要功能**：
- Stencil（侧边栏拖拽面板）
- Minimap（小地图）
- Toolbar（工具栏）

---

#### 4. Ant Design (5.22.4)
**用途**：企业级 UI 组件库。

**使用的组件**：
- Button（按钮）
- Modal（弹窗）
- Form（表单）
- Input（输入框）
- Select（下拉选择）
- Space（间距）
- Tooltip（提示）
- Tag（标签）
- message（消息提示）

**官方文档**：https://ant.design/

---

#### 5. React (18.2.0)
**用途**：UI 框架。

**使用的特性**：
- Hooks（useState, useEffect, useRef）
- 函数组件
- JSX

---

#### 6. Sass (^1.80.6)
**用途**：CSS 预处理器。

**使用的特性**：
- 嵌套规则
- 变量
- 混合宏
- 响应式设计

---

## 如果依赖未安装

如果你的项目中没有安装这些依赖，可以运行以下命令：

### 使用 npm
```bash
npm install @antv/x6@^1.35.1 @antv/x6-react-shape@1.6.2 @antv/x6-react-components@^1.1.20
```

### 使用 yarn
```bash
yarn add @antv/x6@^1.35.1 @antv/x6-react-shape@1.6.2 @antv/x6-react-components@^1.1.20
```

### 使用 pnpm
```bash
pnpm add @antv/x6@^1.35.1 @antv/x6-react-shape@1.6.2 @antv/x6-react-components@^1.1.20
```

---

## 可选依赖

以下依赖是可选的，用于增强功能：

### 1. @antv/x6-plugin-clipboard
```bash
npm install @antv/x6-plugin-clipboard
```
**用途**：复制粘贴功能

### 2. @antv/x6-plugin-history
```bash
npm install @antv/x6-plugin-history
```
**用途**：撤销/重做功能

### 3. @antv/x6-plugin-keyboard
```bash
npm install @antv/x6-plugin-keyboard
```
**用途**：键盘快捷键

### 4. @antv/x6-plugin-minimap
```bash
npm install @antv/x6-plugin-minimap
```
**用途**：小地图导航

### 5. @antv/x6-plugin-snapline
```bash
npm install @antv/x6-plugin-snapline
```
**用途**：对齐线辅助

---

## 浏览器支持

组件依赖现代浏览器特性，推荐使用以下浏览器：

- Chrome >= 80
- Firefox >= 75
- Safari >= 13
- Edge >= 80

---

## TypeScript 支持

如果你的项目使用 TypeScript，可以安装类型定义：

```bash
npm install --save-dev @types/react @types/react-dom
```

X6 自带 TypeScript 类型定义，无需额外安装。

---

## 开发依赖

如果需要修改组件源码，建议安装以下开发依赖：

```bash
npm install --save-dev \
  eslint \
  eslint-plugin-react \
  eslint-plugin-react-hooks \
  prettier \
  sass-loader
```

---

## 版本兼容性

### React 版本
- 支持 React 16.8+（需要 Hooks 支持）
- 推荐使用 React 18+

### X6 版本
- 本组件基于 X6 1.35.1 开发
- 兼容 X6 1.30.0 - 1.x 版本
- 不支持 X6 2.x（API 有破坏性变更）

### Ant Design 版本
- 支持 Ant Design 5.x
- 不兼容 Ant Design 4.x（API 变化）

---

## 常见问题

### Q: 为什么组件报错找不到 @antv/x6？
A: 请确保已安装 `@antv/x6` 依赖，并检查版本号是否正确。

### Q: 样式不生效怎么办？
A: 确保项目支持 Sass/SCSS 文件，并正确配置了 sass-loader。

### Q: 在 Vite 项目中使用有什么注意事项？
A: Vite 默认支持 Sass，无需额外配置。确保安装了 `sass` 依赖。

### Q: 在 Create React App 项目中使用？
A: CRA 默认支持 Sass，只需安装 `sass` 依赖即可。

### Q: 在 Next.js 项目中使用？
A: Next.js 需要在 `next.config.js` 中配置 Sass 支持。

---

## 资源链接

- **X6 官方文档**：https://x6.antv.vision/
- **X6 GitHub**：https://github.com/antvis/X6
- **Ant Design**：https://ant.design/
- **React 官方文档**：https://react.dev/

---

## 更新记录

- **2025-12-24**: 初始版本，基于 X6 1.35.1

