# 快速开始指南 ⚡

5 分钟快速上手流程图组件！

## 📋 前置条件

确保项目已安装以下依赖（项目中已有）：

```json
{
  "@antv/x6": "^1.35.1",
  "@antv/x6-react-shape": "1.6.2",
  "antd": "5.22.4",
  "react": "18.2.0",
  "sass": "^1.80.6"
}
```

✅ 所有依赖项目中已安装，可以直接使用！

---

## 🚀 Step 1: 导入组件

### 方式一：直接使用（推荐）

```jsx
import FlowNodeEditor from '@/components/node'

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <FlowNodeEditor />
    </div>
  )
}
```

### 方式二：使用示例页面

```jsx
import FlowNodeEditorExample from '@/components/node/example'

function App() {
  return <FlowNodeEditorExample />
}
```

---

## 🎮 Step 2: 开始使用

### 基本操作

1. **添加节点**
   - 从左侧面板拖拽节点到画布
   - 或点击工具栏"添加节点"按钮

2. **编辑节点**
   - 双击节点打开编辑弹窗
   - 修改节点名称和类型
   - 点击"保存"完成编辑

3. **连接节点**
   - 鼠标移到节点上显示连接桩（圆点）
   - 从一个节点的连接桩拖到另一个节点

4. **删除节点**
   - 右键点击节点
   - 选择"删除节点"

5. **添加子节点**
   - 右键点击父节点
   - 选择"添加子节点"
   - 系统自动创建连接

### 画布操作

- 🖱️ **平移**：按住 `Shift` + 拖拽画布
- 🔍 **缩放**：按住 `Ctrl/Cmd` + 滚轮
- 📐 **自动布局**：点击工具栏"自动布局"按钮
- 🎯 **居中显示**：点击工具栏"居中"按钮

---

## 📦 Step 3: 数据导出

### 导出 JSON

```jsx
// 点击工具栏"导出"按钮
// 自动下载 flowchart.json 文件

// 或通过代码导出
const data = graphRef.current.toJSON()
console.log(data)
```

### 导出数据格式

```json
{
  "nodes": [
    {
      "id": "node-xxx",
      "shape": "boot-node",
      "x": 100,
      "y": 50,
      "label": "bootId=1",
      "data": {
        "type": "boot",
        "bootId": "1"
      }
    }
  ],
  "edges": [
    {
      "source": "node-xxx",
      "target": "node-yyy"
    }
  ]
}
```

---

## 🎨 Step 4: 节点类型说明

### 可用的节点类型

| 类型 | 节点名称 | 颜色 | 使用场景 |
|------|---------|------|---------|
| boot-node | Boot节点 | 🔴 红色 | 流程启动、根节点 |
| event-node | Event节点 | 🟣 紫色 | 事件处理 |
| action-node | Action节点 | 🟡 黄色 | 操作执行 |
| pending-node | Pending节点 | 🟢 绿色虚线 | 待定状态 |
| normal-node | Normal节点 | 🔵 蓝色 | 通用节点 |

---

## 💡 实用技巧

### 1. 快捷键

| 操作 | 快捷键 |
|------|--------|
| 平移画布 | `Shift` + 拖拽 |
| 缩放画布 | `Ctrl/Cmd` + 滚轮 |
| 编辑节点 | 双击节点 |
| 节点菜单 | 右键节点 |

### 2. 节点编辑

**Boot 节点**：
- 显示名称：`bootId=1`
- 数据字段：`{ type: 'boot', bootId: '1' }`

**Event 节点**：
- 显示名称：`event-id:01`
- 数据字段：`{ type: 'event', eventId: '01' }`

### 3. 自动布局

当节点位置混乱时：
1. 点击工具栏"自动布局"按钮
2. 系统自动优化节点位置
3. 树形结构清晰展示

### 4. 展开/折叠

对于有子节点的节点：
1. 右键点击节点
2. 选择"展开节点"或"折叠节点"
3. 子树自动显示/隐藏

---

## 🔧 常见场景

### 场景 1：创建简单流程

```jsx
// 步骤：
// 1. 从左侧拖一个 Boot 节点到画布
// 2. 右键 Boot 节点 -> 添加子节点
// 3. 双击子节点编辑内容
// 4. 继续添加更多子节点
// 5. 点击"自动布局"优化排列
```

### 场景 2：创建事件流

```jsx
// 步骤：
// 1. 添加 Boot 节点作为根节点
// 2. 为 Boot 节点添加多个 Event 子节点
// 3. 编辑每个 Event 节点的 eventId
// 4. 为某些 Event 节点添加 Action 子节点
// 5. 使用自动布局优化显示
```

### 场景 3：决策树

```jsx
// 步骤：
// 1. 创建根节点（Normal 节点）
// 2. 添加多个分支（子节点）
// 3. 为每个分支继续添加子节点
// 4. 使用展开/折叠功能管理复杂树
```

---

## 🐛 常见问题

### Q1: 节点无法拖动？
**A:** 节点默认可拖动。如果无法拖动，检查是否在拖拽过程中意外按住了 Shift 键（会触发画布平移）。

### Q2: 无法创建连接线？
**A:** 
1. 确保鼠标从连接桩（圆点）开始拖拽
2. 确保拖到另一个节点的连接桩上
3. 鼠标悬停在节点上时会显示连接桩

### Q3: 如何保存数据？
**A:**
```jsx
// 方式 1: 使用工具栏导出按钮（自动下载文件）
// 方式 2: 通过代码获取
const data = graphRef.current.toJSON()
// 发送到后端保存
await api.saveFlowData(data)
```

### Q4: 如何加载已有数据？
**A:**
```jsx
// 在 initDemoData 函数中替换为你的数据
graph.fromJSON(yourData)
```

### Q5: 节点样式如何自定义？
**A:** 修改 `index.scss` 文件中的样式，或在 `registerCustomNodes` 函数中修改节点配置。

---

## 📚 进阶学习

完成快速开始后，可以继续学习：

1. **README.md** - 完整功能介绍
2. **API.md** - 详细 API 文档
3. **DEPENDENCIES.md** - 依赖和配置
4. **SUMMARY.md** - 项目总结

---

## 🎯 下一步

现在你已经学会了基本使用，可以：

✅ 创建自己的流程图  
✅ 导出和保存数据  
✅ 自定义节点样式  
✅ 集成到项目中  

---

## 💬 需要帮助？

查看完整文档：
- 📖 [README.md](./README.md) - 使用指南
- 📘 [API.md](./API.md) - API 文档
- 🔧 [DEPENDENCIES.md](./DEPENDENCIES.md) - 依赖说明

---

## 🎉 开始创建吧！

```jsx
import FlowNodeEditor from '@/components/node'

export default function MyFlow() {
  return <FlowNodeEditor />
}
```

**祝你使用愉快！** 🚀

