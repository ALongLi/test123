---
name: generate-comp
description: 在 cloudweb 项目中新增或修改页面、路由与列表/表单。当用户要加新页面、新菜单、新路由或改列表/表单结构时使用。
---

# cloudweb 页面与路由

/generate-react-component

## 执行逻辑

1. 询问组件名称、功能、依赖参数
2. 生成完整 TSX 文件，包含：接口定义、函数组件、Hooks 基础结构
3. 自动适配 Unocss 样式，遵循深色模式规范
4. 输出代码可直接放入 `src/components/features/` 目录使用

## 模板示例

```tsx
import React from 'react'

interface 组件名Props {
  // 定义Props
}

export const 组件名: React.FC<组件名Props> = (props) => {
  // 编写Hooks与业务逻辑
  return <div className="Unocss样式类">{/* JSX结构 */}</div>
}
```
