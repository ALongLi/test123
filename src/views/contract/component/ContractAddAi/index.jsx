import React, { useState } from 'react'
import { Modal, Input, Space, Button, Select, Upload, message, Form } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { jsonParse } from '@/services/business-contract'
import { generateContractData } from '@/services/business-contract/bizScene'
import { getNSEFetchUrl } from '@/config'

const { Option } = Select

const IMPORT_TYPE = {
  FEISHU: '1',
  JSON_TEXT: '2',
  JSON_FILE: '3',
}

const ContractAddAiModal = ({
  isContractAddOpen,
  setIsContractAddOpen,
  details,
  goto,
  onImportSuccess,
}) => {
  const [inputType, setInputType] = useState(IMPORT_TYPE.FEISHU)
  const [inputValue, setInputValue] = useState('')
  const [fileList, setFileList] = useState([])
  const [loading, setLoading] = useState(false)

  const resetForm = () => {
    setInputType(IMPORT_TYPE.FEISHU)
    setInputValue('')
    setFileList([])
  }

  const handleFeishuImportSuccess = () => {
    // 需要弹出确认弹框
    Modal.confirm({
      title: '契约导入成功',
      content: '契约导入成功,请等待几分钟后刷新列表页面查看最新更新的记录',
      onOk: () => {
        resetForm()
        setIsContractAddOpen(false)
        goto?.('/business-contract/scene')
      },
    })
  }

  const handleFileImportSuccess = (body) => {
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

  const serviceUrl = getNSEFetchUrl('bizSceneContract/importJson')
  const uploadProps = {
    name: 'jsonFile',
    action: serviceUrl,
    withCredentials: true,
    headers: {
      ...window.cusReqHeads,
    },
    fileList,
    maxCount: 1,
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
    onChange: (info) => {
      setFileList(info.fileList.slice(-1))
      if (info.file.status === 'uploading') {
        setLoading(true)
        return
      }
      setLoading(false)
      if (info.file.status === 'done') {
        const res = info.file.response
        if (res.code === '0' && res.success) {
          handleFileImportSuccess(res.body)
        } else {
          message.error(res.message || '导入失败')
        }
        return
      }
      if (info.file.status === 'error') {
        message.error('文件上传失败')
      }
    },
  }

  const handleJsonTextImport = async () => {
    const epNo = details.epNo
    if (!epNo) {
      message.error('请先选择接入点')
      return
    }
    if (!inputValue.trim()) {
      message.error('请输入JSON报文内容')
      return
    }

    setLoading(true)
    try {
      const res = await jsonParse({ epNo, jsonStr: inputValue })
      if (res.code !== '0') {
        message.error(res.message || '报文导入失败')
        return
      }

      const requestFields = []
      const resultFields = []
      res.body?.forEach((item) => {
        if (item.validateType === 'REQUEST') {
          requestFields.push(item)
        } else {
          resultFields.push(item)
        }
      })
      handleFileImportSuccess({ requestFields, resultFields })
    } catch (error) {
      message.error('报文导入失败')
    } finally {
      setLoading(false)
    }
  }

  const handleFeishuImport = async () => {
    if (!inputValue.trim()) {
      message.warning('请输入契约飞书文档链接')
      return
    }
    if (!details.configNo) {
      message.warning('请先输入契约编码')
      return
    }

    setLoading(true)
    try {
      const res = await generateContractData({
        isNew: details.query?.type === 'add',
        configNo: details.configNo,
        inputText: inputValue,
      })
      if (res.code === '0' && res.success) {
        handleFeishuImportSuccess()
      } else {
        message.error(res.message || '契约数据生成失败')
      }
    } catch (error) {
      message.error(error?.response?.data?.message || '契约数据生成失败')
    } finally {
      setLoading(false)
    }
  }

  const handleModal = async () => {
    if (inputType === IMPORT_TYPE.FEISHU) {
      await handleFeishuImport()
      return
    }
    if (inputType === IMPORT_TYPE.JSON_TEXT) {
      await handleJsonTextImport()
    }
  }

  const renderImportContent = () => {
    if (inputType === IMPORT_TYPE.FEISHU) {
      return (
        <Input.TextArea
          rows={4}
          placeholder="请输入契约飞书文档链接"
          value={inputValue}
          onChange={handleInputChange}
        />
      )
    }
    if (inputType === IMPORT_TYPE.JSON_TEXT) {
      return (
        <Input.TextArea
          rows={4}
          placeholder="请输入JSON报文"
          value={inputValue}
          onChange={handleInputChange}
        />
      )
    }
    return (
      <Upload {...uploadProps}>
        <Button icon={<UploadOutlined />} loading={loading}>
          上传
        </Button>
      </Upload>
    )
  }

  return (
    <Modal
      title="契约导入"
      okButtonProps={{
        style: {
          display: inputType === IMPORT_TYPE.JSON_FILE ? 'none' : 'inline',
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
            <Option value={IMPORT_TYPE.FEISHU}>飞书文档导入</Option>
            <Option value={IMPORT_TYPE.JSON_TEXT}>报文导入</Option>
            <Option value={IMPORT_TYPE.JSON_FILE}>JSON文件导入</Option>
          </Select>
        </Form.Item>
        {renderImportContent()}
      </Space>
    </Modal>
  )
}

export default ContractAddAiModal
