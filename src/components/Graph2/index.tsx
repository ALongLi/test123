import React, { useState, useEffect, useImperativeHandle, memo } from 'react'
import { Button } from 'antd'
import { WarningView } from '@/components/index'
import { getOperators, expressionCheck, getAttrFeature } from '@/services/graph'
import AndOrBus from '@/components/AndOrBus'
import { filterGraphData, getData,subtrfixGraphData,extractLightOfflineObjs } from './util'
import './index.scss'
import './index.ctc.css'
function Index(props) {
  const {
    id,
    className = 'graph_default',
    graphData = '',
    highlightID = [],
    graphRef = {},
    masterFlowNo = '',
    attrFeature = {},
    mode = 'edit',
  } = props
  const [operatorVal, setOperator] = useState({ map: {}, list: [] })
  const [attrFeatureVal, setAttrFeature] = useState({ map: {}, list: [] })
  const [graph, setGraph] = useState(null)
  useEffect(() => {
    ;(async () => {
      const operResult = await getOperators()
      let attrResult = { map: {}, list: [] }
      //左值业务逻辑取值，如果传了attrFeature则用传入的，否则调接口拿
      if (attrFeature && Object.keys(attrFeature).length > 0) {
        attrResult = attrFeature
      } else {
        attrResult = await getAttrFeature({ masterDecisionFlowNo: masterFlowNo })
      }
      if (graph) {
        graph.dispose()
      }
      //流量统计条件优化 流量的前置统计条件允许为空 对空条件进行过滤
      const graphObj = new AndOrBus({
        containerId: `${id}-container`,
        // data: graphData ? JSON.parse(graphData) : {},
        data: getData(graphData),
        mode,
        extend: { masterFlowNo },
        treeSelectData: attrResult?.list,
        operatorData: operResult?.list,
      })
      if (highlightID.length > 0) {
        graphObj.highlight(highlightID, { border: '3px solid #fe941b' })
      }
      setOperator(operResult)
      setAttrFeature(attrResult)
      setGraph(graphObj)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphData, highlightID?.length, id, masterFlowNo])

  useImperativeHandle(graphRef, () => ({
    //公开的函数
    getGraphData: async () => {
      //返回的值
      const result = await getGraphData()
      return result
    },
  }))
  const allCheck = async () => {
    const { code, message } = await getGraphData()
    WarningView({
      title: '校验结果',
      // content: <div className="wsbs">{code === '0' ? '校验通过' : message?.join('\r\n')}</div>,
      content: <div className="wsbs">{code === '0' ? '校验通过' : message}</div>,
    })
  }
  
  // 配置信息 条件表达式的数据
  const getGraphData = async () => {
    //流量统计条件优化 流量的前置统计条件允许为空 对空条件进行过滤
    const graphData = filterGraphData(graph.getData())
    const { isNotEmpty, message } = checkNotEmpty(graphData)
    if (!isNotEmpty) {
      return {
        code: '-1',
        message: message,
        graphJSON: '',
      }
    }
    const { isCheck, valErr } =await checkExpressVal(graphData)
    if (!isCheck) {
      return {
        code: '-1',
        message: valErr,
        graphJSON: '',
      }
    }
    const result = await expressionCheck({ ...graphData })
    const submitGraphData=subtrfixGraphData(graphData)
    const offlineKeyRules = extractLightOfflineObjs(graphData)
    console.log("offlineKeyRules提交的时候---",offlineKeyRules)
    console.log("提交的graphJSON",submitGraphData)
    if (result.code == '0') {
      return { code: '0', message: result.message, graphJSON: JSON.stringify(submitGraphData),offlineKeyRules:offlineKeyRules }
    } else {
      return { code: '-1', message: result.message, graphJSON: '' }
    }
  }
  const checkExpressVal =async (graphData) => {
    // const graphData = graph.getData()
    let isCheck = true
    const errMsg = []
    let emptyLeftMsg = [] 
    const attrResult = await getAttrFeature({ masterDecisionFlowNo: masterFlowNo })

    graphData?.conditions?.forEach((item) => {
      item?.conditions?.forEach((childItem) => {
        const { leftValue = '', operator = '', rightValue = '',leftType='' } = childItem
        if (!leftValue && !operator && !rightValue) return
        //左值数据类型
        if (!attrResult?.map[leftValue]) {
          isCheck=false
          emptyLeftMsg.push(`左值:${leftValue}不存在`)
          return;
        }
        const dataType = attrResult?.map[leftValue].dataType
        const rules = operatorVal?.map[operator].rules[dataType]
        rules?.forEach((item) => {
          const reg = new RegExp(item)
          if (!reg.test(rightValue)) {
            isCheck = false
            errMsg.push(`左值:${leftValue}校验不合法`)
          }
        })
      })
    })
    if (emptyLeftMsg.length > 0) {
      emptyLeftMsg.push('因缓存有同步时间，请5分钟后再试')
    }
    return { isCheck, valErr:[...errMsg,...emptyLeftMsg] }
  }
  const checkNotEmpty = (graphData) => {
    // const graphData = graph.getData()
    let isNotEmpty = true
    const errMsg = []
    graphData?.conditions?.forEach((item) => {
      item.conditions.forEach((childItem) => {
        const { leftValue = '', operator = '', rightValue = '' } = childItem
        if (!leftValue || !operator) isNotEmpty = false
        if (operator && operatorVal.map[operator].paramsLength > 0 && !rightValue) {
          //如果表达式中需要右值(paramsLength>0)，但右值为空，则检查失败
          isNotEmpty = false
        }
      })
    })

    if (!isNotEmpty) {
      errMsg.push('条件不可部分为空')
      return { isNotEmpty, message: errMsg }
    }
    return { isNotEmpty }
  }
  return (
    <>
      <div id={`${id}-container`} className={className}></div>
      {mode !== 'view' && (
        <div className="mt20 tac">
          <Button type="primary" className="mr10" onClick={allCheck}>
            条件校验
          </Button>
        </div>
      )}
    </>
  )
}
// function mapStateToProps(state) {
//   const {
//     enumList: { attributeDataTypeSelect, attributeCategorySelect },
//   } = state
//   return { attributeDataTypeSelect, attributeCategorySelect }
// }
// export default connect(mapStateToProps)(Index)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isEqual(prevProps: any, nextProps: any) {
  if (
    prevProps.graphData === nextProps.graphData &&
    prevProps.highlightID === nextProps.highlightID
  ) {
    return true
  } else {
    return false
  }
}
export default memo(Index, isEqual)
