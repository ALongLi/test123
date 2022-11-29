/**
 * 名单库相关接口
 */
import { getRequest,get } from '@/config/request'

//获取名单库枚举接口
export async function getBWEnum(param) {
  const body = await getRequest('bw/getBWEnum')
  let businsee = [],
    riskLabel = [],
    riskScene = []
  //枚举类型（0业务线，1风险场景，2风险标签）
  for (let key in body['0']) {
    businsee.push({ key: `business_${key}`, value:parseInt(key), desc: body['0'][key] })
  }
  for (let key in body['1']) {
    riskScene.push({ key: `riskscene_${key}`, value: parseInt(key), desc: body['1'][key] })
  }
  for (let key in body['2']) {
    riskLabel.push({ key: `risklabel_${key}`, value: parseInt(key), desc: body['2'][key] })
  }
  return {
    body: body || {},
    businsee,
    riskScene,
    riskLabel,
  }
}
export async function getHisById(param) {
  return get({
    url: 'bw/his',
    param,
  })
}