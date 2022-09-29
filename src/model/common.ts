
import service from '@/services/request'
import {setPublish} from '@/store/stateSlice/publish'
interface EventPoint {
  key: string
  name: string
  code: string
  desc: string
}


export async function getCommonData() {
    let platForm =await service({url:'common/platForms', method: 'GET'})  
    platForm = formatBaseList(platForm).body
  
    let cartType =await service({url:'common/ruleCartType', method: 'GET'})  
    cartType = formatBaseList(cartType).body
  
    let ruleGroup =await service({url:'common/ruleGroups', method: 'GET'})
    ruleGroup = formatBaseList(ruleGroup).body
  
    let releaseTarStatus =await service({url:'common/ruleReleaseTarStatus', method: 'GET'})
    releaseTarStatus = formatBaseList(releaseTarStatus).body
  
    let historyType =await service({url:'common/historyType', method: 'GET'})
    historyType = formatBaseList(historyType).body
  
    const cartTypeMap = formatToObj(cartType)
    const releaseStatusMap = formatToObj(releaseTarStatus)
    const historyTypeMap = formatToObj(historyType)
    const ruleGroupMap = formatToObj(ruleGroup)
    return {
      platForm,
      cartType,
      ruleGroup,
      releaseTarStatus,
      historyType,
      MapObj: {
        cartTypeMap,
        releaseStatusMap,
        historyTypeMap,
        ruleGroupMap,
      },
    }
  

}
function formatBaseList(obj) {
  if (obj.code == '0' && obj.body && obj.body.length > 0) {
    obj.body.forEach((item) => {
      item.key = item.name
      item.value = item.name
    })
    return obj
  }
  return obj
}
export async function getEventPoint() {
  const map: any = {},
    list: Array<EventPoint> = []
  try {
    const eventPoints =await service({url:'configs/common/getEventPoints'})
      //(await cModelIns.fetch(getFetchUrl(env, 'configs/common/getEventPoints?a=1111'), {})) || {}
    if (eventPoints.code == '0') {
     const  [map,selectMap] = formatToEnum(eventPoints.body)
      eventPoints.body &&
        eventPoints.body.forEach((item: EventPoint) => {
          list.push({
            key: item.code,
            code: item.code,
            name: item.code,
            desc: `${item.code}-${item.name}`,
          })
        })
        return {
          map,
          list,
          selectMap
        }
    }
   
  } catch (e) {
    return {
      map: {},
      list: [],
      selectMap:{}
    }
  }
}

//接入点转成对像格式，传入数据示例:[{"code":"CP0001001","name":"支付适配"}])
export function formatToEnum(dataArr = []) {
  const map = {},selectMap={}
  if (dataArr.length < 1) {
    return [map,selectMap]
  }


  dataArr.forEach((item) => {
    map[item.code] = item.name
    selectMap[item.code] = item.code + "-"+item.name

  })
  return [map,selectMap]
}

export function formatToObj(dataArr = []) {
  const map = {}
  if (dataArr.length < 1) {
    return map
  }
  dataArr.forEach((item) => {
    map[item.name] = item.desc
  })
  return map
}
interface RuleGroup {
  approvers: string
  container: string
  desc: string
  label: string
  name: string
}

//按权限过滤所属团队
export function filterRuleGroup(
  ruleGroup: Array<RuleGroup>,
  bizRuleR: Array<string>
): Array<RuleGroup> {
  if (ruleGroup.length < 1 || bizRuleR.length < 1) {
    return []
  }
  //bizRuleR=['CREDIT','IOUS','DCARD','MODEL','CASH','ACCT','BASE']
  const ruleR = bizRuleR.join(',')
  const newRuleGroup = ruleGroup.filter((item, index) => {
    if (ruleR.indexOf(item.name) > -1) {
      return true
    }
    return false
  })
  return newRuleGroup
}

export const platforms = [
  {
    key: 'CTRIP',
    desc: '携程',
  },
  {
    key: 'QUNAR',
    desc: '去哪儿',
  },
]
