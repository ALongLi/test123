import { useCallback, useEffect, useState, useRef } from 'react'
import { Graph, Grid, ToolBar } from '@antv/g6'
import { Card, Button, Col, Form, Input, Row, Select, Modal, Tree, Space, Checkbox  } from 'antd'
import { customizedToolBar } from './components/ToolBar'
import { customizedToolTip } from './components/ToolTip'
import { registerCustomNode } from './components/RegisterNode'
import './index.scss'

const mockData = {
  nodes: [
    {
      "id": "attribute|order_type",
      "nodeTypeDesc": "属性",
      "nodeName": null,
      "root": false
    },
    {
      "id": "attribute|user_id",
      "nodeTypeDesc": "属性",
      "nodeName": null,
      "root": false
    },
    {
      "id": "attribute|risk_message",
      "nodeTypeDesc": "属性",
      "nodeName": null,
      "root": false
    },
    {
      "id": "standardAttribute|std_attr_cp0001001_order_type",
      "nodeTypeDesc": "标准属性",
      "nodeName": null,
      "root": false
    },
    {
      "id": "standardAttribute|std_attr_cp0001001_user_id",
      "nodeTypeDesc": "标准属性",
      "nodeName": null,
      "root": false
    },
    {
      "id": "feature|xueyuan_02",
      "nodeTypeDesc": "特征",
      "nodeName": null,
      "root": false
    },
    {
      "id": "feature|ada_test_003",
      "nodeTypeDesc": "特征",
      "nodeName": null,
      "root": false
    },
    {
      "id": "fastRule|ada_test",
      "nodeTypeDesc": "快速规则",
      "nodeName": null,
      "root": false
    }
  ],
  edges: [
    {
      "id": 'lily1',
      "source": "feature|ada_test_003",
      "target": "fastRule|ada_test"
    },
    {
      "id": 'lily2',
      "source": "attribute|user_id",
      "target": "standardAttribute|std_attr_cp0001001_user_id"
    },
    {
      "id": 'lily3',
      "source": "attribute|order_type",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'lily4',
      "source": "attribute|user_id",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'lily5',
      "source": "standardAttribute|std_attr_cp0001001_user_id",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'lily6',
      "source": "feature|xueyuan_02",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'lily7',
      "source": "standardAttribute|std_attr_cp0001001_order_type",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'lily8',
      "source": "attribute|risk_message",
      "target": "feature|xueyuan_02"
    },
    {
      "id": 'lily9',
      "source": "attribute|order_type",
      "target": "standardAttribute|std_attr_cp0001001_order_type"
    }
  ]
}
const FormItem = Form.Item
export default function Index({ nodeTypeSelect }) {
  const [bloodData, setBloodData] = useState({})
  const [selectedNode, setSelectedNode] = useState()
  const selectedNodeRef = useRef(selectedNode)
  const [graph, setGraph] = useState()
  const [currentNodeTypes, setCurrentNodeTypes] = useState([]) //当前流图的节点种类


  // 同步 ref 与 state
  useEffect(() => {
    selectedNodeRef.current = selectedNode;
  }, [selectedNode])

  useEffect(() => {
    // 先请求节点枚举信息


    const container = document.getElementById('container')
    const grid = new Grid({
      //4.x版本的只支持img  太丑了这个格子，先下掉，后面再去生成一个好看的格子
      // img: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAJklEQVQYV2NkYGD4z4AARgYGBgYGBlTADGZgQZUgVgQjAACgEAD7Cw7jUQAAAABJRU5ErkJggg==`, 
      follow: true,  // 网格是否跟随视图移动
    })
    //自定义toolbar
    const newToolbar = customizedToolBar(container)
    //自定义节点
    registerCustomNode()
    //自定义toolTip
    const newToolTip = customizedToolTip()
    const newGraph = new Graph({
      container: 'container',
      plugins: [newToolbar, newToolTip],
      width: container.scrollWidth,
      height: container.scrollHeight || 600,
      defaultNode: {
        type: 'custom-node',
        anchorPoints: [[0.5, 0], [0.5, 1]],
      },
      defaultEdge: {
        type: 'cubic-vertical',
        style: {
          endArrow: true,
          obstacle: {
            margin: 8 // 与节点保持10px间距
          }
        },
      },
      layout: {
        type: 'dagre',
        ranksep: 30,
        // align: 'DR', // 'UL', 'DL', 'UR', 'DR'
        nodesep: 40,
        preventOverlap: true, //防重叠
        controlPoints: true, // 允许布局生成控制点
      },
      modes: {
        default: ['drag-node', 'drag-canvas', 'scroll-canvas',]
      },
    })

    newToolbar.graph = newGraph // 绑定 graph 实例
    newGraph.data(mockData)
    newGraph.render()
    // newGraph.changeSize(container.offsetWidth, container.offsetHeight)
    newGraph.fitCenter()
    setGraph(newGraph)


    newGraph.on('node:click', async function (evt) {
      const item = evt.item
      // 入边、出边
      const relatedEgdes = [...item.getInEdges(), ...item.getOutEdges()]

      const itemData = item.getModel()
      const prevNode = selectedNodeRef.current
      if (prevNode?.getModel()?.id !== itemData.id) { //下一次点击的节点和上一个不一致
        // step1.节点高亮
        if (prevNode) {//取消前一个高亮
          newGraph.setItemState(prevNode, 'selected', false)
          const relatedEgdes = [...prevNode.getInEdges(), ...prevNode.getOutEdges()]
          relatedEgdes.forEach(edge => {
            newGraph.setItemState(edge, 'active', false);
          })
        }
        newGraph.setItemState(item, 'selected', true)
        setSelectedNode(item)
        // step2.节点相关的边高亮
        relatedEgdes.forEach(edge => {
          newGraph.setItemState(edge, 'active', true);
        })

      } else { //选中的是同一个节点,高亮取反
        const isSelected = item.hasState('selected')
        newGraph.setItemState(item, 'selected', !isSelected)
        relatedEgdes.forEach(edge => {
          newGraph.setItemState(edge, 'active', !isSelected);
        })
      }
    })


  }, [])

  return <div className='blood-graph-container'>
    <Form className='blood-graph-search'>
      <Row gutter={24}>
        <Col span={6}>
          <FormItem name="nodeType" label='节点类别'>
            <Select />
          </FormItem>
        </Col>
        <Col span={6}>
          <FormItem name="nodeName" label='节点名称'>
            <Input />
          </FormItem>
        </Col>
      </Row>

      <Row gutter={24}>
        <Col span={6}>
          <FormItem label='过滤条件' name='eventPoint'>
            <Select placeholder='接入点' />
          </FormItem>
        </Col>
        <Col span={4}>
          <FormItem name='filterTypes'>
            {/* 可多选 */}
            <Select placeholder='路径终点类型'/>  
          </FormItem>
        </Col>
        <Col span={4}>
          <FormItem name='filterKeys'>
            {/* 可多选 */}
            <Select placeholder='路径终点的节点key'/>  
          </FormItem>
        </Col>
        <Col span={4}>
          <FormItem name='depth'>
            {/* 可多选 */}
            <Select placeholder='查询深度'/>  
          </FormItem>
        </Col>
        <Col span={4}>
          <FormItem name='depth'>

          </FormItem>
        </Col>
      </Row>
    </Form>


    <Card title='血缘详情' >
      <div className='nodetype_show_container'>

      </div>

      <div style={{ backgroundColor: '#fff' }}>
        <div id="container" className="container"></div>
      </div>
    </Card>
  </div>
}