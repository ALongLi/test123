import {treePrefixEnum} from '@/config/common'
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
export const getData = (graphData) => {
  let newGraphData = graphData ? JSON.parse(graphData) : {}
  if (newGraphData.conditions?.length > 0) {
    return prefixGraphData(newGraphData)
  }
  return {} 
}
//返显时处理 
export const prefixGraphData = function (graphData) {
  let newConditions = graphData?.conditions?.map((item) => {
    return {
      ...item,
      conditions: item?.conditions
        ?.map((childItem) => {
          const { leftValue = '',leftType='', operator = '', rightValue = '' } = childItem
          const newLeft=leftValue.indexOf('-')>-1?leftValue:`${treePrefixEnum[leftType]}-${leftValue}`
          return {
            ...childItem,
            leftValue:newLeft  //返显时还要补全前缀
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
//提交时处理 
export const subtrfixGraphData = function (graphData) {
  let newConditions = graphData?.conditions?.map((item) => {
    return {
      ...item,
      conditions: item?.conditions
        ?.map((childItem) => {
          const { leftValue = '',leftType='', operator = '', rightValue = '' } = childItem
          const newLeft=leftValue.indexOf('-')>-1?leftValue.split('-')[1]:leftValue  //提交给后端时只截取横线(-)后
          return {
            ...childItem,
            leftValue:newLeft 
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