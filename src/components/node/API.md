# API 文档

## 组件配置

### FlowNodeEditor 组件

主要流程图编辑器组件，开箱即用。

```jsx
import FlowNodeEditor from '@/components/node'

<FlowNodeEditor />
```

组件会自动初始化并渲染一个完整的流程图编辑器。

---

## 数据结构

### 节点数据结构 (Node)

```typescript
interface NodeData {
  // 基础属性
  id: string                    // 节点唯一标识（自动生成）
  shape: string                 // 节点形状类型
  x: number                     // X 坐标
  y: number                     // Y 坐标
  label: string                 // 节点显示文本
  
  // 自定义数据
  data: {
    type: NodeType              // 节点类型
    bootId?: string | number    // Boot ID（Boot节点专用）
    eventId?: string            // Event ID（Event节点专用）
    parentId?: string           // 父节点ID
    collapsed?: boolean         // 是否折叠
    [key: string]: any          // 其他自定义数据
  }
}

type NodeType = 'boot' | 'event' | 'action' | 'pending' | 'normal'
```

### 边数据结构 (Edge)

```typescript
interface EdgeData {
  // 基础属性
  id?: string                   // 边唯一标识（可选，自动生成）
  source: string | Node         // 源节点ID或节点对象
  target: string | Node         // 目标节点ID或节点对象
  
  // 样式配置
  attrs?: {
    line?: {
      stroke?: string           // 线条颜色
      strokeWidth?: number      // 线条宽度
      strokeDasharray?: string  // 虚线样式
      targetMarker?: {          // 箭头样式
        name: string
        size: number
      }
    }
  }
  
  // 标签配置
  labels?: Array<{
    attrs: {
      label: {
        text: string            // 标签文本
        fill?: string           // 文字颜色
        fontSize?: number       // 字体大小
      }
      body?: {
        fill?: string           // 背景颜色
        stroke?: string         // 边框颜色
        strokeWidth?: number    // 边框宽度
        rx?: number             // 圆角
        ry?: number             // 圆角
      }
    }
  }>
  
  // 自定义数据
  data?: {
    [key: string]: any
  }
}
```

### 画布数据结构 (Graph)

```typescript
interface GraphData {
  nodes: NodeData[]             // 节点数组
  edges: EdgeData[]             // 边数组
}
```

---

## 节点类型

### Boot 节点

**形状名称**：`boot-node`

**用途**：流程启动节点，通常作为根节点

**样式**：
- 颜色：红色 (#ff4d4f)
- 背景：浅红色 (#fff1f0)

**示例**：
```javascript
{
  shape: 'boot-node',
  label: 'bootId=1',
  data: {
    type: 'boot',
    bootId: '1'
  }
}
```

---

### Event 节点

**形状名称**：`event-node`

**用途**：事件处理节点

**样式**：
- 颜色：紫色 (#722ed1)
- 背景：浅紫色 (#f9f0ff)

**示例**：
```javascript
{
  shape: 'event-node',
  label: 'event-id:01',
  data: {
    type: 'event',
    eventId: '01'
  }
}
```

---

### Action 节点

**形状名称**：`action-node`

**用途**：操作执行节点

**样式**：
- 颜色：黄色 (#faad14)
- 背景：浅黄色 (#fffbe6)

**示例**：
```javascript
{
  shape: 'action-node',
  label: 'config-01',
  data: {
    type: 'action'
  }
}
```

---

### Pending 节点

**形状名称**：`pending-node`

**用途**：待定状态节点

**样式**：
- 颜色：绿色虚线 (#52c41a)
- 背景：浅绿色 (#f6ffed)

**示例**：
```javascript
{
  shape: 'pending-node',
  label: '待定',
  data: {
    type: 'pending'
  }
}
```

---

### Normal 节点

**形状名称**：`normal-node`

**用途**：通用节点

**样式**：
- 颜色：蓝色 (#1890ff)
- 背景：浅蓝色 (#e6f7ff)

**示例**：
```javascript
{
  shape: 'normal-node',
  label: '普通节点',
  data: {
    type: 'normal'
  }
}
```

---

## 事件系统

### 节点事件

```javascript
// 节点点击
graph.on('node:click', ({ node }) => {
  console.log('节点被点击:', node.id)
})

// 节点双击
graph.on('node:dblclick', ({ node }) => {
  console.log('节点被双击:', node.id)
})

// 节点右键
graph.on('node:contextmenu', ({ e, node }) => {
  e.preventDefault()
  console.log('节点右键菜单:', node.id)
})

// 节点移动
graph.on('node:moved', ({ node }) => {
  console.log('节点已移动:', node.position())
})

// 节点添加
graph.on('node:added', ({ node }) => {
  console.log('节点已添加:', node.id)
})

// 节点删除
graph.on('node:removed', ({ node }) => {
  console.log('节点已删除:', node.id)
})
```

### 边事件

```javascript
// 边连接完成
graph.on('edge:connected', ({ edge }) => {
  console.log('边连接完成:', edge.id)
})

// 边点击
graph.on('edge:click', ({ edge }) => {
  console.log('边被点击:', edge.id)
})

// 边添加
graph.on('edge:added', ({ edge }) => {
  console.log('边已添加:', edge.id)
})

// 边删除
graph.on('edge:removed', ({ edge }) => {
  console.log('边已删除:', edge.id)
})
```

### 画布事件

```javascript
// 画布点击
graph.on('blank:click', () => {
  console.log('画布被点击')
})

// 画布右键
graph.on('blank:contextmenu', ({ e }) => {
  e.preventDefault()
  console.log('画布右键菜单')
})

// 画布平移
graph.on('translate', ({ tx, ty }) => {
  console.log('画布平移:', tx, ty)
})

// 画布缩放
graph.on('scale', ({ sx, sy }) => {
  console.log('画布缩放:', sx, sy)
})
```

---

## Graph 实例方法

### 节点操作

```javascript
// 添加节点
const node = graph.addNode({
  shape: 'boot-node',
  x: 100,
  y: 100,
  label: 'New Node'
})

// 获取节点
const node = graph.getCellById('node-id')

// 获取所有节点
const nodes = graph.getNodes()

// 删除节点
graph.removeNode('node-id')
// 或
node.remove()

// 更新节点位置
node.position(200, 200)

// 更新节点数据
node.setData({ type: 'event', eventId: '02' })

// 更新节点属性
node.setAttrs({
  text: { text: 'Updated Label' }
})
```

### 边操作

```javascript
// 添加边
const edge = graph.addEdge({
  source: 'node-1',
  target: 'node-2'
})

// 获取边
const edge = graph.getCellById('edge-id')

// 获取所有边
const edges = graph.getEdges()

// 删除边
graph.removeEdge('edge-id')
// 或
edge.remove()

// 获取节点的出边
const outgoingEdges = graph.getOutgoingEdges(node)

// 获取节点的入边
const incomingEdges = graph.getIncomingEdges(node)

// 获取节点的所有边
const connectedEdges = graph.getConnectedEdges(node)
```

### 画布操作

```javascript
// 居中显示
graph.centerContent()

// 缩放
graph.zoom(0.1)           // 放大 10%
graph.zoom(-0.1)          // 缩小 10%
graph.zoomTo(1)           // 缩放到 100%

// 平移
graph.translate(100, 50)  // 平移 (100, 50)

// 适应画布
graph.zoomToFit()         // 缩放以适应所有内容

// 清空画布
graph.clearCells()        // 清除所有节点和边

// 导出数据
const data = graph.toJSON()

// 导入数据
graph.fromJSON(data)

// 导出图片
graph.toPNG((dataUri) => {
  console.log('导出PNG:', dataUri)
})

graph.toSVG((dataUri) => {
  console.log('导出SVG:', dataUri)
})
```

### 选择操作

```javascript
// 选中节点
graph.select(node)

// 取消选中
graph.unselect(node)

// 获取选中的单元格
const cells = graph.getSelectedCells()

// 清空选中
graph.cleanSelection()
```

---

## 自定义节点

### 注册自定义节点

```javascript
Graph.registerNode(
  'my-custom-node',
  {
    inherit: 'circle',           // 继承基础形状
    width: 80,
    height: 80,
    attrs: {
      body: {
        stroke: '#5F95FF',
        strokeWidth: 2,
        fill: '#EFF4FF',
      },
      text: {
        fontSize: 14,
        fill: '#262626',
      },
    },
    ports: {
      groups: {
        top: {
          position: 'top',
          attrs: {
            circle: {
              r: 4,
              magnet: true,
              stroke: '#5F95FF',
              fill: '#fff',
            },
          },
        },
        bottom: {
          position: 'bottom',
          attrs: {
            circle: {
              r: 4,
              magnet: true,
              stroke: '#5F95FF',
              fill: '#fff',
            },
          },
        },
      },
      items: [
        { group: 'top' },
        { group: 'bottom' },
      ],
    },
  },
  true
)
```

### 使用 React 组件作为节点

```javascript
import { ReactShape } from '@antv/x6-react-shape'

const MyReactNode = ({ node }) => {
  const data = node.getData()
  
  return (
    <div className="my-node">
      <div className="title">{data.title}</div>
      <div className="content">{data.content}</div>
    </div>
  )
}

Graph.registerNode(
  'react-node',
  {
    inherit: 'react-shape',
    component: MyReactNode,
  },
  true
)
```

---

## 工具方法

### 自动布局

```javascript
const autoLayout = (graph) => {
  // 实现自动布局逻辑
  // 详见组件源码中的 autoLayout 方法
}
```

### 查找节点

```javascript
// 根据类型查找节点
const findNodesByType = (graph, type) => {
  return graph.getNodes().filter(node => {
    return node.getData()?.type === type
  })
}

// 查找根节点
const findRootNodes = (graph) => {
  const nodes = graph.getNodes()
  const edges = graph.getEdges()
  
  return nodes.filter(node => {
    return !edges.some(edge => edge.getTargetCellId() === node.id)
  })
}

// 查找叶子节点
const findLeafNodes = (graph) => {
  const nodes = graph.getNodes()
  const edges = graph.getEdges()
  
  return nodes.filter(node => {
    return !edges.some(edge => edge.getSourceCellId() === node.id)
  })
}
```

### 树遍历

```javascript
// 获取子节点
const getChildren = (graph, nodeId) => {
  return graph
    .getOutgoingEdges(nodeId)
    ?.map(edge => edge.getTargetCell())
    .filter(Boolean)
}

// 获取所有后代节点
const getDescendants = (graph, nodeId) => {
  const children = getChildren(graph, nodeId)
  let descendants = [...children]
  
  children.forEach(child => {
    descendants = descendants.concat(getDescendants(graph, child.id))
  })
  
  return descendants
}

// 获取父节点
const getParent = (graph, nodeId) => {
  const edges = graph.getIncomingEdges(nodeId)
  return edges?.[0]?.getSourceCell()
}

// 获取所有祖先节点
const getAncestors = (graph, nodeId) => {
  const parent = getParent(graph, nodeId)
  if (!parent) return []
  
  return [parent, ...getAncestors(graph, parent.id)]
}
```

---

## 高级配置

### 连接规则

```javascript
connecting: {
  router: {
    name: 'manhattan',         // 路由算法：manhattan, metro, er
    args: {
      padding: 1,
    },
  },
  connector: {
    name: 'rounded',           // 连接器：normal, smooth, rounded
    args: {
      radius: 8,
    },
  },
  anchor: 'center',            // 锚点
  connectionPoint: 'anchor',   // 连接点
  allowBlank: false,           // 是否允许连接到画布
  allowLoop: false,            // 是否允许自环
  allowNode: false,            // 是否允许连接到节点
  allowEdge: false,            // 是否允许连接到边
  validateConnection({ sourceView, targetView, sourceMagnet, targetMagnet }) {
    // 自定义连接验证
    return !!targetMagnet
  },
}
```

### 画布配置

```javascript
{
  width: 1200,
  height: 800,
  background: {
    color: '#f5f5f5',
  },
  grid: {
    size: 10,
    visible: true,
    type: 'dot',               // 网格类型：dot, mesh
  },
  panning: {
    enabled: true,
    modifiers: 'shift',        // 平移修饰键
  },
  mousewheel: {
    enabled: true,
    modifiers: ['ctrl', 'meta'],  // 缩放修饰键
    minScale: 0.5,
    maxScale: 3,
  },
  interacting: {
    nodeMovable: true,         // 节点可移动
    edgeMovable: false,        // 边不可移动
    edgeLabelMovable: false,   // 边标签不可移动
  },
}
```

---

## 参考资源

- **X6 官方文档**：https://x6.antv.vision/zh/docs/tutorial/about
- **X6 API 文档**：https://x6.antv.vision/zh/docs/api/graph/graph
- **示例代码**：https://x6.antv.vision/zh/examples/gallery

---

## 版本历史

### v1.0.0 (2025-12-24)
- 初始版本发布
- 支持 5 种节点类型
- 支持拖拽、编辑、删除
- 支持自动布局
- 支持展开/折叠

