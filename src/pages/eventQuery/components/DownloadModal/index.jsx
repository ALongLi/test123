import { downloadDump } from '@/services/event-query'
import { QuestionCircleTwoTone } from '@ant-design/icons'
import { useAsyncEffect } from 'ahooks'
import { Button, Checkbox, Input, message, Modal, Tooltip, Tree } from 'antd'
import { useState } from 'react'

export default function DownloadModal({ eventId, open, setIsModalOpen, treeData, realParams }) {
  const [selectedKeys, setSelectedKeys] = useState([])
  const [checkedVal, setCheckedVal] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const handleOk = async () => {
    // setIsModalOpen(false)

    if (selectedKeys.length === 0) {
      return message.error('请选择需要导出的字段')
    }

    const { body, code } = await downloadDump({
      riskEventsRequest: realParams,
      fields: selectedKeys,
      fileName: inputValue,
      all: checkedVal,
    })

    if (code == 0) {
      message.success(body)
    }
  }

  const handleCancel = () => {
    setIsModalOpen(false)
  }

  const onSelect = (selectedKeysValue, info) => {
    console.log('onSelect', info)
    setSelectedKeys(selectedKeysValue)
  }
  const handleCheck = (e) => {
    if (e.target.checked) {
      // 获取treeData所有层级key
      const allKeys = []
      const loop = (data) => {
        data.forEach((item) => {
          allKeys.push(item.key)
          if (item.children) {
            loop(item.children)
          }
        })
      }

      loop(treeData)

      setSelectedKeys(allKeys)
    } else {
      setSelectedKeys([])
    }
    console.log('onCheck', e.target.checked)
    setCheckedVal(e.target.checked)
  }
  const handleInputChange = (e) => {
    console.log('onInputChange', e.target.value)
    setInputValue(e.target.value)
  }
  useAsyncEffect(async () => {}, [eventId])
  return (
    <>
      <Modal
        width={800}
        title="下载"
        open={open}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={[
          <>
            <Checkbox onChange={handleCheck}>
              <a> 全部导出</a>
            </Checkbox>
            <Tooltip title="勾选后所有字段全部导出，系统会自动过滤空值，默认值，未执行变量">
              <QuestionCircleTwoTone />
            </Tooltip>
          </>,
          <Input
            key="input"
            placeholder="请输入导出文件名"
            onChange={handleInputChange}
            style={{ width: '200px', marginRight: '20px', marginLeft: '20px' }}
          />,
          <Button key="submit" type="primary" onClick={handleOk}>
            确认
          </Button>,
        ]}>
        <div style={{ height: '500px', overflow: 'auto' }}>
          <Tree
            checkable
            defaultExpandedKeys={['systemFields', 'propertyFields']}
            // defaultSelectedKeys={['0-0-1']}
            // defaultCheckedKeys={['0-0-0', '0-0-1']}
            // onSelect={onSelect}
            onCheck={onSelect}
            // onSelect={onSelect}
            checkedKeys={selectedKeys}
            selectedKeys={selectedKeys}
            fieldNames={{
              title: 'value',
            }}
            treeData={treeData}
          />
        </div>
      </Modal>
    </>
  )
}
