/** 事件监听处理
 * https://x6.antv.vision/zh/docs/tutorial/intermediate/events
 * @Author: ymiaomiao.yang
 * @Date: 2022-03-08 19:13:29
 * @Last Modified by: ymiaomiao.yang
 * @Last Modified time: 2022-04-08 14:36:18
 */
import { Edge, Graph, Node } from '@antv/x6'
import { Size } from '@antv/x6/lib/types/common'
import Flow from '../FlowChart'
import { FLOW_CONFIG, FLOW_TYPE, IFLOW_CONFIG_ITEM } from './config/flows'
import { NODE_TYPE } from './config/nodes'
import { INode, INodeData } from './dataManager'
import {genBusiDataName} from '@/utils/flow'
interface IEventManagerParam {
  flowRef: Flow
  type: FLOW_TYPE
}
export default class EventManager {
  graphRef: Graph
  graphType: FLOW_TYPE
  graphTypeConfig: IFLOW_CONFIG_ITEM
  flowRef: Flow
  constructor(props: IEventManagerParam) {
    this.flowRef = props.flowRef
    this.graphRef = props.flowRef?.getGraphRef()
    this.graphType = props.flowRef?.getGraphType()
    this.graphTypeConfig = FLOW_CONFIG[this.graphType]
    this.init()
  }
  private init() {
    if (!this.graphRef) return
    // 节点 的事件
    this.graphRef.on('node:click', ({  e, x, y, node, view }) => {
      this.handleNodeClick(node,e)
    })
    this.graphRef.on('node:dblclick', ({  e, x, y, node, view }) => {
      this.handleNodeDblclick(node,e)
    })
    this.graphRef.on('node:mouseenter', ({ x, y, e, node }) => {
      // 
      if( this.flowRef.mode==='edit'){
        this.handleNodeMouseenter(node)
      }
      console.log({flowRef:this.flowRef,graphRef:this.graphRef })
    })
    this.graphRef.on('node:mouseleave', ({ node }) => {
      this.handleNodeMouseleave(node)
    })
     // 监听节点点击事件
     this.graphRef.on('node:click', ({ cell }) => {
      console.log("111111111111")
      // 清除之前高亮的样式
      this.graphRef.getCells().forEach((cell) => {
        if (cell.isEdge()) {
          cell.attr('line/stroke', '#E9E9E9'); // 恢复边的颜色
        }
      });
    // 获取点击的节点相连的边
      const edges =  this.graphRef.getConnectedEdges(cell);

      // 高亮显示相连的边
      edges.forEach((edge) => {
        edge.attr('line/stroke', '#edda0b'); // 09ed27 绿色 
      });
    });
    // 更新节点内容后，节点的高度可能会变大
    // 所以重新更新其下后代节点的y坐标
    this.graphRef.on('node:change:size', (data) => {
      return this.handleNodeSizeChange(data)
    })
    // 边 的事件
    this.graphRef.on('edge:mouseenter', ({ edge }) => {
      this.handleEdgeMouseenter(edge)
    })
    this.graphRef.on('edge:mouseleave', ({ edge }) => {
      this.handleEdgeMouseleave(edge)
    })
    this.graphRef.on('edge:connected', ({ edge }) => {
      this.handleEdgeConnected(edge)
    })
    this.graphRef.bindKey(['meta+c', 'ctrl+c'], () => {
      const cells = this.graphRef.getSelectedCells()
      if (cells[0].getData().nodeData.type == NODE_TYPE.DECISION_METRICS) {
        //决策指标不复制，不然会乱
        return 
      }
      if (cells.length) {
        this.graphRef.copy(cells)
      }
      return false
    })
    this.graphRef.bindKey(['meta+v', 'ctrl+v'], () => {
      if (!this.graphRef.isClipboardEmpty()) {
        const cells = this.graphRef.paste({ offset: 32 })
        //把ID改一下
        const newName = genBusiDataName(cells[0].data.nodeData.type)
        cells[0].data.busiData.name=newName
        //先移除原有的工具
        cells[0].removeTools()
        //再添加上新工具
        this.flowRef.nodeManager.addNodeTool(cells[0])
        this.graphRef.cleanSelection()
        this.graphRef.select(cells)
      }
      return false
    })
    this.graphRef.bindKey(['backspace','delete'], () => {
      const cells = this.graphRef.getSelectedCells()
      if (cells.length) {
        this.graphRef.removeCells(cells)
      }
    })
  }
  updateY(node: Node) {
    const formatPositionYData = this.flowRef.layout.getFormatPositionYData(
      node?.id,
      this.flowRef.getGraphData()
    )
    this.flowRef.layout.updateGraphNodePosition(formatPositionYData?.nodes)
  }
  handleEdgeConnected(edge: Edge) {
    const node = this.flowRef.dataManager.getCellById(edge?.target?.cell) as INode
    const { nodeData } = node?.data || {}
    if (nodeData?.type === NODE_TYPE.ROUTE) {
      this.flowRef.edgeManager.addLabel(edge?.id)
    }
  }
  handleEdgeMouseenter = (edge: Edge) => {
    if( this.flowRef.mode==='edit'){
      if (this.flowRef.verifyManager.verifyCanDeteleNode(edge?.target.cell)) {
        this.flowRef.edgeManager.addEdgeDeleteBtn(edge)
      }
    }
  }
  handleEdgeMouseleave = (edge: Edge) => {
    this.flowRef.edgeManager.deleteEdgeDeleteBtn(edge)
  }
  /** 双击 */
  handleNodeDblclick(node: Node,event:Event) {
    const { nodeData, busiData } = node?.getData<INodeData>() || {}
    this.flowRef?.onNodeDbClick(node?.id, { nodeData, busiData },event)
  }
  /** 单击 */
  handleNodeClick(node: Node,event:Event) {
    const { nodeData, busiData } = node?.getData<INodeData>() || {}
    this.flowRef?.onNodeClick(node?.id, { nodeData, busiData },event)
  }
  /** 鼠标驶入 */
  handleNodeMouseenter(node: Node) {
    // 
    this.flowRef.nodeManager.addNodeMenu(node)
  }
  /** 鼠标离开 */
  handleNodeMouseleave(node: Node) {
    this.flowRef.nodeManager.deleteNodeMenu(node)
  }
  handleNodeSizeChange = (data: { node: Node; current: Size; previous: Size }) => {
    const {
      node,
      current, // 当前值
      previous,
    } = data || {}
    if (current.height !== previous.height) {
      // 获取节点的数据会有延迟，所以settimeout下
      setTimeout(() => {
        this.updateY(node)
      }, 50)
    }
  }
}
