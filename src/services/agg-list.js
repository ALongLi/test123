/**
 * 事件聚合查询相关接口
 */
 import { get, post } from './request'
 
 //  获取表格列表
 export function getPageList(data) {
   return post({
     url: 'eventquery/getList',
     data,
   })
 }
 //  获取表格列表
 export function getQuery(epNo) {
   return post({
     url: `eventquery/getCriteriaByEventPoint?eventPoint=${epNo}`,
     data: {},
     params: {
       newConfig: true,
     },
     showbody: false,
   })
 }
 

 