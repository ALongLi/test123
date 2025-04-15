import React, { useState } from 'react'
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
export const UploadBatch = (props) => {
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

  // 新增状态以管理文件列表
  const [fileList, setFileList] = useState(defaultFileList);

  const beforeUploadFile = async (file, fileListFromAntd) => {
    // 新增：判断文件数量是否超过限制
    if (fileList.length >= maxCount) {
      InfoView('上传文件数量超过限制！最多支持上传5个文件', 'error')
      return false
    }
    // 新增：判断总文件大小是否超过限制
    const totalSize = fileList.reduce((acc, curr) => acc + curr.size, 0)
    if (totalSize + file.size > maxSize) {
      InfoView('上传文件总大小超过限制！最大可上传10M。', 'error')
      return false
    }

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
    // 手动将文件添加至文件列表，并触发 onChange 回调
    setFileList(prev => {
      const newList = [...prev, file]
      onChange && onChange({ file, fileList: newList })
      return newList
    })
    console.log("fileList---",fileList)
    onUpload && onUpload(file, fileListFromAntd)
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
      window.URL.revokeObjectURL(file.blobUrl) // 修复 typo
    }
    setFileList(prev => prev.filter(item => item.uid !== file.uid))
    onFileRemove && onFileRemove(file)
    onUpload && onUpload({}, [])
  }

  const uploadProps = {
    beforeUpload: beforeUploadFile,
    onDownload: onDownload,
    onRemove: onRemove,
    withCredentials: true,
    maxCount,
    fileList, // 改为使用 fileList 状态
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

export default UploadBatch
