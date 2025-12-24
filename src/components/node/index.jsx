import React, { useEffect, useRef, useState } from 'react'
import { Graph, Shape } from '@antv/x6'
import { Addon } from '@antv/x6'
import { Button, Modal, Input, Select, message, Space, Tooltip, Tag, Form, InputNumber, Typography } from 'antd'

const { Text } = Typography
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
  const highlightTimerRef = useRef(null) // 高亮定时器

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
      // 节点可移动（通过函数动态判断）
      interacting: {
        nodeMovable(view) {
          const node = view.cell
          return !node.getData()?.locked // 锁定的节点不可移动
        },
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
    // 基础椭圆节点配置
    const baseEllipseConfig = {
      inherit: 'ellipse',
      width: 90,
      height: 60,
      attrs: {
        body: {
          strokeWidth: 2,
          rx: 45,
          ry: 30,
        },
        text: {
          fontSize: 12,
          fill: '#262626',
          fontFamily: 'Arial, sans-serif',
          textWrap: {
            width: 80,
            height: 50,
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

    // 基础圆角矩形配置（用于sbid等节点）
    const baseRectConfig = {
      inherit: 'rect',
      width: 90,
      height: 50,
      attrs: {
        body: {
          strokeWidth: 2,
          rx: 20,
          ry: 20,
        },
        text: {
          fontSize: 12,
          fill: '#262626',
          fontFamily: 'Arial, sans-serif',
          textWrap: {
            width: 80,
            height: 40,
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

    // Boot 节点 (红色椭圆) - 对应图片中的 bootId 节点
    Graph.registerNode(
      'boot-node',
      {
        ...baseEllipseConfig,
        attrs: {
          ...baseEllipseConfig.attrs,
          body: {
            ...baseEllipseConfig.attrs.body,
            stroke: '#ff6b6b',
            strokeWidth: 2,
            fill: '#ffe0e0',
          },
          text: {
            ...baseEllipseConfig.attrs.text,
            fill: '#d63031',
            fontWeight: 'bold',
          },
        },
      },
      true
    )

    // Event 节点 (紫色椭圆) - 对应图片中的 eventId 节点
    Graph.registerNode(
      'event-node',
      {
        ...baseEllipseConfig,
        attrs: {
          ...baseEllipseConfig.attrs,
          body: {
            ...baseEllipseConfig.attrs.body,
            stroke: '#a29bfe',
            strokeWidth: 2,
            fill: '#e8e4ff',
          },
          text: {
            ...baseEllipseConfig.attrs.text,
            fill: '#6c5ce7',
          },
        },
      },
      true
    )

    // Client 节点 (红色椭圆高亮) - 对应图片中高亮的节点
    Graph.registerNode(
      'client-node',
      {
        ...baseEllipseConfig,
        attrs: {
          ...baseEllipseConfig.attrs,
          body: {
            ...baseEllipseConfig.attrs.body,
            stroke: '#ff6b6b',
            strokeWidth: 3,
            fill: '#ff7675',
          },
          text: {
            ...baseEllipseConfig.attrs.text,
            fill: '#fff',
            fontWeight: 'bold',
          },
        },
      },
      true
    )

    // SBID 节点 (橙色圆角矩形) - 对应图片中的 sbid 节点
    Graph.registerNode(
      'sbid-node',
      {
        ...baseRectConfig,
        attrs: {
          ...baseRectConfig.attrs,
          body: {
            ...baseRectConfig.attrs.body,
            stroke: '#fdcb6e',
            strokeWidth: 2,
            fill: '#ffeaa7',
          },
          text: {
            ...baseRectConfig.attrs.text,
            fill: '#e17055',
          },
        },
      },
      true
    )

    // OAID 节点 (灰色虚线椭圆) - 对应图片中的 oaid 节点
    Graph.registerNode(
      'oaid-node',
      {
        ...baseEllipseConfig,
        attrs: {
          ...baseEllipseConfig.attrs,
          body: {
            ...baseEllipseConfig.attrs.body,
            strokeDasharray: '5 5',
            stroke: '#b2bec3',
            strokeWidth: 2,
            fill: '#f5f6fa',
          },
          text: {
            ...baseEllipseConfig.attrs.text,
            fill: '#636e72',
          },
        },
      },
      true
    )

    // Normal 节点 (蓝色椭圆)
    Graph.registerNode(
      'normal-node',
      {
        ...baseEllipseConfig,
        attrs: {
          ...baseEllipseConfig.attrs,
          body: {
            ...baseEllipseConfig.attrs.body,
            stroke: '#74b9ff',
            strokeWidth: 2,
            fill: '#dfe6e9',
          },
          text: {
            ...baseEllipseConfig.attrs.text,
            fill: '#0984e3',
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
      label: 'bootId',
      data: { type: 'boot', bootId: '' },
    })

    const eventNode = graph.createNode({
      shape: 'event-node',
      label: 'eventId',
      data: { type: 'event', eventId: '' },
    })

    const clientNode = graph.createNode({
      shape: 'client-node',
      label: 'clientId',
      data: { type: 'client', clientId: '' },
    })

    const sbidNode = graph.createNode({
      shape: 'sbid-node',
      label: 'sbid',
      data: { type: 'sbid' },
    })

    const oaidNode = graph.createNode({
      shape: 'oaid-node',
      label: 'oaid',
      data: { type: 'oaid' },
    })

    const normalNode = graph.createNode({
      shape: 'normal-node',
      label: '普通节点',
      data: { type: 'normal' },
    })

    // 将节点添加到分组
    stencil.load([bootNode, eventNode, clientNode], 'basic')
    stencil.load([sbidNode, oaidNode, normalNode], 'business')

    stencilRef.current = stencil
  }

  // 初始化示例数据 - 模拟参考图片中的结构
  const initDemoData = (graph) => {
    // 第一个流程：eventId03 流程
    const event03 = graph.addNode({
      shape: 'event-node',
      x: 300,
      y: 100,
      label: 'eventId03',
      data: { type: 'event', eventId: '03' },
    })

    const sbid01 = graph.addNode({
      shape: 'sbid-node',
      x: 300,
      y: 200,
      label: 'sbid01',
      data: { type: 'sbid', parentId: event03.id },
    })

    const event01 = graph.addNode({
      shape: 'event-node',
      x: 300,
      y: 300,
      label: 'eventId01',
      data: { type: 'event', parentId: sbid01.id },
    })

    // eventId01 的三个子节点
    const oaid01_1 = graph.addNode({
      shape: 'oaid-node',
      x: 150,
      y: 400,
      label: 'oaid01',
      data: { type: 'oaid', parentId: event01.id },
    })

    const boot01 = graph.addNode({
      shape: 'boot-node',
      x: 300,
      y: 400,
      label: 'bootId01',
      data: { type: 'boot', bootId: '01', parentId: event01.id },
    })

    const client01 = graph.addNode({
      shape: 'client-node',
      x: 450,
      y: 400,
      label: 'clientId01',
      data: { type: 'client', clientId: '01', parentId: event01.id },
    })

    // 同时 eventId03 还有三个顶层 oaid 子节点
    const oaid01_top1 = graph.addNode({
      shape: 'oaid-node',
      x: 100,
      y: 200,
      label: 'oaid01',
      data: { type: 'oaid', parentId: event03.id },
    })

    const oaid01_top2 = graph.addNode({
      shape: 'oaid-node',
      x: 200,
      y: 200,
      label: 'oaid01',
      data: { type: 'oaid', parentId: event03.id },
    })

    const oaid01_top3 = graph.addNode({
      shape: 'oaid-node',
      x: 400,
      y: 200,
      label: 'oaid01',
      data: { type: 'oaid', parentId: event03.id },
    })

    // 第二个流程：eventId05 流程（右侧）
    const event05 = graph.addNode({
      shape: 'event-node',
      x: 700,
      y: 100,
      label: 'eventId05',
      data: { type: 'event', eventId: '05' },
    })

    const client05 = graph.addNode({
      shape: 'client-node',
      x: 700,
      y: 200,
      label: 'clientId05',
      data: { type: 'client', clientId: '05', parentId: event05.id },
    })

    // 第三个流程：sbid02 流程（右下）
    const sbid02 = graph.addNode({
      shape: 'sbid-node',
      x: 700,
      y: 320,
      label: 'sbid02',
      data: { type: 'sbid' },
    })

    const event03_2 = graph.addNode({
      shape: 'event-node',
      x: 700,
      y: 420,
      label: 'eventId03',
      data: { type: 'event', eventId: '03', parentId: sbid02.id },
    })

    // eventId03_2 的三个子节点
    const oaid02 = graph.addNode({
      shape: 'oaid-node',
      x: 550,
      y: 520,
      label: 'oaid02',
      data: { type: 'oaid', parentId: event03_2.id },
    })

    const boot02 = graph.addNode({
      shape: 'boot-node',
      x: 700,
      y: 520,
      label: 'bootId02',
      data: { type: 'boot', bootId: '02', parentId: event03_2.id },
    })

    const client02 = graph.addNode({
      shape: 'oaid-node',
      x: 850,
      y: 520,
      label: 'clientId02',
      data: { type: 'oaid', parentId: event03_2.id },
    })

    // 创建连接线
    const edges = [
      // 第一个流程的边
      { source: event03, target: oaid01_top1 },
      { source: event03, target: oaid01_top2 },
      { source: event03, target: oaid01_top3 },
      { source: event03, target: sbid01 },
      { source: sbid01, target: event01 },
      { source: event01, target: oaid01_1 },
      { source: event01, target: boot01 },
      { source: event01, target: client01 },
      
      // 第二个流程的边
      { source: event05, target: client05 },
      
      // 第三个流程的边
      { source: sbid02, target: event03_2 },
      { source: event03_2, target: oaid02 },
      { source: event03_2, target: boot02 },
      { source: event03_2, target: client02 },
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
                    fontSize: 11,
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

    // 稍微调整布局
    setTimeout(() => {
      graph.centerContent()
    }, 100)
  }

  // 绑定事件
  const bindEvents = (graph) => {
    // 节点点击事件
    graph.on('node:click', ({ node }) => {
      console.log('节点被点击:', node.id, node.getData())
      // 清除之前的高亮
      clearHighlight()
    })

    // 节点双击编辑
    graph.on('node:dblclick', ({ node }) => {
      const isLocked = node.getData()?.locked
      if (isLocked) {
        message.warning('节点已锁定，无法编辑')
        return
      }
      handleEditNode(node)
    })

    // 节点右键菜单
    graph.on('node:contextmenu', ({ e, node }) => {
      e.preventDefault()
      // 高亮显示与该节点关联的边
      highlightRelatedEdges(node)
      showContextMenu(e, node)
    })

    // 画布点击 - 清除高亮
    graph.on('blank:click', () => {
      clearHighlight()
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

    // 节点移动开始 - 检查是否锁定
    graph.on('node:move', ({ node }) => {
      const isLocked = node.getData()?.locked
      if (isLocked) {
        message.warning('节点已锁定，无法移动')
        return false
      }
    })
  }

  // 高亮显示与节点关联的边
  const highlightRelatedEdges = (node) => {
    if (!graphRef.current || !node) return

    // 清除之前的高亮
    clearHighlight()

    const graph = graphRef.current

    // 获取所有与该节点相关的边
    const relatedEdges = graph.getConnectedEdges(node)

    if (relatedEdges && relatedEdges.length > 0) {
      // 高亮显示相关的边
      relatedEdges.forEach((edge) => {
        edge.setAttrs({
          line: {
            stroke: '#ff4d4f', // 红色高亮
            strokeWidth: 3,
            targetMarker: {
              name: 'classic',
              size: 10,
              fill: '#ff4d4f',
            },
          },
        })
        // 标记为已高亮
        edge.setData({ ...edge.getData(), highlighted: true })
      })

      message.success(`已高亮 ${relatedEdges.length} 条关联的边`)

      // 3秒后自动取消高亮
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
      }
      highlightTimerRef.current = setTimeout(() => {
        clearHighlight()
      }, 3000)
    } else {
      message.info('该节点没有关联的边')
    }
  }

  // 清除高亮
  const clearHighlight = () => {
    if (!graphRef.current) return

    const graph = graphRef.current
    const edges = graph.getEdges()

    edges.forEach((edge) => {
      if (edge.getData()?.highlighted) {
        edge.setAttrs({
          line: {
            stroke: '#a0a0a0', // 恢复默认颜色
            strokeWidth: 2,
            targetMarker: {
              name: 'classic',
              size: 8,
              fill: '#a0a0a0',
            },
          },
        })
        // 移除高亮标记
        edge.setData({ ...edge.getData(), highlighted: false })
      }
    })

    // 清除定时器
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current)
      highlightTimerRef.current = null
    }
  }

  // 显示右键菜单
  const showContextMenu = (e, node) => {
    const isCollapsed = collapsedNodes.has(node.id)
    const isLocked = node.getData()?.locked || false
    const hasChildren =
      graphRef.current?.getOutgoingEdges(node)?.filter(Boolean).length > 0

    Modal.confirm({
      title: (
        <div>
          节点操作
          {isLocked && (
            <Tag color="orange" style={{ marginLeft: 8 }}>
              已锁定
            </Tag>
          )}
        </div>
      ),
      content: (
        <Space direction="vertical" style={{ width: '100%' }}>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              Modal.destroyAll()
              handleEditNode(node)
            }}
            block
            disabled={isLocked}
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
            disabled={isLocked}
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
            icon={isLocked ? <i className="anticon">🔓</i> : <i className="anticon">🔒</i>}
            onClick={() => {
              Modal.destroyAll()
              handleToggleLock(node)
            }}
            block
            type={isLocked ? 'default' : 'dashed'}
          >
            {isLocked ? '解锁节点' : '锁定节点'}
          </Button>
          <Button
            icon={<DeleteOutlined />}
            danger
            onClick={() => {
              Modal.destroyAll()
              handleDeleteNode(node)
            }}
            block
            disabled={isLocked}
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
          client: 'client-node',
          sbid: 'sbid-node',
          oaid: 'oaid-node',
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

  // 锁定/解锁节点
  const handleToggleLock = (node) => {
    if (!graphRef.current || !node) return

    const nodeData = node.getData() || {}
    const isLocked = nodeData.locked

    // 切换锁定状态
    node.setData({
      ...nodeData,
      locked: !isLocked,
    })

    // 显示消息
    if (isLocked) {
      message.success('节点已解锁，可以编辑和移动')
    } else {
      message.success('节点已锁定，无法编辑和移动')
    }

    // 更新节点样式（添加锁定标识）
    if (!isLocked) {
      // 锁定时添加边框
      const currentAttrs = node.getAttrs()
      node.setAttrs({
        body: {
          ...currentAttrs.body,
          strokeDasharray: '5 5', // 虚线边框表示锁定
          strokeWidth: 3,
        },
      })
    } else {
      // 解锁时恢复边框
      const currentAttrs = node.getAttrs()
      node.setAttrs({
        body: {
          ...currentAttrs.body,
          strokeDasharray: node.shape === 'pending-node' ? '5 5' : 'none',
          strokeWidth: 2,
        },
      })
    }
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

    // 检查节点是否锁定
    const isLocked = node.getData()?.locked
    if (isLocked) {
      message.warning('节点已锁定，无法删除。请先解锁节点。')
      return
    }

    Modal.confirm({
      title: '确认删除',
      content: `确定要删除节点 "${node.getAttrs()?.text?.text || node.label}" 吗？`,
      okText: '确定',
      cancelText: '取消',
      okType: 'danger',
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
                <span className="legend-dot" style={{ background: '#ffe0e0', border: '2px solid #ff6b6b' }} />
                <span>Boot节点 - bootId</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#e8e4ff', border: '2px solid #a29bfe' }} />
                <span>Event节点 - eventId</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#ff7675', border: '2px solid #ff6b6b' }} />
                <span>Client节点 - clientId</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot legend-rect" style={{ background: '#ffeaa7', border: '2px solid #fdcb6e' }} />
                <span>SBID节点 - sbid</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#f5f6fa', border: '2px dashed #b2bec3' }} />
                <span>OAID节点 - oaid</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#dfe6e9', border: '2px solid #74b9ff' }} />
                <span>Normal节点 - 普通</span>
              </div>
            </Space>
            <div style={{ marginTop: 12, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                💡 右键节点可锁定/解锁
              </Text>
            </div>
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
                <Tag color="red">Boot节点</Tag> - bootId 节点
              </Select.Option>
              <Select.Option value="event">
                <Tag color="purple">Event节点</Tag> - eventId 节点
              </Select.Option>
              <Select.Option value="client">
                <Tag color="volcano">Client节点</Tag> - clientId 节点
              </Select.Option>
              <Select.Option value="sbid">
                <Tag color="orange">SBID节点</Tag> - sbid 节点
              </Select.Option>
              <Select.Option value="oaid">
                <Tag color="default">OAID节点</Tag> - oaid 节点（虚线）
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

