import axios from 'axios'
import { message } from 'antd'
import { getFetchUrl } from '@/config/serviceUrl'
import { getEnv } from '@/utils'

//创建一个axios示例
// FormData 使用 ,json格式不用引入
// import qs from "qs";
// 用户请求设置的方法
const service = axios.create({
  timeout: 1000 * 60 * 60,
  withCredentials: true,
  secure: false,
})

// 设置拦截器
service.interceptors.request.use(
  (config) => {
    const { method } = config
    if (method === 'post') {
      // 兼容老写法
      config.data = Object.assign(config.data, config.param)
    } else if (method === 'get') {
      config.data = Object.assign(config.params, config.param)
    }
    const env = getEnv()
    config.url = `${getFetchUrl(env, config.url)}`
    config.headers.Authorization = 'Bearer ' + localStorage.getItem('token')
    return config
  },
  (err) => Promise.reject(err)
)

// 设置响应拦截器
service.interceptors.response.use(
  (res) => {
    const { data } = res
    console.log(data)
    const { returncode, redirectUrl } = data
    if (returncode == '-100') {
      location.href = redirectUrl
    }
    if (data.code != 0) {
      message.error(data.message)
    }
    return Promise.resolve(data)
  },
  (err) => {
    switch (err.response.status) {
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
