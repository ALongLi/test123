import React, { useState } from 'react';
import { Modal, Input, Space, Button } from 'antd';
import { test } from '@/services/business-contract/bizScene'
import { CodeEditor } from '@/components/CodeEditor'
const { TextArea } = Input

const isValidJSON = (str) => {
  try {
    JSON.parse(str)
    return true
  } catch (e) {
    return false
  }
}

const TestModal = ({ isTestModalOpen, setIsTestModalOpen, details }) => {
  const [jsonError, setJsonError] = useState('');
  const [testValue, setTestValue] = useState('');
  const [resBody, setResBody] = useState({})
  console.log("🚀 ~ TestModal ~ resBody:", resBody)
  const [resBodyVisible, setResBodyVisible] = useState(false)
  const [traceLog, setTraceLog] = useState('')
  console.log("🚀 ~ TestModal ~ traceLog:", traceLog)
  console.log("🚀 ~ Details ~ testValue:", testValue)
  const handleModalTest = async () => {
    if (!isValidJSON(testValue)) {
      setJsonError('无效的JSON格式');
      return;
    }
    const params = {
      ...details,
      fact: JSON.parse(testValue)
    }
    console.log("🚀 ~ handleModalTest ~ params:", params)
    let { body, code, message } = await test(params)
    if (code !== '0') {
      Modal.error({
        width: '50%',
        title: '测试失败',
        content: <pre className="code">{message}</pre>,
        zIndex: 1100,
      })
      return false
    }
    setTraceLog(body[0])
  }
  const handleResCancel = () => {
    setResBodyVisible(false)
  }
  return (
    <Modal
      title="测试"
      okText="测试"
      cancelText="取消"
      open={isTestModalOpen}
      onOk={handleModalTest}
      onCancel={() => setIsTestModalOpen(false)}
    >
      <TextArea
        value={testValue}
        onChange={(e) => {
          setTestValue(e.target.value);
          setJsonError(''); // 输入时清空错误提示
        }}
        placeholder={`请输入JSON数据，例如：\n{\n  "name": "示例",\n  "value": 123\n}`}
        status={jsonError ? 'error' : ''}
        style={{ marginBottom: 16 }}
        autoSize={{ minRows: 10, maxRows: 30 }}
      />
      {/* 错误提示 */}
      {jsonError && (
        <div style={{ color: '#ff4d4f', marginTop: 8 }}>
          ⚠️ {jsonError}
        </div>
      )}
      {traceLog && <Space>
        <div>traceLog:</div>
        <Button
          size="small"
          type="primary"
          onClick={() => {
            setResBody(JSON.stringify(traceLog, null, 2))
            setResBodyVisible(true)
          }}>
          点击查看
        </Button>
      </Space>}
      <Modal
        width={'80%'}
        title="响应详情"
        open={resBodyVisible}
        // onOk={handleOk}
        onCancel={handleResCancel}
        zIndex={1100}
        footer={[
          <Button key="back" onClick={handleResCancel}>
            取消
          </Button>,
        ]}>
        <div style={{ height: '430px', overflowY: 'auto' }}>
          <CodeEditor
            side={false}
            value={resBody}
            showFooter={false}
            showHead={false}
            language="json"
          />
        </div>
      </Modal>
    </Modal>

  )
}
export default TestModal