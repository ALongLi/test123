import React from 'react'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import './index.scss'
import './index.ctc.css'
import { Button } from 'antd'
interface IProps {
  type: string
  onClick: (type: string) => void
  showSwitch: boolean
}
const Start = () => {
  return <div className="base_contain">开始节点</div>
}
const Router = () => {
  return <div className="base_contain blc46D024">路由节点</div>
}
const Default = () => {
  return <div className="base_contain blcBDBDBD">default节点</div>
}
const DeciFLOW = () => {
  return <div className="base_contain blcFFb6ea">主决策流节点</div>
}
const Recognition = () => {
  return <div className="base_contain blc935BE7">识别集节点</div>
}
const DeciTree = () => {
  return <div className="base_contain blc08979C">决策子流节点</div>
}
const RuleList = () => {
  return <div className="base_contain blc1890FF">深度规则集节点</div>
}
const Indicator = () => {
  return <div className="base_contain blcFAAD14">决策指标节点</div>
}
const Assign = () => {
  return <div className="base_contain blcEB3096">赋值节点</div>
}
const Decision = () => {
  return <div className="base_contain blc3118FF">决策节点</div>
}

const FlowDescView = (props: IProps) => {
  debugger
  let dom = (<></>) as JSX.Element
  switch (props.type) {
    case FLOW_TYPE.SELECTOR:
      dom = (
        <div className="df aic">
          <div>节点类型：</div>
          <Router />
          <Default />
          <DeciFLOW />
        </div>
      )
      break
    case FLOW_TYPE.DECISION_FLOW:
      dom = (
        <div className="df aic">
          <div>节点类型：</div>
          <Recognition />
          <DeciTree />
        </div>
      )
      break
    case FLOW_TYPE.RECOGNITION_TREE:
      dom = (
        <div className="df aic">
          <div>节点类型：</div>
          <Router />
          <Default />
          <Indicator />
          <RuleList />
        </div>
      )
      break
    case FLOW_TYPE.DECISION_TREE:
      dom = (
        <div className="df aic">
          <div>节点类型：</div>
          <Router />
          <Default />
          <Decision />
        </div>
      )
      break
    case FLOW_TYPE.DECISION_METRICS:
      dom = (
        <div className="df aic">
          {props.showSwitch && (
            <Button
              type="primary"
              onClick={() => props.onClick('ifelse')}
              style={{ marginRight: '20px' }}>
              切换为if else
            </Button>
          )}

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
