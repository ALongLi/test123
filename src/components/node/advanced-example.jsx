/**
 * 高级流程图组件示例
 * 实现类似图片中的复杂流程图功能
 * - 多层级节点结构
 * - 事件流管理
 * - 节点状态标识
 * - 路由节点
 */
import React, { useEffect, useRef, useState } from 'react'
import { Graph, Shape } from '@antv/x6'
import { Button, Modal, Input, Select, message, Space, Tag, Drawer, Form, InputNumber } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  SaveOutlined,
  UndoOutlined,
  RedoOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  AimOutlined,
} from '@ant-design/icons'
import './index.scss'

const AdvancedFlowEditor = () => {
  const containerRef = useRef(null)
  const graphRef = useRef(null)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [currentNode, setCurrentNode] = useState(null)
  const [nodeForm, setNodeForm] = useState({
    label: '',
    type: 'event',
    eventId: '',
    status: 'active',
  })
  const [propertiesVisible, setPropertiesVisible] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    const graph = new Graph({
      container: containerRef.current,
      width: 1400,
      height: 900,
      background: {
        color: '#fafafa',
      },
      grid: {
        size: 20,
        visible: true,
        type: 'dot',
        args: {
          color: '#e0e0e0',
          thickness: 2,
        },
      },
      panning: {
        enabled: true,
        modifiers: 'shift',
      },
      mousewheel: {
        enabled: true,
        modifiers: ['ctrl', 'meta'],
      },
      interacting: {
        nodeMovable: true,
      },
      connecting: {
        router: {
          name: 'manhattan',
          args: {
            padding: 10,
            maxAllowedDirectionChange: 90,
          },
        },
        connector: {
          name: 'rounded',
          args: {
            radius: 10,
          },
        },
        anchor: 'center',
        connectionPoint: 'anchor',
        allowBlank: false,
        allowLoop: false,
        allowMulti: true,
        snap: {
          radius: 30,
        },
        createEdge() {
          return new Shape.Edge({
            attrs: {
              line: {
                stroke: '#8f8f8f',
                strokeWidth: 2,
                targetMarker: {
                  name: 'classic',
                  size: 8,
                },
              },
            },
            labels: [
              {
                attrs: {
                  label: {
                    text: '',
                  },
                  body: {
                    ref: 'label',
                    fill: '#ffa940',
                    stroke: '#ffa940',
                    strokeWidth: 2,
                    rx: 4,
                    ry: 4,
                  },
                },
              },
            ],
            zIndex: 0,
          })
        },
        validateConnection({ targetMagnet, sourceMagnet }) {
          return !!sourceMagnet && !!targetMagnet
        },
      },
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
      // 启用剪贴板和历史记录
      clipboard: {
        enabled: true,
      },
      keyboard: {
        enabled: true,
        global: false,
      },
      history: {
        enabled: true,
      },
    })

    graphRef.current = graph

    registerCustomNodes()
    initComplexDemoData(graph)
    bindEvents(graph)

    // 键盘快捷键
    graph.bindKey(['ctrl+c', 'meta+c'], () => {
      const cells = graph.getSelectedCells()
      if (cells.length) {
        graph.copy(cells)
        message.success('已复制')
      }
      return false
    })

    graph.bindKey(['ctrl+v', 'meta+v'], () => {
      if (!graph.isClipboardEmpty()) {
        const cells = graph.paste({ offset: 32 })
        graph.cleanSelection()
        graph.select(cells)
        message.success('已粘贴')
      }
      return false
    })

    graph.bindKey(['backspace', 'delete'], () => {
      const cells = graph.getSelectedCells()
      if (cells.length) {
        cells.forEach((cell) => {
          if (cell.getData()?.type !== 'root') {
            graph.removeCell(cell)
          }
        })
      }
      return false
    })

    return () => {
      graph.dispose()
    }
  }, [])

  // 注册自定义节点
  const registerCustomNodes = () => {
    // 根节点 - 红色圆形
    Graph.registerNode(
      'root-node',
      {
        inherit: 'circle',
        width: 100,
        height: 100,
        attrs: {
          body: {
            strokeWidth: 3,
            stroke: '#ff4d4f',
            fill: '#fff1f0',
          },
          text: {
            fontSize: 14,
            fill: '#000',
            fontWeight: 'bold',
          },
        },
        ports: {
          groups: {
            bottom: {
              position: 'bottom',
              attrs: {
                circle: {
                  r: 5,
                  magnet: true,
                  stroke: '#ff4d4f',
                  strokeWidth: 2,
                  fill: '#fff',
                },
              },
            },
          },
          items: [{ group: 'bottom' }],
        },
      },
      true
    )

    // 事件节点 - 普通蓝色
    Graph.registerNode(
      'event-node',
      {
        inherit: 'circle',
        width: 85,
        height: 85,
        attrs: {
          body: {
            strokeWidth: 2,
            stroke: '#1890ff',
            fill: '#e6f7ff',
          },
          text: {
            fontSize: 12,
            fill: '#000',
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
                  stroke: '#1890ff',
                  strokeWidth: 1,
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
                  stroke: '#1890ff',
                  strokeWidth: 1,
                  fill: '#fff',
                },
              },
            },
          },
          items: [{ group: 'top' }, { group: 'bottom' }],
        },
      },
      true
    )

    // 待定节点 - 虚线
    Graph.registerNode(
      'pending-node',
      {
        inherit: 'event-node',
        attrs: {
          body: {
            strokeDasharray: '5 5',
            stroke: '#d9d9d9',
            fill: '#fafafa',
          },
        },
      },
      true
    )

    // 路由节点 - 黄色
    Graph.registerNode(
      'route-node',
      {
        inherit: 'circle',
        width: 85,
        height: 85,
        attrs: {
          body: {
            strokeWidth: 2,
            stroke: '#faad14',
            fill: '#fffbe6',
          },
          text: {
            fontSize: 12,
            fill: '#000',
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
                  stroke: '#faad14',
                  strokeWidth: 1,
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
                  stroke: '#faad14',
                  strokeWidth: 1,
                  fill: '#fff',
                },
              },
            },
          },
          items: [{ group: 'top' }, { group: 'bottom' }],
        },
      },
      true
    )

    // 聚合节点 - 紫色
    Graph.registerNode(
      'aggregate-node',
      {
        inherit: 'circle',
        width: 85,
        height: 85,
        attrs: {
          body: {
            strokeWidth: 2,
            stroke: '#722ed1',
            fill: '#f9f0ff',
          },
          text: {
            fontSize: 12,
            fill: '#000',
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
                  stroke: '#722ed1',
                  strokeWidth: 1,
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
                  stroke: '#722ed1',
                  strokeWidth: 1,
                  fill: '#fff',
                },
              },
            },
          },
          items: [{ group: 'top' }, { group: 'bottom' }],
        },
      },
      true
    )
  }

  // 初始化复杂示例数据（类似图片中的结构）
  const initComplexDemoData = (graph) => {
    // 根节点
    const rootNode = graph.addNode({
      shape: 'root-node',
      x: 650,
      y: 50,
      label: 'Root\nbooId=1',
      data: { type: 'root', bootId: 1 },
    })

    // 第二层 - 事件节点
    const event1 = graph.addNode({
      shape: 'event-node',
      x: 250,
      y: 200,
      label: 'Event\nid=01',
      data: { type: 'event', eventId: '01' },
    })

    const event2 = graph.addNode({
      shape: 'event-node',
      x: 500,
      y: 200,
      label: 'Event\nid=02',
      data: { type: 'event', eventId: '02' },
    })

    const route1 = graph.addNode({
      shape: 'route-node',
      x: 750,
      y: 200,
      label: 'Route\nLevel-1',
      data: { type: 'route', level: 1 },
    })

    const event3 = graph.addNode({
      shape: 'event-node',
      x: 1000,
      y: 200,
      label: 'Event\nid=03',
      data: { type: 'event', eventId: '03' },
    })

    // 第三层
    const event11 = graph.addNode({
      shape: 'event-node',
      x: 150,
      y: 350,
      label: 'Event\nid=11',
      data: { type: 'event', eventId: '11' },
    })

    const event12 = graph.addNode({
      shape: 'pending-node',
      x: 350,
      y: 350,
      label: 'Pending\nid=12',
      data: { type: 'pending', eventId: '12' },
    })

    const aggregate1 = graph.addNode({
      shape: 'aggregate-node',
      x: 650,
      y: 350,
      label: 'Aggregate\nNode',
      data: { type: 'aggregate' },
    })

    const event31 = graph.addNode({
      shape: 'event-node',
      x: 900,
      y: 350,
      label: 'Event\nid=31',
      data: { type: 'event', eventId: '31' },
    })

    const event32 = graph.addNode({
      shape: 'event-node',
      x: 1100,
      y: 350,
      label: 'Event\nid=32',
      data: { type: 'event', eventId: '32' },
    })

    // 第四层
    const finalNode = graph.addNode({
      shape: 'aggregate-node',
      x: 650,
      y: 500,
      label: 'Final\nNode',
      data: { type: 'final' },
    })

    // 创建连接
    const edges = [
      [rootNode, event1],
      [rootNode, event2],
      [rootNode, route1],
      [rootNode, event3],
      [event1, event11],
      [event1, event12],
      [event2, aggregate1],
      [route1, aggregate1],
      [event3, event31],
      [event3, event32],
      [event11, finalNode],
      [event12, finalNode],
      [aggregate1, finalNode],
      [event31, finalNode],
      [event32, finalNode],
    ]

    edges.forEach(([source, target]) => {
      graph.addEdge({
        source,
        target,
        attrs: {
          line: {
            stroke: '#8f8f8f',
            strokeWidth: 2,
          },
        },
      })
    })
  }

  // 绑定事件
  const bindEvents = (graph) => {
    graph.on('node:click', ({ node }) => {
      const data = node.getData()
      message.info(`节点: ${node.label} | 类型: ${data.type}`)
    })

    graph.on('node:dblclick', ({ node }) => {
      handleEditNode(node)
    })

    graph.on('node:contextmenu', ({ e, node }) => {
      e.preventDefault()
      showContextMenu(e, node)
    })

    graph.on('edge:connected', ({ edge }) => {
      message.success('连接创建成功')
    })

    graph.on('node:mouseenter', ({ node }) => {
      node.addTools([
        {
          name: 'boundary',
          args: {
            attrs: {
              fill: '#5F95FF',
              stroke: '#5F95FF',
              strokeWidth: 1,
              fillOpacity: 0.1,
            },
          },
        },
      ])
    })

    graph.on('node:mouseleave', ({ node }) => {
      node.removeTools()
    })
  }

  const showContextMenu = (e, node) => {
    const data = node.getData()
    Modal.confirm({
      title: `节点操作 - ${node.label}`,
      content: (
        <Space direction="vertical" style={{ width: '100%' }}>
          <Button icon={<EditOutlined />} onClick={() => handleEditNode(node)} block>
            编辑节点
          </Button>
          <Button icon={<CopyOutlined />} onClick={() => handleCopyNode(node)} block>
            复制节点
          </Button>
          {data.type !== 'root' && (
            <Button icon={<DeleteOutlined />} danger onClick={() => handleDeleteNode(node)} block>
              删除节点
            </Button>
          )}
        </Space>
      ),
      footer: null,
    })
  }

  const handleAddNode = (type = 'event') => {
    if (!graphRef.current) return

    const graph = graphRef.current
    const nodes = graph.getNodes()
    const position = {
      x: 100 + Math.random() * 500,
      y: 100 + Math.random() * 400,
    }

    let shape = 'event-node'
    let label = `Event\n${nodes.length}`

    if (type === 'route') {
      shape = 'route-node'
      label = `Route\n${nodes.length}`
    } else if (type === 'aggregate') {
      shape = 'aggregate-node'
      label = `Aggregate\n${nodes.length}`
    } else if (type === 'pending') {
      shape = 'pending-node'
      label = `Pending\n${nodes.length}`
    }

    graph.addNode({
      shape,
      x: position.x,
      y: position.y,
      label,
      data: { type, id: nodes.length },
    })

    message.success('节点添加成功')
  }

  const handleEditNode = (node) => {
    const data = node.getData()
    setCurrentNode(node)
    setNodeForm({
      label: node.label || '',
      type: data.type || 'event',
      eventId: data.eventId || '',
      status: data.status || 'active',
    })
    setEditModalVisible(true)
  }

  const handleSaveEdit = () => {
    if (!currentNode) return

    currentNode.setAttrs({
      text: {
        text: nodeForm.label,
      },
    })

    currentNode.setData({
      type: nodeForm.type,
      eventId: nodeForm.eventId,
      status: nodeForm.status,
    })

    message.success('节点更新成功')
    setEditModalVisible(false)
    setCurrentNode(null)
  }

  const handleCopyNode = (node) => {
    if (!graphRef.current) return
    graphRef.current.copy([node])
    const cells = graphRef.current.paste({ offset: 50 })
    graphRef.current.cleanSelection()
    graphRef.current.select(cells)
    message.success('节点复制成功')
  }

  const handleDeleteNode = (node) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除节点 "${node.label}" 吗？`,
      onOk: () => {
        graphRef.current.removeNode(node)
        message.success('节点删除成功')
      },
    })
  }

  const handleUndo = () => {
    if (graphRef.current.canUndo()) {
      graphRef.current.undo()
      message.success('撤销成功')
    } else {
      message.warning('没有可撤销的操作')
    }
  }

  const handleRedo = () => {
    if (graphRef.current.canRedo()) {
      graphRef.current.redo()
      message.success('重做成功')
    } else {
      message.warning('没有可重做的操作')
    }
  }

  return (
    <div className="flow-node-editor advanced-flow-editor">
      <div className="toolbar">
        <Space size="middle">
          <Space.Compact>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAddNode('event')}>
              事件节点
            </Button>
            <Button onClick={() => handleAddNode('route')}>路由节点</Button>
            <Button onClick={() => handleAddNode('aggregate')}>聚合节点</Button>
            <Button onClick={() => handleAddNode('pending')}>待定节点</Button>
          </Space.Compact>

          <Space.Compact>
            <Button icon={<UndoOutlined />} onClick={handleUndo}>
              撤销
            </Button>
            <Button icon={<RedoOutlined />} onClick={handleRedo}>
              重做
            </Button>
          </Space.Compact>

          <Space.Compact>
            <Button icon={<ZoomInOutlined />} onClick={() => graphRef.current?.zoom(0.1)} />
            <Button icon={<ZoomOutOutlined />} onClick={() => graphRef.current?.zoom(-0.1)} />
            <Button icon={<AimOutlined />} onClick={() => graphRef.current?.centerContent()} />
          </Space.Compact>

          <Button icon={<SaveOutlined />} onClick={() => console.log(graphRef.current?.toJSON())}>
            保存
          </Button>
        </Space>

        <div className="tips">
          <Space>
            <Tag color="red">Root - 根节点</Tag>
            <Tag color="blue">Event - 事件节点</Tag>
            <Tag color="gold">Route - 路由节点</Tag>
            <Tag color="purple">Aggregate - 聚合节点</Tag>
            <Tag>Pending - 待定节点</Tag>
          </Space>
        </div>
      </div>

      <div className="canvas-container" ref={containerRef} />

      <Modal
        title="编辑节点"
        open={editModalVisible}
        onOk={handleSaveEdit}
        onCancel={() => setEditModalVisible(false)}
        width={500}
      >
        <Form layout="vertical">
          <Form.Item label="节点标签">
            <Input.TextArea
              value={nodeForm.label}
              onChange={(e) => setNodeForm({ ...nodeForm, label: e.target.value })}
              rows={2}
            />
          </Form.Item>
          <Form.Item label="节点类型">
            <Select
              value={nodeForm.type}
              onChange={(value) => setNodeForm({ ...nodeForm, type: value })}
            >
              <Select.Option value="root">根节点</Select.Option>
              <Select.Option value="event">事件节点</Select.Option>
              <Select.Option value="route">路由节点</Select.Option>
              <Select.Option value="aggregate">聚合节点</Select.Option>
              <Select.Option value="pending">待定节点</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="事件 ID">
            <Input
              value={nodeForm.eventId}
              onChange={(e) => setNodeForm({ ...nodeForm, eventId: e.target.value })}
              placeholder="如: event-id:01"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default AdvancedFlowEditor


