import { useEffect, useRef, useState } from 'react'
import { FLOW_TYPE } from '@/components/FlowChart/config/flows'
import { NODE_TYPE } from '@/components/FlowChart/config/nodes'
import FlowDescView from '@/views/flow/component'
import FlowChart from '@/components/FlowChart'
import './index.scss'
export default function ChildFlowView(props) {
  const { type, id, details } = props.childFlowData
  const { className = '', isShow } = props
  const [childFlow, setChildFlow] = useState(null)

  useEffect(() => {
    if (isShow == false && childFlow) {
      //隐藏
      childFlow._graphRef?.dispose()
    }
  }, [isShow])
  useEffect(() => {
    if (!id) {
      return
    }
    if (childFlow) {
      childFlow._graphRef?.dispose()
    }
    const flowchart = new FlowChart({
      containerId: 'childFlow-strategy',
      type: type,
      graphData: (details.flowGraphJson && JSON.parse(details.flowGraphJson)) || {},
      mode: 'view',
      onNodeClick: (nodeId, data) => {
        //const className = event.target.className
        //遇到特定处理的节点(classname为custom-event),执行自定义的事件，其它情况默认展开侧边栏
        // if (className.indexOf('custom-event') > -1) {
        // regonclick(nodeId, data)
        //} else {
        //nodeDbClick(nodeId, data)
        // }
      },
      onNodeEdit: (nodeId, data) => {
        //nodeDbClick(nodeId, data)
      },
      renderNodeContent: (nodeId, data) => {
        if (NODE_TYPE.RECOGNITION_SET == data.nodeData.type) {
          if (data.busiData.desc) {
            return (
              <div className="pt10 pb10">
                <div className="mt10 mb10">{data.busiData.desc}</div>
                <div className="c-#006705 font-bold">识别子流明细</div>
                {data.busiData?.recogniList.map((item, index) => {
                  return (
                    <div className="block custom-event" key={`treeNoDescList_${index}`}>
                      {`${item.treeNo}`}
                    </div>
                  )
                })}
                <a></a>
              </div>
            )
          }
          return '识别集'
        } else if (NODE_TYPE.DECISION_TREE == data.nodeData.type) {
          return data.busiData.desc || '决策子流'
        } else if (NODE_TYPE.ROUTE == data.nodeData.type) {
          return data.busiData.desc || '路由'
        } else if (NODE_TYPE.ROUTE_DEFAULT == data.nodeData.type) {
          return data.busiData.desc || 'default'
        } else if (NODE_TYPE.RULE_SET == data.nodeData.type) {
          return data.busiData.desc || '深度规则集'
        } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
          const indicatorRuleNoList = data.busiData.decisionIndicatorRules
          if (data.busiData.desc) {
            return (
              <div className="pt10 pb10">
                <div className="mt10 mb10">{data.busiData.desc}</div>
                <div className="c-#006705 font-bold">指标明细</div>
                {indicatorRuleNoList?.map((item, index) => {
                  return <div key={item.indicatorRuleNo}>{item.indicatorRuleNo}</div>
                })}
              </div>
            )
          }
          return '决策指标'
        }
        if (NODE_TYPE.DECISION == data.nodeData.type) {
          return data.busiData.desc
            ? data.busiData.desc + '(' + data.busiData.riskLevel + ')'
            : '决策'
        } else if (NODE_TYPE.ASSIGN == data.nodeData.type) {
          return data.busiData.desc || '赋值'
        }
        //   } else if (NODE_TYPE.DECISION_METRICS == data.nodeData.type) {
        //return data.busiData.desc || '决策指标'
        //const metrisList = details
        // const indicatorNodes = details.decisionIndicatorNodes?.filter((item) => {
        //   return item.name == data.busiData?.name
        // })
        // return (
        //   <div>
        //     <div className="mb20">{data.busiData.desc || '决策指标'}</div>
        //     <span className="c006705 db font-bold">指标明细</span>
        //     {indicatorNodes[0]?.decisionIndicatorRules?.map((item) => {
        //       return (
        //         <a
        //           className="custom-event db"
        //           key={item.indicatorRuleNo}
        //           onClick={() =>
        //             indicatorHandle(indicatorNodes[0].name, item.indicatorRuleNo)
        //           }>
        //           {item.indicatorRuleDesc}
        //         </a>
        //       )
        //     })}
        //   </div>
        // )
        //}
      },
    })
    setChildFlow(flowchart)
  }, [props.childFlowData, id, type])

  const view = () => {
    let url = ''
    const { ruleNo, ruleVersion, nodeCode } = props.childFlowData.ext || {}
    switch (type) {
      case FLOW_TYPE.DECISION_FLOW:
        url = `/flow/deciFlow/detailsView?ruleNo=${id}`
        break
      case FLOW_TYPE.RECOGNITION_TREE:
        url = `/flow/recognition/detailsView?ruleNo=${id}`
        break
      case FLOW_TYPE.DECISION_TREE:
        url = `/flow/deciTree/detailsView?ruleNo=${id}`
        break
      case FLOW_TYPE.DECISION_METRICS:
        url = `/flow/indicator/detailsView?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}&nodeCode=${nodeCode}&indicatorRuleNo=${id}`
    }
    if (url) {
      window.open(url)
    }
  }
  return (
    <div className={className}>
      {id && (
        <>
          <div className="flex items-center justify-between mb10">
            <FlowDescView type={type} />
            <a className="font-size-18 font-bold" onClick={view}>
              查看完整配置
            </a>
          </div>
          <div className="child-content">
            <div
              style={{
                width: '100%',
                height: '500px',
                flex: 1,
                display: 'flex',
                border: '1px solid #eaeaea',
                marginTop: '10px',
                position: 'relative',
              }}>
              <div id="childFlow-strategy" style={{ flex: 1 }}></div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
