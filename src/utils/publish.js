/*
 发布单相关的工具方法
*/
import { getConfigInfosec } from '@/config/website'
import { getEnv, isTeant } from '@/utils'
//发布单状态变更时，需要传入事件ID，朝君说她用有
export const getReleaseOrderEvent = (status) => {
  let publishEvent = ''
  switch (status) {
    case 'OFFLINE_SUCCESS':
      publishEvent = 'CLICK_OFFLINE_VERIFICATION_COMPELETED' //离线验证完成
      break
    case 'OFFLINE_FAIL':
      publishEvent = 'ClICK_OFFLINE_VERIFICATION_TO_FAIL' //离线验证终止
      break
    case 'START_BYPASS':
      publishEvent = 'START_BYPASS_VERIFICATION' //开始旁路验证
      break
    case 'VERIFIED':
      publishEvent = 'CLICK_BYPASS_VERIFICATION_TO_PASS' //旁路验证通过
      break
    case 'VERIFY_FAIL':
      publishEvent = 'CLICK_BYPASS_VERIFICATION_TO_FAIL' //旁路验证失败
      break
    case 'BYPASS_STOP':
      publishEvent = 'BYPASS_VERIFICATION_STOP'
      break
    case 'CANCELED':
    case 'DISCARDED':
      publishEvent = 'STOP_RELEASE' //发布终止
      break
    case 'PENDING':
      publishEvent = 'BYPASS_SUBMIT_PUBLISH_APPLY' //旁路提交上线申请
      break
    case 'READY_TO_PUBLISH':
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
  } else if (ruleCartType === 'EXPERIMENT_CONFIG') {
    linkUrl = `${urlConfig.EXPERIMENT_CONFIG}?ruleNo=${ruleNo}&actionNo=${ruleNo}&ruleVersion=${ruleVersion}`
  } else if (ruleCartType === 'EVENT_ROUTE_CONFIG') {
    linkUrl = `${urlConfig.EVENT_ROUTE_CONFIG}?ruleNo=${ruleNo}&&action=${ruleNo}&ruleVersion=${ruleVersion}`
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
      'WIDE_TABLE',
      'MODEL',
      'RISK_CONTRACT',
      'SYSTEM_ATTRIBUTE',
      'COMPLEX_ATTRIBUTE',
      'STANDARD_ATTRIBUTE',
      'CONTRACT_ATTRIBUTES',
      'SCENE_CONTRACT',
      'NSE_MERGE_DATA',
      'PUSH_ACTION',
      'COMPLETION_RULE',
      'COMMON_PUSH_ACTION',
      'DECISION_CUT_FLOW',
      'POST_ROUTE',
      'BACKSTOP_RULE',
      'FEATURE_MAKEUP',
      'TRIP_FULL_LINK',
      'BIZ_SCENE_CONTRACT',
      'EVENT_SPLIT_CONFIG',
      'VALIDATOR',
      'RISK_LABEL',
      'RISK_LEVEL',
      'EVENT_POINT_CACHE_CONFIG',
      'CONTRACT_FLOW_SELECTOR',
    ].includes(ruleCartType)
  ) {
    linkUrl = `${urlConfig[ruleCartType]}?ruleNo=${ruleNo}&ruleVersion=${ruleVersion}`
  } else {
    linkUrl = `${urlConfig[ruleCartType]}/${ruleNo}/${ruleVersion}`
  }
  linkUrl = isLink ? `/${linkUrl}` : `${getConfigInfosec(env)}/${linkUrl}`
  return linkUrl
}

//是否从发布管理入口进入的， true：是，false:否
export function isPublishMenu() {
  return location.pathname.indexOf('publish') > -1
}

/*
  页面id获取该页面所需要的发布单状态
  发布管理
  1.待申请页需要的状态为： 待发布
  2.待审批列表：pending
  3.待复审列表：second_pending
  3.待上线:PASSED
  4.发布记录列表：待发布、已取消、待审核、待复审、已拒绝、已作废、已审核、已发布、生产验证完成
  5.发布记录列表(策略维度)：待发布、已取消、待审核、待复审、已拒绝、已作废、已审核、已发布、生产验证完成

 releaseHis:发布单-发布历史
 bypassTask：旁路验证-旁路验证任务
 bypassList:旁路验证-旁路验证记录
*/
export function getStatusByPage(type, allStatus) {
  if (['bypassList'].includes(type)) {
    //旁路验证记录入口进入的，返回全部的状态
    if (isTeant) {
      const respon = allStatus.filter((item) => {
        return item.name !== 'OFFLINE_VERIFYING' && item.name !== 'OFFLINE_VERIFIED'
      })
      return respon
    }
    return allStatus
  }

  let flag = []
  switch (type) {
    case 'releaseHis':
      flag = [
        'READY_TO_PUBLISH',
        'CANCELED',
        'PENDING',
        'SECOND_PENDING',
        'REJECTED',
        'DISCARDED',
        'PASSED',
        'PUBLISHED',
        'CHECK_PASSED',
      ]
      break
    case 'bypassTask':
      flag = ['VERIFYING', 'VERIFIED', 'OFFLINE_VERIFYING', 'OFFLINE_VERIFIED']
      break
  }
  if (isTeant) {
    flag = flag.filter((item) => item !== 'OFFLINE_VERIFYING' && item !== 'OFFLINE_VERIFIED')
  }
  const respon = allStatus.filter((item) => {
    return flag.includes(item.name)
  })
  return respon
}
//根据状态跳不同链接
export function gotoPublishUrl(status, releaseOrderNo) {
  let url = ''
  if (['VERIFYING', 'VERIFIED', 'VERIFY_CANCEL'].includes(status)) {
    //旁路验证任务
    url = `/bypass/task?releaseOrderNo=${releaseOrderNo}`
  } else if (['READY_TO_PUBLISH'].includes(status)) {
    //待上线
    url = `/publish/toOnline?releaseOrderNo=${releaseOrderNo}`
  } else if (['PENDING', 'SECOND_PENDING'].includes(status)) {
    //待审核
    url = `/publish/approve?releaseOrderNo=${releaseOrderNo}`
  } else if (['PASSED'].includes(status)) {
    //待发布
    url = `/publish/release?releaseOrderNo=${releaseOrderNo}`
  } else {
    //其它状态都发布历史
    url = `/publish/releaseHis?releaseOrderNo=${releaseOrderNo}`
  }
  return url
}

//判断发布单是否是新的，新发布单：ROXXX,老发布单RTXXX
export function releaseNoIsNew(releaseNo) {
  if (/RT\d+/.test(releaseNo)) {
    return false
  }
  return true
}