import { useCallback, useEffect, useState } from 'react'
import { Graph, Grid, } from '@antv/g6'
import { Button, Col, Form, Input, Row, Select, Modal, Tree } from 'antd'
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
      "id": 'edge_1',
      "source": "feature|ada_test_003",
      "target": "fastRule|ada_test"
    },
    {
      "id": 'edge_2',
      "source": "attribute|user_id",
      "target": "standardAttribute|std_attr_cp0001001_user_id"
    },
    {
      "id": 'edge_3',
      "source": "attribute|order_type",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'edge_4',
      "source": "attribute|user_id",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'edge_5',
      "source": "standardAttribute|std_attr_cp0001001_user_id",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'edge_6',
      "source": "feature|xueyuan_02",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'edge_7',
      "source": "standardAttribute|std_attr_cp0001001_order_type",
      "target": "feature|ada_test_003"
    },
    {
      "id": 'edge_8',
      "source": "attribute|risk_message",
      "target": "feature|xueyuan_02"
    },
    {
      "id": 'edge_9',
      "source": "attribute|order_type",
      "target": "standardAttribute|std_attr_cp0001001_order_type"
    }
  ]
}
export default function Index({ nodeTypeSelect }) {
  const [bloodData, setBloodData] = useState({})
  let graph = null
  // const container = document.getElementById('container')
  useEffect(() => {
    if (!graph) {
      const container = document.getElementById('container')
      const grid = new Grid()
      const graph = new Graph({
        container: 'container',
        autoFit: 'center',
        width: 800,
        height: 500,
        node: {
          type: 'rect',
          style: {
            size: [60, 30],
            radius: 8,
            labelText: (d) => d.id,
            labelBackground: true,
            ports: [{ placement: 'top' }, { placement: 'bottom' }],
          }
        },
        edge: {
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
          ranksep: 60,
          // align: 'DR', // 'UL', 'DL', 'UR', 'DR'
          nodesep: 45,
          preventOverlap: true, //防重叠
          controlPoints: true, // 允许布局生成控制点
        },
        modes: {
          default: ['drag-canvas', 'zoom-canvas']
        },
        plugins: [grid],


      })

      graph.data(mockData)
      graph.render()
    }
  }, [])

  return <>
    <div id="container" className="container" style={{ width: '100%' }}></div>
  </>
}