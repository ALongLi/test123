/* 布局排版管理
 * @Author: ymiaomiao.yang
 * @Date: 2022-03-08 19:13:29
 * @Last Modified by: ymiaomiao.yang
 * @Last Modified time: 2022-04-08 20:32:42
 */
import { Graph, Node } from '@antv/x6'
import FlowChart from '.'
import { isFull, listenScreenChangeEvent, toggleFull } from './Component/FullScreen'
import { RECTANGLE_NODE, RECTANGLE_NODE_2 } from './Component/RectangleNode'
import { FLOW_TYPE, Direction } from './config/flows'
import { IToolBarType } from './Component/ToolBar'
import { GraphData, IEdge, IEdgeData, INode, INodeData } from './dataManager'
import './layoutNew.scss'
import { NODE_TYPE } from './config/nodes'
import { showLoading, hideLoading } from '@/components/SpinLoading'

interface INodeManagerParam {
  flowRef: FlowChart
}
interface IPosition {
  x: number
  y: number
}

export default class Layout {
  graphRef: Graph
  flowRef: FlowChart
  // 排版 节点间距
  layoutMargin = {
    x: 60,
    // 太小的话 连接线会拐弯
    y: 50,
  }
  constructor(data: INodeManagerParam) {
    this.flowRef = data?.flowRef
    this.graphRef = data?.flowRef?.getGraphRef()
    this.init()
  }
  init = () => {
    listenScreenChangeEvent(() => {
      setTimeout(() => {
        this.adaptive()
      }, 100)
    })
  }
  /**
   * 主要是 管理父子关系
   * 去掉某些边，让节点只可以查到一个父节点【方便计算节点的坐标】
   * 哪些边会被去掉：
   * 指向了同一个节点的边们，按graph.tojson返回的边的顺序【边被添加的顺序】
   * 保留第一个，剩余的剔除
   * @param edges
   * @returns
   */
  initEdge(edges: IEdge[]) {
    const targetMap: Record<string, IEdge[]> = {}
    edges?.forEach((item) => {
      const targetMapVal = targetMap[item.target.cell] || []
      targetMap[item.target.cell] = targetMapVal.concat(item)
    })
    /** 有多个父节点的节点id */
    const moreEdgeTargeNode = Object.keys(targetMap)?.filter((item) => targetMap[item].length > 1)
    let needPickOutEdge: IEdge[] = []
    moreEdgeTargeNode.forEach((item) => {
      const [first, ...other] = targetMap[item]
      needPickOutEdge = [...needPickOutEdge, ...other]
    })
    const needPickOutEdgeId = this.flowRef.dataManager.transNode2NodeId(needPickOutEdge)
    const newEdges = edges?.filter((item) => {
      return !needPickOutEdgeId.includes(item.id)
    })
    //返回结构：edges格式化时用到的线，如有多个父节点，只保留第一条线，
    //needPickOutEdge,节点其它父节点的线
    return {
      edges: newEdges,
      needPickOutEdge,
    }
  }
  /**
   * 更新画布上节点坐标
   * @param nodeId
   */
  updateGraphNodePosition(nodes: INode[]) {
    nodes.forEach((nodeItem) => {
      const node = this.graphRef.getCellById(nodeItem?.id)
      const { x, y } = nodeItem.position
      if (typeof x === 'number' && !Number.isNaN(x) && typeof y === 'number' && !Number.isNaN(y))
        node.setProp('position', {
          ...nodeItem.position,
        })
    })
  }
  /**
   * 获取开始根节点的坐标
   * @returns
   */
  getRootNodePosition() {
    const rootNode = this.graphRef.getCellById(this.flowRef.rootNodeId) as Node
    const { x, y } = rootNode?.getPosition() || {}
    return {
      x,
      y,
    }
  }
  // !================ START 以下是布局计算相关 START ================
  /**
   * 计算新增节点的坐标
   * @param parentNodeId
   * @returns
   */
  calculateNodePositon = (parentNodeId?: string) => {
    let position = {}
    if (this.flowRef.direction == Direction.X) {
      position = this.calculateForX(parentNodeId)
    } else {
      position = this.calculateForY(parentNodeId)
    }
    return position
  }
  calculateForY = (parentNodeId?: string) => {
    // 没有父节点，按根节点对待
    //决策流用两倍宽度的配置
    const defaultWidth =
      this.flowRef.options.type == FLOW_TYPE.DECISION_FLOW
        ? RECTANGLE_NODE_2.defaultWidth
        : RECTANGLE_NODE.defaultWidth
    const rootNodeNewX = (this.flowRef.graphContainerRef?.offsetWidth - defaultWidth) / 2
    if (!parentNodeId)
      return {
        x: Number(rootNodeNewX.toFixed(1)),
        y: 30,
      }
    const sortedChildNodes = this.flowRef.dataManager.sortSuccessorsByPositionX(
      parentNodeId,
      this.flowRef.getGraphData()
    )
    const rightmostNode = sortedChildNodes[sortedChildNodes?.length - 1]
    const node = this.flowRef.dataManager.getCellById(parentNodeId) as INode
    const { x, y } = node?.position || {}
    const { x: rightmostX } = rightmostNode?.position || {}
    const newX = rightmostX
      ? rightmostX +
        this.layoutMargin.x +
        this.flowRef.nodeManager.getNodeBBoxSize(rightmostNode?.id)?.width
      : x
    const newY =
      y + this.layoutMargin.y + this.flowRef.nodeManager.getNodeBBoxSize(node?.id)?.height
    return {
      x: Number(newX.toFixed(1)),
      y: Number(newY.toFixed(1)),
    }
  }
  calculateForX = (parentNodeId?: string) => {
    // 没有父节点，按根节点对待
    //决策流用两倍宽度的配置
    let newX, newY
    const defaultHeight =
      this.flowRef.options.type == FLOW_TYPE.DECISION_FLOW
        ? RECTANGLE_NODE_2.defaultHeight
        : RECTANGLE_NODE.defaultHeight
    const node = this.flowRef.dataManager.getCellById(parentNodeId) as INode
    const { x, y } = node?.position || {}
    if (!parentNodeId)
      return {
        x: 200,
        y: 30,
      }
    const childNodesList = this.flowRef.dataManager.sortChildNodesByPositionY(
      parentNodeId,
      this.flowRef.getGraphData()
    )
    if (childNodesList.length == 0) {
      newX = x + this.layoutMargin.x + node.size.width
      newY = y
    } else {
      const lastChild = childNodesList[childNodesList?.length - 1]
      const { x: rightmostX, y: rightmostY } = lastChild?.position || {}
      newX = rightmostX
      newY = rightmostY + this.layoutMargin.y + defaultHeight - 5
    }

    return {
      x: Number(newX.toFixed(1)),
      y: Number(newY.toFixed(1)),
    }
  }
  /**
   * 从叶子节点开始
   * 自下而上
   * 将有多个子节点的父节点与子节点垂直居中对齐
   * @param needFormatLeafNodeIds 需要处理的节点集合，不传默认所有的父节点都要计算
   * @memberof Layout
   */
  getFormatParentPositionXToCenterData = (
    graphData: GraphData,
    needFormatLeafNodeIds?: string[]
  ) => {
    const updateNodePositionX = (nodeId: string) => {
      // console.log('--center--updateNodePositionX', nodeId)
      const childNodes = this.flowRef.dataManager.sortChildNodesByPositionX(nodeId, graphData)
      const node = this.flowRef.dataManager.getCellById(nodeId, graphData?.nodes) as INode
      const [leftMostNode] = childNodes //取得是第一个元素
      const leftMostNodeViewWidth = leftMostNode
        ? this.flowRef.nodeManager.getNodeBBoxSize(leftMostNode?.id).width
        : 0
      const leftCenter = leftMostNode?.position?.x + leftMostNodeViewWidth / 2
      if (childNodes?.length > 1) {
        const rightMostNode = childNodes[childNodes?.length - 1]
        const rightMostNodeViewWidth = rightMostNode
          ? this.flowRef.nodeManager.getNodeBBoxSize(rightMostNode?.id).width
          : 0
        const rightCenter = rightMostNode?.position?.x + rightMostNodeViewWidth / 2
        const x =
          leftCenter +
          (rightCenter - leftCenter) / 2 -
          this.flowRef.nodeManager.getNodeBBoxSize(nodeId).width / 2
        this.flowRef.dataManager.updateNodePositionMeta(node, {
          x,
        })
      } else if (childNodes?.length === 1) {
        const x = leftCenter - this.flowRef.nodeManager.getNodeBBoxSize(nodeId).width / 2
        this.flowRef.dataManager.updateNodePositionMeta(node, {
          x,
        })
      }
    }
    if (needFormatLeafNodeIds?.length) {
      needFormatLeafNodeIds.forEach((item) => {
        updateNodePositionX(item)
        const parentNodes = this.flowRef.dataManager.getParentNode(item)
        if (parentNodes?.length) {
          graphData = this.getFormatParentPositionXToCenterData(
            graphData,
            this.flowRef.dataManager.transNode2NodeId(parentNodes)
          )
        }
      })
    } else {
      graphData = this.getFormatParentPositionXToCenterData(
        graphData,
        this.flowRef.dataManager.transNode2NodeId(this.flowRef.nodeManager.getLeafNodes())
      )
    }
    return graphData
  }
  /**
   * 指定节点id
   * 将节点id所在树的右侧节点 集体右移
   * 右移距离
   * @param nodeId
   * @param graphData 要移动的画布数据
   * @returns GraphData 返回移动后的画布数据
   */
  getFormatAtNodeTreeRightNodesData(nodeId: string, graphData: GraphData, parentNodeId: string) {
    // const predecessorsNodes = this.flowRef.dataManager
    //   .getPredecessors(nodeId)
    //   ?.map((item) => this.flowRef.dataManager.getCellById(item.id, graphData?.nodes) as INode)

    const sortedChildNodes = this.flowRef.dataManager.sortChildNodesByPositionX(
      parentNodeId,
      graphData
    )
    const getAtNodeTreeRightNodes = () => {
      // 没有子节点 则直接返回
      // 不需要新空间 无需重排
      if (sortedChildNodes?.length <= 1) return []
      // const rightMostChildNode = sortedChildNodes[sortedChildNodes?.length - 1]
      let rightMostChildNode = {}
      //= this.isFormating ? sortedChildNodes[0] : sortedChildNodes[sortedChildNodes?.length - 1]
      if (this.isFormating) {
        rightMostChildNode = sortedChildNodes.filter((item) => {
          return item.id == nodeId
        })[0]
      } else {
        rightMostChildNode = sortedChildNodes[sortedChildNodes?.length - 1]
      }

      const rightMostNodeX = rightMostChildNode?.position?.x
      const atRightNodes = graphData?.nodes?.filter((item) => {
        const itemX = item.position?.x
        const isNodeSibling = sortedChildNodes?.find(
          (sortedChildNodesItem) => sortedChildNodesItem?.id === item.id
        )
        // 下面会有前序节点，所以这里要去重
        // const isPredecessor = predecessorsNodes?.find(
        //   (predecessorsNodesItem) => predecessorsNodesItem.id === item.id
        // )
        // const isSuccessor = this.graphRef?.isSuccessor(
        //   this.graphRef.getCellById(nodeId),
        //   this.graphRef.getCellById(item?.id)
        // )
        // return itemX >= rightMostNodeX && !isNodeSibling && !isPredecessor
        return itemX >= rightMostNodeX && !isNodeSibling
      })
      return atRightNodes
    }
    const atRightNodes = getAtNodeTreeRightNodes()
    // const nodes = sortedChildNodes?.length <= 1 ? [] : [...predecessorsNodes, ...atRightNodes]
    const nodes = sortedChildNodes?.length <= 1 ? [] : atRightNodes
    const translateX = this.layoutMargin.x + this.flowRef.nodeManager.getNodeBBoxSize(nodeId)?.width
    // 集体右移,给新增节点腾地方
    // console.log('getFormatAtNodeTreeRightNodesData', nodeId)
    nodes?.forEach((item) => {
      this.flowRef.dataManager.updateNodePositionMeta(item, { x: translateX }, { isRelative: true })
    })
    return graphData
  }
  /**
   * 指定节点
   *  1 从节点开始 往下查询；依据路由节点的优先级排序
   *  2 从节点开始 依次遍历子节点 重新计算子节点 x坐标,并将其右边的节点统一右移
   * @param nodeId
   */
  getFormatLayoutXData(
    nodeId = this.flowRef.rootNodeId,
    graphData: GraphData,
    newChilds?: INode[]
  ) {
    const node = this.flowRef.dataManager.getCellById(nodeId, graphData?.nodes)
    const childNodes =
      newChilds || this.flowRef.dataManager.sortChildNodeByRouteLevel(nodeId, graphData)
    // console.log('getFormatLayoutXData-childNodes', nodeId, childNodes)
    // childNodes.forEach((childNode, i) => {
    //   const preSiblingNode = childNodes[i - 1]
    //   const preSiblingNodePosition = preSiblingNode?.position
    //   const preSiblingNodeBBoxSize = this.flowRef.nodeManager.getNodeBBoxSize(preSiblingNode?.id)
    //   const x =
    //     i > 0
    //       ? preSiblingNodePosition?.x + preSiblingNodeBBoxSize?.width + this.layoutMargin.x
    //       : node?.position?.x
    //   this.flowRef.dataManager.updateNodePositionMeta(childNode, {
    //     x,
    //   })
    //   if (i >= 1) {
    //     graphData = this.getFormatAtNodeTreeRightNodesData(childNode.id, graphData, nodeId)
    //   }
    // })
    // childNodes.forEach((childNode) => {
    //   graphData = this.getFormatLayoutXData(childNode?.id, graphData)
    // })

    //右侧节点，画布上绘制节点后，它后则的节点要统一往后移，不然会遮挡
    childNodes.forEach((childNode, i) => {
      const y = node?.position.y + this.layoutMargin.y + node.size.height
      //取它相临节点所有子节点
      let x = 0
      if (i > 0) {
        x = this.lastNode.position.x + childNode.size.width + this.layoutMargin.x
      } else {
        x = node.position.x
      }
      this.flowRef.dataManager.updateNodePositionMeta(childNode, {
        x,
        y,
      })
      this.lastNode = childNode
      const newChild = this.flowRef.dataManager.sortChildNodeByRouteLevel(childNode?.id, graphData)
      if (newChild.length > 0) {
        //有子节点，再次递归
        this.getFormatLayoutXData(childNode?.id, graphData, newChild)
        if (newChild.length > 1) {
          //递归完成，子节点数量大于1，父节点再移下，让其居中
          const newXEnd = newChild[newChild.length - 1].position.x //子节点最后结束位置
          const newXBegin = newChild[0].position.x
          childNode.position.x =
            newChild[0].position.x + Number(((newXEnd - newXBegin) / 2).toFixed())
        }
      }
    })
    return graphData
  }
  /**
   * 指定节点id、画布数据
   * 从指定id开始往下查找后继节点；并给后继节点重置Y轴方向的位置
   * 后继节点的y坐标 参考y值最大[最靠下]的父节点的y值
   * 返回新画布数据
   */
  getFormatPositionYData(nodeId: string = this.flowRef.rootNodeId, graphData: GraphData) {
    if (!nodeId) return graphData
    const childNodes = this.flowRef.dataManager.getChildNode(nodeId, { graphData })
    const node = this.flowRef.dataManager.getCellById(nodeId, graphData?.nodes)
    if (childNodes?.length) {
      console.log('重置Y轴方向的位置--', node, '当前子节点为--', childNodes)
      // 重置当前nodeId的子节点的y位置
      childNodes?.forEach((item, i) => {
        const parentNodes = this.flowRef.dataManager.sortParentNodesByPositionY(item?.id, graphData)
        const bottomMostParentNode = parentNodes[parentNodes?.length - 1] //疑问：会有一个节点有多个父节点的情况吗？？
        childNodes[i] = this.flowRef.dataManager.updateNodePositionMeta(item, {
          y:
            bottomMostParentNode?.position.y +
            this.layoutMargin.y +
            // Math.random() * (parentNodes?.length - 1) * this.layoutMargin.y +
            this.flowRef.nodeManager.getNodeBBoxSize(bottomMostParentNode.id).height,
        })
      })
      childNodes.forEach((childNode) => {
        graphData = this.getFormatPositionYData(childNode?.id, graphData)
      })
    }
    return graphData
  }
  /**
   * 以根节点为参照点，
   * 将所有的节点集体移动下
   * @param graphData
   * @param rootTargePosition
   * @returns
   */
  getTranslateNodeToTargetData(graphData: GraphData, rootTargePosition: IPosition) {
    const rootNode = this.flowRef.dataManager.getCellById(this.flowRef.rootNodeId, graphData?.nodes)
    const { x, y } = rootNode?.position || {}
    const { x: targetX, y: targetY } = rootTargePosition || {}
    const diffValueX = targetX - x
    const diffValueY = targetY - y
    graphData.nodes = graphData.nodes.map((item) => {
      this.flowRef.dataManager.updateNodePositionMeta(
        item,
        {
          x: diffValueX,
          y: diffValueY,
        },
        { isRelative: true }
      )
      return item
    })
    return graphData
  }
  /**
   * 把游离节点堆到画布左上角
   */
  formatFreeNode = () => {
    const freeNode = this.flowRef.nodeManager.getFreeNode()
    freeNode?.forEach((item: Node) => {
      const { x, y } = item.position() || {}
      // if (x >= 0 && y >= 0 && x < this.layoutMargin.x && y <= this.layoutMargin.y) return
      // this.flowRef.nodeManager.updateNodePosition(item?.id, {
      //   x: this.layoutMargin.x * Math.random(),
      //   y: this.layoutMargin.y * Math.random() + 20, //加20是留点安全距离，防止太靠顶，工具tips被遮挡
      // })

      this.flowRef.nodeManager.updateNodePosition(item?.id, {
        x: this.layoutMargin.x * Math.random(),
        y: this.layoutMargin.y * Math.random() + 20, //加20是留点安全距离，防止太靠顶，工具tips被遮挡
      })
    })
  }
  /**
   * 全局格式化
   * 1、Y轴 布局；更新节点y坐标
   * 2、X轴布局：
   *  2.1 从根节点开始 往下查询；依据路由节点的优先级排序
   *  2.2 从根节点开始 依次遍历子节点 重新计算子节点 x坐标
   */
  isFormating = false
  formatLayout() {
    if (this.isFormating) return
    this.isFormating = true
    this.showAllNodes()
    let graphData = this.flowRef.getGraphData()
    const {edges,needPickOutEdge} = this.initEdge(graphData?.edges)
    graphData.edges=edges
    const beginTime1=new Date().getTime()
     //graphData = this.getFormatPositionYData(this.flowRef.rootNodeId, graphData)
     const endTime1=new Date().getTime()
      graphData = this.getFormatLayoutXData(this.flowRef.rootNodeId, graphData)
      console.log('sub1-end',new Date().getTime()-endTime1)
      const beginRouterLevel=new Date().getTime()
      const rootNodeChild = this.flowRef.dataManager.sortChildNodeByRouteLevel(this.flowRef.rootNodeId, graphData)
      console.log('subRouterLevel',new Date().getTime()-beginRouterLevel)
      if(rootNodeChild.length>1){
        //最后再把根节点也居中下
        const newXEnd=(rootNodeChild[rootNodeChild.length-1].position.x)  //子节点最后结束位置
        const newXBegin=rootNodeChild[0].position.x
        graphData.nodes[0].position.x=rootNodeChild[0].position.x+ Number(((newXEnd-newXBegin)/2).toFixed())
      }
      const endTime2=new Date().getTime()
      console.log('sub2',endTime2-endTime1)
      
    // graphData = this.getFormatParentPositionXToCenterData(graphData)
    // 计算完x坐标后 节点整体右移了；
    // 所以所有节点以根节点坐标为准 整体左移回来
   // const { x, y } = this?.getRootNodePosition() || {}
   // graphData = this.getTranslateNodeToTargetData(graphData, { x, y })
    // this.updateGraphNodePosition(graphData?.nodes)
    //格式化时只保留第一条线，因为有多条线的时候节点会乱
    //格式化完，再把线加上，不然线会丢失
    needPickOutEdge.forEach((edge)=>{
      edges.push(edge)
    })
    this.isFormating = false
    console.log('isFormating-end', graphData)
    const begin22=new Date().getTime()
    this.graphRef.clearCells()
    const begin44=new Date().getTime()
    console.log('sub22',new Date().getTime()-begin22)
    console.log('sub44',new Date().getTime()-begin44)
    const begin33=new Date().getTime()
    this.graphRef.fromJSON(graphData)
    console.log('sub33',new Date().getTime()-begin33)
    this.formatFreeNode()
  }
  //沿着X轴重新排列下节点坐标
  formatLayoutForX() {
    this.showAllNodes()
    let graphData = this.flowRef.getGraphData()
    const { edges, needPickOutEdge } = this.initEdge(graphData?.edges) //初始化边
    console.log('needPickOutEdge', needPickOutEdge) //needPickOutEdge节点其它父节点的线
    graphData.edges = edges
    // graphData = this.getFormatLayoutXData_COORD_X(this.flowRef.rootNodeId, graphData)
    graphData = this.getFormatLayoutXData_COORD_X_new(this.flowRef.rootNodeId, graphData)
    // const { x, y } = this?.getRootNodePosition() || {}
    //graphData = this.getTranslateNodeToTargetData(graphData, { x, y })
    //this.updateGraphNodePosition(graphData?.nodes)
    //格式化时只保留第一条线，因为有多条线的时候节点会乱
    //格式化完，再把线加上，不然线会丢失
    needPickOutEdge.forEach((edge) => {
      edges.push(edge)
    })
    this.graphRef.clearCells()
    this.graphRef.fromJSON(graphData)
    this.formatFreeNode()
  }

  //格式化之前，把节点都显示出来，隐藏状态的节点拿不到它的尺寸
  showAllNodes() {
    const graphData = this.flowRef.getGraphData()
    graphData.nodes.forEach((item) => {
      const cell = this.graphRef.getCellById(item.id)
      cell.show()
    })
  }
  //轴向坐标轴布局时，重新计算X轴新的坐标
  getFormatLayoutXData_COORD_X(nodeId = this.flowRef.rootNodeId, graphData: GraphData) {
    const node = this.flowRef.dataManager.getCellById(nodeId, graphData?.nodes)
    const childNodes = this.flowRef.dataManager.sortChildNodeByRouteLevel(nodeId, graphData)

    //取父节点的宽高
    const preSize = this.flowRef.nodeManager.getNodeBBoxSize(node.id)
    if (childNodes.length == 1) {
      const fatherNode = this.flowRef.nodeManager.getParentNode(childNodes[0].id)

      //只有一个子节点
      childNodes[0].position = {
        x: node.position.x + preSize.width + this.layoutMargin.x,
        y: node.position.y,
      }

      if (childNodes[0].size.height - preSize.height > 0) {
        //如果节点高度非标准高度，后面的节点需要加上差值高度，不然会遮挡
        const translateY = childNodes[0].size.height - preSize.height
        //因为要统一下移，给新增节点腾地方
        const atBottomNodes = graphData?.nodes?.filter((item) => {
          const itemY = item.position?.y
          return itemY > childNodes[0].position.y
        })
        // 集体下移,给新增节点腾地方
        atBottomNodes?.forEach((item) => {
          this.flowRef.dataManager.updateNodePositionMeta(
            item,
            { y: translateY },
            { isRelative: true }
          )
        })
      }
    } else {
      //多个子节点的，说明是路由节点
      childNodes.forEach((childNode, i) => {
        if (i == 0) {
          //第一个子节点
          childNode.position = {
            x: node.position.x + preSize.width + this.layoutMargin.x,
            y: node.position.y,
          }
        } else {
          //其它节点，以前一个兄弟节点为基准
          const preSiblingNode = childNodes[i - 1]
          const { position: preSiblingNodePosition, size: preSiblingNodeSize } = preSiblingNode

          //调整节点之前，先获取下以基准节点Y轴为基准， y轴在它以下的节点
          //因为要统一下移，给新增节点腾地方
          const atBottomNodes = graphData?.nodes?.filter((item) => {
            const itemY = item.position?.y
            return itemY > preSiblingNodePosition.y
          })
          const translateY = this.layoutMargin.y + preSize.height
          // 集体下移,给新增节点腾地方
          atBottomNodes?.forEach((item) => {
            this.flowRef.dataManager.updateNodePositionMeta(
              item,
              { y: translateY },
              { isRelative: true }
            )
          })
          //调整坐标
          if (preSiblingNodePosition) {
            childNode.position = {
              x: preSiblingNodePosition.x,
              y: preSiblingNodePosition.y + preSiblingNodeSize.height + this.layoutMargin.y,
            }
          }
        }
      })
    }

    childNodes.forEach((childNode) => {
      graphData = this.getFormatLayoutXData_COORD_X(childNode?.id, graphData)
    })
    return graphData
  }

  /**
   * 竖向坐标轴布局时，重新计算(x,y)新坐标
   * yunli5 11.18
   * 思路：如果只有一条路径的--那么就从从根到叶子的顺序设置节点位置
   *       否则，就按照从叶子到根的顺序设置节点位置
   */
  getFormatLayoutXData_COORD_Y_new(nodeId = this.flowRef.rootNodeId, graphData: GraphData) {
    //函数功能:递归找到叶子节点，并在每层考虑routerLevel
    const getLeafNodesByRouterLevel = (nodeId: string, graphData: GraphData, level: number) => {
      //level为当前节点距离根节点的层数
      const directChildNodes = this.flowRef.dataManager.sortChildNodeByRouteLevel(nodeId, graphData)
      if (directChildNodes.length > 0) {
        if (directChildNodes.length > 1) isOnePath = false
        directChildNodes.map((childNode) => {
          graphDataNodesMap[childNode.id] = childNode
          getLeafNodesByRouterLevel(childNode.id, graphData, level + 1)
        })
      } else {
        const nodeitem = this.flowRef._graphRef.getCellById(nodeId)
        sortedLeafNodes.push({
          ...nodeitem.getProp(),
          level: level, //表示距离根节点的层数
        })
      }
    }
    // 函数功能：计算节点坐标 =>单条路径
    const calculateForY_onePath = (nodeId: string, graphData: GraphData) => {
      const childNodes = this.flowRef.dataManager.sortChildNodeByRouteLevel(nodeId, graphData)
      if (childNodes.length != 0) {
        const fatherNode = graphDataNodesMap[nodeId] //父节点
        const preSize = fatherNode.size //父节点的宽高
        // 更新当前节点的孩子的位置
        graphDataNodesMap[childNodes[0].id].position = {
          x: fatherNode.position.x,
          y: fatherNode.position.y + preSize.height + this.layoutMargin.y,
        }

        calculateForY_onePath(childNodes[0].id, graphData)
      }
    }
    // 从叶子节点往前爬，计算节点坐标,直到根节点
    const dealNodesPosition = (curNode: INode) => {
      // 因为已经处理过edge，现在一个节点只会有一个父亲
      const parents = this.flowRef.nodeManager.getParentNode(curNode.id)
      if (parents.length == 0) return
      const parentNodeId = parents[0]?.id
      const parentNode = graphDataNodesMap[parentNodeId]
      // 说明：父亲位置 = 孩子的中间
      const directChildNodes = this.flowRef.dataManager.getChildNode(parentNodeId)
      let childMaxX: number = graphDataNodesMap[directChildNodes[0].id].position.x
      let childMinX: number = graphDataNodesMap[directChildNodes[0].id].position.x
      directChildNodes.map((item) => {
        childMaxX =
          graphDataNodesMap[item.id].position.x > childMaxX
            ? graphDataNodesMap[item.id].position.x
            : childMaxX
        childMinX =
          graphDataNodesMap[item.id].position.x < childMinX
            ? graphDataNodesMap[item.id].position.x
            : childMinX
      })
      graphDataNodesMap[parentNodeId].position = {
        x:
          childMinX +
          (childMaxX + curNode.size.width - childMinX) / 2 -
          0.5 * parentNode.size.width,
        y: curNode.position.y - this.layoutMargin.y - parentNode.size.height,
      }
      dealNodesPosition(parentNode)
    }

    // step1:得到根据；路由排序后的叶子结点 =>同时确认是否整个图只有一条路径
    const sortedLeafNodes: any = []
    let isOnePath: boolean = true //getCellById(item, graphData?.nodes)
    const graphDataNodesMap: any = {
      [nodeId]: this.flowRef.dataManager.getCellById(nodeId, graphData?.nodes),
    } //初始元素是根节点
    getLeafNodesByRouterLevel(nodeId, graphData, 0)

    // step2:设置节点位置 --分两种情况
    if (isOnePath) {
      //只有一条路径，从根开始设置
      calculateForY_onePath(nodeId, graphData)
    } else {
      // 1.计算叶子节点位置 --根据叶子结点的奇偶
      const rootNode = graphDataNodesMap[nodeId] //根节点
      const leafNodesNum = sortedLeafNodes.length
      sortedLeafNodes?.map((leafNode: INode, index: number) => {
        let x_position
        if (leafNodesNum % 2 === 0) {
          //偶数
          if (index < leafNodesNum / 2) {
            //在中心左侧
            x_position =
              rootNode.position.x +
              rootNode.size.width / 2 -
              (leafNodesNum / 2 - index) * (this.layoutMargin.x + leafNode.size.width) +
              0.5 * this.layoutMargin.x
          } else {
            //在中心右侧
            x_position =
              rootNode.position.x +
              rootNode.size.width / 2 +
              (index - leafNodesNum / 2) * (this.layoutMargin.x + leafNode.size.width) +
              0.5 * this.layoutMargin.x
          }
        } else {
          //奇数
          if (index < (leafNodesNum - 1) / 2) {
            //中心左侧
            x_position =
              rootNode.position.x -
              ((leafNodesNum - 1) / 2 - index) * (this.layoutMargin.x + leafNode.size.width)
          } else if (index == (leafNodesNum - 1) / 2) {
            //中心
            x_position = rootNode.position.x
          } else {
            //中心右侧
            x_position =
              rootNode.position.x +
              (index - (leafNodesNum - 1) / 2) * (this.layoutMargin.x + leafNode.size.width)
          }
        }
        graphDataNodesMap[leafNode.id].position = {
          x: x_position,
          y: rootNode.position.y + leafNode.level * (this.layoutMargin.y + rootNode.size.height),
        }
        // graphDataNodesMap[leafNode.id].position = {
        // x: rootNode.position.x + leafNode.level * (this.layoutMargin.x + leafNode.size.width),//leafNode.level
        // y: rootNode.position.y + index * (this.layoutMargin.y + leafNode.size.height)
        // }
      })
      // 2.从叶子节点往前递归，设置位置
      sortedLeafNodes?.map((leafNode: INode) => {
        dealNodesPosition(graphDataNodesMap[leafNode.id], graphData)
      })
    }

    return graphData
  }

  /**
   * 轴向坐标轴布局时，重新计算X轴新的坐标
   * yunli5 11.13
   * 思路：如果只有一条路径的--那么就从从根到叶子的顺序设置节点位置
   *       否则，就按照从叶子到根的顺序设置节点位置
   */
  getFormatLayoutXData_COORD_X_new(nodeId = this.flowRef.rootNodeId, graphData: GraphData) {
    //函数功能:递归找到叶子节点，并在每层考虑routerLevel
    const getLeafNodesByRouterLevel = (nodeId: string, graphData: GraphData, level: number) => {
      //level为当前节点距离根节点的层数
      const directChildNodes = this.flowRef.dataManager.sortChildNodeByRouteLevel(nodeId, graphData)
      if (directChildNodes.length > 0) {
        if (directChildNodes.length > 1) isOnePath = false
        directChildNodes.map((childNode) => {
          graphDataNodesMap[childNode.id] = childNode
          getLeafNodesByRouterLevel(childNode.id, graphData, level + 1)
        })
      } else {
        const nodeitem = this.flowRef._graphRef.getCellById(nodeId)
        sortedLeafNodes.push({
          ...nodeitem.getProp(),
          level: level, //表示距离根节点的层数
        })
      }
    }
    // 函数功能：计算节点坐标 =>单条路径
    const calculateForX_onePath = (nodeId: string, graphData: GraphData) => {
      const childNodes = this.flowRef.dataManager.sortChildNodeByRouteLevel(nodeId, graphData)
      if (childNodes.length != 0) {
        const fatherNode = graphDataNodesMap[nodeId] //父节点
        const preSize = fatherNode.size //父节点的宽高
        // 更新当前节点的孩子的位置
        graphDataNodesMap[childNodes[0].id].position = {
          x: fatherNode.position.x + preSize.width + this.layoutMargin.x,
          y: fatherNode.position.y,
        }

        calculateForX_onePath(childNodes[0].id, graphData)
      }
    }
    // 从叶子节点往前爬，计算节点坐标,直到根节点
    const dealNodesPosition = (curNode: INode) => {
      // 因为已经处理过edge，现在一个节点只会有一个父亲
      const parentNodeId = this.flowRef.nodeManager.getParentNode(curNode.id)[0].id
      const parentNode = graphDataNodesMap[parentNodeId]
      if (!dealedChilds.hasOwnProperty(parentNodeId)) {
        //dealedChilds需要考虑如果两个孩子都有同一个父亲，那么其实父亲已经处理过了，那么就不处理了
        // 设置父亲的Y轴位置和最上面的孩子一样，x坐标不变
        graphDataNodesMap[parentNodeId].position = {
          x: curNode.position.x - (this.layoutMargin.x + parentNode.size.width),
          y: curNode.position.y,
        }
        // 把处理过的节点加进去
        console.log(
          '梳理后父节点的位置--',
          curNode.position.x - (this.layoutMargin.x + parentNode.size.width),
          curNode.position.y
        )
        dealedChilds[parentNodeId] = parentNode

        // 现在开始递归处理父亲的父亲,直到处理到根节点
        if (parentNodeId != 'start') {
          dealNodesPosition(parentNode)
        }
      }
    }

    // step1:得到根据；路由排序后的叶子结点 =>同时确认是否整个图只有一条路径
    const sortedLeafNodes: any = []
    let isOnePath: boolean = true
    const graphDataNodesMap: any = { [nodeId]: this.flowRef.dataManager.getCellById(nodeId) } //初始元素是根节点
    getLeafNodesByRouterLevel(nodeId, graphData, 0)

    // step2:设置节点位置 --分两种情况
    const dealedChilds: any = {} //保存已经处理过的节点 => 考虑到有多个子节点有同一个父节点的情况，不用重复设置
    if (isOnePath) {
      //只有一条路径，从根开始设置
      calculateForX_onePath(nodeId, graphData)
    } else {
      //从叶子节点往根设置节点位置
      // 1.计算叶子节点位置
      const rootNode = graphDataNodesMap[nodeId] //根节点
      sortedLeafNodes?.map((leafNode: INode, index: number) => {
        graphDataNodesMap[leafNode.id].position = {
          x: rootNode.position.x + leafNode.level * (this.layoutMargin.x + rootNode.size.width), //leafNode.level
          y: rootNode.position.y + index * (this.layoutMargin.y + rootNode.size.height),
        }
      })
      // 2.从叶子节点往前递归，设置位置
      sortedLeafNodes?.map((leafNode: INode) => {
        dealNodesPosition(graphDataNodesMap[leafNode.id])
      })
    }

    return graphData
  }

  forLayoutWhenAddNodeForX(nodeId: string) {
    if (nodeId === this.flowRef.rootNodeId) return
    const graphData = this.flowRef.getGraphData()
    const currentNode = this.flowRef.dataManager.getCellById(nodeId)
    const currentSize = this.flowRef.nodeManager.getNodeBBoxSize(nodeId)
    const fatherNode = this.flowRef.nodeManager.getParentNode(nodeId)
    const {
      position: { x, y },
      data: { nodeData },
    } = currentNode
    //第一步筛选出Y轴上大于出所有当前节点的数据，这些节点需要随着新加节点动态调整
    const first1 = graphData.nodes.filter((item) => {
      const { position } = item
      if ([NODE_TYPE.ROUTE, NODE_TYPE.ROUTE_DEFAULT].includes(nodeData.type)) {
        if (position.y > y) {
          //因为路由节点是是在Y轴增加，且画布中节点位于当前节点Y轴下方，把这些节点筛选出来，这些节点需要重新计算下高度
          return true
        }
      }
    })
    const first2 = first1?.map((item) => {
      const { position } = item
      let yVal = position.y + this.layoutMargin.y + currentSize?.height
      if (fatherNode[0]?.getProp().position.y == y) {
        //添加第一个路由节点，此时跟父级节点在同一个Y轴上，此时它后续节点只要加个layout.y即可， 不然加太多页面不好看
        yVal = position.y + 20
      }
      return {
        ...item,
        position: {
          x: position.x,
          y: yVal,
        },
      }
    })
    if (first2.length > 0) {
      this.updateGraphNodePosition(first2)
    }
    if (fatherNode[0]) {
      //最后再更新下父节点，主要目的是更新下显示的数字
      const data = fatherNode[0]?.getData()
      this.flowRef.nodeManager.updateNodeData(fatherNode[0].id, data.busiData)
    }
  }
  /**
   * 在X轴方向上格式化
   * 指定节点id
   * 从指定id开始往上查找前序节点；并给前序节点重置X轴方向的位置
   */
  formatLayoutWhenAddNode(nodeId: string) {
    if (nodeId === this.flowRef.rootNodeId) return
    let graphData = this.flowRef.getGraphData()
    const { edges, needPickOutEdge } = this.initEdge(graphData?.edges)
    graphData.edges = edges
    const { x, y } = this.getRootNodePosition()
    const [parentNode] = this.flowRef.dataManager.getParentNode(nodeId, { graphData }) || []
    graphData = this.getFormatAtNodeTreeRightNodesData(nodeId, graphData, parentNode?.id)
    // const predecessorsNodesId = this.flowRef.dataManager.getPredecessors(nodeId)
    graphData = this.getFormatParentPositionXToCenterData(graphData, [nodeId])
    // 计算完位置后
    // 所有节点以根节点坐标为准 再对齐下
    graphData = this.getTranslateNodeToTargetData(graphData, { x, y })
    this.updateGraphNodePosition(graphData.nodes)
  }
  // !================ END 以上是布局相关 END ================
  // !================ 以下是操作相关 ================
  // https://x6.antv.vision/zh/docs/api/view/cellview/#highlight
  // 自带的highlight 不太好用
  // 取消 highlight时 需要传 一模一样的参数
  highlight = (
    cellIds: string[],
    style?: {
      borderColor: string
    }
  ) => {
    const { borderColor = '#FEB663' } = style || {}
    if (!cellIds?.length) return
    cellIds.forEach((item) => {
      const cell = this.graphRef.getCellById(item)
      const ieEdge = this.graphRef.isEdge(cell)
      // 给边调用 highlight方法 体验不好
      // 1、箭头不会被高亮
      // 2、拖动边后 高亮的线条不会跟随移动
      if (ieEdge) {
        cell.setData({
          lineStroke: cell.getAttrs()?.line.stroke,
        })
        cell.attr('line/stroke', borderColor || 'red')
      } else {
        cell.setData<INodeData>({
          ...cell.getData<INodeData>(),
          nodeData: {
            ...cell.getData<INodeData>()?.nodeData,
            isHighLight: true,
            highLightColor: borderColor,
          },
        })
      }
    })
  }
  unHighlight = (cellIds: string[]) => {
    cellIds?.forEach((item) => {
      const cell = this.graphRef.getCellById(item)
      const ieEdge = this.graphRef.isEdge(cell)
      if (ieEdge) {
        const { lineStroke } = cell.getData<IEdgeData>()
        cell.attr('line/stroke', lineStroke)
        return
      }
      cell.setData<INodeData>({
        ...cell.getData<INodeData>(),
        nodeData: {
          ...cell.getData<INodeData>()?.nodeData,
          isHighLight: false,
        },
      })
    })
  }
  fullScreen() {
    const el = document.getElementById(this.flowRef.containerId)
    const toolbarEl = this.flowRef.toolBarContainRef
    const rootWrap = toolbarEl.parentElement
    const className = rootWrap.className
    if (className.indexOf('fullScreenCustom') > -1) {
      //当前是全屏状态，则去掉样式fullScreenCustom
      rootWrap.className = className.replace('fullScreenCustom', '')
    } else {
      //非全屏，则增加全屏样式fullScreenCustom
      rootWrap.className = `${className} fullScreenCustom`
    }
    //x6-graph-scroller这个div要重新设下高度，因为全屏是是整个显示器宽高为基准容器，非全屏时是页面上的一个div为容器
    for (let i = 0; i < rootWrap.childNodes.length; i++) {
      if (rootWrap.childNodes[i].className.indexOf('x6-graph-scroller') > -1) {
        rootWrap.childNodes[i].style.height = '100%'
        return
      }
    }
  }
  adaptive() {
    const graphContainerRef = this.flowRef.graphContainerRef
    const isFullScreen = isFull(this.flowRef.graphContainerRef)
    const parentElement = graphContainerRef?.parentElement?.parentElement?.parentElement
    // 切换全屏后，容器的大小会变 所以需要重置下，否则计算的居中位置 视觉上有误差
    this.flowRef
      .getGraphRef()
      ?.resize(
        isFullScreen ? screen.width : parentElement?.offsetWidth,
        isFullScreen ? screen.height : parentElement?.offsetHeight
      )
    debugger
    if (this.graphRef.direction == Direction.X) {
      //模向坐标跟容器对齐全，因为它是从最左侧开始
      this.graphRef.positionContent('top-left', { padding: { left: 30, top: 100 } })
    } else {
      //竖上坐标跟内容视口对齐全，它是居中展示
      this.graphRef.positionContent('top', { padding: { top: 20 } })
    }
  }
  toolBarTap = (type: IToolBarType) => {
    switch (type) {
      case IToolBarType.ZOOM_IN:
        this.graphRef.zoom(0.1)
        break
      case IToolBarType.ZOOM_OUT:
        this.graphRef.zoom(-0.1)
        break
      case IToolBarType.ADAPTIVE:
        this.adaptive()

        // if(this.flowRef.direction==Direction.X){
        //   //模向坐标跟容器对齐全，因为它是从最左侧开始
        //  // this.graphRef.center()
        //   this.graphRef.positionContent('top-left',{padding:{left:50,top:100}})
        // }else{
        //   //竖上坐标跟内容视口对齐全，它是居中展示
        //   this.graphRef.centerContent()
        // }
        break
      case IToolBarType.FULLSCREEN:
        this.fullScreen()
        break
      case IToolBarType.FORMAT_PAINTER:
        this.formatLayout()
        break
      case IToolBarType.COORD_X:
        showLoading({ tip: '正在转换坐标' })
        setTimeout(() => {
          this.flowRef.convertTOX()
          this.formatLayoutForX()
          hideLoading()
        }, 200)

        // setTimeout(() => {
        //   hideLoading()
        // }, 5000);

        //
        break
      case IToolBarType.COORD_Y:
        showLoading({ tip: '正在转换坐标' })
        setTimeout(() => {
          this.flowRef.convertTOY()
          this.formatLayout()
          hideLoading()
        }, 200)
        break

      default:
        break
    }
    //
  }
}
