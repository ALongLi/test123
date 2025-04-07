import React from 'react'
import { Button, Upload } from 'antd'
import { downloadFileWithBlobUrl, downloadFileWithUrl } from '@/utils/file'
import { UploadOutlined } from '@ant-design/icons'
import { InfoView } from '@/components/Confirm'

import './index.less'
import './index.ctc.css'

/**
 * @description
 * @author ziqian.wang
 * @since 2021/9/28
 */
export const UploadFile = (props) => {
  let {
    defaultFileList = [],
    maxCount = 5,
    onUpload,
    onChange,
    onFileRemove,
    accept,
    msgList = [],
    disabled = false,
    showDownloadIcon = true,
    showRemoveIcon = true,
    showUploadButton = true,
    maxSize = 10 * 1024 * 1024,
    publishType = 0,
  } = props

  const beforeUploadFile = async (file, fileList) => {
    if (!file) {
      return false
    }
    if (maxSize && file.size > maxSize) {
      file.response = '文件大小超过限制！'
      file.status = 'error'
      InfoView('文件上传大小超过限制！', 'error')
      return false
    }
    if (file && file.size === 0) {
      InfoView('文件为空，请检查后再上传！')
    }
    file.blobUrl = window.URL.createObjectURL(file)
    file.status = 'done'
    if (onUpload) {
      onUpload(file, fileList)
    }
    return false
  }

  const onDownload = async (file) => {
    if (file.blobUrl) {
      downloadFileWithBlobUrl(file.blobUrl, file.name)
    } else if (file.downloadUrl) {
      downloadFileWithUrl(file.downloadUrl, file, publishType)
    }
  }

  const onRemove = async (file) => {
    if (file && file.blobUrl) {
      window.URL.revokeObjectURL(file.blobUr)
    }
    if (onFileRemove) {
      onFileRemove(file)
    }
    if (onUpload) {
      onUpload({}, [])
    }
  }

  const uploadProps = {
    beforeUpload: beforeUploadFile,
    onDownload: onDownload,
    onRemove: onRemove,
    withCredentials: true,
    maxCount,
    defaultFileList,
    onChange: onChange,
    accept,
    showUploadList: {
      showDownloadIcon,
      showRemoveIcon,
    },
  }

  return (
    <Upload {...uploadProps}>
      {showUploadButton && (
        <>
          <Button className="mb8" disabled={disabled} icon={<UploadOutlined />}>
            上传文件
          </Button>
          {msgList &&
            msgList.map((msg) => (
              <>
                <span className="ml10 fs14 fwn mb5">{msg}</span>
                <br />
              </>
            ))}
        </>
      )}
    </Upload>
  )
}

export default UploadFile
