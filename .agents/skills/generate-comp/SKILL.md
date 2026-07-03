---
name: generate-comp
description: 在 cloudweb 项目中生成可复用的展示型/交互型组件骨架，放入 src/components/ 下。当用户要新建一个通用组件（非整页）时使用。如果是新增页面/路由请改用 cloudweb-page skill。
---

# cloudweb 组件生成

用于在 `src/components/<组件名>/` 下生成一个可复用组件。**仅用于通用组件**；新增页面、菜单、路由请用 `cloudweb-page` skill。

## 执行逻辑

1. 询问：组件名称、功能、需要的 props/参数、是否需要内部状态或请求。
2. 在 `src/components/<组件名>/index.jsx` 生成组件文件：
   - 函数组件 + Hooks。
   - 导入路径统一用 `@/` 别名，禁止相对路径 `../../`。
   - UI 用 antd 5 组件，原子样式用 UnoCSS class，复杂样式用同目录 `index.less`/`index.scss`。
   - 需要请求时从 `@/services/request` 取 `get`/`post`，不要新建 axios。
3. 项目以 JSX 为主（`react/prop-types` 已关闭），不强制写 TS interface。若组件确需类型，再用 `.tsx` + interface。

## 模板示例（JSX，项目主流写法）

```jsx
import { useState } from 'react'
import { Button, Space } from 'antd'

function MyComp({ value, onChange }) {
  const [inner, setInner] = useState(value)
  return (
    <Space className="flex items-center gap-2">
      {/* 业务 UI */}
      <Button type="primary" onClick={() => onChange?.(inner)}>
        确定
      </Button>
    </Space>
  )
}

export default MyComp
```

## TSX 模板（仅当确需类型时）

```tsx
import React, { useState } from 'react'

interface MyCompProps {
  value?: string
  onChange?: (v: string) => void
}

const MyComp: React.FC<MyCompProps> = ({ value, onChange }) => {
  const [inner, setInner] = useState(value)
  return <div className="flex items-center gap-2">{/* JSX */}</div>
}

export default MyComp
```

## 约定

- 组件目录：`src/components/<组件名>/index.jsx`（或 `.tsx`）。
- 公共组件放 `src/components/`；页面私有组件放对应 page 的 `components/` 子目录。
- 引用统一用 `@/` 别名。
