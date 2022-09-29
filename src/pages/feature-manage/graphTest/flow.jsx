import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import { Button } from 'antd'
import GraphView from '@/components/Graph/index'
import FlowView from '@/components/flow'
import '@antv/x6-react-shape'
import './flow.ctc.css'
import './flow.scss'

@MyHocPage
export default class Flow extends BasePage {
  myGraphRef = React.createRef()
  constructor(props) {
    super(props)
  }
  componentDidMount() {
    console.log(111)
  }
  getData = async () => {
    let param = await this.myGraphRef.current.getGraphData()
    console.log(param)
  }

  render() {
    return (
      <div className="p24 bgcfff">
        <h3 className="main-title">流程图编排测试</h3>
        <Button onClick={() => this.getData()}>获取数据</Button>
        <div id="flow-strategy" className="mt20">
          <FlowView
            ref={this.myGraphRef}
            id="flow-strategy"
            className="mih600 graphBorder w100b df"
          />
        </div>
      </div>
    )
  }
}
