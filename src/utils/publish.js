/*
 发布单相关的工具方法
*/
import { getConfigInfosec } from '@/config/serviceUrl'
import { getEnv } from '@/utils'
//发布单状态变更时，需要传入事件ID，朝君说她用有
export const getReleaseOrderEvent = (status) => {
  let publishEvent = ''
  switch (status) {
    case 'VERIFIED':
      publishEvent = 'CLICK_BYPASS_VERIFICATION_TO_PASS' //旁路验证通过
      break
    case 'VERIFY_FAIL':
      publishEvent = 'CLICK_BYPASS_VERIFICATION_TO_FAIL' //旁路验证失败
      break
    case 'CANCELED':
    case 'DISCARDED':
      publishEvent = 'STOP_RELEASE' //发布终止
      break
    case 'PENDING':
      publishEvent = 'APPLY_FOR_ONLINE' //申请上线
      break
    case 'FIRST_PASSED':
      publishEvent = 'FIRST_PASSED'
      break
    case 'PASSED':
      publishEvent = 'PASSED' //审核通过
      break
    case 'REJECTED':
      publishEvent = 'REJECTED' //审核拒绝
      break
    case 'CHECK_PASSED':
      publishEvent = 'CHECK_PASSED_ONLINE' //验收通过
      break
    case 'PUBLISH':
      publishEvent = 'PUBLISH'
      break
  }
  return publishEvent
}

/*
  urlconfig:qconfig中配置的查看链接
  record:当前记录
  isLink:true|false， true:在当前站点跳转，false:跳到老556站点查看
  ruleCartType:购物车类型
*/
export const getPublishUrl = (urlConfig, record, isLink) => {
  const env = getEnv()
  const { ruleNo, ruleVersion, epNos, ruleCartType } = record

  let linkUrl = ''
  if (ruleCartType == 'VARIABLE') {
    linkUrl = `${urlConfig[ruleCartType]}/${epNos[0]}/${ruleNo}/${ruleVersion}`
  } else if (ruleCartType === 'D_FLOW') {
    linkUrl = `${urlConfig[ruleCartType]}/${record.ruleNo}`
  } else if (ruleCartType === 'VAR_SUPPLY_RULE') {
    if (record.type === 'METER') {
      linkUrl = `/variable/variable-supply-rule/detail?ruleNo=${ruleNo}&&ruleVersion=${ruleVersion}&&action=view`
    } else {
      linkUrl = `${getConfigInfosec(env)}/${urlConfig[ruleCartType]}/${ruleNo}/${ruleVersion}`
    }
    return linkUrl
  } else if (
    [
      'FUNCTION',
      'DATA_VIEW',
      'FEATURE',
      'CUSTOM_DECISION',
      'FAST_RULE',
      'DEEP_RULE',
      'DEEP_RULE_SET',
      'DECISION_FLOW',
      'COUNTER_FLOW_DATA',
      'FLOW_SELECTOR',
      'MASTER_DECISION_FLOW',
      'IDENTIFICATION_TREE',
      'DECISION_TREE',
      'DECISION_TABLE',
      'MODEL'
    ].includes(ruleCartType)
  ) {
    linkUrl = `${urlConfig[ruleCartType]}?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
  } else if (ruleCartType === 'SCENE_CONTRACT') {
    linkUrl = `cp-manager/cp-info/details?sceneCode=${ruleNo}&sceneContractVersion=${ruleVersion}&type=view`
  } else {
    linkUrl = `${urlConfig[ruleCartType]}/${ruleNo}/${ruleVersion}`
  }
  linkUrl = isLink ? `/${linkUrl}` : `${location.host}/${linkUrl}`
  return linkUrl
}

//是否从发布管理入口进入的， true：是，false:否
export function isPublishMenu() {
  return location.pathname.indexOf('publish') > -1
 }

