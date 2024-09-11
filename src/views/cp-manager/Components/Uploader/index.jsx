/*
 * @Author: zhenwangYang
 * @Date: 2023-4-17
 * @LastEditTime: 2023-4-17
 * @LastEditors: zhenwangYang
 * @Description: 导入在线契约-上传组件
 */
import React from 'react'
import { Upload, message, Button, Modal } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import { getCookie } from '@ctrip/nfes-util'
import { getNSEFetchUrl } from '@/config'
import { getEnv, getAuthDomainKey } from '@/utils'
import { UploadOutlined } from '@ant-design/icons'
import { importDetails } from '@/services/cp-manager/contract-business'
function Uploader(props) {
  const {
    url,
    params = { epNo: '' },
    defaultFileList = [],
    reload,
    setImportVisible,
    disabled = false,
  } = props
  const env = getEnv()
  const serviceUrl = getNSEFetchUrl(url)
  const authDomainKey = getAuthDomainKey() //取风险域的key名
  const workDomain = JSON.parse(decodeURIComponent(getCookie(authDomainKey))).code
  const handleDown = async (id) => {
    if (id) {
      importDetails({
        fileId: id,
      })
    }
  }
  const uploadProps = {
    name: 'batchFile',
    action: serviceUrl,
    headers: {
      'user-work-domain': workDomain,
      ...window.tenantAndDomain,
    },
    withCredentials: true,
    beforeUpload: (file) => {
      let pattern = /^.*\.(?:xls|xlsx)$/i
      let fileType = pattern.test(file.name)
      const isLt20M = file.size / 1024 / 1024 < 20
      if (!fileType) {
        message.error(`${file.name} 不是excel文件`)
        return false
      }
      if (!isLt20M) {
        Modal.error({
          title: '超过20M限制,不允许上传~',
        })
        return false
      }
      return fileType && isLt20M ? true : Upload.LIST_IGNORE
    },
    onChange(info) {
      if (info.file.status === 'done') {
        const res = info.file.response
        let errorCon = res?.body?.hasError ? (
          <p>
            失败明细:
            <Button
              type="primary"
              style={{
                marginLeft: '5px',
              }}
              icon={<DownloadOutlined />}
              onClick={() => {
                handleDown(res?.body?.fileId)
              }}>
              下载
            </Button>
          </p>
        ) : null
        if (res.code === '0' && res.success) {
          Modal.success({
            title: res.message,
            content: (
              <div>
                <p>{`总行数:${res?.body?.totalCnt},成功数量:${res?.body?.successCnt}`}</p>
                {errorCon}
              </div>
            ),
          })
        } else {
          Modal.warning({
            title: res.message,
            // content: (
            //   <div>
            //     <p>{`总行数${res?.body?.totalCnt},成功数量${res?.body?.successCnt}`}</p>
            //     {errorCon}
            //   </div>
            // ),
          })
        }
        setImportVisible(false)
        reload()
      } else if (info.file.status === 'error') {
        message.error(`文件上传失败`)
      }
    },
    showUploadList: false,
    defaultFileList,
    data: params,
    disabled,
  }
  return (
    <>
      <Upload {...uploadProps}>
        <Button icon={<UploadOutlined />} type="primary">
          上传
        </Button>
      </Upload>
    </>
  )
}
export default Uploader
