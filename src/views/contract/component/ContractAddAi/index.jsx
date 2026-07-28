import React, { useState } from 'react'
import { Modal, Input, Space, Button, Select, Upload, message, Form } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { generateContractData } from '@/services/business-contract/bizScene'
import { getNSEFetchUrl } from '@/config'

const { Option } = Select

const ContractAddAiModal = ({
  isContractAddOpen,
  setIsContractAddOpen,
  details,
  goto,
  onImportSuccess,
}) => {
  const [inputType, setInputType] = useState('1')
  const [inputValue, setInputValue] = useState('')
  const [fileList, setFileList] = useState([])
  const [loading, setLoading] = useState(false)

  const resetForm = () => {
    setInputType('1')
    setInputValue('')
    setFileList([])
  }

  const handleFeishuImportSuccess = () => {
    message.success('契约导入成功,请在列表页等待几分钟')
    resetForm()
    setIsContractAddOpen(false)
    goto?.('/business-contract/scene')
  }

  const handleExcelImportSuccess = (body) => {
    onImportSuccess?.(body)
    resetForm()
  }

  const handleSelect = (value) => {
    setInputType(value)
    setInputValue('')
    setFileList([])
  }

  const handleInputChange = (e) => {
    setInputValue(e.target.value)
  }

  const serviceUrl = getNSEFetchUrl(`bizSceneContract/importJson`)
  const uploadProps = {
    name: 'jsonFile',
    action: serviceUrl,
    withCredentials: true,
    headers: {
      ...window.cusReqHeads,
    },
    fileList,
    onRemove: (file) => {
      const index = fileList.indexOf(file)
      const newFileList = fileList.slice()
      newFileList.splice(index, 1)
      setFileList(newFileList)
    },
    beforeUpload: (file) => {
      setFileList([file])
      return true
    },
    maxCount: 1,
    onChange(info) {
      setFileList(info.fileList.slice(-1))
      if (info.file.status === 'uploading') {
        setLoading(true)
        return
      }
      setLoading(false)
      if (info.file.status === 'done') {
        const res = info.file.response
        if (res.code === '0' && res.success) {
          handleExcelImportSuccess(res.body)
        } else {
          message.error(res.message || '导入失败')
        }
      }
      if (info.file.status === 'error') {
        message.error('文件上传失败')
      }
    },
  }

  const handleModal = async () => {
    if (inputType === '1' && !inputValue.trim()) {
      message.warning('请输入契约飞书文档链接')
      return
    }
    if (inputType === '1' && !details.configNo) {
      message.warning('请先输入契约编码')
      return
    }
    try {
      const params = {
        isNew: details.query?.type === 'add',
        configNo: details.configNo,
        inputText: inputValue,
      }
      const res = await generateContractData(params)
      if (res.code === '0' && res.success) {
        handleFeishuImportSuccess()
      } else {
        message.error(res.message || '契约数据生成失败')
      }
    } catch (error) {
      message.error('契约数据生成失败 error'+error)
    }
  }

  return (
    <Modal
      title="契约导入"
      okButtonProps={{
        style: {
          display: inputType === '2' ? 'none' : 'inline',
        },
      }}
      okText="确认导入"
      cancelText="取消"
      open={isContractAddOpen}
      confirmLoading={loading}
      onOk={handleModal}
      onCancel={() => {
        setIsContractAddOpen(false)
        resetForm()
      }}
    >
      <Space direction="vertical" style={{ width: '100%' }} gap={30}>
        <Form.Item label="导入类型">
          <Select value={inputType} onChange={handleSelect}>
            <Option value="1">飞书文档导入</Option>
            <Option value="2">Excel文件导入</Option>
          </Select>
        </Form.Item>
        {inputType === '1' ? (
          <Input.TextArea
            rows={4}
            placeholder="请输入契约飞书文档链接"
            value={inputValue}
            onChange={handleInputChange}
          />
        ) : (
          <Upload {...uploadProps}>
            <Button icon={<UploadOutlined />} loading={loading}>
              上传
            </Button>
          </Upload>
        )}
      </Space>
    </Modal>
  )
}
export default ContractAddAiModal
