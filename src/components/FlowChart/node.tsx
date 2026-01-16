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
import { Modal, message } from 'antd'
import { GraphData, IBusiData, INode, INodeData, IPosition } from './dataManager'
import nodeMenu from './Component/NodeMenu'
import SelectGroup, { SELECTGROUP_NODE } from './Component/GroupNode/index'
import { genBusiDataName } from '@/utils/flow'
import { generateUUID } from '@/utils/common'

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
  // 节点展开-收缩时的检举
  layoutMargin = {
    x: 60,
    // 太小的话 连接线会拐弯
    y: 86,
  }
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
    this.registerGroupNode()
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
  private registerGroupNode() {
    const self = this
    Graph.registerNode(
      NODE_TYPE.SELECT_GROUP,
      {
        inherit: 'react-shape',
        component(node: Node) {
          return (
            <SelectGroup
              node={node}
              flowRef={self.flowRef}
              positionHandle={() => self.positionHandle(node)}
            />
          )
        },
        ports: this.setPortsConfig(),
        zIndex: -1,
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
          nodeData: {
            type: NODE_TYPE.SELECT_GROUP,
            name: '框选',
          },
          busiData: {},
        },
      },
      true
    )
  }
  toggleCollapse(node: Node, collapsed: boolean) {
    const graphData = this.flowRef.dataManager.getGraphData()
    const { nodes } = graphData
    const { edges, needPickOutEdge } = this.flowRef.layout.initEdge(graphData?.edges) //初始化边
    graphData.edges = edges
    const allChilds = this.flowRef.nodeManager.getSuccessors(node.id)
    const childsMap = {}
    allChilds?.sort((a, b) => {
      const aY = a.getProp().position?.y
      const bY = b.getProp().position?.y
      return aY - bY
    })

    const self = this
    allChilds.forEach((element) => {
      childsMap[element.id] = element
      if (!collapsed == true) {
        //展开状态要把节点上的，展开收缩标识重置下
        element.prop().isCollapsed = true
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
    // fix: 事件查询graphRef里 决策子流初始是X方向时的收缩，展开
    if (this.flowRef.direction == Direction.X) {
      //如果是X轴布局
      let first1 = [] //保存所有需要移动的节点
      // 收缩 --当前节点之下的整体往上移
      if (!collapsed == false) {
        //节点收缩了，点击节点的相邻节点要整体往上移
        first1 = nodes.filter((item) => {
          const { position } = item
          if (position.y > endY.position.y) {
            return true
          }
        })

        first1?.forEach((item) => {
          const { position } = item
          position.y = position.y - (endY.position.y - startY.position.y)
          const nodeitem = this.flowRef._graphRef.getCellById(item.id)
          nodeitem.setProp('position', {
            ...position,
          })
        })
      }
      // 展开 --
      if (!collapsed == true) {
        // step1:收集在当前点击的节点y轴下面的所有节点
        first1 = nodes.filter((item) => {
          if (item.id == 'start') return false
          const { position } = item
          if (position.y > node.getProp().position.y) {
            return true
          }
        })
        //step2:还要去掉当前节点本身的子节点，这些节点高度不做移动
        first1 = first1.filter((item) => {
          if (childsMap[item.id]) {
            return false
          }
          return true
        })

        //step3: 设置当前节点本身的子节点的位置 (因为收缩后再展开，会有重叠)
        //方法：展开时，孩子们的Y位置乱序了，递归 计算 并 设置 子节点的位置
        //   1.深度优先遍历找到当前节点的叶子节点 --叶子节点排序，且保证同一父亲的叶子节点相邻
        const sortedLeafNodes: any = []
        //函数功能:递归找到所点击节点的叶子节点
        const getLeafNodesByRouterLevel = (nodeId: string, graphData: GraphData, level: number) => {
          //level为当前节点距离根节点的层数
          const directChildNodes = this.flowRef.dataManager.sortChildNodeByRouteLevel(
            nodeId,
            graphData
          )
          if (directChildNodes.length > 0) {
            directChildNodes.map((childNode) => {
              getLeafNodesByRouterLevel(childNode.id, graphData, level + 1)
            })
          } else {
            const nodeitem = this.flowRef._graphRef.getCellById(nodeId)
            sortedLeafNodes.push({
              ...nodeitem,
              level: level, //表示距离根节点的层数
            })
          }
        }
        getLeafNodesByRouterLevel(node.id, graphData, 0)
        //  2.设置叶子节点的Y位置--确保叶子节点不重叠，否则后续一定会重叠
        sortedLeafNodes.map((leafNode: any, index: number) => {
          const nodeitem = this.flowRef._graphRef.getCellById(leafNode.id)
          nodeitem.setProp('position', {
            x: nodeitem.getProp().position.x,
            y: node.getProp().position.y + index * this.layoutMargin.y,
          })
        })

        //   3.递归，从叶子节点往前处理，直到所点击的节点
        const dealedChilds = {} //保存已经处理过的节点
        sortedLeafNodes.map((item) => {
          this.flowRef.nodeManager.dealExpandNodesPosition(item, dealedChilds, node)
        })

        // step4: 其余节点整体下移
        first1?.forEach((item) => {
          const { position } = item
          position.y = position.y + (sortedLeafNodes.length - 1) * this.layoutMargin.y
          const nodeitem = this.flowRef._graphRef.getCellById(item.id)
          nodeitem.setProp('position', {
            ...position,
          })
        })
      }
    }
  }

  /**递归处理父节点的位置*/
  dealExpandNodesPosition(curnode: any, dealedChilds: any, clickNode: any) {
    const parentNode = this.flowRef.nodeManager.getParentNode(curnode.id)[0]
    if (!dealedChilds.hasOwnProperty(parentNode.id)) {
      //dealedChilds需要考虑如果两个孩子都有同一个父亲，那么其实父亲已经处理过了，那么就不处理了
      // 设置父亲的Y轴位置和最上面的孩子一样，x坐标不变
      const nodeitem = this.flowRef._graphRef.getCellById(curnode.id)
      parentNode.setProp('position', {
        x: parentNode.getProp().position.x,
        y: nodeitem.getProp().position.y, //y是点击的节点
      })
      // 把处理过的节点加进去
      dealedChilds[parentNode?.id] = parentNode

      // 现在开始递归处理父亲的父亲,直到处理到所点击的收缩/展开节点
      if (parentNode.id != clickNode.id) {
        this.flowRef.nodeManager.dealExpandNodesPosition(parentNode, dealedChilds, clickNode)
      }
    }
  }
  /** 获取根节点 */
  getRootNodes() {
    const startNode = this.graphRef.getRootNodes()
    return startNode.filter((item) => {
      //过滤掉框选
      const data = item.getData()
      return data.nodeData?.type != NODE_TYPE.SELECT_GROUP
    })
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
    return this.graphRef.getLeafNodes().filter((item) => {
      const data = item.getData()
      return data.nodeData?.type != NODE_TYPE.SELECT_GROUP
    })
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
    const currentNode = this.graphRef.getCellById(parentNodeId) as Node
    const data = currentNode?.getData() || {}
    const tmpstr = new Date().getTime() //随便改一点，让它重新触发父节点render，这个字段tmpstr没什么用的
    this.updateNodeData(parentNodeId, { ...data.busiData, tmpstr: tmpstr })
    const parent = currentNode?.parent
    //当前节点外层有框选节点，还要再调整下框选节点位置
    if (parent && parent.data?.nodeData?.type == NODE_TYPE.SELECT_GROUP) {
      const selectData = parent.getData()
      const { xNode, yNode, width, height, seletcd } = this.getSelectArea(parent.id)
      parent.setProp('size', { width: width + 30, height: height + 30 })
      parent.setProp('position', { x: xNode.position().x - 20, y: yNode.position().y - 30 })
      selectData.busiData['originalSize'] = { width: width + 30, height: height + 30 }
      parent.setData({
        ...selectData,
      })
    }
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
          const tmpstr = new Date().getTime() //随便改一点，让它重新触发父节点render，这个字段tmpstr没什么用的
          this.updateNodeData(parentNode.id, { ...data.busiData, tmpstr: tmpstr })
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
    if (Direction.X == this.flowRef.direction) {
      //横向坐标系下，更新了节点，还要同步处理它下方的节点
      //为什么要加下200毫秒延迟，发现上方cell.setData执行完之后，立即取的时候没拿到最新的，
      if(curData.nodeData.type==NODE_TYPE.SELECT_GROUP){
        //框选节点不调整位置， 没啥好调整的
        return 
      }
      setTimeout(() => {
        this.transNodeYForUpdate(cell)
      }, 200)
    }
  }
  //更新节点时，同步下移节点坐标，防止遮挡
  transNodeYForUpdate(cell: Cell) {
    const defaultHeight =
      this.flowRef.options.type == FLOW_TYPE.DECISION_FLOW
        ? RECTANGLE_NODE_2.defaultHeight
        : RECTANGLE_NODE.defaultHeight
    let graphData = this.flowRef.getGraphData()
    const { size, position } = cell.getProp()
    const atBottomNodes = graphData?.nodes?.filter((item) => {
      const itemY = item.position?.y
      return itemY > position.y
    })
    const translateY = size.height - defaultHeight
    if (translateY > 0) {
      atBottomNodes?.forEach((item) => {
        if (position.y + size.height > item.position.y) {
          //当前节点的起始Y值加上节点高度，大于它下方的节点，说明有遮挡了，这时下方节点要统一下移一些
          this.updateNodePosition(item.id, {
            x: item.position.x,
            y: item.position.y + translateY,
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
              x: this.flowRef.direction == Direction.X ? 70 : node.getSize()?.width - 40, //x坐标70是试出来的，没什么逻辑，主要是不遮挡tools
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
    if (node.data.nodeData.type == 'SELECT_GROUP') {
      //框选节点不需要菜单
      return
    }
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
  getSelectedCells() {
    const selected = this.graphRef.getSelectedCells()
    return selected
  }
  //获取框选区域
  //selectGroupId:传了框选ID，根据框选ID取子节点； 没传则根据框选区域取子节点
  getSelectArea(selectGroupId?: string) {
    let selected: Array<Cell> = []
    //传
    if (selectGroupId) {
      selected = this.graphRef.getCellById(selectGroupId).getChildren()
    } else {
      selected = this.graphRef.getSelectedCells()
    }
    let Y = []
    let X = []
    let width,
      height = 0
    selected.sort((a, b) => {
      const aPos = a.position()
      const bPos = b.position()
      return aPos.x - bPos.x
    })
    X.push(...selected)
    selected.sort((a, b) => {
      const aPos = a.position()
      const bPos = b.position()
      return aPos.y + a.size().height - (bPos.y + b.size().height)
    })
    Y.push(...selected)
    if (selected.length == 1) {
      //只框选了一个节点，取该节点的尺寸
      width = selected[0].getSize().width + 20
      height = selected[0].getSize().height + 30
    } else if (selected.length > 1) {
      //这里有多个节点
      // width= X[0].getSize().width+20
      // height=Y[0].getSize().height+30

      width = X[X.length - 1].position().x - X[0].position().x + X[X.length - 1].size().width + 20
      height = Y[Y.length - 1].position().y - Y[0].position().y + Y[Y.length - 1].size().height + 30
    } else {
      //这是通过鼠标拖拽框选了多个节点，取框选的尺寸
      let widget = document.getElementsByClassName('x6-widget-handle-wrap')
      width = widget[0].clientWidth + 20
      height = widget[0].clientHeight + 30
    }
    return {
      xNode: X[0],
      yNode: Y[0],
      width,
      height,
      selected,
    }
  }
  addGroupNode(title: string) {
    const self = this
    const { xNode, yNode, width, height, selected } = this.getSelectArea()
    const uuid = generateUUID()

    const group = this.graphRef.addNode({
      id: uuid,
      shape: 'SELECT_GROUP',
      x: xNode.position().x - 20, //开始位置留点空间，要放展开收缩按钮
      y: yNode.position().y - 30,
      width: width,
      height: height,
      zIndex: -1,
      component(node: Node) {
        return (
          <SelectGroup
            node={node}
            graphRef={self.graphRef}
            flowRef={self.flowRef}
            positionHandle={() => self.positionHandle(node)}
          />
        )
      },
      data: {
        nodeData: {
          type: NODE_TYPE.SELECT_GROUP,
          name: '框选',
        },
        busiData: {},
      },
    })

    const cusData = {
      nodeData: {
        type: NODE_TYPE.SELECT_GROUP,
        name: '框选',
      },
      busiData: {
        desc: title,
        originalSize: { width, height },
      },
    }
    group.setData(cusData)
    this.graphRef.addNode(group)

    selected.forEach((item) => {
      group.addChild(item)
    })
    this.graphRef.cleanSelection() //清空选区
  }
  positionHandle(node: Node) {
    const isCollapsed = node.getProp('isCollapsed') //收缩
    const size = node.getProp('size')
    const position = node.getProp('position')
    const { busiData, nodeData } = node.getData()
    //const subtractHeight=isCollapsed==true?position.y+size?.height :position.y+SELECTGROUP_NODE.defaultHeight
    const subtractHeight = busiData.originalSize.height - SELECTGROUP_NODE.defaultHeight - 20 //减20是留点冗余，防止线打弯
    let tempMoveNode = []

    const childrenId = node.getChildren()?.map((item) => {
      return item.id
    })
    const { nodes, edges } = this.flowRef.getGraphData()
    if (this.flowRef.direction == Direction.X) {
      //x轴排列时
      //过滤过自身，和自己的子节点
      // let tmpNodeList=nodes.filter((item)=>{
      //   if(item.id==node.id){
      //     return false
      //   }
      //   return !childrenId?.includes(item.id)
      // })
      // tmpNodeList=tmpNodeList.filter((item)=>{
      //   //把要调整的节点筛选出来
      //   return (item.position.y>position.y+SELECTGROUP_NODE.defaultHeight
      //   )
      // })
      // tempMoveNode.push(...tmpNodeList)
    }else{
      //Y轴排列时
      //获取每个框选连线出去的节点
      let tmpnode=[]
      node.getChildren()?.forEach((item) => {
        console.log(item)
        const flowup = this.graphRef.getSuccessors(item)
        const flowup22 = flowup.filter((fldata) => {
          //本身在框选组件里的跳过
          return !childrenId?.includes(fldata.id)
        })
        if (flowup22.length > 0) {
          tempMoveNode.push(...flowup22)
        }
      })


      //这一步把其它节点上的框选组加上，框选组是游离节点展开状态时没有线相联的
      const tmpNodeList = nodes.filter((item) => {
        if (item.data.nodeData?.type != NODE_TYPE.SELECT_GROUP) {
          return false
        }
        if(item.id==node.id){
          //跳过自身节点，自身节点的不调整位置
          return false
        }
        //收缩状态： 以Y点位置+默认高度， 展开状态以Y点位置+实际高度
        const baseHeight=isCollapsed==true?position.y+size?.height :position.y+SELECTGROUP_NODE.defaultHeight
        return  item.position.y>baseHeight
      })

      tempMoveNode.push(...tmpNodeList)
      //去重需要调整的节点
      const uniqueById = new Map()
      // 遍历数组，并根据 id 存储唯一对象
      tempMoveNode.forEach((item) => {
        uniqueById.set(item.id, item)
      })
      // 将 Map 的值转换回数组
      tempMoveNode = Array.from(uniqueById.values())
    }

    //{x: 765.5, y: 86} ,40
    //过滤过自身，和自己的子节点
    // let tmpNodeList=nodes.filter((item)=>{
    //   if(item.id==node.id){
    //     return false
    //   }
    //   return !childrenId?.includes(item.id)
    // })
    // tmpNodeList=tmpNodeList.filter((item)=>{
    //   return (item.position.y>position.y+SELECTGROUP_NODE.defaultHeight
    //   )
    // })

    tempMoveNode.forEach((item) => {
      const cell = this.flowRef._graphRef.getCellById(item.id)
      let posti = cell.getProp('position')
      if (isCollapsed == false) {
        cell.setProp('position', { ...posti, y: posti.y + subtractHeight })
        // posti={...posti,height:posti.y-subtractVal }
        //item.setProp('position',{width:posti.x,height:posti.y+subtractVal})
      } else {
        // posti={width:posti.x,height:posti.y+subtractVal}
        cell.setProp('position', { ...posti, y: posti.y - subtractHeight })
      }
    })
  }
}
