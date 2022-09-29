import FlowChart from '@/components/FlowChart'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { Button } from 'antd'
import React, { Component } from 'react'

import BasePage, { MyHocPage } from '@/components/BasePage'
import mock from './mock'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import { INodeData } from '@/components/FlowChart/dataManager'

class Test extends Component<{ data: INodeData }> {
  render() {
    const arr = [1, 2, 3, 4]
    const { nodeData, busiData } = this.props.data || {}
    console.log('this.props.data', nodeData)
    console.log('this.props.data', busiData)
    return (
      <div className="pt10 pd10">
        <div>Test class</div>
        <div>{nodeData?.name}</div>
        <div>{nodeData?.type}</div>
        <div>{busiData?.testBusiData?.a}</div>
        <div>{arr.join('\n\r')}</div>
        <div>
          <span style={{ color: 'red' }}>pan-in -div</span>
        </div>
        text
      </div>
    )
  }
}
const Test1 = ({ data }) => {
  const arr = [1, 2, 3, 4]
  const { nodeData, busiData } = data || {}
  console.log('this.props.data', nodeData)
  console.log('this.props.data', busiData)
  return (
    <div className="pt10 pd10">
      <div>Test functionn</div>
      <div>{nodeData?.name}</div>
      <div>{nodeData?.type}</div>
      <div>{busiData?.testBusiData?.a}</div>
      <div>{arr.join('\n\r')}</div>
      <div>
        <span style={{ color: 'red' }}>pan-in -div</span>
      </div>
      text
    </div>
  )
}

@MyHocPage
export default class extends BasePage<Record<string, any>, any> {
  FlowChart: FlowChart
  nodeId: string
  handleNodeClick = (nodeId) => {
    this.nodeId = nodeId
    console.log('handleNodeClick')
  }
  handleNodeDbClick = (nodeId: string) => {
    this.nodeId = nodeId
    console.log('handleNodeDbClick')
  }
  handleSaveClick = () => {
    console.log('getGraphData', this.FlowChart.getGraphData())
    this.FlowChart.unHighlight()
    const verifyGraph = this.FlowChart.verifyGraph()
    console.log('verifyGraph', verifyGraph)
    if (verifyGraph?.length) {
      this.FlowChart.highlight(verifyGraph[0]?.nodeIds)
    }
  }
  updateNodeData = () => {
    this.FlowChart.updateNodeData(this.nodeId || '2ebc351b-46cb-4c3f-92b9-cb13a0b2a874', {
      testBusiData: {
        a: 'a',
        num: (Math.random() * 100).toFixed(2),
      },
    })
  }
  // updateNodeContent = ({ nodeData, busiData }) => {
  //   const { nodeType } = nodeData
  //   switch (nodeType) {
  //     case NODE_TYPE.ROUTE:
  //       return <div>route</div>

  //       break

  //     default:
  //       break
  //   }
  // const arr = [1, 2, 3, 4]
  // // const a = <Test />
  // this.FlowChart.updateNodeContent(
  //   this.nodeId || '2ebc351b-46cb-4c3f-92b9-cb13a0b2a874'
  //   // <div style={{ width: 300, height: 300 }}>
  //   //   <div style={{ color: 'red' }}>titleaaa</div>
  //   //   <span style={{ color: '#999' }}>
  //   //     <div>subtitle-indiv</div>
  //   //   </span>
  //   //   text
  //   // </div>

  //   // <Test />
  // )
  // }
  componentDidMount() {
    this.FlowChart = new FlowChart({
      containerId: 'flowChart_test',
      type: FLOW_TYPE.DECISION_FLOW,
      // nodesRule: {
      //   [NODE_TYPE.ROUTE]: {
      //     maxLimitForPath: 3,
      //   },
      // },
      isFormatLayout: false,
      // graphData: mock,
      onNodeClick: this.handleNodeClick,
      onNodeEdit: (nodeId) => {
        console.log('onNodeEdit', nodeId)
      },
      renderNodeContent: (nodeId: string, data: INodeData) => {
        console.log('props', nodeId, data)
        switch (data?.nodeData?.type) {
          case NODE_TYPE.ROUTE:
            return (
              <div style={{ width: '100%' }}>
                <div style={{ color: 'red' }}>titleaaa</div>
                <span style={{ color: '#999' }}>
                  <div>subtitle-indiv</div>
                  <div>{data?.nodeData?.name}</div>
                  <div>{data?.busiData?.testBusiData?.num}</div>
                </span>
                text
                <span>{data?.busiData?.testBusiData?.num}</span>
              </div>
            )
          case NODE_TYPE.DECISION_METRICS:
            return <Test data={data} />
          case NODE_TYPE.RULE_SET:
            return <Test1 data={data} />
          default:
            return data?.nodeData?.name
        }
      },
    })
  }
  render() {
    return (
      <div
        className="flow-test"
        style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div className="btn">
          <Button onClick={this.handleSaveClick}>保存</Button>
          {/* <Button onClick={this.updateNodeContent}>更新节点内容</Button> */}
          <Button onClick={this.updateNodeData}>更新节点数据</Button>
        </div>
        {/* 画布自适应 */}
        <div style={{ width: '100%', height: '100%', flex: 1, display: 'flex' }}>
          <div id="flowChart_test" style={{ margin: 20, flex: 1 }}></div>
        </div>
      </div>
    )
  }
}
