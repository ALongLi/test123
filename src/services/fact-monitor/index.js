/**
 * 自定义决策相关接口
 */
 import { get, post,requestNSE } from '@/config/request'

 //  获取表格列表
 export function getPageList(param) {
   return post({
     url: 'eventquery/getList',
     param,
   })
 }

 //  获取
 export function getAlertLogList(param) {
  return post({
    url: 'biz-monitor/alertLog/list',
    param,
  })
}


 //  获取
 export function getDashboardList(param) {
  return post({
    url: 'biz-monitor/dashboard/list',
    param,
  })
}


 //  获取
 export function getAllBizMonitorEnums(param) {
  return post({
    url: 'biz-monitor/getAllBizMonitorEnums',
    param,
  })
}



 //  获取表格列表
 export function create(epNo) {
   return post({
     url: `eventquery/getCriteriaByEventPoint?eventPoint=${epNo}`,
     param:{}
   })
 }






 // 查看
 export function edit(eventId ) {
   return post({
     url: `eventquery/getDetail?eventId=${eventId }`,
     param:{},
   })
 }
