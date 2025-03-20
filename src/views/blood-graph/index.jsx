import { useCallback, useEffect, useState } from 'react'
import { Graph, Grid, ToolBar } from '@antv/g6'
import { Card, Button, Col, Form, Input, Row, Select, Modal, Tree } from 'antd'
import { customizedToolBar } from './components/ToolBar'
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
export default function Index({ nodeTypeSelect }) {
  const [bloodData, setBloodData] = useState({})
  const [graph, setGraph] = useState()


  useEffect(() => {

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
    const newGraph = new Graph({
      container: 'container',
      plugins: [newToolbar],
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
        default: [ 'drag-node','drag-canvas', 'scroll-canvas',]
      },
    })
    
    newToolbar.graph = newGraph // 绑定 graph 实例
    newGraph.data(mockData)
    newGraph.render()
    // newGraph.changeSize(container.offsetWidth, container.offsetHeight)
    newGraph.fitCenter()
    setGraph(newGraph)


    newGraph.on('node:click', async function (evt) {
      console.log(evt)
      const item = evt.item
      console.log('111',item)
      const model = item.getModel()
      //鼠标移上去文字放大，节点放大
      // model.labelCfg['style'] = {
      //   ...model.labelCfg['style'],
      //   fontSize: 16,
      // }
      // model.size = 40
      // item.update(model)
    })

  }, [])

  return <div className='blood-graph-container'>
    <Card title='血缘详情'>
      <div style={{ backgroundColor: '#fff' }}>
        <div id="container" className="container"></div>
      </div>
    </Card>
  </div>
}