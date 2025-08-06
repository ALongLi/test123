import { Card, Modal } from 'antd'

import { getNodeTypeSelectList, getQConfig } from '@/services/common'
import { useAsyncEffect, useSetState } from 'ahooks'
import './index.scss'
import { diffGraph } from '@/services/bypass'
import FlowDescView from './FlowDescView'
import { useEffect, useRef, useState } from 'react'
import { centerGraph, customizedToolBar } from './ToolBar'
import { registerCustomNode } from './RegisterNode'
import { customizedEdgeToolTip } from './ToolTip/edgeToolTip'
import { Graph } from '@antv/g6'

const ruleTypeEnum = {
  fastRule: '规则',
  feature: '特征',
  scenes: '场景契约',
  attribute: '属性',
  sceneAttribute: '场景属性',
  standardAttribute: '标准属性',
}
export default function GraphDiffModal({ tracelogVisible, setTracelogVisible, graphSampleId }) {
  const selectedNodeRef = useRef()
  const [selectedNode, setSelectedNode] = useState()

  const [modalState, setModalState] = useSetState({
    relatedTypes: [],
    nodeTypeSelect: [],
    bloodConfigData: {},
  })

  const [selectedNodeType, setSelectedNodeType] = useState(null) //高亮的节点类型
  const graphInstance = useRef(null) //保存流图实例
  const [graphData, setGraphData] = useState({
    nodes: [],
    edges: [],
  })
  // const [, setRowData] = useState({})
  useAsyncEffect(async () => {
    const nodeTypeData = await getNodeTypeSelectList() //所有节点类型枚举
    let nodeTypeSelect = nodeTypeData.code === '0' ? nodeTypeData.body : []
    //  const selectNodeTypeData = await getGraphNodeTypeSelectList(ctx) // 下拉框节点类型枚举
    //节点的类型、颜色、跳链等
    const { code, data } = await getQConfig('bloodConfigData', 'properties')
    setModalState({
      nodeTypeSelect,
      //  graphNodeTypeEnum,
      bloodConfigData: JSON.parse(data?.allNodeType) || {},
    })
    debugger
  }, [])

  useAsyncEffect(async () => {
    if (tracelogVisible && graphSampleId) {
      const { body } = await diffGraph(graphSampleId)
      const { graph, relatedTypes } = body
      graph.nodes.forEach((node) => {
        node.id = node.nodeId
      })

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
  }
  useEffect(() => {
    // if (!graphInstance.current) {
    //   initGraph()
    // }
    if (graphData.nodes.length > 0 && graphData.edges.length > 0) {
      // initGraph()
      if (!graphInstance.current) {
        initGraph()
      }
      graphInstance.current.data(graphData)
      graphInstance.current.render()
      debugger

      setSelectedNode(null)
    }

    // 需要延迟执行确保渲染完成,后进行位置置中
    setTimeout(() => {
      centerGraph(graphInstance.current)
    }, 10)
  }, [graphData])

  // 同步 ref 与 state
  useEffect(() => {
    selectedNodeRef.current = {
      selectedNode: selectedNode,
      relatedEdges: selectedNode
        ? [...(selectedNode?.getInEdges() || []), ...(selectedNode?.getOutEdges() || [])]
        : [],
    }
  }, [selectedNode])
  return (
    <>
      <Modal
        width={'90%'}
        title="差异tracelog"
        open={tracelogVisible}
        maskClosable={false}
        forceRender
        destroyOnClose={true} //关闭时销毁 Modal 里的子元素,每次打开modal ,table组件重新渲染
        onOk={() => {
          //
        }}
        onCancel={() => {
          setTracelogVisible(false)
        }}
        footer={false}
        zIndex={1005}>
        <div className="of_auto">
          <Card
            title="血缘详情"
            className="blood_detail"
            // extra={
            //   Object.keys(relatedTypes).length != 0 ? (
            //     <FlowDescView
            //       selectedType={selectedNodeType}
            //       setSelectedNodeType={setSelectedNodeType}
            //       graphInstance={graphInstance}
            //       highlightTypeNode={highlightTypeNode}
            //       relatedTypes={relatedTypes}
            //       typeEnumRef={typeEnumRef}
            //       hideTypeItem={hideTypeItem}
            //     />
            //   ) : null
            // }

            extra={
              <FlowDescView
                selectedType={selectedNodeType}
                setSelectedNodeType={setSelectedNodeType}
                // graphInstance={graphInstance}
                // highlightTypeNode={highlightTypeNode}
                relatedTypes={modalState.relatedTypes}
                bloodConfigData={modalState.bloodConfigData}
                // hideTypeItem={hideTypeItem}
              />
            }>
            {/* <div className="node_num_container">节点数目：{graphData?.nodes?.length}</div> */}
            <div className="relative">
              <div
                id="blood_container"
                className="blood_container"
                style={{ backgroundColor: '#fff' }}></div>
            </div>
          </Card>
        </div>
      </Modal>
    </>
  )
}
