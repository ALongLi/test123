
import {requestNSE as request} from '@/config/request'


export async function sceneMonitor(param) {
  let res = await request({
    url: 'monitor/sceneMonitor',
    method: 'GET',
    param,
  })
  return res
}


  export async function dataSample(param) {
    let res = await request({
      url: 'monitor/dataSample',
      method: 'POST',
      param,
    })
    return res
  }

  export async function scenesVersions(param) {
    let res = await request({
      url: 'monitor/scenesVersions',
      method: 'GET',
      param,
    })
    return res
  }