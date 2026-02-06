# 技能名称：生成 React 业务组件

## 触发指令

/generate-react-component

## 技能描述

根据需求生成符合项目规范的 React + TS + Tailwind 组件，自动生成 Props 接口、注释、基础结构，适配项目目录。

## 执行逻辑

1. 询问组件名称、功能、依赖参数
2. 生成完整 TSX 文件，包含：接口定义、函数组件、Hooks 基础结构
3. 自动适配 Tailwind 样式，遵循深色模式规范
4. 输出代码可直接放入 `src/components/features/` 目录使用

## 模板示例

```tsx
import React from 'react'

interface 组件名Props {
  // 定义Props
}

export const 组件名: React.FC<组件名Props> = (props) => {
  // 编写Hooks与业务逻辑
  return <div className="tailwind样式类">{/* JSX结构 */}</div>
}
```
