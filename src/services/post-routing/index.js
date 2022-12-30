/**
 * 后置路由相关相关接口
 */
 import { requestNSE as request, post } from '@/config/request'

 //  更新/创建
 export function createOrUpdate(param) {
   return post({
     url: 'distribution/createOrUpdate',
     param,
     showMsg: 'notification',
   })
 }
 //删除
 export function deleteById(param) {
   return post({
     url: `distribution/delete/${param?.id}`,
     param,
     showMsg: 'notification',
   })
 }
 // 详情
 export function getDetail(param) {
   return post({
     url: `distribution/find/${param?.id}`,
     param,
     showMsg: 'notification',
   })
 }
 //  列表
 export function getList(param) {
   return post({
     url: 'distribution/list',
     param,
     showMsg: 'notification',
   })
 }
