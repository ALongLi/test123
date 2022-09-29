import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'

import { Button } from 'antd'
import GraphView from '@/components/Graph2'
// import '@antv/x6-react-shape'
import { getOperators, expressionCheck, expressionTest, getAttrFeature } from '@/services/graph'
// import AndOrBus from "@/components/AndOrBus";

import './index.ctc.css'
import './index.scss'

/*graph使用说明 
1.引入组件
  import GraphView from '@/components/Graph/index'
2.页面上选定一个区域用于放图
3.渲染dom
  ID:用于将图绘制在某个节点中(必须)
  className:传入的样式(非必须)
  graphData:用于编辑时反显，新增时不用
  highlightID:用于节点命中时高亮显示
    <GraphView
      ref={this.myGraphRef}
      id="graph-strategy"
      //graphData={'{"conditions":[{"alias":"1","conditions":[{"id":"c_1644759814397","leftValue":"lx1","operator":"eq","rightValue":"1"},{"id":"c_1644759814397","leftValue":"wss_test","operator":"ne","rightValue":"2"}],"logical":"OR"}],"logical":"AND"}'}
        highlightID={[]}
      className="mih600 graphBorder w100b"
    />
 4.点下获取数据按钮，可拿到画布中的数据,格式如下
 {
   code: "0"
   graphJSON: "{"conditions":[{"alias":"1","conditions":[{"id":"c_node1_row1","leftValue":"hhwu_0128_001","leftType":"string","operator":"eq","rightValue":"2"}],"logical":"OR"}],"logical":"AND"}"
   message: "操作成功！"
 }

 测试环境示例：http://front.risk.fat254.qa.nt.ctripcorp.com/feature-manage/graphTest
*/

@MyHocPage
export default class IndexPage extends BasePage {
  myGraphRef = React.createRef()
  constructor(props) {
    super(props)
  }
  async componentDidMount() {
    console.log(111)
  }

  getData = async () => {
    let result = await this.myGraphRef.current.getGraphData()
    console.log(result)
  }

  render() {
    return (
      <div className="p24 bgcfff">
        <h3 className="main-title">流程图编排测试</h3>
        <Button onClick={() => this.getData()}>获取数据</Button>
        <GraphView
          graphRef={this.myGraphRef}
          id="graph-strategy"
          // graphData={
          //   '{"conditions":[{"alias":"1","conditions":[{"id":"c_node1_row1","leftValue":"lx1","leftType":"number","operator":"eq","rightValue":"1"},{"id":"c_node1_row2","leftValue":"wss_test","leftType":"string","operator":"ne","rightValue":"2"}],"logical":"OR"},{"alias":"2","conditions":[{"id":"c_node2_row1","leftValue":"lx1","leftType":"number","operator":"eq","rightValue":"1"},{"id":"c_node2_row2","leftValue":"wss_test","leftType":"string","operator":"ne","rightValue":"2"}],"logical":"OR"}],"logical":"AND"}'
          // }
          highlightID={[]}
          className="mih500 graphBorder w100b"
        />
      </div>
    )
  }
}
