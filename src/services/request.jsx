import axios from 'axios'
import { message, notification, Spin } from 'antd'
import ReactDOM from 'react-dom/client'

import { getFetchUrl, isOldEngine } from '@/config/serviceUrl'
import { getEnv, getAuthDomainKey } from '@/utils'
import { getCookie } from '@ctrip/nfes-util'
const authDomainKey = getAuthDomainKey() //取风险域的key名

//创建一个axios示例
// FormData 使用 ,json格式不用引入
// import qs from "qs";
// 用户请求设置的方法
const service = axios.create({
  timeout: 1000 * 60 * 60,
  withCredentials: true,
  secure: false,
})
let requestCount = 0
// 显示loading
function showLoading() {
  var dom = document.createElement('div')
  dom.setAttribute('id', 'loading')
  document.body.appendChild(dom)
  ReactDOM.createRoot(dom).render(<Spin tip="加载中..." size="large" />)
}

// 隐藏loading
function hideLoading() {
  document.body.removeChild(document.getElementById('loading'))
}

// 设置拦截器
service.interceptors.request.use(
  (config) => {
    const { method, url, data, param, params, loading = false } = config
    if (loading) showLoading()
    const env = getEnv()
    if (method === 'post') {
      // 兼容老写法
      config.data = Object.assign(data || {}, param)
    } else if (method === 'get') {
      config.params = Object.assign(params || {}, param)
    }
    // 先写全路径测试 sso
    if (url.startsWith('http')) {
      return config
    }
    if (!isOldEngine(url)) {
      //新引擎接口，还要加上user-work-domain
      const authDomain = getCookie(authDomainKey)
      const workDomain = authDomain && JSON.parse(decodeURIComponent(authDomain)).code
      config.headers['user-work-domain'] = workDomain
    }
    config.url = `${getFetchUrl(env, url)}`
    return config
  },
  (err) => Promise.reject(err)
)

// 设置响应拦截器
service.interceptors.response.use(
  (res) => {
    const {
      data,
      config: { showMsg = false, loading = false },
    } = res
    console.log(data, res)
    if (loading) hideLoading()
    const { returncode, redirectUrl, message: msg = '' } = data
    if (returncode == '-100') {
      location.href = redirectUrl
    }
    let codes = ['0', 'success', '1', 0]
    if (!codes.includes(data.code) && showMsg) {
      if (showMsg === 'notification') {
        //弹出提示框
        notification['error']({
          message: '操作失败!!!',
          description: msg,
          duration: 5,
          key: 'error',
        })
      } else {
        message.error({
          content: msg || '接口异常!!!',
          duration: 5,
        })
      }
    }

    // if (data.code != 0) {
    //   message.error(data.message)
    // }
    return Promise.resolve(data)
  },
  (err) => {
    const {
      config: { loading = false },
    } = err
    if (loading) hideLoading()

    console.log(err?.response)
    switch (err?.response?.status) {
      case 401:
        message.error('登录超时，请重新登录')
        sessionStorage.clear()
        location.href = '/login'
        break
      case 404:
        message.error(err.message)

        break
      case 500:
        message.error(err.message)
        break
      case 502:
        message.error(err.message)
    }
    return Promise.reject(err)
  }
)

export const get = (opts) => {
  const defaultOptions = {
    method: 'GET',
    url: '',
    data: {},
    params: {},
  }
  const options = Object.assign({}, defaultOptions, opts)
  return service(options)
}

export const post = (opts) => {
  const defaultOptions = {
    method: 'POST',
    url: '',
    data: {},
    params: {},
  }
  const options = Object.assign({}, defaultOptions, opts)
  return service(options)
}
export const requestNSE = (opts) => {
  const defaultOptions = {
    method: 'POST',
    url: '',
    data: {},
    params: {},
  }
  const options = Object.assign({}, defaultOptions, opts)
  return service(options)
}

export const requestNSEBlob = (opts) => {
  const defaultOptions = {
    method: 'POST',
    url: '',
    data: {},
    params: {},
  }
  const options = Object.assign({}, defaultOptions, opts)
  return service(options)
}

export const getRequest = async (url) => {
  let res = await service({ url, method: 'GET' })
  if (res.code === '0') {
    return res.body === undefined || res.body === '' ? true : res.body
  } else if (res.message) {
    message(res.message, res.code)
  }
}

export const postRequest = async (url, param) => {
  let res = await service({ url, param })
  if (res.code === '0') {
    return res.body === undefined || res.body === '' ? true : res.body
  } else if (res.message) {
    message(res.message, res.code)
  }
}

export default service
