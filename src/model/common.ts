import service, { get } from '@/services/request'
import { urlTypeEnum } from '@/utils'
import * as clogging from '@/utils/clogging'
import { PageNameEnum } from '@/config/pageName'

interface EventPoint {
  key: string
  name: string
  code: string
  desc: string
}

async function getEnumOld() {
  const urlType = urlTypeEnum.OLD
  let platForm = await get({ url: 'configs/common/getPlatform', urlType })
  platForm = formatBaseList(platForm).body

  let cartType = (await get({ url: 'configs/common/getRuleCartType', urlType })) || {}
  cartType = formatBaseList(cartType).body

  let ruleGroup = (await get({ url: 'configs/common/getRuleGroup', urlType })) || {}
  ruleGroup = formatBaseList(ruleGroup).body

  let releaseTarStatus =
    (await get({ url: 'configs/common/getRuleReleaseTarStatus', urlType })) || {}
  releaseTarStatus = formatBaseList(releaseTarStatus).body

  let historyType = (await get({ url: 'configs/common/getHistoryType', urlType })) || {}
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

async function getEnumNSE() {
  let platForm = await get({ url: 'common/platForms' })
  platForm = formatBaseList(platForm).body

  let cartType = await service({ url: 'common/ruleCartType' })
  cartType = formatBaseList(cartType).body

  let ruleGroup = await service({ url: 'common/ruleGroups' })
  ruleGroup = formatBaseList(ruleGroup).body

  let releaseTarStatus = await service({ url: 'common/ruleReleaseTarStatus' })
  releaseTarStatus = formatBaseList(releaseTarStatus).body

  let historyType = await service({ url: 'common/historyType' })
  historyType = formatBaseList(historyType).body

  const cartTypeMap = formatToObj(cartType)
  debugger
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

export async function getCommonData(publishType) {
  let commEnum = {}
  if (publishType == '0') {
    commEnum = await getEnumNSE()
  } else {
    commEnum = await getEnumOld()
  }
  return commEnum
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
    const eventPoints = await service({ url: 'common/getEventPoints' })
    //(await cModelIns.fetch(getFetchUrl(env, 'common/getEventPoints?a=1111'), {})) || {}
    if (eventPoints.code == '0') {
      const [map, selectMap] = formatToEnum(eventPoints.body)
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
        selectMap,
      }
    }
  } catch (e) {
    clogging.custom({
      type: 'error',
      title: '获取eventpoint错误',
      message: e.message,
    })
    return {
      map: {},
      list: [],
      selectMap: {},
    }
  }
}

//接入点转成对像格式，传入数据示例:[{"code":"CP0001001","name":"支付适配"}])
export function formatToEnum(dataArr = []) {
  const map = {},
    selectMap = {}
  if (dataArr.length < 1) {
    return [map, selectMap]
  }

  dataArr.forEach((item) => {
    map[item.code] = item.name
    selectMap[item.code] = item.code + '-' + item.name
  })
  return [map, selectMap]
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
