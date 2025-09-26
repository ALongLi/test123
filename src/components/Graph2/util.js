import { treePrefixEnum } from '@/config/common'
/**
 * 流量的前置统计条件允许为空。组件校验左值、运算符、右值可同时为空，校验通过；左值、运算符、右值任一不为空则校验不通过
 * @param {*} graphData
 * @returns
 */
export const filterGraphData = (graphData) => {
  let newConditions = graphData?.conditions?.map((item) => {
    return {
      ...item,
      conditions: item?.conditions
        ?.map((childItem) => {
          const { leftValue = '', operator = '', rightValue = '' } = childItem
          //流量统计条件优化 流量的前置统计条件允许为空
          if (!leftValue && !operator && !rightValue) {
            return null
          }
          return childItem
        })
        .filter(Boolean),
    }
  })
  const res = {
    ...graphData,
    conditions: newConditions.filter((item) => item?.conditions?.length > 0) || [],
  }
  return res
}
export const getData = (graphData, runtimeValueMap = {}, indicators) => {
  if (!graphData) return graphData
  let newGraphData = typeof graphData === 'string' ? JSON.parse(graphData) : graphData || {}
  if (newGraphData.conditions?.length > 0) {
    return prefixGraphData(newGraphData, runtimeValueMap, indicators)
  }
  return {}
}
//返显时处理
export const prefixGraphData = function (graphData, runtimeValueMap = {}, indicators = []) {
  let newConditions = graphData?.conditions?.map((item) => {
    return {
      ...item,
      conditions: item?.conditions
        ?.map((childItem) => {
          const {
            leftValue = '',
            leftType = '',
            operator = '',
            rightValue = '',
            runtimeValue = '',
          } = childItem
          const newLeft =
            leftValue.indexOf('-') > -1 ? leftValue : `${treePrefixEnum[leftType]}-${leftValue}`
          let newRuntimeValue = runtimeValue + ''
          if (Object.keys(runtimeValueMap).length != 0) {
            newRuntimeValue = runtimeValueMap?.[leftValue] + '' || ''
          }
          if (leftType == 'DECISION_INDICATOR') {
            // 指标节点
            newRuntimeValue = indicators?.filter((item) => item.name == leftValue)?.[0]?.value
          } else {
            if (Object.keys(runtimeValueMap).length != 0) {
              newRuntimeValue = runtimeValueMap?.[leftValue] + '' || ''
            }
          }
          return {
            ...childItem,
            leftValue: newLeft, //返显时还要补全前缀
            runtimeValue: newRuntimeValue,
          }
        })
        .filter(Boolean),
    }
  })
  const res = {
    ...graphData,
    conditions: newConditions.filter((item) => item?.conditions?.length > 0) || [],
  }
  return res
}
//提交时处理 配置信息 条件表达式提交
export const subtrfixGraphData = function (graphData) {
  if (!graphData.conditions) return graphData
  let newConditions = graphData?.conditions?.map((item) => {
    return {
      ...item,
      conditions: item?.conditions
        ?.map((childItem) => {
          const { flagStatus, offlineObj, ...newItem } = childItem
          const { leftValue = '', leftType = '', operator = '', rightValue = '' } = newItem
          const newLeft = leftValue.indexOf('-') > -1 ? leftValue.split('-')[1] : leftValue //提交给后端时只截取横线(-)后

          return {
            ...newItem,
            leftValue: newLeft,
          }
        })
        .filter(Boolean),
    }
  })
  const res = {
    ...graphData,
    conditions: newConditions.filter((item) => item?.conditions?.length > 0) || [],
  }
  console.log('提交时的res----', res)
  return res
}

// 提交条件信息时  处理高亮配置的信息

export const extractLightOfflineObjs = function (graphData) {
  const resultArray = []

  // 遍历conditions数组
  graphData.conditions.forEach((condition) => {
    // 遍历每个condition中的子条件数组
    condition.conditions.forEach((subCondition) => {
      // 检查flagStatus是否等于'light'
      if (subCondition?.flagStatus === 'light') {
        // 提取offlineObj并放入结果数组
        const newObj = {
          ruleType: subCondition.leftType,
          ruleNo:
            subCondition.leftValue.indexOf('-') > -1
              ? subCondition.leftValue.split('-')[1]
              : subCondition.leftValue,
        }
        resultArray.push(newObj)
      }
    })
  })
  // 使用 Set 进行数组去重
  const uniqueResultArray = Array.from(new Set(resultArray.map(JSON.stringify)), JSON.parse)
  return uniqueResultArray
}
