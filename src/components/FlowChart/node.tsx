/* 节点管理
 * @Author: ymiaomiao.yang
 * @Date: 2022-03-08 19:13:29
 * @Last Modified by: ymiaomiao.yang
 * @Last Modified time: 2022-04-01 20:01:20
 */
import { Cell, Graph, Node } from '@antv/x6'
import React from 'react'
import '@antv/x6-react-shape'
import RectangleNode, { RECTANGLE_NODE, RECTANGLE_NODE_2 } from './Component/RectangleNode'
import { NODE_TYPE, NODE_TYPE_CONFIG } from './config/nodes'
import { FLOW_TYPE, Direction } from './config/flows'
import FlowChart from '.'
import { Modal } from 'antd'
import { IBusiData, INodeData, IPosition } from './dataManager'
import nodeMenu from './Component/NodeMenu'
import { genBusiDataName } from '@/utils/flow'

interface INodeManagerParam {
  flowRef: FlowChart
}
export enum PORT_TYPE {
  'IN' = 'IN',
  'OUT' = 'OUT',
}

export default class NodeManager {
  graphRef: Graph
  flowRef: FlowChart
  constructor(data: INodeManagerParam) {
    this.flowRef = data?.flowRef
    this.graphRef = data?.flowRef?.getGraphRef()
    this.init()
  }
  /** 节点初始化 */
  private init() {
    this.registerNode()
  }
  setPortsConfig() {
    const inDegree = this.flowRef.direction == Direction.X ? 'left' : 'top' //入度的连接桩位置
    const outDegree = this.flowRef.direction == Direction.X ? 'right' : 'bottom' //出度的连接桩位置
    return {
      groups: {
        [PORT_TYPE.IN]: {
          position: inDegree,
          attrs: {
            circle: {
              r: 4,
              // 不能从这个链接桩出发去连接别人
              // 但是可以被连接
              magnet: 'passive',
              stroke: '#5F95FF',
              strokeWidth: 1,
              fill: '#fff',
            },
          },
        },
        [PORT_TYPE.OUT]: {
          position: outDegree,
          attrs: {
            circle: {
              r: 4,
              magnet: true,
              stroke: '#5F95FF',
              strokeWidth: 1,
              fill: '#fff',
            },
          },
        },
      },
      items: [
        {
          id: PORT_TYPE.IN,
          group: PORT_TYPE.IN,
        },
        {
          id: PORT_TYPE.OUT,
          group: PORT_TYPE.OUT,
        },
        // {
        //   id: 'bottom',
        //   group:'bottom',
        // },
        // {
        //   id: 'top',
        //   group:'top',
        // },
      ],
    }
  }
  private registerNode() {
    this.registerRectangleNode()
  }
  private registerRectangleNode() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this
    Graph.registerNode(
      RECTANGLE_NODE.name,
      {
        inherit: 'react-shape',
        component(node: Node) {
          return (
            <RectangleNode
              node={node}
              childNode={self.flowRef.nodeManager.getChildNode(node.id)}
              flowType={self.flowRef.options.type}
              addNodeTool={self.flowRef.nodeManager.addNodeTool}
              renderNodeContent={self.flowRef.options.renderNodeContent}
              toggleCallback={(node, collapsed) => self.toggleCollapse(node, collapsed)}
            />
          )
        },
        ports: this.setPortsConfig(),
        zIndex: 1,
        attrs: {
          root: {
            magnet: false,
          },
          body: {
            fill: '#fff',
            // stroke: '#000',
          },
        },
        data: {
          nodeData: {},
          busiData: {},
        },
      },
      true
    )
  }
  toggleCollapse(node: Node, collapsed: boolean) {
    const { edges, nodes, direction } = this.flowRef.dataManager.getGraphData()
    const allChilds = this.flowRef.nodeManager.getSuccessors(node.id)
    const childsMap = {}
    allChilds?.sort((a, b) => {
      const aY = a.position?.y
      const bY = b.position?.y
      return aY - bY
    })

    const self = this
    allChilds.forEach((element) => {
      childsMap[element.id] = element
      if(!collapsed==true){
        //展开状态要把节点上的，展开收缩标识重置下
        element.prop().isCollapsed=true
      }
      element.toggleVisible(!collapsed)
    })
    if (allChilds.length <= 1) {
      //只有一个子节点不需要调整相临节点的高度
      return
    }
    const lastChild = allChilds[allChilds.length - 1]

    const endY = lastChild.getProp()
    const startY = node.getProp()
    //const transY = endY - (startY + this.flowRef.layout.layoutMargin.y)
    const transY=(endY.position.y+endY.size.height)-(startY.position.y+startY.size.height)
    // if (this.flowRef.direction == Direction.X) {
    //   //如果是X轴布局
    //   let first1 = []
    //   if (!collapsed == false) {
    //     //节点收缩了，相临节点要整体往上移
    //     first1 = nodes.filter((item) => {
    //       const { position } = item
    //       if (position.y > endY.position.y) {
    //         return true
    //       }
    //     })
    //   }
    //   if (!collapsed == true) {
    //     //节点展开了，同样相临节点要往下移
    //     first1 = nodes.filter((item) => {
    //       if (item.id == 'start') return false
    //       const { position } = item
    //       if (position.y > node.getProp().position.y) {
    //         return true
    //       }
    //     })

    //     first1 = first1.filter((item) => {
    //       if (childsMap[item.id]) {
    //         //还要去掉当前节点本身的子节点，这些节点高度不做移动
    //         return false
    //       }
    //       return true
    //     })
    //   }
    //   first1?.forEach((item) => {
    //     const { position } = item
    //     if (!collapsed == false) {
    //       position.y = position.y - transY
    //     } else {
    //       position.y = position.y + transY
    //     }
    //     const nodeitem = this.flowRef._graphRef.getCellById(item.id)
    //     nodeitem.setProp('position', {
    //       ...position,
    //     })
    //   })
    // }

    // fix: 事件查询graphRef里 决策子流初始是X方向时的收缩，展开
    if (this.graphRef.direction == Direction.X ||this.flowRef.direction == Direction.X) {
      //如果是X轴布局
      let first1 = [] //保存所有需要移动的节点
      // 收缩 --当前节点之下的整体网上移
      if (!collapsed == false) {
        //节点收缩了，相临节点要整体往上移
        first1 = nodes.filter((item) => {
          const { position } = item
          if (position.y > endY.position.y) {
            return true
          }
        })
      }
      // 展开 --
      if (!collapsed == true) {
        // 收集在当前点击的节点下面的所有节点
        first1 = nodes.filter((item) => {
          if (item.id == 'start') return false
          const { position } = item
          if (position.y > node.getProp().position.y) {
            return true
          }
        })
        //还要去掉当前节点本身的子节点，这些节点高度不做移动
        first1 = first1.filter((item) => {
          if (childsMap[item.id]) {
            return false
          }
          return true
        })

        // 方法：展开时，孩子们的Y位置乱序了，递归 计算 并 设置 子节点的位置
        // 找到所有孩子中的叶子节点 
        const allLeaf = this.graphRef.getLeafNodes()
        const childLeafNodes = allLeaf.filter((item) => {
          if (childsMap.hasOwnProperty(item.id)) {
            console.log(item.id)
            return true
          }
        }
        )
        // 叶子节点按照Y排序，
        childLeafNodes?.sort((a, b) => {
          const aY = a?.getProp()?.position?.y
          const bY = b?.getProp()?.position?.y
          return aY - bY
        })
        // 确保叶子节点不重叠，否则后续一定会重叠
        childLeafNodes.map((item, index) => {
          item.setProp('position', {
            x: item.getProp().position.x,
            y: node.getProp().position.y + index * 86
          })
        })
       
        const dealedChilds = {} //保存已经处理过的节点
        // 递归，从叶子节点往前处理
        childLeafNodes.map(item => {
          this.flowRef.nodeManager.dealExpandNodesPosition(item, dealedChilds, node)

        })
      }

      first1?.forEach((item) => {
        const { position } = item
        if (!collapsed == false) {
          // 收缩
          position.y = position.y - transY
        } else {
          //展开
          position.y = position.y + transY
        }
        const nodeitem = this.flowRef._graphRef.getCellById(item.id)
        nodeitem.setProp('position', {
          ...position,
        })
      })
    }
  }

  /**递归处理父节点的位置*/
  dealExpandNodesPosition(node: any, dealedChilds: any, clickNode: any) {
    const parentNode = this.flowRef.nodeManager.getParentNode(node.id)[0]
    if (!dealedChilds.hasOwnProperty(parentNode.id)) { //dealedChilds需要考虑如果两个孩子都有同一个父亲，那么其实父亲已经处理过了，那么就不处理了
      // 设置父亲的Y轴位置和最上面的孩子一样，x坐标不变
      const parentNodeitem = this.flowRef._graphRef.getCellById(parentNode.id)
      parentNodeitem.setProp('position', {
        x: parentNode.getProp().position.x,
        y: node.getProp().position.y
      })
      // 把处理过的节点加进去
      dealedChilds[parentNode?.id] = parentNode

      // 现在开始递归处理父亲的父亲,直到处理到所点击的收缩/展开节点
      if (this.flowRef.nodeManager.getParentNode(parentNode.id)[0].id != clickNode.id) {
        this.flowRef.nodeManager.dealExpandNodesPosition(parentNode, dealedChilds, clickNode)
      }
    }
  }
  /** 获取根节点 */
  getRootNodes() {
    return this.graphRef.getRootNodes()
  }
  /**获取除开始节点以外的其他根节点 */
  getOtherRootNode() {
    const rootNodes = this.flowRef.nodeManager
      .getRootNodes()
      ?.filter((item) => item.id !== this.flowRef.rootNodeId)
    return rootNodes
  }
  /**
   * 获取所有游离节点
   */
  getFreeNode() {
    const rootNodes = this.getOtherRootNode()
    let nodes = [...rootNodes]
    rootNodes?.forEach((item) => {
      const childNodes = this.getSuccessors(item?.id) as unknown as Node[]
      nodes = [...nodes, ...childNodes]
    })
    return nodes
  }
  /** 获取叶子节点 */
  getLeafNodes() {
    return this.graphRef.getLeafNodes()
  }
  /** 获取父节点 */
  getParentNode(nodeId: string): Cell[] {
    if (!nodeId) return []
    const parentNodeId = this.flowRef
      .getGraphData()
      ?.edges?.filter((item) => item?.target?.cell === nodeId)
      ?.map((item) => item?.source?.cell)
    //! 自带函数有问题； 自动连线时，节点直接连到根节点时 返回的父节点有时不包含根节点
    // return this.graphRef.getPredecessors(node, { distance: 1, deep: true })
    return parentNodeId?.map((item) => this.graphRef.getCellById(item))
  }
  /**
   * 获取子节点
   * 返回指定类型的子节点 可选
   * */
  getChildNode(parentNodeId: string, nodeType?: NODE_TYPE): Cell[] {
    if (!parentNodeId) return []
    const parentNode = this.graphRef.getCellById(parentNodeId)
    const allChildren = this.graphRef.getSuccessors(parentNode, { distance: 1, breadthFirst: true })
    if (nodeType)
      return allChildren?.filter((item) => {
        const { nodeData } = item.getData<INodeData>() || {}
        return nodeData.type === nodeType
      })
    return allChildren || []
  }
  /** 节点的前序节点 不包含当前节点 */
  getPredecessors(nodeId: string): Cell[] {
    if (!nodeId) return []
    const node = this.graphRef.getCellById(nodeId)
    return this.graphRef.getPredecessors(node)
  }
  /** 节点的后续节点 不包含当前节点 */
  getSuccessors(nodeId: string): Cell[] {
    if (!nodeId) return []
    const node = this.graphRef.getCellById(nodeId)
    return this.graphRef.getSuccessors(node)
  }
  /**
   * 给定节点id
   * 从当前id开始，往上爬
   * 返回包含该节点的上游路径
   * @param paths 初始路径列表
   * @param index 需要处理第几条路径
   * @param isIncludeCurNode 返回的路径列表 里是否包含当前节点 默认不包含
   * */
  getUpPathNodes(
    nodeId: string,
    paths: Cell[][] = [],
    index = 0,
    isIncludeCurNode = false
  ): Cell<Cell.Properties>[][] {
    const parentNodes = this.getParentNode(nodeId)
    const curNode = this.graphRef.getCellById(nodeId)
    if (parentNodes?.length) {
      paths[index] = paths[index] || []
      const curPath = paths[index]
      const pathCopy = [...curPath]
      parentNodes.forEach((item, i) => {
        // 如果有多个父节点
        // 复制出一条新路径，并追加当前父节点
        if (i > 0) {
          paths.push([...pathCopy, item])
          return this.getUpPathNodes(item?.id, paths, paths?.length - 1)
        } else {
          curPath.push(item)
          return this.getUpPathNodes(item?.id, paths, index)
        }
      })
    }
    // 现在节点路径的顺序 是从下游指向上游
    // 做个反转，改成顺序： 上游  => 下游
    const reversePaths = paths?.map((item) => item.reverse())
    if (isIncludeCurNode) {
      reversePaths?.forEach((item) => item.push(curNode))
    }
    return reversePaths
  }
  /**
   * 给定节点id
   * 从当前id开始，往下爬
   * 返回所有包含该节点的下游路径
   * 其中路径列表不包含当前节点的id
   * */
  getDownPathNodes(nodeId: string, paths: Cell[][] = [], index = 0, isIncludeCurNode = false) {
    const childNodes = this.getChildNode(nodeId)
    const curNode = this.graphRef.getCellById(nodeId)
    if (childNodes?.length) {
      paths[index] = paths[index] || []
      const curPath = paths[index]
      const pathCopy = [...curPath]
      childNodes.forEach((item, i) => {
        // 如果有多个子节点
        // 复制出一条新路径，并追加当前子节点
        if (i > 0) {
          paths.push([...pathCopy, item])
          return this.getDownPathNodes(item?.id, paths, paths?.length - 1)
        } else {
          curPath.push(item)
          return this.getDownPathNodes(item?.id, paths, index)
        }
      })
    }
    if (isIncludeCurNode) {
      paths?.forEach((item) => item.unshift(curNode))
    }
    return paths
  }
  /**
   * x轴方向 新增节点
   * @param nodeType
   * @param parentNodeId
   */
  addNode = (nodeType: NODE_TYPE, parentNodeId?: string) => {
    const self = this
    const isRootNode = nodeType === NODE_TYPE.START
    const nodeConfig = NODE_TYPE_CONFIG[nodeType]
    const { name } = nodeConfig || {}
    const target = this.graphRef.addNode({
      id: isRootNode ? this.flowRef.rootNodeId : undefined,
      position: this.flowRef.layout?.calculateNodePositon(parentNodeId),
      shape: RECTANGLE_NODE.name,
      //shape: 'react-shape',
      component(node: Node) {
        return (
          <RectangleNode
            node={node}
            childNode={self.flowRef.nodeManager.getChildNode(node.id)}
            flowType={self.flowRef.options.type}
            addNodeTool={self.flowRef.nodeManager.addNodeTool}
            renderNodeContent={self.flowRef.options.renderNodeContent}
            toggleCallback={(node, collapsed) => self.toggleCollapse(node, collapsed)}
          />
        )
      },
      data: {
        nodeData: {
          type: nodeType,
          name,
        },
        busiData: {},
      },
    })
    parentNodeId &&
      this.flowRef.edgeManager.addEdge({
        source: {
          cell: parentNodeId,
          port: PORT_TYPE.OUT,
        },
        target: {
          cell: target?.id,
          port: PORT_TYPE.IN,
        },
      })

    //添加节点后的的一些后续处理
    if (this.flowRef.direction == Direction.X) {
      this.flowRef.layout.forLayoutWhenAddNodeForX(target?.id)
    } else {
      this.flowRef.layout.formatLayoutWhenAddNode(target?.id)
    }

    if (nodeType === NODE_TYPE.ROUTE) {
      const defaultNodes = this.getChildNode(parentNodeId, NODE_TYPE.ROUTE_DEFAULT)
      if (!defaultNodes?.length) {
        this.addNode(NODE_TYPE.ROUTE_DEFAULT, parentNodeId)
      }
    }
    //添加完子节点后，需要再更新下父节点，父节点上有个状态需要重新渲染
    const currentNode = this.graphRef.getCellById (parentNodeId) as Node
    const data = currentNode?.getData() || {}
    const tmpstr=new Date().getTime() //随便改一点，让它重新触发父节点render，这个字段tmpstr没什么用的
    this.updateNodeData(parentNodeId, {...data.busiData,'tmpstr':tmpstr})
  }
  deleteNode = (nodeId: string) => {
    // 根节点不可以删除
    if (nodeId === this.flowRef.rootNodeId) return
    const node = this.graphRef.getCellById(nodeId)
    this.flowRef.highlight([nodeId])
    Modal.confirm({
      maskClosable: true,
      centered: true,
      content: '确认删除该节点吗',
      onOk: () => {
        const { nodeData } = (node?.data as INodeData) || {}
        const [parentNode] = this.getParentNode(nodeId) || []
        if (nodeData?.type === NODE_TYPE.ROUTE) {
          const routeNodes = this.getChildNode(parentNode?.id, NODE_TYPE.ROUTE)
          const defaultNodes = this.getChildNode(parentNode?.id, NODE_TYPE.ROUTE_DEFAULT)
          if (defaultNodes?.length && routeNodes?.length <= 1) {
            // 移除路由default节点
            defaultNodes[0]?.remove()
          }
        }
        // 移除当前节点
        node?.remove()
        if (parentNode) {
          const data = parentNode?.getData() || {}
          const tmpstr=new Date().getTime() //随便改一点，让它重新触发父节点render，这个字段tmpstr没什么用的
          this.updateNodeData(parentNode.id, {...data.busiData,'tmpstr':tmpstr})
        }
      },
      onCancel: () => {
        this.flowRef.unHighlight([nodeId])
      },
    })
  }
  copyNode = (nodeId: string) => {
    const tmpCell = this.graphRef.getCellById(nodeId)
    if (!tmpCell) {
      return
    }
    //先复制
    this.graphRef.copy([tmpCell])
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
  editNode = (nodeId: string, data: INodeData) => {
    this.flowRef.onNodeEdit(nodeId, data)
  }
  updateNodeData(nodeId: string, data: IBusiData) {
    const cell = this.graphRef.getCellById(nodeId)
    const curData = cell?.getData<INodeData>()
    cell?.setData(
      {
        ...curData,
        busiData: {
          ...data,
        },
      },
      { overwrite: true }
    )
    if(Direction.X==this.flowRef.direction){
      //横向坐标系下，更新了节点，还要同步处理它下方的节点
      //为什么要加下200毫秒延迟，发现上方cell.setData执行完之后，立即取的时候没拿到最新的，
      setTimeout(()=>{
        this.transNodeYForUpdate(cell)
      },200)
     
    }
  }
  //更新节点时，同步下移节点坐标，防止遮挡
  transNodeYForUpdate(cell:Cell){
    const defaultHeight =
      this.flowRef.options.type == FLOW_TYPE.DECISION_FLOW
        ? RECTANGLE_NODE_2.defaultHeight
        : RECTANGLE_NODE.defaultHeight
    let graphData = this.flowRef.getGraphData()
    const {size,position}=cell.getProp()
    const atBottomNodes = graphData?.nodes?.filter((item) => {
      const itemY = item.position?.y
      return itemY >position.y
    })
    const translateY=size.height-defaultHeight
    if(translateY>0){
      atBottomNodes?.forEach((item) => {
        if(position.y+size.height>item.position.y){
          //当前节点的起始Y值加上节点高度，大于它下方的节点，说明有遮挡了，这时下方节点要统一下移一些
          this.updateNodePosition(item.id,{
            x:item.position.x,
            y:item.position.y+translateY
          })
        }

      })
    }

  }
  /**
   * 主要是给路由节点 排序用
   * 查找路由节点的优先级
   */
  getRouteNodeLevel(nodeId: string) {
    const edge = this.flowRef.getGraphData().edges?.find((item) => item.target?.cell === nodeId)
    return edge?.data?.level
  }
  addNodeTool = (node: Node) => {
    if (node.hasTool('button')) return
    node.addTools({
      name: 'button',
      args: {
        markup: [
          {
            tagName: 'foreignObject',
            attrs: {
              y: this.flowRef.direction == Direction.X ? 25 : -20, //沿X排布tools往下点，不然会挡住联接桩
              x: this.flowRef.direction == Direction.X ?70:node.getSize()?.width - 40,//x坐标70是试出来的，没什么逻辑，主要是不遮挡tools
              // 随便写的小宽度 下面有 overflow: 'visible'
              // 太大的话hover后 不好离开
              width: 1,
              height: 1,
              nodeToolForeignObjectId: node?.id,
              overflow: 'hidden',
            },
            children: [
              {
                tagName: 'body',
                ns: 'http://www.w3.org/1999/xhtml',
                attrs: {
                  xmlns: 'http://www.w3.org/1999/xhtml',
                  style: 'width: 100%; height: 100%; background: transparent;',
                },
                children: [
                  {
                    tagName: 'div',
                    className: 'node-menu',
                    attrs: {
                      id: node?.id,
                      style: 'width: 0; height: 0;',
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    })
  }
  addNodeMenu = (node: Node) => {
    // node-tool-foreign-object-id 这个属性 取自addNodeTool里的nodeToolForeignObjectId
    const view = this.graphRef.view.$(`foreignObject[node-tool-foreign-object-id='${node?.id}']`)
    view[0] && view[0]?.setAttribute('overflow', 'visible')
    nodeMenu(node, document.getElementById(node?.id), this.flowRef)
  }
  deleteNodeMenu = (node: Node) => {
    const view = this.graphRef.view.$(`foreignObject[node-tool-foreign-object-id='${node?.id}']`)
    view[0] && view[0]?.setAttribute('overflow', 'hidden')
  }
  /** 获取节大小 */
  getNodeBBoxSize(nodeId: string): { width: number; height: number } {
    const node = this.graphRef.getCellById(nodeId)
    const view = this.graphRef.findViewByCell(node)
    const bbox = view?.getBBox()
    // 计算先于渲染的话，返回的节点宽度不准确
    //决策流用两倍宽度的配置
    const defaultWidth =
      this.flowRef.options.type == FLOW_TYPE.DECISION_FLOW
        ? RECTANGLE_NODE_2.defaultWidth
        : RECTANGLE_NODE.defaultWidth
    return {
      width: Math.max(bbox?.width, defaultWidth),
      height: Math.max(bbox?.height, RECTANGLE_NODE.defaultHeight),
    }
  }
  /**
   *
   * @param nodeId
   * @param newPosition
   * @param options.isRelative 是否相对增加位移 默认 false
   */
  updateNodePosition(
    nodeId: string,
    newPosition: Partial<IPosition>,
    options?: { isRelative: boolean }
  ) {
    const { isRelative = false } = options || {}
    const node = this.graphRef.getCellById(nodeId)
    const position = node?.getProp('position')
    if (isRelative) {
      Object.keys(newPosition).forEach((key: keyof IPosition) => {
        newPosition[key] = position[key] + newPosition[key]
      })
    }
    node.setProp('position', {
      ...position,
      ...newPosition,
    })
  }
}
