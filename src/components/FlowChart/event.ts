/** 事件监听处理
 * https://x6.antv.vision/zh/docs/tutorial/intermediate/events
 * @Author: ymiaomiao.yang
 * @Date: 2022-03-08 19:13:29
 * @Last Modified by: ymiaomiao.yang
 * @Last Modified time: 2022-04-08 14:36:18
 */
import { Cell, Edge, Graph, Node } from '@antv/x6'
import { Size } from '@antv/x6/lib/types/common'
import Flow from '../FlowChart'
import { Direction, FLOW_CONFIG, FLOW_TYPE, IFLOW_CONFIG_ITEM } from './config/flows'
import { NODE_TYPE } from './config/nodes'
import { INode, INodeData } from './dataManager'
import { genBusiDataName } from '@/utils/flow'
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
    this.graphRef.on('node:click', ({ e, x, y, node, view, cell }) => {
      if (e.target.className == 'sum') {
        //如果点击区域是展开收缩按钮，则不处理，交给组件的点击事件处理
        return
      }
      if(e.ctrlKey==true || e.metaKey==true){
        //点击节点时，如果meta键和ctrl键按下了，不再触发点击事件
        //按下meta或ctrl键，说明正在框选
        return
      }
      this.handleNodeClick(node, e)
      this.updateEdgeColor(cell)
    })
    this.graphRef.on('node:dblclick', ({ e, x, y, node, view }) => {
      if (e.target.className == 'sum') {
        //如果点击区域是展开收缩按钮，则不处理，交给组件的点击事件处理
        return
      }
      this.handleNodeDblclick(node, e)
    })
    this.graphRef.on('node:mouseenter', ({ x, y, e, node }) => {
      //
      if (e.target.className == 'sum') {
        //如果点击区域是展开收缩按钮，则不处理，交给组件的点击事件处理
        return
      }
      if (this.flowRef.mode === 'edit') {
        this.handleNodeMouseenter(node)
      }
      console.log({ flowRef: this.flowRef, graphRef: this.graphRef })
    })
    this.graphRef.on('node:mouseleave', ({ node }) => {
      this.handleNodeMouseleave(node)
    })
    // 更新节点内容后，节点的高度可能会变大
    // 所以重新更新其下后代节点的y坐标
    this.graphRef.on('node:change:size', (data) => {
      if (this.flowRef.direction == Direction.X) {
        //X轴排列的画布，不需要调整大小
        return
      }

      if (this.flowRef.direction == Direction.Y) {
        // 高度差很小的话，表面并不是节点的内容更新，不需要调整大小
        const heightDiff = Math.abs(data.previous.height - data.current.height)
        if (heightDiff < 8) {
          //8只是随便定的一个小数字，因为根据规律发现，节点从展开->收缩，高度会增加4px
          //Y轴排列的画布，不需要调整大小
          return
        }
      }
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
        cells[0].data.busiData.name = newName
        //先移除原有的工具
        cells[0].removeTools()
        //再添加上新工具
        this.flowRef.nodeManager.addNodeTool(cells[0])
        this.graphRef.cleanSelection()
        this.graphRef.select(cells)
      }
      return false
    })
    this.graphRef.bindKey(['backspace', 'delete'], () => {
      const cells = this.graphRef.getSelectedCells()
      if (cells.length) {
        this.graphRef.removeCells(cells)
      }
    })
    // let isCtrlPressed = false
    // this.graphRef.bindKey(
    //   ['meta', 'ctrl'],
    //   (action) => {
    //     isCtrlPressed = true
    //     this.graphRef.disablePanning() // 禁用平移
    //     this.graphRef.enableRubberband() // 启用框选
    //   },
    //   'keydown'
    // )
    // this.graphRef.bindKey(
    //   ['meta', 'ctrl'],
    //   (action) => {
    //     isCtrlPressed = false
    //     this.graphRef.disableRubberband() // 禁用框选
    //     this.graphRef.enablePanning() // 启用平移
    //   },
    //   'keyup'
    // )
  }
  updateEdgeColor(cell: Cell) {
    // 清除之前高亮的样式
    this.graphRef.getCells().forEach((cell) => {
      if (cell.isEdge()) {
        cell.attr('line/stroke', '#E9E9E9') // 恢复边的颜色
      }
    })
    // 获取点击的节点相连的边
    const edges = this.graphRef.getConnectedEdges(cell)

    // 高亮显示相连的边
    edges.forEach((edge) => {
      edge.attr('line/stroke', '#edda0b') // 09ed27 绿色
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
    if (this.flowRef.mode === 'edit') {
      if (this.flowRef.verifyManager.verifyCanDeteleNode(edge?.target.cell)) {
        this.flowRef.edgeManager.addEdgeDeleteBtn(edge)
      }
    }
  }
  handleEdgeMouseleave = (edge: Edge) => {
    this.flowRef.edgeManager.deleteEdgeDeleteBtn(edge)
  }
  /** 双击 */
  handleNodeDblclick(node: Node, event: Event) {
    const { nodeData, busiData } = node?.getData<INodeData>() || {}
    this.flowRef?.onNodeDbClick(node?.id, { nodeData, busiData }, event)
  }
  /** 单击 */
  handleNodeClick(node: Node, event: Event) {
    const { nodeData, busiData } = node?.getData<INodeData>() || {}
    this.flowRef?.onNodeClick(node?.id, { nodeData, busiData }, event)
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
