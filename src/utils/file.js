import { getEnv } from '@/utils'
import { getFetchUrl } from '@/config/serviceUrl'
import service, { requestNSE, requestNSEBlob } from '@/services/request'
//import Loading from '@ctrip/nfes-ui/lib/components/Loading'
import * as clogging from '@/utils/clogging'

const env = getEnv()

export const uploadFileWithUrl = async (url, file, opts) => {
  if (!file || !url) {
    return
  }
  //Loading.show({ content: '正在上传', isShowCancel: false, needMask: true })
  const params = new FormData()
  console.log("file文件上传---",file)
  params.append('file', file)
  let res

  console.log("params文件上传---",params)
  try {
    // res = await cModelIns.fetch(serviceUrl, {
    //   body: params,
    //   isForm: true,
    //   method: 'POST',
    //   headers: {
    //     'rsk-sso-token': token,
    //     'content-type': 'multipart/form-data',
    //   },
    // })
    const defaultOptions = {
      method: 'POST',
      headers: {
        'content-type': 'multipart/form-data',
      },
      data: params,
      url,
    }
    console.log("defaultOptions文件上传---",defaultOptions)
    const options = Object.assign({}, defaultOptions, opts)
    console.log("options文件上传---",options)
    res = await service(options)
  } catch (e) {
    clogging.custom({
      type: "error",
      title: "工具file.uploadFileWithUrl出错",
      message: e.message
    })

    return ''
  } finally {
    //Loading.hide()
  }
  if (res?.returncode == -100) {
    location.href = res.redirectUrl
  }
  if (res.code === '0') {
    return res.body
  }
}


// 批量文件上传
export const batchUploadFile = async (url, fileList, opts) => {
  console.log("file批量上传---",fileList)
  if (!fileList || !url) {
    return
  }
  //Loading.show({ content: '正在上传', isShowCancel: false, needMask: true })
  const params = new FormData()
  fileList?.map(file => {
    params.append('files', file)
  })
  // params.append('files', fileList)
  let res
  try {
   
    const defaultOptions = {
      method: 'POST',
      headers: {
        'content-type': 'multipart/form-data',
      },
      data: params,
      url,
    }
    const options = Object.assign({}, defaultOptions, opts)
    res = await service(options)
  } catch (e) {
    clogging.custom({
      type: "error",
      title: "工具file.batchUploadFile出错",
      message: e.message
    })
    return ''
  } finally {
    //Loading.hide()
  }
  if (res?.returncode == -100) {
    location.href = res.redirectUrl
  }
  if (res.code === '0') {
    return res.body
  }
}




export const uploadNSEFileWithUrl = async (param) => {
  if (param?.param) {
    const formData = new FormData()
    for (let key in param.param) {
      formData.append(key, param.param[key])
    }
    param.param = formData
  }
  return requestNSE({ ...param, contentType: 'multipart/form-data', isForm: true })
}

export const downloadNSEFFileWithUrl = async (url, file) => {
  if (!url) {
    return
  }
  return requestNSEBlob(
    {
      url,
      showMsg: true,
    },
    file?.fileName
  )
}

export const downloadFileWithUrl = async (url, file, publishType) => {
  if (!url) {
    return
  }
  // var xhr = new XMLHttpRequest()
  // xhr.open('POST', url, true)
  // xhr.responseType = 'blob'
  // xhr.withCredentials = true
  // xhr.onload = function () {
  //   if (this.status === 200) {
  //     var blob = this.response
  //     downloadFileWithBlob(blob, file.name)
  //   }
  // }
  // xhr.send()
  // urlType: urlTypeEnum.OLD,
  const params = {
    url,
    showMsg: true,
  }
  if (publishType != 0) {
    params.urlType = 'old'
  }
  return requestNSEBlob(params, file?.fileName)
}

export const downloadFileWithBlob = (blob, filename) => {
  if (typeof window.navigator.msSaveBlob !== 'undefined') {
    // hack old IE
    window.navigator.msSaveBlob(blob, filename)
  } else {
    const blobUrL = window.URL.createObjectURL(blob)
    downloadFileWithBlobUrl(blobUrL, filename)
  }
}

export const downloadFileWithBlobUrl = async (blobUrl, filename = 'file') => {
  if (!blobUrl) {
    return
  }
  const eleLink = document.createElement('a')
  eleLink.style.display = 'none'
  eleLink.href = blobUrl
  // eslint-disable-next-line no-irregular-whitespace
  eleLink.setAttribute('download', filename) // hack HTML5 download attribute

  if (typeof eleLink.download === 'undefined') {
    eleLink.setAttribute('target', '_blank')
  }
  document.body.appendChild(eleLink)
  eleLink.click()
  document.body.removeChild(eleLink)
}


