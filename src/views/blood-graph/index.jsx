import { useCallback, useEffect, useState, useRef } from 'react'
import { Graph, Grid, ToolBar, } from '@antv/g6'
import ProForm, { ProFormText, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form'
import { Card, message, Button, Col, Form, Input, Row, Select, Modal, Tree, Space, Checkbox, InputNumber } from 'antd'
import { customizedToolBar, centerGraph } from './components/ToolBar'
import { customizedEdgeToolTip } from './components/ToolTip/edgeToolTip'
import { customizedToolTip } from './components/ToolTip/nodeToolTip'
import { registerCustomNode } from './components/RegisterNode'
import FlowDescView from './components/FlowDescView'
import { getToolTipDetail } from './components/ToolTip/nodeToolTip'
import { getEnumMap, getEnumList, getNewEnumMap } from '@/utils'
import { queryBloodGraph } from '@/services/blood-line'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { debounce } from 'lodash-es'
import './index.scss'

const FormItem = Form.Item
export default function Index({ graphNodeTypeEnum, nodeTypeSelect, bloodConfigData }) {
  const [searchParams] = useSearchParams()
  const nodeName = searchParams.get('nodeName')
  const nodeType = searchParams.get('nodeType')

  let eventPointRiskEnum = useSelector(({ common }) => {
    return common?.eventPointRisk?.riskList
  })
  eventPointRiskEnum = getNewEnumMap(eventPointRiskEnum)
  const [form] = Form.useForm()
  const [nodeform] = Form.useForm()
  const graphInstance = useRef(null) //保存流图实例
  const [graphData, setGraphData] = useState({
    nodes: [],
    edges: []
  })
  const [relatedTypes, setRelatedTypes] = useState({}) //当前流图的节点种类
  const [isSearchModalShow, setIsSearchModalShow] = useState(false)
  const [selectedNode, setSelectedNode] = useState()
  const [selectedNodeType, setSelectedNodeType] = useState(null) //高亮的节点类型
  const selectedNodeRef = useRef()
  const typeEnumRef = useRef()
  typeEnumRef.current = {
    graphNodeTypeEnum: getEnumMap(graphNodeTypeEnum, 'desc'), //搜索条件中支持的节点类型
    nodeTypeSelect: getEnumMap(nodeTypeSelect, 'desc'), //从接口取得所有类型
    bloodConfigData //从qconfig类型取的颜色、跳链
  }
  const tooltipContainerRef = useRef(null) //节点的tooltip
  const isHoverTooltip = useRef(null)
  const hideTimer = useRef(null)
  const tooltipListenersRef = useRef({ mouseenter: null, mouseleave: null })

  const initGraph = () => {
    // 销毁旧实例
    if (graphInstance.current) {
      graphInstance.current.destroy()
    }

    // 创建新实例
    const container = document.getElementById('blood_container')
    const grid = new Grid({
      //4.x版本的只支持img  太丑了这个格子，先下掉，有需要的话后面再去生成一个好看的格子
      // img: `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAJklEQVQYV2NkYGD4z4AARgYGBgYGBlTADGZgQZUgVgQjAACgEAD7Cw7jUQAAAABJRU5ErkJggg==`, 
      follow: true,  // 网格是否跟随视图移动
    })
    //自定义toolbar
    const newToolbar = customizedToolBar(container, onSubmit, setIsSearchModalShow)
    //自定义节点
    registerCustomNode(typeEnumRef)
    //自定义toolTip
    const newEdgeToolTip = customizedEdgeToolTip(typeEnumRef)
    graphInstance.current = new Graph({
      container: 'blood_container',
      plugins: [newToolbar, newEdgeToolTip],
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
    newToolbar.graph = graphInstance.current //为自定义工具栏绑定graph
    newEdgeToolTip.graph = graphInstance.current //为自定义tooltip栏绑定graph


    // 绑定事件
    graphInstance.current.on('node:click', async function (evt) {
      const item = evt.item
      // 入边、出边
      const relatedEdges = [...item.getInEdges(), ...item.getOutEdges()]
      const itemData = item.getModel()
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

    //双击，跳转(以点击节点为目标节点查询，携带条件)
    graphInstance.current.on('node:dblclick', async function (evt) {
      const itemData = evt.item.getModel()
      const { id, nodeName, nodeType } = itemData
      // console.log('双击节点', itemData)
      // console.log('查询表单里的节点类型', typeEnumRef.current.graphNodeTypeEnum)
      if (Object.keys(typeEnumRef.current.graphNodeTypeEnum).includes(nodeType)) {
        window.open(`/feature-manage/blood-line/graph?nodeName=${id.split('|')[1]}&nodeType=${nodeType}`)
      } else {
        message.info(`搜索表单不支持查询${typeEnumRef.current.nodeTypeSelect[nodeType].text}节点`)
      }


    })


    graphInstance.current.on('node:mouseenter', async function (evt) {
      const item = evt.item
      graphInstance.current.setItemState(item, 'hover', true)

      // 节点的tooltip显示
      const model = item.getModel()
      //将渲染坐标转换为 Canvas 画布坐标
      const canvasPoint = graphInstance.current.getCanvasByPoint(model.x + 135, model.y)

      clearTimeout(hideTimer.current) //清除所有的定时器
      if (tooltipContainerRef.current) {
        tooltipContainerRef.current.style.display = `block`
        tooltipContainerRef.current.style.left = `${canvasPoint.x}px`
        tooltipContainerRef.current.style.top = `${canvasPoint.y}px`
        tooltipContainerRef.current.innerHTML = getToolTipDetail(typeEnumRef, item)
      } else {
        //为空，初始化一个div
        const tooltipContainer = document.createElement('div')
        const handleTooltipEnter = () => isHoverTooltip.current = true
        const handleTooltipLeave = () => {
          isHoverTooltip.current = false
          tooltipContainer.style.display = 'none'
        }
        tooltipContainer.addEventListener('mouseenter', handleTooltipEnter)
        tooltipContainer.addEventListener('mouseleave', handleTooltipLeave)
        // 存储监听事件引用，便于销毁时清除
        tooltipListenersRef.current = {
          mouseenter: handleTooltipEnter,
          mouseleave: handleTooltipLeave
        }
        tooltipContainer.className = 'blood_graph_tips_container'
        tooltipContainer.innerHTML = getToolTipDetail(typeEnumRef, item)
        tooltipContainer.style.position = 'absolute'
        tooltipContainer.style.left = `${canvasPoint.x + 20}px`
        tooltipContainer.style.top = `${canvasPoint.y}px`
        container.appendChild(tooltipContainer)
        tooltipContainerRef.current = tooltipContainer

      }

    })

    graphInstance.current.on('node:mouseleave', async function (evt) {
      const item = evt.item
      const prevNode = selectedNodeRef.current.selectedNode
      const isSelected = item.hasState('selected')
      if (!isSelected) {
        graphInstance.current.setItemState(item, 'hover', false)
      }

      // 延迟隐藏 Tooltip
      hideTimer.current = setTimeout(() => {
        if (!isHoverTooltip.current && tooltipContainerRef.current) {
          tooltipContainerRef.current.style.display = 'none'
        }
      }, 100);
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

    graphInstance.current.data(graphData)
    graphInstance.current.render()
    setSelectedNode(null)

    // 需要延迟执行确保渲染完成,后进行位置置中
    setTimeout(() => {
      centerGraph(graphInstance.current)
    }, 10)



  }, [graphData])

  //屏幕resize
  const handleScreenResize = debounce(() => {
    if (!graphInstance.current) return
    const root = document.querySelector('#blood_container')
    if (document.fullscreenElement == root) {
      graphInstance.current.changeSize(window.outerWidth, window.outerHeight)
    } else {
      const newWidth = root.offsetWidth
      const newHeight = 600
      graphInstance.current.changeSize(newWidth, newHeight)
      centerGraph(graphInstance.current)
    }

  }, 300)

  useEffect(() => {
    //监听屏幕大小改变
    window.addEventListener('resize', handleScreenResize)
    //监听全屏事件-改变画布大小
    document.addEventListener('fullscreenchange', handleScreenResize)

    // function handleResize() {
    //   console.log('全屏')
    //   const root = document.querySelector('#blood_container')
    //   if (document.fullscreenElement) {
    //     // console.log(root.offsetHeight)
    //     // console.log(root.clientHeight)
    //     // console.log(root.scrollHeight)
    //     // console.log(root.getBoundingClientRect().height)
    //     // console.log(window.innerHeight)
    //     // 把container的高度设置为100vh，通过方法以上获取的高度还是:窗口的文档显示区的高度,不是整个屏幕的高度
    //     // console.log(window.outerHeight)
    //     graphInstance.current.changeSize(window.outerWidth, window.outerHeight)
    //   } else {
    //     graphInstance.current.changeSize(root.offsetWidth, root.offsetHeight)
    //   }
    // }
    return () => {
      document.removeEventListener('fullscreenchange', handleScreenResize)
      document.removeEventListener('resize', handleScreenResize)
      //清除定时器
      if (hideTimer.current) {
        clearTimeout(hideTimer.current)
        hideTimer.current = null
      }
      // 清除tooltip 进入/出的事件监听
      if (tooltipContainerRef.current) {
        const { mouseenter, mouseleave } = tooltipListenersRef.current
        tooltipContainerRef.current.removeEventListener('mouseenter', mouseenter)
        tooltipContainerRef.current.removeEventListener('mouseleave', mouseleave)
      }
      // 移除 DOM 元素
      if (tooltipContainerRef.current) {
        tooltipContainerRef.current.remove()
        tooltipContainerRef.current = null
      }

    }
  }, [])

  useEffect(() => {
    //等下拉框枚举，节点qconfig等接口返回数据后，再请求，否则渲染的节点无颜色
    if (nodeName && nodeType && nodeTypeSelect.length != 0 && Object.keys(bloodConfigData).length != 0) {
      form.submit()
    }
  }, [nodeTypeSelect, bloodConfigData])

  // 同步 ref 与 state
  useEffect(() => {
    selectedNodeRef.current = {
      selectedNode: selectedNode,
      relatedEdges: selectedNode ? [...selectedNode?.getInEdges(), ...selectedNode?.getOutEdges()] : []
    }
  }, [selectedNode])


  //点击右上角图标，高亮同种类型的所有节点
  const highlightTypeNode = (targetType) => {
    // 判断是否是同一个类型二次点击
    const isSameType = selectedNodeType === targetType

    // 更新选中状态
    setSelectedNodeType(isSameType ? null : targetType) //重复点击节点类型，高亮状态消失

    graphData.nodes.map(item => {
      const type = item.id.split('|')[0]
      const node = graphInstance.current.findById(item.id)
      const shouldHighlight = !isSameType && type === targetType
      graphInstance.current.priorityState(node, 'highlight') //如果之前搜索导致高亮是黄色，现在这个浅色无法覆盖，设置优先级
      graphInstance.current.setItemState(node, 'highlight', shouldHighlight)
    })

  }

  //隐藏某种类型的节点
  const hideTypeItem = (targetType) => {
    setSelectedNodeType(null)
    setRelatedTypes({
      ...relatedTypes,
      [targetType]: {
        isShow: !relatedTypes[targetType]?.isShow
      }
    })
    graphData.nodes.map(item => {
      const type = item.id.split('|')[0]
      const node = graphInstance.current.findById(item.id)
      if (type === targetType) {
        !relatedTypes[targetType]?.isShow ? graphInstance.current.showItem(item.id) : graphInstance.current.hideItem(item.id)
      }
    })
  }


  const onSubmit = async (dependencyRelation) => {
    let values = await form.validateFields()
    delete values?.filterMode
    const { code, body, message: msg } = await queryBloodGraph({
      ...values,
      ...dependencyRelation
    })
    if (code == '0') {
      const { allNodes: nodes, edges, relatedTypes: usedTypes, exceedingLimit } = body
      if (exceedingLimit) { 
        
        setGraphData({ nodes: [], edges: [] })
        setRelatedTypes({})
        const { nodeType, nodeName, eventPoint } = values
        Modal.info({
          title: '说明信息',
          footer: null,
          content: <>
            当前血缘图中节点数目过多，请增加筛选条件或切换至
            <a target="_blank" href={`/feature-manage/blood-line/list?nodeType=${nodeType}&ruleNo=${nodeName}&eventPoint=${eventPoint}`}>列表查询</a>
          </>
        })
      } else {
        setGraphData({ nodes: nodes, edges })
        const newRelatedTypes = {}
        usedTypes.map(item => {
          newRelatedTypes[item] = {
            isShow: true,
          }
        })
        setRelatedTypes(newRelatedTypes)
      }
      setSelectedNodeType(null)
    } else {
      message.info(msg || '查询失败')
    }

  }

  const searchNodeInGraph = (targetNodeName, targetNodeType = '') => {
    let targetNodeLength = 0
    graphData.nodes.map(item => {
      const nodeName = item.id.split('|')[1]
      const node = graphInstance.current.findById(item.id)
      let isMatchType = targetNodeType.length != 0 ? targetNodeType == item.nodeType : true
      if (nodeName.indexOf(targetNodeName) > -1 && isMatchType) {
        graphInstance.current.setItemState(node, 'searchHighlight', true)
        targetNodeLength += 1
      } else {
        graphInstance.current.setItemState(node, 'searchHighlight', false)
      }
    })

    if (targetNodeLength == 0) {
      message.info('不存在符合条件的节点')
    }
    setSelectedNodeType(null)
    setIsSearchModalShow(false)
  }

  return (
    <div className='blood-graph-container'>
      <Form
        name="blood_graph_search"
        className="blood-graph-search"
        form={form}
        onFinish={() => onSubmit({
          queryChild: true,
          queryParent: true
        })}
        labelCol={{
          flex: '80px',
        }}
        initialValues={{ nodeName, nodeType }}
      >
        <Row gutter={24}>
          <Col span={6}>
            <ProFormSelect name="nodeType" label='节点类别' options={graphNodeTypeEnum} showSearch rules={[
              {
                required: true,
                message: '请选择类别！',
              }]} />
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
              <ProFormSelect name='eventPoint' placeholder='接入点' showSearch valueEnum={eventPointRiskEnum} />
            </Col>

            <Col span={4}>
              <FormItem name='filterMode'>
                <Select
                  placeholder='过滤方式'
                  allowClear
                  options={[
                    { value: 'typeFilter', label: '按节点类型过滤' },
                    { value: 'nameFilter', label: '按节点名称过滤' }
                  ]}
                />
              </FormItem>
            </Col>

            <Form.Item noStyle shouldUpdate>
              {({ getFieldValue }) => {
                const filterMode = getFieldValue('filterMode')
                return <>
                  {filterMode === 'typeFilter' && (
                    <Col span={4}>
                      <ProFormSelect
                        name='filterTypes'
                        placeholder='路径终点类型'
                        mode='multiple'
                        showSearch
                        options={graphNodeTypeEnum}
                      />
                    </Col>
                  )}
                  {filterMode === 'nameFilter' && (
                    <>
                      <Col span={4}>
                        <ProFormSelect
                          name='filterNodeType'
                          placeholder='节点类型'
                          showSearch
                          options={graphNodeTypeEnum}
                          rules={[{ required: true, message: '请选择！' }]}
                        />
                      </Col>
                      <Col span={4}>
                        <FormItem name='filterNodeName' rules={[{ required: true, message: '请输入！' }]}>
                          <Input placeholder='请输入节点名称' />
                        </FormItem>
                      </Col>
                    </>

                  )}
                </>
              }}
            </Form.Item>
            <Col span={4}>
              <FormItem name='depth'>
                <InputNumber min={1} placeholder='查询深度' style={{ width: '100%' }} />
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
      <Card title='血缘详情' className='blood_detail' extra={Object.keys(relatedTypes).length != 0 ? <FlowDescView selectedType={selectedNodeType} setSelectedNodeType={setSelectedNodeType} graphInstance={graphInstance} highlightTypeNode={highlightTypeNode} relatedTypes={relatedTypes} typeEnumRef={typeEnumRef} hideTypeItem={hideTypeItem} /> : null}>
        <div className='node_num_container'>节点数目：{graphData?.nodes?.length}</div>
        <div>
          <div id="blood_container" className="blood_container" style={{ backgroundColor: '#fff' }}></div>
        </div>
      </Card>

      <Modal title='搜索节点' open={isSearchModalShow} onCancel={() => { setIsSearchModalShow(false) }} footer={null}>
        <Form form={nodeform} name="blood_node_search">
          <FormItem name='nodeName' label='节点名称' rules={[{ required: true, message: '请输入！' }]}>
            <Input placeholder='请输入节点名称' />
          </FormItem>

          <ProFormSelect
            name='nodeType'
            label='节点类型'
            placeholder='节点类型'
            showSearch
            options={nodeTypeSelect}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="primary" onClick={async () => {
              let values = await nodeform.validateFields()
              searchNodeInGraph(values.nodeName, values?.nodeType)
              nodeform.resetFields()
            }}>
              确认
            </Button>
            <Button style={{ marginLeft: '14px' }} onClick={() => { setIsSearchModalShow(false) }}>
              取消
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
