import { Node,Cell } from '@antv/x6'
import React, { Component } from 'react'
import { NODE_TYPE, NODE_TYPE_CONFIG } from '../../config/nodes'
import { FLOW_TYPE } from '../../config/flows'
import { ICustomerNodeData, INodeData } from '../../dataManager'
import '@antv/x6-react-components/es/menu/style/index.css'
import '@antv/x6-react-components/es/dropdown/style/index.css'
import './index.scss'
import { IRenderNodeContent } from '../..'
import { PlusCircleTwoTone,MinusCircleTwoTone } from '@ant-design/icons'
import { Button } from 'antd'

interface IProps {
  flowType: string
  node: Node
  addNodeTool: (node: Node) => void
  renderNodeContent: IRenderNodeContent
  toggleCallback: (node: Node, collapsed: boolean) => void
  childNode:Cell[]
}
interface IState{
  collapsed:boolean
}

export const RECTANGLE_NODE = {
  name: 'RECTANGLE_NODE',
  defaultWidth: 178,
  defaultHeight: 36,
}
export const RECTANGLE_NODE_2 = {
  name: 'RECTANGLE_NODE',
  defaultWidth: 356,
  defaultHeight: 36,
}

class TreeNode extends Component<IProps,IState> {
  containerRef: HTMLDivElement
  nodeData: INodeData
  state={
    collapsed:true
  }
  constructor(props) {
    super(props)
    const prop=this.props.node.getProp()
    this.state.collapsed= prop.isCollapsed==undefined?true:prop.isCollapsed

  }
  getBorderStyle() {
    const { node } = this.props
    const { isHighLight, highLightColor } = node?.getData<INodeData>()?.nodeData || {}
    if (isHighLight)
      return {
        borderColor: highLightColor,
        borderWidth: 3,
        borderRadius: 5,
        padding: 0,
      }
  }
  toggleCollapse() {
    const isCollapsed=!this.state.collapsed
    this.setState({
      collapsed: isCollapsed
    })
    this.props.node.setProp('isCollapsed',isCollapsed)
  }
  shouldComponentUpdate(nextProps: Readonly<IProps>,nextData:Readonly<IState>) {
    //return false
    const nextNodeData = nextProps?.node?.getData<INodeData>()?.nodeData
    const nextBusiData = nextProps?.node?.getData<INodeData>()?.busiData
    if(this.state.collapsed!=nextData.collapsed){
      //状态值变化直接返回true
      return true
    }
    if(this.props.childNode.length!=nextProps.childNode.length){
      //子节点变化直接返回，需要更新下父节点的数字
      return true
    }
    const isNodeDataChange = () => {
      const needCompareKey = ['type', 'name', 'isHighLight', 'highLightColor']
      const nodeDataNotChange = needCompareKey
        .map((key: keyof ICustomerNodeData) => {
          return this.nodeData.nodeData[key] === nextNodeData[key]
        })
        ?.every((item) => item)
      const keys = [...Object.keys(nextBusiData), ...Object.keys(this.nodeData.busiData)]
      const busiDataNotChange = keys
        .map((key: keyof ICustomerNodeData) => {
          return this.nodeData.busiData[key] === nextBusiData[key]
        })
        ?.every((item) => item)
      return !nodeDataNotChange || !busiDataNotChange
    }
    return isNodeDataChange()
  }
  componentDidUpdate(): void {
    this.reSizeNode()
  }
  reSizeNode() {
    const { node } = this.props
    node.setSize({ width: this.containerRef?.offsetWidth, height: this.containerRef?.offsetHeight })
  }
  componentDidMount(): void {
    this.reSizeNode()
    this.addTool()
  }
  addTool() {
    const { node } = this.props
    this.props.addNodeTool && this.props.addNodeTool(node)
  }
  renderCollapsed() {
    const { toggleCallback, node,childNode } = this.props
    const {collapsed}=this.state
    const prop=node.getProp()
  
    if (childNode.length==0) {
      //没有子节点了
      return <></>
    }
    return (
      <>
        <div className="collapsed">
          <a
            onClick={(event) => {
              toggleCallback(node,collapsed)
              this.toggleCollapse()
            }}>            
            {collapsed?<div className='sum'>-</div>:<div className='sum'>{childNode.length}</div>}
          </a>
        </div>
      </>
    )
  }
  
  render() {
    const { node, renderNodeContent, flowType } = this.props
    const data = node?.getData<INodeData>()
    const { nodeData } = data || {}
    const { type, isHighLight } = nodeData || {}
    const nodeConfig = NODE_TYPE_CONFIG[type]
    const { style, name } = nodeConfig || {}
    const { leaf } = node.getProp()

    // ?为什么存下来
    // 直接从props拿的话， 每次拿到的都是最新的
    // 这会导致 shouldComponentUpdate 里无法判断是否要更新组件
    this.nodeData = data

    return (
      <div
        className="cfCustomerReactNode"
        ref={(e) => (this.containerRef = e)}
        title={name}
        //如果是决策流类型，所有节点扩大两倍
        style={{ width: flowType === FLOW_TYPE.DECISION_FLOW ? '356px' : '178px' }}>
        <div className="cfCustomerReactNode_innerContainer">
          {isHighLight && (
            <div
              className="cfCustomerReactNode_innerContainer_hightBorder"
              style={{ ...this.getBorderStyle() }}
            />
          )}
          <div
            className="cfCustomerReactNode_leftBorder"
            style={{ backgroundColor: style?.themeColor }}
          />
          {/* debug */}
          <div className="cfCustomerReactNode_content">
            {/* {this.renderContent(renderContent) || name} */}
            {type === NODE_TYPE.START ? name : renderNodeContent(node?.id, data)}
          </div>
          {/* <div className="cfCustomerReactNode_content">{node?.id || name}</div> */}
          {this.renderCollapsed()}
        </div>
      </div>
    )
  }
}

export default TreeNode
