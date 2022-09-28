# LinkButton

在业务场景种，测试同学为了方便常常会新开 tab 页面，进行数据对比，
`a` 标签因为 href 属性，天然具备导航能力。而 `button` 标签没 href，只能在 onclick 事件中，用 JS 控制打开新页面。
但是 `a` 标签都会重新加载页面，我想要的是，左键点击的时候还是 单页面 `router` 跳转，右键的时候可以新开 tab 页面

## 问题

分为样式问题和，js 逻辑问题

### 样式问题

`button` 和 `a` 样式是有差异的。产品形态上希望用按钮，我们就不能用超链接样式。直接覆盖，重写样式就可以了

### JS 逻辑问题

如果导航，需要其它 JS 逻辑，就无法只用 `a` 和 `href` 实现。比如： 默认左键点击 `route` 跳转，`a` 链接是会重新刷新页面的。
所以需要重写 `a` 链接默认事件

```js
// aElement是html中的某个包含href的<a>元素: <a href="某个url">某个链接</a>
aElement.onclick = function (event) {
  if (event.button !== 0) return
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  // 如果用户期望本页面跳转（而非新窗口打开），则执行以下逻辑
  history.pushState({ pageState: 123 }, '', 'new-page.html')
}
```

## React 组件

```tsx
import React from 'react'

type LinkButtonProps = {
  href?: string // 跳转的路由链接，不携带配置的根路径  vd: '',
  onClick?: () => void // 默认不用传，除非需要自定义点击逻辑
  addonBefore?: string // a链接跳转根路径，a 链接需要  才能跳转正确 ，如果没配置  vd: ''，可以为空
  children?: React.ReactNode  
  goto?: (href: string) => void  //单页路由跳转，默认左键点击 `route` 跳转，所以需要传入 goto
}

const LinkButton: React.FC<LinkButtonProps> = ({
  href = '',
  onClick,
  addonBefore = '',
  goto,
  children,
}) => (
  <>
    <a
      key="edit"
      href={addonBefore + href}
      onClick={(event) => {
        if (event.button !== 0) return
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()

        if (onClick) {
          return onClick()
        }
        if (goto) {
          goto(href)
        }
      }}>
      {children}
    </a>
  </>
)

export default LinkButton
```

## 说明

### event.button

表示按下的是鼠标哪个按键：

- 0：主按键，通常指鼠标左键或默认值
- 1：辅助按键，通常指鼠标滚轮中键
- 2：次按键，通常指鼠标右键
- 3：第四个按钮，通常指浏览器后退按钮
- 4：第五个按钮，通常指浏览器的前进按钮

### event.xxxKey

- `event.ctrlKey`: MAC 上表示 Control 键，Windows 上表示 Ctrl 键。
- `event.metaKey`: MAC 上表示 Command 键，Windows 上表示 Windows 键。
- `event.shiftKey`: Shift 键。
- `event.altKey`: MAC 上表示 Option 键，Windows 上表示 Alt 键。

### event.preventDefault()

如果用户只是普通的左键点击了链接，没按任何 xxxKey，就应该阻止 `a` 标签默认行为，由我们的 JS 去接管，自由操控跳转。
但如果用户按了任何 xxxKey，或是点了鼠标其它键，都应该让浏览器接管后续逻辑。


## 说明

antd 按钮类型分为  primary  dashed text link，目前只有 link 样式类型，其他类型样式暂时未支持