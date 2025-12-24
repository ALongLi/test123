import React, { useEffect, useRef, useState } from 'react'
import { Graph, Shape } from '@antv/x6'
import { Addon } from '@antv/x6'
import { Button, Modal, Input, Select, message, Space, Tooltip, Tag, Form, InputNumber } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ExpandOutlined,
  ShrinkOutlined,
  DownloadOutlined,
  BranchesOutlined,
} from '@ant-design/icons'
import './index.scss'

/**
 * 流程图节点组件 - 增强版
 * 功能：支持节点拖拽、新增、编辑、删除、展开/折叠、自动布局
 * 技术栈：@antv/x6 + React + Ant Design
 * 
 * 节点类型：
 * - boot-node: 启动节点 (红色)
 * - event-node: 事件节点 (紫色)
 * - pending-node: 待定节点 (绿色虚线)
 * - action-node: 操作节点 (黄色)
 */
const FlowNodeEditor = () => {
  const containerRef = useRef(null)
  const stencilContainerRef = useRef(null)
  const graphRef = useRef(null)
  const stencilRef = useRef(null)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [currentNode, setCurrentNode] = useState(null)
  const [nodeForm] = Form.useForm()
  const [collapsedNodes, setCollapsedNodes] = useState(new Set())

  // 初始化画布
  useEffect(() => {
    if (!containerRef.current) return

    // 创建 Graph 实例
    const graph = new Graph({
      container: containerRef.current,
      width: 1200,
      height: 800,
      background: {
        color: '#f5f5f5',
      },
      grid: {
        size: 10,
        visible: true,
        type: 'dot',
        args: {
          color: '#d0d0d0',
          thickness: 1,
        },
      },
      // 画布平移和缩放
      panning: {
        enabled: true,
        modifiers: 'shift',
      },
      mousewheel: {
        enabled: true,
        modifiers: ['ctrl', 'meta'],
      },
      // 节点可移动
      interacting: {
        nodeMovable: true,
      },
      // 连线规则
      connecting: {
        router: {
          name: 'manhattan',
          args: {
            padding: 1,
          },
        },
        connector: {
          name: 'rounded',
          args: {
            radius: 8,
          },
        },
        anchor: 'center',
        connectionPoint: 'anchor',
        allowBlank: false,
        snap: {
          radius: 20,
        },
        createEdge() {
          return new Shape.Edge({
            attrs: {
              line: {
                stroke: '#a0a0a0',
                strokeWidth: 2,
                targetMarker: {
                  name: 'classic',
                  size: 8,
                },
              },
            },
            zIndex: 0,
          })
        },
        validateConnection({ targetMagnet }) {
          return !!targetMagnet
        },
      },
      // 高亮选项
      highlighting: {
        magnetAdsorbed: {
          name: 'stroke',
          args: {
            attrs: {
              fill: '#5F95FF',
              stroke: '#5F95FF',
            },
          },
        },
      },
    })

    graphRef.current = graph

    // 注册自定义节点
    registerCustomNodes()

    // 添加示例节点
    initDemoData(graph)

    // 初始化侧边栏
    initStencil(graph)

    // 绑定事件
    bindEvents(graph)

    // 清理函数
    return () => {
      graph.dispose()
    }
  }, [])

  // 自动布局算法 - 树形布局
  const autoLayout = (graph) => {
    const nodes = graph.getNodes()
    const edges = graph.getEdges()

    if (nodes.length === 0) return

    // 找到根节点（没有入边的节点）
    const incomingEdgesCount = {}
    nodes.forEach((node) => {
      incomingEdgesCount[node.id] = 0
    })

    edges.forEach((edge) => {
      const targetId = edge.getTargetCellId()
      incomingEdgesCount[targetId] = (incomingEdgesCount[targetId] || 0) + 1
    })

    const rootNodes = nodes.filter((node) => incomingEdgesCount[node.id] === 0)

    if (rootNodes.length === 0) return

    // 层级布局参数
    const HORIZONTAL_SPACING = 120 // 水平间距
    const VERTICAL_SPACING = 130 // 垂直间距
    const START_X = 100
    const START_Y = 50

    // 构建树结构
    const getChildren = (nodeId) => {
      return edges
        .filter((edge) => edge.getSourceCellId() === nodeId)
        .map((edge) => graph.getCellById(edge.getTargetCellId()))
    }

    // 计算每个节点的位置
    const levelNodes = {} // 记录每层的节点

    const layoutTree = (node, level = 0, offsetX = 0) => {
      if (!levelNodes[level]) {
        levelNodes[level] = []
      }
      levelNodes[level].push(node)

      const children = getChildren(node.id)
      const childCount = children.length

      if (childCount > 0) {
        const totalWidth = childCount * HORIZONTAL_SPACING
        let childX = offsetX - totalWidth / 2 + HORIZONTAL_SPACING / 2

        children.forEach((child) => {
          layoutTree(child, level + 1, childX)
          childX += HORIZONTAL_SPACING
        })

        // 父节点居中于子节点
        const firstChild = children[0]
        const lastChild = children[childCount - 1]
        const centerX = (firstChild.position().x + lastChild.position().x) / 2
        node.position(centerX, level * VERTICAL_SPACING + START_Y)
      } else {
        node.position(offsetX, level * VERTICAL_SPACING + START_Y)
      }
    }

    // 从根节点开始布局
    rootNodes.forEach((rootNode, index) => {
      const offsetX = START_X + index * 500
      layoutTree(rootNode, 0, offsetX)
    })

    // 调整同层节点间距，避免重叠
    Object.keys(levelNodes).forEach((level) => {
      const nodesInLevel = levelNodes[level]
      nodesInLevel.sort((a, b) => a.position().x - b.position().x)

      for (let i = 1; i < nodesInLevel.length; i++) {
        const prevNode = nodesInLevel[i - 1]
        const currentNode = nodesInLevel[i]
        const minDistance = 100

        if (currentNode.position().x - prevNode.position().x < minDistance) {
          currentNode.position(prevNode.position().x + minDistance, currentNode.position().y)
        }
      }
    })

    graph.centerContent()
  }

  // 注册自定义节点样式
  const registerCustomNodes = () => {
    // 基础节点配置
    const baseNodeConfig = {
      inherit: 'circle',
      width: 80,
      height: 80,
      attrs: {
        body: {
          strokeWidth: 2,
        },
        text: {
          fontSize: 12,
          fill: '#262626',
          textWrap: {
            width: 70,
            height: 60,
            ellipsis: true,
          },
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
                stroke: '#31d0c6',
                strokeWidth: 2,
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
                stroke: '#31d0c6',
                strokeWidth: 2,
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
    }

    // Boot 节点 (红色)
    Graph.registerNode(
      'boot-node',
      {
        ...baseNodeConfig,
        attrs: {
          ...baseNodeConfig.attrs,
          body: {
            ...baseNodeConfig.attrs.body,
            stroke: '#ff4d4f',
            fill: '#fff1f0',
          },
          text: {
            ...baseNodeConfig.attrs.text,
            fill: '#cf1322',
            fontWeight: 'bold',
          },
        },
      },
      true
    )

    // Event 节点 (紫色)
    Graph.registerNode(
      'event-node',
      {
        ...baseNodeConfig,
        attrs: {
          ...baseNodeConfig.attrs,
          body: {
            ...baseNodeConfig.attrs.body,
            stroke: '#722ed1',
            fill: '#f9f0ff',
          },
          text: {
            ...baseNodeConfig.attrs.text,
            fill: '#531dab',
          },
        },
      },
      true
    )

    // 待定节点 (绿色虚线)
    Graph.registerNode(
      'pending-node',
      {
        ...baseNodeConfig,
        attrs: {
          ...baseNodeConfig.attrs,
          body: {
            ...baseNodeConfig.attrs.body,
            strokeDasharray: '5 5',
            stroke: '#52c41a',
            fill: '#f6ffed',
          },
          text: {
            ...baseNodeConfig.attrs.text,
            fill: '#389e0d',
          },
        },
      },
      true
    )

    // Action 节点 (黄色)
    Graph.registerNode(
      'action-node',
      {
        ...baseNodeConfig,
        attrs: {
          ...baseNodeConfig.attrs,
          body: {
            ...baseNodeConfig.attrs.body,
            stroke: '#faad14',
            fill: '#fffbe6',
          },
          text: {
            ...baseNodeConfig.attrs.text,
            fill: '#d48806',
          },
        },
      },
      true
    )

    // 普通节点 (蓝色)
    Graph.registerNode(
      'normal-node',
      {
        ...baseNodeConfig,
        attrs: {
          ...baseNodeConfig.attrs,
          body: {
            ...baseNodeConfig.attrs.body,
            stroke: '#1890ff',
            fill: '#e6f7ff',
          },
          text: {
            ...baseNodeConfig.attrs.text,
            fill: '#0050b3',
          },
        },
      },
      true
    )
  }

  // 初始化侧边栏拖拽面板
  const initStencil = (graph) => {
    const stencil = new Addon.Stencil({
      title: '节点面板',
      target: graph,
      stencilGraphWidth: 200,
      stencilGraphHeight: 400,
      collapsable: true,
      groups: [
        {
          title: '基础节点',
          name: 'basic',
        },
        {
          title: '业务节点',
          name: 'business',
        },
      ],
      layoutOptions: {
        columns: 1,
        columnWidth: 80,
        rowHeight: 90,
      },
    })

    if (stencilContainerRef.current) {
      stencilContainerRef.current.appendChild(stencil.container)
    }

    // 创建节点模板
    const bootNode = graph.createNode({
      shape: 'boot-node',
      label: 'Boot节点',
      data: { type: 'boot', bootId: '' },
    })

    const eventNode = graph.createNode({
      shape: 'event-node',
      label: 'Event节点',
      data: { type: 'event', eventId: '' },
    })

    const pendingNode = graph.createNode({
      shape: 'pending-node',
      label: '待定节点',
      data: { type: 'pending' },
    })

    const actionNode = graph.createNode({
      shape: 'action-node',
      label: 'Action节点',
      data: { type: 'action' },
    })

    const normalNode = graph.createNode({
      shape: 'normal-node',
      label: '普通节点',
      data: { type: 'normal' },
    })

    // 将节点添加到分组
    stencil.load([bootNode, eventNode, normalNode], 'basic')
    stencil.load([pendingNode, actionNode], 'business')

    stencilRef.current = stencil
  }

  // 初始化示例数据 - 模拟图片中的结构
  const initDemoData = (graph) => {
    // 创建 Boot 根节点
    const bootNode = graph.addNode({
      shape: 'boot-node',
      x: 500,
      y: 50,
      label: 'bootId=1',
      data: { type: 'boot', bootId: '1', collapsed: false },
    })

    // 第一层 Event 节点
    const event1 = graph.addNode({
      shape: 'event-node',
      x: 250,
      y: 180,
      label: 'event-id:01',
      data: { type: 'event', eventId: '01', parentId: bootNode.id },
    })

    const event2 = graph.addNode({
      shape: 'event-node',
      x: 450,
      y: 180,
      label: 'event-id:02',
      data: { type: 'event', eventId: '02', parentId: bootNode.id },
    })

    const event3 = graph.addNode({
      shape: 'event-node',
      x: 650,
      y: 180,
      label: 'event-id:03',
      data: { type: 'event', eventId: '03', parentId: bootNode.id },
    })

    const event4 = graph.addNode({
      shape: 'event-node',
      x: 850,
      y: 180,
      label: 'event-id:04',
      data: { type: 'event', eventId: '04', parentId: bootNode.id },
    })

    // 第二层节点（event2的子节点）
    const action1 = graph.addNode({
      shape: 'action-node',
      x: 350,
      y: 310,
      label: 'config-01',
      data: { type: 'action', parentId: event2.id },
    })

    const pending1 = graph.addNode({
      shape: 'pending-node',
      x: 450,
      y: 310,
      label: '待定',
      data: { type: 'pending', parentId: event2.id },
    })

    const normal1 = graph.addNode({
      shape: 'normal-node',
      x: 550,
      y: 310,
      label: '处理节点',
      data: { type: 'normal', parentId: event2.id },
    })

    // 创建连接线
    const edges = [
      { source: bootNode, target: event1, label: 'type=contains' },
      { source: bootNode, target: event2, label: 'type=contains' },
      { source: bootNode, target: event3, label: 'type=contains' },
      { source: bootNode, target: event4, label: 'type=contains' },
      { source: event2, target: action1 },
      { source: event2, target: pending1 },
      { source: event2, target: normal1 },
    ]

    edges.forEach(({ source, target, label }) => {
      graph.addEdge({
        source,
        target,
        attrs: {
          line: {
            stroke: '#a0a0a0',
            strokeWidth: 2,
            targetMarker: {
              name: 'classic',
              size: 8,
            },
          },
        },
        labels: label
          ? [
              {
                attrs: {
                  label: {
                    text: label,
                    fill: '#666',
                    fontSize: 12,
                  },
                  body: {
                    fill: '#ffeaa7',
                    stroke: '#fdcb6e',
                    strokeWidth: 1,
                    rx: 4,
                    ry: 4,
                  },
                },
              },
            ]
          : [],
      })
    })

    // 自动布局
    setTimeout(() => {
      autoLayout(graph)
    }, 100)
  }

  // 绑定事件
  const bindEvents = (graph) => {
    // 节点点击事件
    graph.on('node:click', ({ node }) => {
      console.log('节点被点击:', node.id, node.getData())
      message.info(`点击了节点: ${node.label}`)
    })

    // 节点双击编辑
    graph.on('node:dblclick', ({ node }) => {
      handleEditNode(node)
    })

    // 节点右键菜单
    graph.on('node:contextmenu', ({ e, node }) => {
      e.preventDefault()
      showContextMenu(e, node)
    })

    // 连接完成事件
    graph.on('edge:connected', ({ edge }) => {
      console.log('连接创建:', edge)
      message.success('节点连接成功')
    })

    // 节点移动事件
    graph.on('node:moved', ({ node }) => {
      console.log('节点移动:', node.id, node.position())
    })
  }

  // 显示右键菜单
  const showContextMenu = (e, node) => {
    const isCollapsed = collapsedNodes.has(node.id)
    const hasChildren =
      graphRef.current?.getOutgoingEdges(node)?.filter(Boolean).length > 0

    Modal.confirm({
      title: '节点操作',
      content: (
        <Space direction="vertical" style={{ width: '100%' }}>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              Modal.destroyAll()
              handleEditNode(node)
            }}
            block
          >
            编辑节点
          </Button>
          <Button
            icon={<PlusOutlined />}
            onClick={() => {
              Modal.destroyAll()
              handleAddChildNode(node)
            }}
            block
          >
            添加子节点
          </Button>
          {hasChildren && (
            <Button
              icon={isCollapsed ? <ExpandOutlined /> : <ShrinkOutlined />}
              onClick={() => {
                Modal.destroyAll()
                handleToggleCollapse(node)
              }}
              block
            >
              {isCollapsed ? '展开节点' : '折叠节点'}
            </Button>
          )}
          <Button
            icon={<DeleteOutlined />}
            danger
            onClick={() => {
              Modal.destroyAll()
              handleDeleteNode(node)
            }}
            block
          >
            删除节点
          </Button>
        </Space>
      ),
      footer: null,
      width: 300,
    })
  }

  // 添加新节点
  const handleAddNode = () => {
    if (!graphRef.current) return

    const graph = graphRef.current
    const nodes = graph.getNodes()
    const lastNode = nodes[nodes.length - 1]
    const position = lastNode
      ? { x: lastNode.position().x + 150, y: lastNode.position().y }
      : { x: 100, y: 100 }

    graph.addNode({
      shape: 'custom-node',
      x: position.x,
      y: position.y,
      label: `节点${nodes.length + 1}`,
      data: { type: 'normal' },
    })

    message.success('节点添加成功')
  }

  // 编辑节点
  const handleEditNode = (node) => {
    setCurrentNode(node)
    const nodeData = node.getData() || {}
    nodeForm.setFieldsValue({
      label: node.getAttrs()?.text?.text || node.label || '',
      type: nodeData.type || 'normal',
      eventId: nodeData.eventId || '',
      bootId: nodeData.bootId || '',
    })
    setEditModalVisible(true)
  }

  // 保存编辑
  const handleSaveEdit = () => {
    if (!currentNode) return

    nodeForm
      .validateFields()
      .then((values) => {
        const { label, type, eventId, bootId } = values

        // 更新节点显示文本
        currentNode.setAttrs({
          text: {
            text: label,
          },
        })

        // 更新节点数据
        currentNode.setData({
          ...currentNode.getData(),
          type,
          eventId: eventId || undefined,
          bootId: bootId || undefined,
        })

        // 根据类型更新节点样式
        const shapeMap = {
          boot: 'boot-node',
          event: 'event-node',
          pending: 'pending-node',
          action: 'action-node',
          normal: 'normal-node',
        }

        if (shapeMap[type]) {
          currentNode.prop('shape', shapeMap[type])
        }

        message.success('节点更新成功')
        setEditModalVisible(false)
        setCurrentNode(null)
      })
      .catch((error) => {
        console.error('表单验证失败:', error)
      })
  }

  // 添加子节点
  const handleAddChildNode = (parentNode) => {
    if (!graphRef.current || !parentNode) return

    const graph = graphRef.current
    const parentPos = parentNode.position()
    const children = graph
      .getOutgoingEdges(parentNode)
      ?.map((edge) => edge.getTargetCell())
      .filter(Boolean)

    const childCount = children?.length || 0
    const offsetX = childCount * 120

    const newNode = graph.addNode({
      shape: 'normal-node',
      x: parentPos.x + offsetX,
      y: parentPos.y + 150,
      label: `子节点${childCount + 1}`,
      data: {
        type: 'normal',
        parentId: parentNode.id,
      },
    })

    graph.addEdge({
      source: parentNode,
      target: newNode,
      attrs: {
        line: {
          stroke: '#a0a0a0',
          strokeWidth: 2,
          targetMarker: {
            name: 'classic',
            size: 8,
          },
        },
      },
    })

    // 重新布局
    setTimeout(() => {
      autoLayout(graph)
    }, 100)

    message.success('子节点添加成功')
  }

  // 展开/折叠节点
  const handleToggleCollapse = (node) => {
    if (!graphRef.current || !node) return

    const graph = graphRef.current
    const nodeId = node.id
    const isCollapsed = collapsedNodes.has(nodeId)

    // 获取所有后代节点
    const getDescendants = (nodeId) => {
      const children = graph
        .getOutgoingEdges(graph.getCellById(nodeId))
        ?.map((edge) => edge.getTargetCell())
        .filter(Boolean)

      let descendants = [...children]
      children.forEach((child) => {
        descendants = descendants.concat(getDescendants(child.id))
      })

      return descendants
    }

    const descendants = getDescendants(nodeId)

    if (isCollapsed) {
      // 展开：显示所有后代节点
      descendants.forEach((descendant) => {
        descendant.show()
        // 显示相关的边
        graph.getConnectedEdges(descendant).forEach((edge) => {
          if (
            !collapsedNodes.has(edge.getSourceCellId()) &&
            !collapsedNodes.has(edge.getTargetCellId())
          ) {
            edge.show()
          }
        })
      })
      setCollapsedNodes((prev) => {
        const newSet = new Set(prev)
        newSet.delete(nodeId)
        return newSet
      })
      message.info('节点已展开')
    } else {
      // 折叠：隐藏所有后代节点
      descendants.forEach((descendant) => {
        descendant.hide()
        // 隐藏相关的边
        graph.getConnectedEdges(descendant).forEach((edge) => edge.hide())
      })
      setCollapsedNodes((prev) => new Set(prev).add(nodeId))
      message.info('节点已折叠')
    }
  }

  // 删除节点
  const handleDeleteNode = (node) => {
    if (!graphRef.current) return

    Modal.confirm({
      title: '确认删除',
      content: `确定要删除节点 "${node.label}" 吗？`,
      onOk: () => {
        graphRef.current.removeNode(node)
        message.success('节点删除成功')
      },
    })
  }

  // 清空画布
  const handleClear = () => {
    Modal.confirm({
      title: '确认清空',
      content: '确定要清空整个画布吗？',
      onOk: () => {
        graphRef.current.clearCells()
        message.success('画布已清空')
      },
    })
  }

  // 导出数据
  const handleExport = () => {
    if (!graphRef.current) return

    const data = graphRef.current.toJSON()
    console.log('导出数据:', data)
    message.success('数据已导出到控制台')

    // 可以进一步处理导出为文件
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'flowchart.json'
    a.click()
  }

  // 居中显示
  const handleCenter = () => {
    if (!graphRef.current) return
    graphRef.current.centerContent()
    message.success('画布已居中')
  }

  // 缩放
  const handleZoom = (type) => {
    if (!graphRef.current) return

    if (type === 'in') {
      graphRef.current.zoom(0.1)
    } else if (type === 'out') {
      graphRef.current.zoom(-0.1)
    } else {
      graphRef.current.zoomTo(1)
    }
  }

  // 自动布局
  const handleAutoLayout = () => {
    if (!graphRef.current) return
    autoLayout(graphRef.current)
    message.success('布局已优化')
  }

  return (
    <div className="flow-node-editor">
      {/* 工具栏 */}
      <div className="toolbar">
        <Space size="middle">
          <Tooltip title="添加根节点">
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddNode}>
              添加节点
            </Button>
          </Tooltip>
          <Tooltip title="自动优化布局">
            <Button icon={<BranchesOutlined />} onClick={handleAutoLayout}>
              自动布局
            </Button>
          </Tooltip>
          <Tooltip title="放大画布">
            <Button onClick={() => handleZoom('in')}>放大</Button>
          </Tooltip>
          <Tooltip title="缩小画布">
            <Button onClick={() => handleZoom('out')}>缩小</Button>
          </Tooltip>
          <Tooltip title="重置缩放">
            <Button onClick={() => handleZoom('reset')}>重置</Button>
          </Tooltip>
          <Tooltip title="居中显示">
            <Button onClick={handleCenter}>居中</Button>
          </Tooltip>
          <Tooltip title="导出JSON">
            <Button icon={<DownloadOutlined />} onClick={handleExport}>
              导出
            </Button>
          </Tooltip>
          <Tooltip title="清空画布">
            <Button danger onClick={handleClear}>
              清空
            </Button>
          </Tooltip>
        </Space>
        <div className="tips">
          <Space>
            <Tag color="blue">拖拽左侧面板添加节点</Tag>
            <Tag color="green">双击节点编辑</Tag>
            <Tag color="orange">右键显示菜单</Tag>
            <Tag color="purple">Shift+拖拽移动画布</Tag>
            <Tag color="red">Ctrl+滚轮缩放</Tag>
          </Space>
        </div>
      </div>

      {/* 主容器 */}
      <div className="main-container">
        {/* 左侧节点面板 */}
        <div className="stencil-container" ref={stencilContainerRef} />

        {/* 画布区域 */}
        <div className="canvas-wrapper">
          <div className="canvas-container" ref={containerRef} />
          
          {/* 图例说明 */}
          <div className="legend">
            <div className="legend-title">节点类型</div>
            <Space direction="vertical" size="small">
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#ff4d4f' }} />
                <span>Boot节点 - 启动节点</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#722ed1' }} />
                <span>Event节点 - 事件节点</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#faad14' }} />
                <span>Action节点 - 操作节点</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#52c41a', border: '2px dashed #52c41a' }} />
                <span>Pending节点 - 待定节点</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#1890ff' }} />
                <span>Normal节点 - 普通节点</span>
              </div>
            </Space>
          </div>
        </div>
      </div>

      {/* 编辑节点弹窗 */}
      <Modal
        title="编辑节点"
        open={editModalVisible}
        onOk={handleSaveEdit}
        onCancel={() => {
          setEditModalVisible(false)
          setCurrentNode(null)
        }}
        okText="保存"
        cancelText="取消"
        width={500}
      >
        <Form form={nodeForm} layout="vertical">
          <Form.Item
            label="节点名称"
            name="label"
            rules={[{ required: true, message: '请输入节点名称' }]}
          >
            <Input placeholder="请输入节点名称" />
          </Form.Item>

          <Form.Item
            label="节点类型"
            name="type"
            rules={[{ required: true, message: '请选择节点类型' }]}
          >
            <Select placeholder="请选择节点类型">
              <Select.Option value="boot">
                <Tag color="red">Boot节点</Tag> - 启动节点
              </Select.Option>
              <Select.Option value="event">
                <Tag color="purple">Event节点</Tag> - 事件节点
              </Select.Option>
              <Select.Option value="action">
                <Tag color="orange">Action节点</Tag> - 操作节点
              </Select.Option>
              <Select.Option value="pending">
                <Tag color="green">Pending节点</Tag> - 待定节点
              </Select.Option>
              <Select.Option value="normal">
                <Tag color="blue">Normal节点</Tag> - 普通节点
              </Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          >
            {({ getFieldValue }) => {
              const nodeType = getFieldValue('type')
              
              return (
                <>
                  {nodeType === 'boot' && (
                    <Form.Item label="Boot ID" name="bootId">
                      <InputNumber
                        style={{ width: '100%' }}
                        placeholder="请输入 Boot ID"
                        min={1}
                      />
                    </Form.Item>
                  )}

                  {nodeType === 'event' && (
                    <Form.Item label="Event ID" name="eventId">
                      <Input placeholder="请输入 Event ID，如: 01, 02" />
                    </Form.Item>
                  )}
                </>
              )
            }}
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default FlowNodeEditor

