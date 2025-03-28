import { useCallback, useEffect, useState, useRef } from 'react'
import { Graph, Grid, ToolBar, } from '@antv/g6'
import ProForm, { ProFormText, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import { Card, message, Button, Col, Form, Input, Row, Select, Modal, Tree, Space, Checkbox, InputNumber } from 'antd'
import { customizedToolBar, centerGraph } from './components/ToolBar'
import { customizedEdgeToolTip } from './components/ToolTip/edgeToolTip'
import { customizedToolTip } from './components/ToolTip/nodeToolTip'
import { registerCustomNode } from './components/RegisterNode'
import FlowDescView from './components/FlowDescView'
import { getEnumMap, getEnumList, getNewEnumMap } from '@/utils'
import { queryBloodGraph } from '@/services/blood-line'
import { useSelector } from 'react-redux'
import './index.scss'

const FormItem = Form.Item
export default function Index({ nodeTypeSelect, bloodConfigData }) {

  let eventPointRiskEnum = useSelector(({ common }) => {
    return common?.eventPointRisk?.riskList
  })
  eventPointRiskEnum = getNewEnumMap(eventPointRiskEnum)
  const [form] = Form.useForm()
  const graphInstance = useRef(null) //保存流图实例
  const [graphData, setGraphData] = useState({
    nodes: [],
    edges: []
  })
  const [relatedTypes, setRelatedTypes] = useState([]) //当前流图的节点种类
  const [selectedNode, setSelectedNode] = useState()
  const selectedNodeRef = useRef(selectedNode)
  const typeEnumRef = useRef()
  typeEnumRef.current = {
    nodeTypeSelect: getEnumMap(nodeTypeSelect, 'desc'), //从接口取得所有类型
    bloodConfigData //从qconfig类型取的颜色、跳链
  }


  const initGraph = () => {
    // 销毁旧实例
    if (graphInstance.current) {
      graphInstance.current.destroy()
    }

    // 创建新实例
    const container = document.getElementById('container')
    const grid = new Grid({
      //4.x版本的只支持img  太丑了这个格子，先下掉，后面再去生成一个好看的格子
      // img: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAJklEQVQYV2NkYGD4z4AARgYGBgYGBlTADGZgQZUgVgQjAACgEAD7Cw7jUQAAAABJRU5ErkJggg==`, 
      follow: true,  // 网格是否跟随视图移动
    })
    //自定义toolbar
    const newToolbar = customizedToolBar(container)
    //自定义节点
    registerCustomNode(typeEnumRef)
    //自定义toolTip
    const newToolTip = customizedToolTip(typeEnumRef)
    const newEdgeToolTip = customizedEdgeToolTip(typeEnumRef)
    graphInstance.current = new Graph({
      container: 'container',
      plugins: [newToolbar, newToolTip, newEdgeToolTip],
      width: container.scrollWidth,
      height: container.scrollHeight || 600,
      defaultNode: {
        type: 'custom-node',
        anchorPoints: [[0.5, 0], [0.5, 1]],
      },
      defaultEdge: {
        type: 'cubic-vertical',
        style: {
          // endArrow: {
          //   path: 'M 0,0 L 10,5 L 10,-5 Z', // 箭头形状控制
          //   fill: '#DCDCDC',     // 填充色
          //   // stroke: '#1890ff',   // 边框色
          //   lineWidth: 1,        // 边框粗细
          // },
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
    newToolbar.graph = graphInstance.current //为工具栏绑定graph
    newEdgeToolTip.graph = graphInstance.current

    // 绑定事件
    graphInstance.current.on('node:click', async function (evt) {
      const item = evt.item
      // 入边、出边
      const relatedEdges = [...item.getInEdges(), ...item.getOutEdges()]
      const itemData = item.getModel()
      console.log('click', itemData)
      //下一次点击的节点和上一个不一致
      const prevNode = selectedNodeRef.current.selectedNode
      if (prevNode?.getModel()?.id !== itemData.id) {
        // step1.节点高亮
        if (prevNode) {//取消前一个高亮
          graphInstance.current.setItemState(prevNode, 'selected', false)
          let preNodeRelatedEdges = selectedNodeRef.current.relatedEdges
          preNodeRelatedEdges.forEach(edge => {
            graphInstance.current.setItemState(edge, 'active', false);
          })
        }
        graphInstance.current.setItemState(item, 'selected', true)
        setSelectedNode(item)
        // step2.节点相关的边高亮
        relatedEdges.forEach(edge => {
          graphInstance.current.setItemState(edge, 'active', true);
        })

      } else { //选中的是同一个节点,高亮取反
        const isSelected = item.hasState('selected')
        graphInstance.current.setItemState(item, 'selected', !isSelected)
        relatedEdges.forEach(edge => {
          graphInstance.current.setItemState(edge, 'active', !isSelected);
        })
      }
    })

    graphInstance.current.on('node:mouseenter', async function (evt) {
      const item = evt.item
      graphInstance.current.setItemState(item, 'hover', true)
    })

    graphInstance.current.on('node:mouseleave', async function (evt) {
      const item = evt.item
      const prevNode = selectedNodeRef.current.selectedNode
      const isSelected = item.hasState('selected')
      if (!isSelected) {
        graphInstance.current.setItemState(item, 'hover', false)
      }
    })

    graphInstance.current.on('edge:mouseenter', async function (evt) {
      const item = evt.item
      graphInstance.current.setItemState(item, 'active', true)
    })
    graphInstance.current.on('edge:mouseleave', async function (evt) {
      const item = evt.item
      const currentEdgeId = item.getModel().id
      // 如果是之前点击节点从而高亮的边，此时不应该置灰
      const preSelectedNodeItem = selectedNodeRef.current.selectedNode
      const preRelatedEdges = selectedNodeRef.current.relatedEdges
      let isIncludeCurrentEdge = false //是否包含当前进入的这条边
      preRelatedEdges.map(item => {
        if (item.getModel().id == currentEdgeId) {
          isIncludeCurrentEdge = true
        }
      })

      if (!(preSelectedNodeItem && preSelectedNodeItem.hasState('selected') && isIncludeCurrentEdge)) {
        graphInstance.current.setItemState(item, 'active', false)
      }

    })
  }

  useEffect(() => {
    if (!graphInstance.current) {
      initGraph()
    }
    if (graphData.nodes.length > 0) {
      graphInstance.current.data(graphData)
      graphInstance.current.render()

      // 需要延迟执行确保渲染完成
      setTimeout(() => {
        centerGraph(graphInstance.current)
      }, 0)
    }

  }, [graphData])

  useEffect(() => {
    //监听全屏事件-改变画布大小
    document.addEventListener('fullscreenchange', handleResize)
    function handleResize() {
      const root = document.querySelector('#container')
      if (document.fullscreenElement) {
        // console.log(root.offsetHeight)
        // console.log(root.clientHeight)
        // console.log(root.scrollHeight)
        // console.log(root.getBoundingClientRect().height)
        // console.log(window.innerHeight)
        // 虽然我已经强行把container的高度设置为100vh，但是通过方法以上获取的高度还是:窗口的文档显示区的高度,不是整个屏幕的高度
        // console.log(window.outerHeight)
        graphInstance.current.changeSize(window.outerWidth, window.outerHeight)
      } else {
        graphInstance.current.changeSize(root.offsetWidth, root.offsetHeight)
      }
    }
    return () => {
      document.removeEventListener('fullscreenchange', handleResize)
    }
  }, [])

  // 同步 ref 与 state
  useEffect(() => {
    selectedNodeRef.current = {
      selectedNode: selectedNode,
      relatedEdges: selectedNode ? [...selectedNode?.getInEdges(), ...selectedNode?.getOutEdges()] : []
    }
  }, [selectedNode])


  //点击右上角图标，高亮同种类型的所有节点
  const highlightTypeNode = (targetType) => {
    console.log('111', targetType)
    // 遍历找出同种类型的节点
    // const filteredNodeIdArr = graphInstance.current.findAll('node', (node) => {
    //   const type = node.getModel().id.split('|')[0]
    //   if (type == targetType) {
    //     graphInstance.current.setItemState(node, 'selected', true)
    //     return node
    //   }
    // })
    // console.log('filteredNodeIdArr', filteredNodeIdArr)
    graphData.nodes.map(item => {
      const type = item.id.split('|')[0]
      if (type == targetType) {
        graphInstance.current.setItemState(graphInstance.current.findById(item.id), 'highlight', true)
      } else {
        graphInstance.current.setItemState(graphInstance.current.findById(item.id), 'highlight', false)
      }
    })

  }


  const onSubmit = async (values) => {
    const { dependencies, filterKeys } = values
    if (dependencies) {
      dependencies.map(item => values[item] = true)
    }
    delete values?.dependencies
    const { code, body, message: msg } = await queryBloodGraph({
      ...values,
      filterKeys: filterKeys ? filterKeys.split(',') : []
    })
    if (code == '0') {
      const { allNodes, edges, relatedTypes: usedTypes } = body
      const nodes = allNodes.map(item => {
        return {
          ...item,
          id: item.key
        }
      })
      setGraphData({ nodes, edges })
      setRelatedTypes(usedTypes)
    } else {
      message.info(msg || '查询失败')
    }

  }

  return (<div className='blood-graph-container'>
    <Form
      name="blood_graph_search"
      className="blood-graph-search"
      onFinish={onSubmit}
      labelCol={{
        flex: '80px',
      }}

    >
      <Row gutter={24}>
        <Col span={6}>
          <FormItem
            name="nodeType"
            label='节点类别'
            rules={[
              {
                required: true,
                message: '请选择类别！',
              }]}>
            <Select options={nodeTypeSelect} />
          </FormItem>
        </Col>
        <Col span={6}>
          <FormItem
            name="nodeName"
            label='节点名称'
            rules={[
              {
                required: true,
                message: '请输入节点名称！',
              }]}>
            <Input />
          </FormItem>
        </Col>
      </Row>

      <FormItem label='过滤条件'>
        <Row gutter={24}>
          <Col span={4}>
            <FormItem name='eventPoint'>
              <ProFormSelect placeholder='接入点' showSearch valueEnum={eventPointRiskEnum} />
            </FormItem>
          </Col>
          <Col span={4}>
            <FormItem name='filterTypes'>
              {/* 可多选 */}
              <Select placeholder='路径终点类型' mode='multiple' showSearch options={nodeTypeSelect} />
            </FormItem>
          </Col>
          <Col span={4}>
            <FormItem name='filterKeys'>
              {/* 可多选 */}
              <Input placeholder='路径终点的节点key,以逗号分割' />
            </FormItem>
          </Col>
          <Col span={4}>
            <FormItem name='depth'>
              <InputNumber min={1} placeholder='查询深度' style={{ width: '100%' }} />
            </FormItem>
          </Col>
          <Col span={5}>
            <FormItem
              name='dependencies'
              rules={[
                {
                  validator: (_, value) => {
                    // 自定义校验规则
                    if (!value || value.length === 0) {
                      return Promise.reject(new Error('至少需要查询依赖和被依赖关系的一种'))
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Checkbox.Group options={[{ label: '被依赖', value: 'queryChild' }, { label: '依赖', value: 'queryParent' }]} />
            </FormItem>
          </Col>

        </Row>
      </FormItem>

      <Row>
        <Col span={24} style={{ textAlign: 'center', marginTop: '-24px' }}>
          <Button type="primary" htmlType="submit">
            搜索
          </Button>
        </Col>
      </Row>
    </Form>



    <Card title='血缘详情' extra={relatedTypes.length != 0 ? <FlowDescView graphInstance={graphInstance} highlightTypeNode={highlightTypeNode} relatedTypes={relatedTypes} typeEnumRef={typeEnumRef} /> : null}>
      <div>
        <div id="container" className="container" style={{ backgroundColor: '#fff' }}></div>
      </div>
    </Card>
  </div>
  )
}
