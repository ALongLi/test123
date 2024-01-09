
 import { get, post,requestNSE } from '@/config/request'



 //  获取
 export function getAlertLogList(param) {
  return post({
    url: 'monitor/biz-monitor/alertLog/list',
    param,
  })
}


 //  获取
 export function getDashboardList(param) {
  return post({
    url: 'monitor/biz-monitor/dashboard/list',
    param,
  })
}


 //  获取
 export function getAllBizMonitorEnums(param) {
  return post({
    url: 'monitor/biz-monitor/getAllBizMonitorEnums',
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
