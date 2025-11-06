import { getFetchUrl } from '@/config/serviceUrl'
import { excelDownload, getAuthDomainKey, getEnv, urlTypeEnum } from '@/utils'
import { getCookie } from '@ctrip/nfes-util'
import { message, Modal, notification, Spin } from 'antd'
import { getEnvMap } from '@/utils/env'
import axios from 'axios'
import ReactDOM from 'react-dom/client'
const authDomainKey = getAuthDomainKey() //取风险域的key名
import * as clogging from '@/utils/clogging'

//创建一个axios示例
// FormData 使用 ,json格式不用引入
// import qs from "qs";
// 用户请求设置的方法
const service = axios.create({
  timeout: 1000 * 60 * 60,
  withCredentials: true,
  secure: false,
})
// 显示loading
function showLoading() {
  let dom = document.createElement('div')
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
    const {
      method,
      url,
      urlType = '',
      data,
      param,
      params,
      loading = false,
      customHead = {},
      syncFatNo = '',
      platform = 'nseconfig',
    } = config
    //urlType:有部分接口部署在这个域名上,http://configs.background.fat1305.qa.nt.ctripcorp.com，这个域名上的接口不需要加风险域
    //传值urlType：old即调老接口，不传都走nse的接口
    if (loading) showLoading()
    const originUrl = config.url
    const env = getEnv()
    if (method === 'post') {
      // 兼容老写法,不能直接用assign,param如果是一个数组，直接被序列化成了对像
      //config.data = Object.assign(data || {}, param)
      //const tempdata=(data && Object.keys(data).length>0)?data:param
      let tempdata = {}
      if (data && data instanceof Array) {
        tempdata = data
      } else if (param && param instanceof Array) {
        tempdata = param
      } else {
        tempdata = Object.assign(data || {}, param)
      }
      config.data = tempdata
    } else if (method === 'get') {
      config.params = Object.assign(params || {}, param)
    }

    // if (originUrl?.startsWith('slef')) {
    //   config.url = originUrl.replace('slef', getSLAppUrl())
    //   return config
    // }

    if (urlType != urlTypeEnum.OLD) {
      //新引擎接口，还要加上user-work-domain
      const authDomain = getCookie(authDomainKey)
      const workDomain = authDomain && JSON.parse(decodeURIComponent(authDomain)).code
      //config.headers['user-work-domain'] = workDomain
      if (Object.keys(customHead).length > 0) {
        config.headers = {
          ...config.headers,
          //取租户列表、生成租户token、取风险域列表、生成风险域token，这几个接口请求头不一定有，进入具体业务才会有这些值
          ...customHead,
        }
      } else {
        if (window.tenantAndDomain) {
          const { rsk_tenant_token, rsk_tenant_id, rsk_domain_token, rsk_domain_id } =
            window.tenantAndDomain

          config.headers = {
            ...config.headers,
            //业务接口请求头统一加四个参数
            rsk_tenant_token,
            rsk_tenant_id,
            rsk_domain_token,
            rsk_domain_id,
          }
        }
      }
 if (platform === 'lark') {
        // Lark平台专用域名
        const { env, fatEnv } = getEnvMap()
        const larkDomain = {
          dev: `http://nse.lark.platform.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
          pro: 'http://nse.lark.platform.risk.ctripcorp.com',
          fat: `http://nse.lark.platform.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
          [env]: `http://nse.lark.platform.${fatEnv || 'fat78'}.qa.nt.ctripcorp.com`,
          uat: 'http://nse.lark.platform.uat.ctripcorp.com',
        }
        config.url = `${larkDomain[env]}/${config.url}`
      } else {
        // 默认使用原有逻辑
        config.url = getFetchUrl(url, urlType, syncFatNo)
      }
      // if (originUrl?.includes('access-manage')) {
      //   //   config.headers['rsk_tenant_token'] = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ0ZW5hbnRJZCI6InJza19iaW5iaW55dSIsInVzZXJJZCI6ImJpbmJpbnl1IiwidGltZXN0YW1wIjoxNzI0NzM4NjcyNzA5fQ.Lf_pei_g1Jf0eF2ujoMJ33sg5C3GgOE4evwrvf_y1V4'
      //   //  config.headers['rsk_tenant_id'] = 'finance'
      //   config.headers['rsk_tenant_token'] =
      //     'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ0ZW5hbnRJZCI6ImZpbmFuY2UiLCJ1c2VySWQiOiJiaW5iaW55dSIsInRpbWVzdGFtcCI6MTcyNTAwODY1OTcyNn0.a_eopcw4H5IqlFXrPdu07kbM9i2YEf6OONmQIpwtCz8'
      //   config.headers['rsk_tenant_id'] = 'finance'
      // }
    } else {
      // config.url = getFetchUrlOld(env, url)
      config.url = getFetchUrl(url, urlType, syncFatNo)
    }

    return config
  },
  (err) => Promise.reject(err)
)

// 设置响应拦截器
service.interceptors.response.use(
  (res) => {
    const {
      data,
      config: { showMsg = false, loading = false, responseType },
    } = res
    let codes = ['0', 'success', 0, '1']
    if (responseType === 'blob') {
      // excel下载
      const contentDisposition = res.headers['content-disposition']
      if (contentDisposition) {
        let filename = contentDisposition.split(';')[1].split('=')[1].replace(/"/g, '')
        filename = decodeURIComponent(filename)
        excelDownload(data, filename)
        return Promise.resolve(data)
      } else {
        const fileReader = new FileReader()
        fileReader.readAsText(new Blob([data], { type: 'application/octet-stream' }), 'utf-8')
        fileReader.onload = () => {
          const result = JSON.parse(fileReader.result)
          message.error({
            content: result?.message || '接口异常!!!',
            duration: 5,
          })
        }

        return Promise.resolve(data)
      }
    }
    if (loading) hideLoading()
    const { returncode, redirectUrl, message: msg = '' } = data
    if (returncode == '-100') {
      location.href = redirectUrl
    }
    // code  1 特殊逻辑，部分成功 waring
    if (data.code == 1202) {
      // 风险域不匹配
      notification['error']({
        message: '操作失败!!!',
        description: '风险域不匹配,请重新选择风险域',
        duration: 5,
        key: 'error',
      })
    } else {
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
    }

    return Promise.resolve(data)
  },
  (err) => {
    if (axios.isCancel(err)) {
      // 请求取消
      return Promise.reject({ isCanceled: true })
    }
    const { loading = false } = err.config || {}
    if (loading) hideLoading()

    console.log(err?.response)
    switch (err?.response?.status) {
      case 401:
        location.href = '/login'
        break
      case 403:
        notification['error']({
          message: '操作失败!!!',
          description: '未授权，请联系管理员',
          duration: 5,
          key: 'error',
        })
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
  console.log('options---', options)
  return service(options)
}

export const requestNSEBlob = (opts) => {
  const defaultOptions = {
    method: 'POST',
    url: '',
    data: {},
    params: {},
    responseType: 'blob',
  }
  const options = Object.assign({}, defaultOptions, opts)
  return service(options)
}

export const getRequest = async (url, urlType) => {
  let res = await service({ url, method: 'GET', urlType })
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
// v1.11.2 针对所有模块的版本编辑，添加预检逻辑
export const draftPreCheck = (historyType, ruleNo) => {
  return new Promise((resolve, reject) => {
    const options = {
      method: 'GET',
      url: 'history/canDirectSave',
      params: { historyType, ruleNo },
    }
    service(options)
      .then((response) => {
        const canDirectSave = response.body
        if (canDirectSave) {
          resolve(true)
        } else {
          // 不能直接保存，需要用户确认
          Modal.confirm({
            title: '确认替换草稿',
            content: '当前存在草稿状态数据，编辑后将会替换原草稿！确认后进行编辑',
            onOk: () => {
              resolve(true)
            },
            onCancel: () => {
              resolve(false)
            },
          })
        }
      })
      .catch((error) => {
        clogging.custom({
          type: 'error',
          title: `预检失败: ${error.message}`,
          message: error.message,
        })
        reject(new Error(`预检失败: ${error.message}`))
      })
  })
}

export default service
