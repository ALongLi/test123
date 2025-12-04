import { Card, Col, Modal, Popconfirm, Row } from 'antd'

import DiffEditor from '@/components/CodeEditor/DiffEditor'
import { diffGraph, getNodeVersionCompare } from '@/services/bypass'
import { getQConfig } from '@/services/common'
import { FileUnknownOutlined } from '@ant-design/icons'
import { Graph } from '@antv/g6'
import { useAsyncEffect, useLocalStorageState, useSetState } from 'ahooks'
import { debounce } from 'lodash-es'
import { useEffect, useRef, useState } from 'react'
import ReactDiffViewer from 'react-diff-viewer-esm'
import './index.scss'
import { registerCustomNode } from './RegisterNode'
import { centerGraph, customizedToolBar } from './ToolBar'
import { customizedEdgeToolTip } from './ToolTip/edgeToolTip'
import { getToolTipDetail } from './ToolTip/nodeToolTip'
import { isFullScreen } from '@/utils'
import DiffCompare from '../../list/components/DiffCompare'
import NewAndOr from '@/components/NewAndOr'
import BypassIndicatorRuleCompare from '../../list/components/BypassIndicatorRuleCompare'
import DiffViewer from '../../list/components/DiffViewer'
import { common } from '@/config/qconfig/common'

const formatDiffValue = (value) => {
  if (value == null) return ''
  if (typeof value === 'string') {
    try {
      return JSON.stringify(JSON.parse(value), null, 2)
    } catch (error) {
      return value
    }
  }

  return JSON.stringify(value, null, 2)
}
export default function GraphDiffModal({ tracelogVisible, setTracelogVisible, graphSampleId }) {
  const selectedNodeRef = useRef()
  const eventPointRef = useRef()
  // const [open, setOpen] = useState(() => tracelogVisible)
  const [open, setOpen] = useLocalStorageState(' tracelog-tips', {
    defaultValue: true,
  })

  const [selectedNode, setSelectedNode] = useState()

  const [modalState, setModalState] = useSetState({
    relatedTypes: [],
    nodeTypeSelect: [],
    bloodConfigData: {},
  })

  const tooltipContainerRef = useRef(null) //节点的tooltip
  const isHoverTooltip = useRef(null)
  const hideTimer = useRef(null)
  const tooltipListenersRef = useRef({ mouseenter: null, mouseleave: null })

  const [selectedNodeType, setSelectedNodeType] = useState(null) //高亮的节点类型
  const graphInstance = useRef(null) //保存流图实例
  const [graphData, setGraphData] = useState({
    nodes: [],
    edges: [],
  })
  // const [, setRowData] = useState({})
  useAsyncEffect(async () => {
    // const nodeTypeData = await getNodeTypeSelectList() //所有节点类型枚举
    // let nodeTypeSelect = nodeTypeData.code === '0' ? nodeTypeData.body : []
    //  const selectNodeTypeData = await getGraphNodeTypeSelectList(ctx) // 下拉框节点类型枚举
    //节点的类型、颜色、跳链等
    const { code, data } = await getQConfig('bloodConfigData', 'properties')
    setModalState({
      // nodeTypeSelect,
      //  graphNodeTypeEnum,
      bloodConfigData: JSON.parse(data?.allNodeType) || {},
    })
  }, [])

  useAsyncEffect(async () => {
    if (tracelogVisible && graphSampleId) {
      const { body } = await diffGraph(graphSampleId)
      const { graph, relatedTypes, eventPoint } = body
      graph.nodes.forEach((node) => {
        node.id = node.nodeId
      })

      eventPointRef.current = eventPoint
      setGraphData(graph)

      setModalState({
        relatedTypes,
      })
    }
  }, [graphSampleId, tracelogVisible])
  const initGraph = () => {
    // 销毁旧实例
    if (graphInstance.current) {
      graphInstance.current.destroy()
    }

    // 创建新实例
    const container = document.getElementById('blood_container')
    //自定义toolbar
    const newToolbar = customizedToolBar(container)
    //自定义节点
    registerCustomNode(modalState.bloodConfigData)
    //自定义toolTip
    const newEdgeToolTip = customizedEdgeToolTip()
    graphInstance.current = new Graph({
      container: 'blood_container',
      plugins: [newToolbar, newEdgeToolTip],
      width: container.scrollWidth,
      height: container.scrollHeight || 600,
      defaultNode: {
        type: 'custom-node',
        anchorPoints: [
          [0.5, 0],
          [0.5, 1],
        ],
      },
      defaultEdge: {
        type: 'cubic-vertical',
        style: {
          endArrow: true,
          obstacle: {
            margin: 8, // 与节点保持10px间距
          },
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
        default: ['drag-node', 'drag-canvas', 'scroll-canvas'],
      },
    })
    newToolbar.graph = graphInstance.current //为自定义工具栏绑定graph
    newEdgeToolTip.graph = graphInstance.current //为自定义tooltip栏绑定graph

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
        tooltipContainerRef.current.innerHTML = getToolTipDetail(item)
      } else {
        //为空，初始化一个div
        const tooltipContainer = document.createElement('div')
        const handleTooltipEnter = () => (isHoverTooltip.current = true)
        const handleTooltipLeave = () => {
          isHoverTooltip.current = false
          tooltipContainer.style.display = 'none'
        }
        tooltipContainer.addEventListener('mouseenter', handleTooltipEnter)
        tooltipContainer.addEventListener('mouseleave', handleTooltipLeave)
        // 存储监听事件引用，便于销毁时清除
        tooltipListenersRef.current = {
          mouseenter: handleTooltipEnter,
          mouseleave: handleTooltipLeave,
        }
        tooltipContainer.className = 'blood_graph_tips_container'
        tooltipContainer.innerHTML = getToolTipDetail(item)
        tooltipContainer.style.position = 'absolute'
        tooltipContainer.style.left = `${canvasPoint.x + 20}px`
        tooltipContainer.style.top = `${canvasPoint.y}px`
        container.appendChild(tooltipContainer)
        tooltipContainerRef.current = tooltipContainer
      }
    })

    graphInstance.current.on('node:mouseleave', async function (evt) {
      const item = evt.item
      const isSelected = item.hasState('selected')
      if (!isSelected) {
        graphInstance.current.setItemState(item, 'hover', false)
      }

      // 延迟隐藏 Tooltip
      hideTimer.current = setTimeout(() => {
        if (!isHoverTooltip.current && tooltipContainerRef.current) {
          tooltipContainerRef.current.style.display = 'none'
        }
      }, 100)
    })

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
        if (prevNode) {
          //取消前一个高亮
          graphInstance.current.setItemState(prevNode, 'selected', false)
          let preNodeRelatedEdges = selectedNodeRef.current.relatedEdges
          preNodeRelatedEdges.forEach((edge) => {
            graphInstance.current.setItemState(edge, 'active', false)
          })
        }
        graphInstance.current.setItemState(item, 'selected', true)
        setSelectedNode(item)
        // step2.节点相关的边高亮
        relatedEdges.forEach((edge) => {
          graphInstance.current.setItemState(edge, 'active', true)
        })
      } else {
        //选中的是同一个节点,高亮取反
        const isSelected = item.hasState('selected')
        graphInstance.current.setItemState(item, 'selected', !isSelected)
        relatedEdges.forEach((edge) => {
          graphInstance.current.setItemState(edge, 'active', !isSelected)
        })
      }
    })

    //双击，跳转(以点击节点为目标节点查询，携带条件)
    graphInstance.current.on('node:dblclick', async function (evt) {
      const itemData = evt.item.getModel()
      const {
        id,
        isVersionDiff,
        compareItems,
        nodeType,
        nodeTypeDesc,
        nodeName,
        onlineVersion,
        bypassVersion,
      } = itemData

      let compareList = [...compareItems]
      let body = {}
      if (isVersionDiff) {
        // 有版本差异
        const res = await getNodeVersionCompare({
          eventPoint: eventPointRef.current,
          nodeType,
          nodeName,
          leftVersion: onlineVersion,
          rightVersion: bypassVersion,
        })
        body = res.body
        const { leftValue, rightValue } = body
        const leftScriptBody = leftValue?.scriptBody
        const rightScriptBody = rightValue?.scriptBody
        delete leftValue?.scriptBody
        delete rightValue?.scriptBody

        if (nodeType == 'fastRule') {
          // 快速规则节点高亮差异了
          compareList.push({
            title: '配置差异',
            type: 'fastRule',
            details: body,
            leftValue: leftValue,
            rightValue: rightValue,
          })
        }

        if (leftScriptBody || rightScriptBody) {
          compareList.push({
            title: '配置差异(scriptBody)',
            type: 'code',
            leftValue: leftScriptBody,
            rightValue: rightScriptBody,
          })
        }
      }
      const { leftGraphVersion } = body
      if (leftGraphVersion == 1) {
        Modal.info({
          title:
            nodeName + (nodeTypeDesc ? `(${nodeTypeDesc})` : '') + '差异对比（左生产，右旁路）',
          width: '80%',
          // zIndex: 91,
          getContainer: isFullScreen() ? () => document.getElementById('blood_container') : 'root',
          forceRender: true,

          content: (
            <div>
              <DiffCompare
                details={body}
                // ruleNo={ruleNo}
                // ruleVersion={ruleVersion}
                // ruleCartType={ruleCartType}
              />
            </div>
          ),
        })
      }
      //
      else if (leftGraphVersion == 2) {
        Modal.info({
          title:
            nodeName + (nodeTypeDesc ? `(${nodeTypeDesc})` : '') + '差异对比（左生产，右旁路）',
          width: '80%',
          // zIndex: 91,
          getContainer: isFullScreen() ? () => document.getElementById('blood_container') : 'root',
          forceRender: true,

          content: (
            <div>
              <BypassIndicatorRuleCompare
                details={body}
                // ruleNo={ruleNo}
                // ruleVersion={ruleVersion}
                // ruleCartType={ruleCartType}
              />
            </div>
          ),
        })
      }
      //
      else {
        Modal.info({
          title: nodeName + (nodeTypeDesc ? `(${nodeTypeDesc})` : '') + '差异对比',
          width: '90%',
          // zIndex: 1015,
          getContainer: isFullScreen() ? () => document.getElementById('blood_container') : 'root',
          forceRender: true,

          content: (
            <>
              {compareList.map((item, i) => {
                if (item.type === 'code') {
                  return (
                    <div className="overflow-auto max-h-[200px]" key={item.title}>
                      <DiffEditor
                        original={formatDiffValue(item.leftValue)}
                        modified={formatDiffValue(item.rightValue)}></DiffEditor>
                    </div>
                  )
                }
                if (item.type === 'fastRule') {
                  return (
                    <Card title="配置差异" key={item.title} className="mt-[20px] ">
                      <DiffViewer details={item.details} diffDesc={common.diffDesc} />
                    </Card>
                  )
                  // returnmerge (
                  //   <Row gutter={24} key={item.title}>
                  //     <Col span={12} style={{ overflowY: 'auto' }}>
                  //       <NewAndOr
                  //         data={item.leftValue}
                  //         // nodeType={clickNode?.leftData?.nodeData?.type}
                  //         // masterFlowNo={details.masterDecisionFlowNo}
                  //         // configNo={ruleNo}
                  //         // configVersion={ruleVersion}
                  //         configType="flowNode"
                  //         showTips={false}
                  //         highlightID={[]}
                  //         mode="diff"
                  //       />
                  //     </Col>
                  //     <Col span={12} style={{ overflowY: 'auto' }}>
                  //       <NewAndOr
                  //         data={item.rightValue}
                  //         // nodeType={clickNode?.leftData?.nodeData?.type}
                  //         // masterFlowNo={details.masterDecisionFlowNo}
                  //         // configNo={ruleNo}
                  //         // configVersion={ruleVersion}
                  //         configType="flowNode"
                  //         showTips={false}
                  //         highlightID={[]}
                  //         mode="diff"
                  //       />
                  //     </Col>
                  //   </Row>
                  // )
                }
                return (
                  <div className="overflow-auto max-h-[200px]" key={item.title}>
                    <ReactDiffViewer
                      leftTitle={item.title + `（生产）`}
                      rightTitle={item.title + `（旁路）`}
                      showDiffOnly={false}
                      styles={{
                        height: '200px',
                      }}
                      oldValue={formatDiffValue(item.leftValue)}
                      newValue={formatDiffValue(item.rightValue)}
                    />

                    {/* <DiffEditor
                    original={formatDiffValue(item.leftValue)}
                    modified={formatDiffValue(item.rightValue)}></DiffEditor> */}
                  </div>
                )
              })}
            </>
          ),
        })
      }

      // console.log('双击节点', itemData)
      // TODO 对比差异
      // console.log('查询表单里的节点类型', typeEnumRef.current.graphNodeTypeEnum)
      // if (Object.keys(typeEnumRef.current.graphNodeTypeEnum).includes(nodeType)) {
      //   window.open(
      //     `/feature-manage/blood-line/graph?nodeName=${id.split('|')[1]}&nodeType=${nodeType}`
      //   )
      // } else {
      //   message.info(`搜索表单不支持查询${typeEnumRef.current.nodeTypeSelect[nodeType].text}节点`)
      // }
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
      preRelatedEdges.map((item) => {
        if (item.getModel().id == currentEdgeId) {
          isIncludeCurrentEdge = true
        }
      })

      if (
        !(preSelectedNodeItem && preSelectedNodeItem.hasState('selected') && isIncludeCurrentEdge)
      ) {
        graphInstance.current.setItemState(item, 'active', false)
      }
    })
  }

  //点击右上角图标，高亮同种类型的所有节点
  const highlightTypeNode = (targetType) => {
    // 判断是否是同一个类型二次点击
    const isSameType = selectedNodeType === targetType

    // 更新选中状态
    setSelectedNodeType(isSameType ? null : targetType) //重复点击节点类型，高亮状态消失

    graphData.nodes.map((item) => {
      const type = item.id.split('|')[0]
      const node = graphInstance.current.findById(item.id)
      const shouldHighlight = !isSameType && type === targetType
      graphInstance.current.priorityState(node, 'highlight') //如果之前搜索导致高亮是黄色，现在这个浅色无法覆盖，设置优先级
      graphInstance.current.setItemState(node, 'highlight', shouldHighlight)
    })
  }
  useEffect(() => {
    // if (!graphInstance.current) {
    //   initGraph()
    // }
    if (graphData.nodes.length > 0) {
      // initGraph()
      if (!graphInstance.current) {
        initGraph()
      }
      graphInstance.current.data(graphData)
      graphInstance.current.render()

      setSelectedNode(null)
    }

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
  // 同步 ref 与 state
  useEffect(() => {
    selectedNodeRef.current = {
      selectedNode: selectedNode,
      relatedEdges: selectedNode
        ? [...(selectedNode?.getInEdges() || []), ...(selectedNode?.getOutEdges() || [])]
        : [],
    }
  }, [selectedNode])
  const handleOk = () => {
    setOpen(false)
  }

  useEffect(() => {
    // setOpen(tracelogVisible)
  }, [tracelogVisible])

  return (
    <>
      <Modal
        width={'90%'}
        title={
          <div className="flex items-center">
            差异tracelog
            <Popconfirm
              okText="知道了"
              onConfirm={handleOk}
              icon={false}
              cancelText={false}
              title={
                <>
                  <p>从最终结果旁路与生产的不一致追溯到各个上游节点的变化</p>
                  <p>其中高亮节点需重点关注</p>
                  <p>双击可查看生产与旁路比对值</p>
                </>
              }
              open={open}>
              <span
                className="ml-[10px] relative  top-[3px] cursor-pointer"
                onClick={() => setOpen(true)}>
                <FileUnknownOutlined />
              </span>
            </Popconfirm>
          </div>
        }
        open={tracelogVisible}
        maskClosable={false}
        forceRender
        destroyOnHidden={true}
        destroyOnClose={true} //关闭时销毁 Modal 里的子元素,每次打开modal ,table组件重新渲染
        onOk={() => {
          //
        }}
        onCancel={() => {
          setOpen(false)
          setTracelogVisible(false)
        }}
        footer={false}
        zIndex={100}>
        <div className="of_auto blood_detail">
          {/* <Card title="血缘详情" className="blood_detail"> */}
          <div className="relative blood-graph-container">
            <div
              id="blood_container"
              className="blood_container"
              style={{ backgroundColor: '#fff' }}></div>
          </div>
          {/* </Card> */}
        </div>
      </Modal>
    </>
  )
}
