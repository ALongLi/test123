/* 流编辑器
 * @Author: ymiaomiao.yang
 * @Date: 2022-03-11 14:35:50
 * @Last Modified by: ymiaomiao.yang
 * @Last Modified time: 2022-04-07 14:59:46
 */
import { Graph } from '@antv/x6'
import { ReactNode } from 'react'
import { FLOW_TYPE, graphConfig, highlightingConfig, INodesRule, Direction } from './config/flows'
import EdgeManager from './edge'
import EventManager from './event'
// import Layout from './layout'
import Layout from './layoutNew'
import NodeManager from './node'
import Verify from './verify'
import DataManager, { GraphData, IBusiData, INode, INodeData } from './dataManager'
import onEdgeLabelRendered from './Component/EdgeLevelInput'
import { NODE_TYPE } from './config/nodes'
import toolBar from './Component/ToolBar'
import { connectingConfig } from './config/edge'
import { RECTANGLE_NODE, RECTANGLE_NODE_2 } from './Component/RectangleNode'

import './index.scss'

export type ICommonCallBack = (nodeId: string, data: INodeData, event: Event) => void
export type IRenderNodeContent = (nodeId: string, data: INodeData) => ReactNode
export interface IOptions {
  /** 画布容器id命名 */
  containerId: string
  /**
   * 开始节点 id
   * 不传默认 start
   * */
  rootNodeId?: string
  /** 初始化数据 */
  graphData?: GraphData
  /**
   * 初始化画布数据时，是否格式化布局
   * 默认true
   * */
  isFormatLayout?: boolean
  mode?: string
  type: FLOW_TYPE
  /**
   * 节点校验规则
   * 在 新增 节点、连线时使用
   * 与组件内的规则做 深merge
   * */
  nodesRule?: INodesRule
  onNodeClick?: ICommonCallBack
  onNodeDbClick?: ICommonCallBack
  onNodeEdit: ICommonCallBack
  renderNodeContent: IRenderNodeContent
}
interface IUpdateOption {
  /** 布局是否要格式化 */
  isFormatLayout?: boolean
}

export default class FlowChart {
  private _graphRef: Graph
  private eventManager: EventManager
  options: IOptions
  nodeManager: NodeManager
  dataManager: DataManager
  verifyManager: Verify
  containerId: string
  edgeManager: EdgeManager
  graphContainerRef: HTMLElement
  toolBarContainRef: HTMLElement
  rootNodeId: string
  mode: string
  direction: string
  layout: Layout
  constructor(options: IOptions) {
    this.options = options
    this.containerId = options.containerId || ''
    this.rootNodeId = options.rootNodeId || 'start'
    this.mode = options.mode || 'edit'
    const graphData = this.options.graphData

    this.graphContainerRef = document.getElementById(this.containerId)
    //先把节点清空，以防重复塞入内容
    this.graphContainerRef.innerHTML = ''
    //创建一个div容器，用来放toolbar
    const toolbarId =
      this.containerId == 'childFlow-strategy'
        ? this.containerId + 'toolbar-cla-children'
        : this.containerId + 'toolbar-cla'
    // const father = this.graphContainerRef.parentNode.parentNode
    if (document.getElementById(toolbarId)) {
      //节点存在的话，先删掉，防止创建多个
      document.getElementById(toolbarId).remove()
    }
    const father = this.graphContainerRef.parentNode
    const toolbarDiv = document.createElement('div')
    toolbarDiv.id = toolbarId
    toolbarDiv.className = 'flowchart-toolbar-container'
    father.insertBefore(toolbarDiv, father.firstChild)
    this.toolBarContainRef = toolbarDiv
    //toolbar创建结束

    this.direction = graphData.direction || Direction.Y //初始时图形的排列方向，默认以Y轴排列
    this.init()
  }
  private initManager() {
    this.nodeManager = this.nodeManager
      ? this.nodeManager
      : new NodeManager({
          flowRef: this,
        })
    this.edgeManager = this.edgeManager
      ? this.edgeManager
      : new EdgeManager({
          flowRef: this,
        })
    this.eventManager = this.eventManager
      ? this.eventManager
      : new EventManager({
          flowRef: this,
          type: this.options?.type,
        })
    this.layout = this.layout
      ? this.layout
      : new Layout({
          flowRef: this,
        })
    this.verifyManager = this.verifyManager
      ? this.verifyManager
      : new Verify({
          flowRef: this,
        })
    this.dataManager = this.dataManager
      ? this.dataManager
      : new DataManager({
          flowRef: this,
        })
  }
  /**
   * 校验初始化参数是否合法
   * 比如 type必须是已有类型等等
   * @returns
   */
  private initVerify() {
    const { containerId, type, onNodeEdit } = this.options
    const isPass = type && containerId && typeof onNodeEdit === 'function'
    switch (true) {
      case !FLOW_TYPE[type]:
        throw new Error('类型错误，请输入正确[type]值')
      case !this.graphContainerRef:
        throw new Error('无法找到容器元素，请确认[containerId]值')
      case typeof onNodeEdit !== 'function':
        throw new Error('[onNodeEdit]不合法，请确认')
      default:
        break
    }
    return isPass
  }
  private initToolBar() {
    const toolContainer = document.createElement('div')
    toolBar(toolContainer, this)
    this.toolBarContainRef.appendChild(toolContainer)
  }
  private initGraph() {
    const connecting = connectingConfig(this.direction)
    this._graphRef = new Graph({
      ...graphConfig,
      container: this.graphContainerRef,
      autoResize: this.graphContainerRef.parentElement,
      onEdgeLabelRendered: (args) => {
        onEdgeLabelRendered(args, this)
      },
      // 连线规则
      connecting: {
        ...connecting,
        validateEdge: (data) => {
          return this.verifyManager.validateConnection(data)
        },
      },

      highlighting: {
        ...highlightingConfig,
      },
      //点选|框选配置
      selecting: {
        enabled: true, //开启选择交互
        multiple:true,
        rubberband:true,
        movable: true,
        showNodeSelectionBox: true,
        className: 'my-selecting',
        modifiers:['meta','ctrl'],
        pointerEvents:"none"
      },

      keyboard: true, //键盘快截键
      clipboard: true, //剪切版
    })
  }
  /**
   * 初始化 画布数据
   * 有数据则 按传入数据更新
   * 否则 默认增加一个开始节点
   */
  private initGraphData() {
    const { graphData, isFormatLayout = true } = this.options
    if (graphData?.edges?.length || graphData?.nodes?.length) {
      this.updateGraphData(graphData, { isFormatLayout })
    } else {
      this.nodeManager.addNode(NODE_TYPE.START)
    }
    this.layout.adaptive()

  }
  private init() {
    if (!this.initVerify()) return
    this.initGraph()
    this.initManager()
    this.initToolBar()
    this.initGraphData()
    // !debug
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    window._graphRef = this._graphRef
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    window.flowRef = this
  }
  getGraphRef = (): Graph => {
    return this._graphRef
  }
  getGraphData = (): GraphData => {
    return this.dataManager.getGraphData()
  }
  /** 更新画布数据 */
  updateGraphData = (graphData: GraphData, options?: IUpdateOption) => {
    const { isFormatLayout = true } = options || {}

    this._graphRef.direction = graphData.direction //更新画布方向
    this.direction = graphData.direction
    const connecting = connectingConfig(graphData.direction || this.direction)
    // this._graphRef.connecting.set({
    //   ...this._graphRef.connecting,
    //   ...connecting,
    // })
    this._graphRef.connecting = {
      ...this._graphRef.connecting,
      ...connecting,
    }
    this._graphRef.fromJSON(graphData)

    // 暂时注释，下个版本对这个方法进行优化。主要针对重新布局这块
    // isFormatLayout && this.layout.formatLayout()
    // 填充数据后 将画布做个自适应居中
    // formatLayout 里做过居中了 所以这里加个判断
    //!isFormatLayout && this.layout.adaptive()
  }
  /** 指定节点id 更新节点上的业务数据 */
  updateNodeData = (nodeId: string, busiData: IBusiData) => {
    this.nodeManager.updateNodeData(nodeId, busiData)
  }
  updateNodeDataForRecogn = (nodeId: string, busiData: IBusiData) => {
    this.nodeManager.updateNodeData(nodeId, busiData)
    const cell =  this._graphRef.getCellById(nodeId)
    const parentCell=cell.getParent()
    const parentCellprop=parentCell?.getProp()
    if(parentCellprop?.data.nodeData.type==NODE_TYPE.SELECT_GROUP){
      //如果父级是选择框组件
      //1.取它的所有子元素，并按元素高度位置排序
      const childForSelectGroup=parentCell.getChildren()
      const childSort=childForSelectGroup?.sort((a,b)=>{
        const aPos = a.position()
        const bPos = b.position()
        return aPos.y + a.size().height - (bPos.y + b.size().height)
      })
      console.log(childSort)
      //2.取排在最后面的那个元素
      const maxCell=childSort[childSort.length-1].getProp() 
      //3.判断选择框是否都能包住子元素
      const height=maxCell.position.y-parentCellprop.position.y+maxCell.size.height
      if(height>parentCellprop.position.y+parentCellprop.size.height){
        //如果没包住，用最大的那个子元素高度+20
        parentCell?.setProp('size',{
          width:parentCellprop.size.width,
          height:height+20
        })
      }
    }
  }
  /** 获取某节点的数据  */
  getNodeData = (nodeId: string): INodeData => {
    const { data } = (this.dataManager.getCellById(nodeId) as unknown as INode) || {}
    return data
  }
  /** 指定节点id 更新节点显示的内容 */
  updateNodeContent = (nodeId: string, content: JSX.Element) => {
    this.nodeManager.updateNodeContent(nodeId, content)
  }
  /**
   * 基于 nodesRule
   * 校验整个画布内容合法性
   * 比如在保存画布数据前校验
   * */
  verifyGraph = () => {
    return this.verifyManager.verifyGraph()
  }
  getGraphType() {
    return this.options.type
  }
  onNodeClick = (nodeId: string, data: INodeData, event: Event) => {
    this.options.onNodeClick && this.options.onNodeClick(nodeId, data, event)
  }
  onNodeDbClick = (nodeId: string, data: INodeData, event: Event) => {
    if (this.options.onNodeDbClick) {
      this.options.onNodeDbClick(nodeId, data, event)
    } else {
      this.options.onNodeEdit(nodeId, data, event)
    }
  }
  onNodeEdit = (nodeId: string, data: INodeData) => {
    this.options.onNodeEdit(nodeId, data)
  }
  /** 高亮 */
  highlight = (
    cellIds: string[],
    style?: {
      borderColor: string
    }
  ) => {
    this.layout.highlight(cellIds, style)
  }
  /** 取消高亮 */
  unHighlight = (cellIds: string[]) => {
    const { edges, nodes } = this.getGraphData() || {}
    const defaultCellIds = this.dataManager.transNode2NodeId([...edges, ...nodes])
    cellIds = cellIds || defaultCellIds
    if (cellIds) {
      this.layout.unHighlight(cellIds)
    }
  }
  convertTOX = () => {
    if(this.options.type==FLOW_TYPE.RECOGNITION_TREE){
      //决策子流中有框选节点，该节点对实际业务无影响，格式化时把边都删掉，让它成为游离节点，否则会对正常节点有干扰
      const tmpNodes= this.getGraphData().nodes || []
      tmpNodes?.forEach((item) => {
        if(item.shape==NODE_TYPE.SELECT_GROUP){
          const allEdge=this._graphRef.getConnectedEdges(item)
          allEdge.forEach((edgeItem)=>{
            this._graphRef.removeEdge(edgeItem.id) 
          })
        }
      })
    }
    const {edges,nodes} = this.getGraphData()
    const isFull = this.toolBarContainRef.parentElement.className.indexOf('fullScreenCustom') > -1
    const direction = Direction.X
    //step1:把全局变量设为横轴方向
    this.direction = direction

    //step2:清空原画布
    this.graphContainerRef.innerHTML = ''
    this.toolBarContainRef.innerHTML = '' //放工具栏的节点也清空
    this._graphRef.dispose()

    //step3:重新实例化画布
    this.initGraph()

    //setp4:画布上加工具栏
    this.initToolBar()

    //step5:重新实例化节点、边、事件
    this.nodeManager = new NodeManager({
      flowRef: this,
    })
    this.edgeManager = new EdgeManager({
      flowRef: this,
    })
    this.eventManager = new EventManager({
      flowRef: this,
      type: this.options?.type,
    })

    /*
       step6:
       layout、verifyManager、dataManager这些不涉及初始操作，就是一些工具方法，把新创建的graphRefW传进去即可
       这一步不做的话，类里面引用的graphRef还是旧的
     */
    this.layout.graphRef = this._graphRef
    this.verifyManager.graphRef = this._graphRef
    this.dataManager.graphRef = this._graphRef
    window._graphRef = this._graphRef

    //step7: 按照X轴，重新计算坐标
    nodes?.forEach((item) => {
      const { width } = item.size
      if (item.id == this.rootNodeId) {
        //根节点赋一个初始坐标
        item.position = {
          x: 50,
          y: 100,
        }
      }
      item.isCollapsed = true
      item.ports.groups.IN.position = 'left'
      item.ports.groups.OUT.position = 'right'
      if(item.shape==NODE_TYPE.SELECT_GROUP){
        //select_group没有tools不处理
      }else{
        item.tools.items[0].args.markup[0].attrs.x = 70
        item.tools.items[0].args.markup[0].attrs.y = 25
      }

      // y:this.flowRef.direction==Direction.X?25: -20, //沿X排布tools往下点，不然会挡住联接桩
      // x: node.getSize()?.width - 40,
    })
    edges?.forEach((item) => {
      item.defaultLabel.attrs.fo = {
        x: 30,
        y: -15,
      }
      item.labels[0].attrs.fo = {
        x: 30,
        y: -15,
        width: 60,
        // 元素面积太大的话 触发edge hover事件面积也会变大
        height: 1,
        overflow: 'visible',
      }
    })

    this.updateGraphData({
      edges,
      nodes,
      direction,
    })
    //this._graphRef.centerContent()
    if (isFull) {
      //前面的步骤清空容器，再重新渲染，会把全屏样式也一并去掉，还要加回来
      // this.graphContainerRef.className = `${this.graphContainerRef.className} fullScreenCustom`
      this.toolBarContainRef.parentElement.className = `${this.graphContainerRef.className} fullScreenCustom`
    }
  }
  convertTOY = () => {
    if(this.options.type==FLOW_TYPE.RECOGNITION_TREE){
      //决策子流中有框选节点，该节点对实际业务无影响，格式化时把边都删掉，让它成为游离节点，否则会对正常节点有干扰
      const tmpNodes= this.getGraphData().nodes || []
      tmpNodes?.forEach((item) => {
        if(item.shape==NODE_TYPE.SELECT_GROUP){
          const allEdge=this._graphRef.getConnectedEdges(item)
          allEdge.forEach((edgeItem)=>{
            this._graphRef.removeEdge(edgeItem.id) 
          })
        }
      })
    }
    const {edges,nodes} = this.getGraphData()
    const isFull = this.toolBarContainRef.parentElement.className.indexOf('fullScreenCustom') > -1
    const direction = Direction.Y
    //step1:把全局变量设为横轴方向
    this.direction = direction

    //step2:清空原画布
    this.graphContainerRef.innerHTML = ''
    this.toolBarContainRef.innerHTML = '' //放工具栏的节点也清空
    this._graphRef.dispose()

    //step3:重新实例化画布
    this.initGraph()

    //setp4:画布上加工具栏
    this.initToolBar()

    //step5:重新实例化节点、边、事件
    this.nodeManager = new NodeManager({
      flowRef: this,
    })
    this.edgeManager = new EdgeManager({
      flowRef: this,
    })
    this.eventManager = new EventManager({
      flowRef: this,
      type: this.options?.type,
    })

    /*
       step6:
       layout、verifyManager、dataManager这些不涉及初始操作，就是一些工具方法，把新创建的graphRefW传进去即可
       这一步不做的话，类里面引用的graphRef还是旧的
     */
    this.layout.graphRef = this._graphRef
    this.verifyManager.graphRef = this._graphRef
    this.dataManager.graphRef = this._graphRef
    this.nodeManager.graphRef=this._graphRef
    window._graphRef = this._graphRef

    //step7: 按照X轴，重新计算坐标
    nodes?.forEach((item) => {
      const { width } = item.size
      if (item.id == this.rootNodeId) {
        //根节点赋一个初始坐标
        const defaultWidth =
          this.options.type == FLOW_TYPE.DECISION_FLOW
            ? RECTANGLE_NODE_2.defaultWidth
            : RECTANGLE_NODE.defaultWidth
        const rootNodeNewX = (this.graphContainerRef?.offsetWidth - defaultWidth) / 2
        item.position = {
          x: Number(rootNodeNewX.toFixed(1)),
          y: 30,
        }
      }
      item.isCollapsed = true
      item.ports.groups.IN.position = 'top'
      item.ports.groups.OUT.position = 'bottom'
      if(item.shape==NODE_TYPE.SELECT_GROUP){
        //select_group没有tools不处理

      }else{
        item.tools.items[0].args.markup[0].attrs.x = width - 40
        item.tools.items[0].args.markup[0].attrs.y = -20
      }

      // y:this.flowRef.direction==Direction.X?25: -20, //沿X排布tools往下点，不然会挡住联接桩
      // x: node.getSize()?.width - 40,
    })

    this.updateGraphData({
      edges,
      nodes,
      direction,
    })
    if (isFull) {
      //前面的步骤清空容器，再重新渲染，会把全屏样式也一并去掉，还要加回来
      // this.graphContainerRef.className = `${this.graphContainerRef.className} fullScreenCustom`
      this.toolBarContainRef.parentElement.className = `${this.graphContainerRef.className} fullScreenCustom`
    }
  }
  //获取选择区域
  getSelectArea(selectGroupId){
    let data={}
    data=this.nodeManager.getSelectArea(selectGroupId)

    return data
  }
}
