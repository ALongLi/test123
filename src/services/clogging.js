import { get, post } from './request'

// 删除风险域分类
export function sendClogging({type,title,message,addInfo={}}) {
    return post({
      url: 'clogging/clog',
      data:{
        type,
        title,
        message,
        addInfo:Object.assign({},addInfo,{appid:"100040417"})
      }
    })
  }