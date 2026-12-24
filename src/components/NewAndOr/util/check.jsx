import { treePrefixEnum } from '@/config/common'
import { getAttrFeatureOnlyUse,queryFieldListAsTree,getTreeDataByConfig } from '@/services/graph/andOrNew'

export const checkNotEmpty = (data, operatorData) => {
  let isNotEmpty = true
  const errMsg = []
  data.conditions?.forEach((item) => {
    item.conditions.forEach((childItem) => {
      const { leftValue = '', operator = '', rightValue = '' } = childItem
      if (leftValue == '' && operator == '' && rightValue == '') {
        //都不填，也是允许的，
        isNotEmpty = true
        return
      }
      if (!leftValue || !operator) isNotEmpty = false
      if (operator && operatorData?.map?.[operator]?.paramsLength > 0 && !rightValue) {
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

export const checkExpressVal = async (
  data,
  operatorData,
  masterFlowNo,
  configType,
  configNo,
  epNo,
  localTreeData,
) => {
  let isCheck = true
  const errMsg = []
  const emptyLeftMsg = []
  let attrResult = {}

  if (localTreeData) {
    // 如果传入了本地数据源（如外部传入的leftOptions），则直接使用，不再调用接口获取特征属性详情
    attrResult = localTreeData
  } else {
    let expressionParameters = []
    // 待下线暂时阻塞，先注释掉，调试替换接口
    //把用到的左值放到数组中，去掉重复，格式如;[{code:xxx,ruleType:xxxxx}]
    data.conditions.forEach((item) => {
      item.conditions.forEach((conItem) => {
        const leftval = conItem.leftValue.split('-')[1]
        const leftType = conItem.leftType
        const existsParam = expressionParameters.filter((paramItem) => {
          return paramItem.code == leftval && paramItem.ruleType == leftType
        })
        if (existsParam.length == 0) {
          expressionParameters.push({ code: leftval, ruleType: leftType })
        }
      })
    })
    //const attrResult = await getAttrFeatureV2({ masterDecisionFlowNo: masterFlowNo })
    if(configType=='BIZ_SCENE_CONTRACT'){
      //业务契约进来的，换个接口
      attrResult=await queryFieldListAsTree({
        epNo,
        isOnline:true,
        validateType:"REQUEST",
        withAppId:true,
        // 与左值下拉的查询保持一致，包含当前草稿契约中尚未上线的字段，
        // 否则草稿里新加的字段能选中却会在保存时被判定为"不存在"
        isDraft:true
      })
    }else{
      attrResult = await getAttrFeatureOnlyUse({
        masterDecisionFlowNo: masterFlowNo,
        expressionParameters,
      })
    }

  }
  data?.conditions?.forEach((item) => {
    item?.conditions?.forEach((childItem) => {
      const { leftValue = '', operator = '', rightValue = '', leftType = '' } = childItem
      const checkLeft = leftValue.indexOf('-') > -1 ? leftValue.split('-')[1] : leftValue
      if (!leftValue && !operator && !rightValue) return
      //左值数据类型
      if (configType !== 'counter') {
        if (!attrResult?.map[`${leftValue}`]) {
          isCheck = false
          emptyLeftMsg.push(`左值:${checkLeft}不存在或新建不足5分钟,`)
          return
        }
      }

      const dataType = attrResult?.map[`${leftValue}`]?.dataType
      const rules = operatorData?.map?.[operator]?.rules?.[dataType]
      if (rules && Array.isArray(rules)) {
        rules.forEach((item) => {
          const reg = new RegExp(item)
          if (!reg.test(rightValue)) {
            isCheck = false
            errMsg.push(`左值:${checkLeft}校验不合法,`)
          }
        })
      }
    })
  })
  if (emptyLeftMsg.length > 0) {
    emptyLeftMsg.push('请稍后再试。')
  }
  return { isCheck, valErr: [...errMsg, ...emptyLeftMsg] }
}

//返显时处理
export const prefixData = function (data, isCustom = false) {
  let newConditions = data?.conditions?.map((item) => {
    return {
      ...item,
      conditions: item?.conditions
        ?.map((childItem) => {
          const { leftValue = '', leftType = '', operator = '', rightValue = '' } = childItem
          let newLeft = leftValue
          // 如果isCustom为true，说明是外部传入的自定义左值选项，此时不添加前缀，直接使用leftValue
          // 否则，根据leftType添加前缀，例如 "attr-value"
          if (!isCustom) {
            const prefix = treePrefixEnum[leftType]
            if (prefix) {
              newLeft =
                leftValue.indexOf('-') > -1 ? leftValue : `${prefix}-${leftValue}`
            }
          }

          //  const flagStatus=
          return {
            ...childItem,
            leftValue: newLeft, //返显时还要补全前缀
          }
        })
        .filter(Boolean),
    }
  })
  const res = {
    ...data,
    conditions: newConditions.filter((item) => item?.conditions?.length > 0) || [],
  }
  return res
}
//提交时处理 配置信息 条件表达式提交
export const subtrfixGraphData = function (data) {
  let newConditions = data?.conditions?.map((item) => {
    return {
      ...item,
      conditions: item?.conditions
        ?.map((childItem) => {
          const { flagStatus, ...newItem } = childItem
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
    ...data,
    conditions: newConditions.filter((item) => item?.conditions?.length > 0) || [],
  }
  console.log('提交时的res----', res)
  return res
}

// 提交条件信息时  处理高亮配置的信息

export const extractLightOfflineObjs = function (data) {
  const resultArray = []

  // 遍历conditions数组
  data.conditions.forEach((condition) => {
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
