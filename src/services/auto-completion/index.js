import { requestNSE as request } from '@/config/request'

export async function getCodeCompletion(param) {
  return request({
    url: 'http://127.0.0.1:4523/m1/7432846-7166456-default/ai/codeCompletion',
    method: 'POST',
    param,
    showMsg: false,
  })
}
