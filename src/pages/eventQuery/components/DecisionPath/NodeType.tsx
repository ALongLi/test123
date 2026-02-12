import React from 'react'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import './index.scss'
// import './index.ctc.css'
interface IProps {
  typeCode: string
}
const Start = () => {
  return <div className="base_contain">开始节点</div>
}
const Router = () => {
  return <div className="base_contain border-l-#46D024!">路由节点</div>
}
const Default = () => {
  return <div className="base_contain border-l-#BDBDBD!">default节点</div>
}
const DeciFLOW = () => {
  return <div className="base_contain border-l-#FFb6ea!">主决策流节点</div>
}
const Recognition = () => {
  return <div className="base_contain border-l-#935BE7!">识别集节点</div>
}
const DeciTree = () => {
  return <div className="base_contain border-l-#08979C!">决策子流节点</div>
}
const RuleList = () => {
  return <div className="base_contain border-l-#1890FF!">深度规则集节点</div>
}
const Indicator = () => {
  return <div className="base_contain border-l-#FAAD14!">决策指标节点</div>
}
const Assign = () => {
  return <div className="base_contain border-l-#EB3096!">赋值节点</div>
}
const Decision = () => {
  return <div className="base_contain border-l-#3118FF!">决策节点</div>
}

const FlowDescView = (props: IProps) => {
  let dom = (<></>) as JSX.Element
  switch (props.typeCode) {
    case FLOW_TYPE.SELECTOR:
    case 'SELECT':
      dom = (
        <div className="flex items-center">
          <div>节点类型：</div>
          <Router />
          <Default />
          <DeciFLOW />
        </div>
      )
      break
    case FLOW_TYPE.DECISION_FLOW:
    case 'DF':
      dom = (
        <div className="flex items-center">
          <div>节点类型：</div>
          <Recognition />
          <DeciTree />
        </div>
      )
      break
    case FLOW_TYPE.RECOGNITION_TREE:
    case 'IS':
    case 'SF':
      dom = (
        <div className="flex items-center">
          <div>节点类型：</div>
          <Router />
          <Default />
          <Indicator />
          <RuleList />
        </div>
      )
      break
    case FLOW_TYPE.DECISION_TREE:
    case 'DT':
      dom = (
        <div className="flex items-center">
          <div>节点类型：</div>
          <Router />
          <Default />
          <Decision />
        </div>
      )
      break
    case FLOW_TYPE.DECISION_METRICS:
      dom = (
        <div className="flex items-center">
          <div>节点类型：</div>
          <Router />
          <Default />
          <Assign />
        </div>
      )
      break
  }
  return dom
}

export default FlowDescView
