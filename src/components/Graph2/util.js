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
  return newGraphData.conditions?.length > 0 ? newGraphData : {}
}
