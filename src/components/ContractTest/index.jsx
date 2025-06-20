import React, { useState } from 'react';
import { Modal, Form, Select, Input, Button, Space } from 'antd';
import { queryList } from '@/services/business-contract/bizScene';
import { test } from '@/services/business-contract/bizScene'
import { getDetail } from '@/services/business-contract/bizScene'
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

const ContractTest = ({ open, onClose, epNoEnum }) => {
  const [form] = Form.useForm();
  const [configOptions, setConfigOptions] = useState([]);
  const [jsonError, setJsonError] = useState('');
  const [testValue, setTestValue] = useState('');
  const [resBody, setResBody] = useState({})
  const [resBodyVisible, setResBodyVisible] = useState(false)
  const [traceLog, setTraceLog] = useState('')

  const epOptions = Object.entries(epNoEnum || {}).map(([value, label]) => ({
    value,
    label
  }));

  // 处理CP点选择变化
  const handleEpChange = async (selectedEps) => {
    form.setFieldsValue({ configNo: undefined })
    if (selectedEps && selectedEps.length > 0) {
      try {
        // 调用接口获取契约列表
        const response = await queryList({ epNos: selectedEps })
        // 将接口返回的数据转换为下拉选项
        const options = response?.body?.data?.map(item => ({
          value: item.configNo,
          label: item.configNo
        }))
        setConfigOptions(options)
      } catch (error) {
        console.error('获取契约列表失败:', error)
        setConfigOptions([])
      }
    } else {
      setConfigOptions([])
    }
  };

  const handleSubmit = () => {
    form.validateFields().then(values => {
      // onTest(values) // 执行测试逻辑
      onClose() // 关闭弹窗
    });
  };
  const handleModalTest = async () => {
    if (!isValidJSON(testValue)) {
      setJsonError('无效的JSON格式');
      return;
    }
    const configNo = form.getFieldValue('configNo');
    let details
    let res = await getDetail({
      configNo: configNo,
    })
    if (res.code === '0') {
      details = res.body
    }
    const params = {
      ...details,
      fact: JSON.parse(testValue)
    }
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
    setTraceLog(body)
  }
  const handleResCancel = () => {
    setResBodyVisible(false)
  }
  return (
    <Modal
      title="测试配置"
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="submit" type="primary" onClick={handleModalTest}>
          测试
        </Button>,
      ]}
    >
      <Form
        form={form}
        name="basic"
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 20 }}
        style={{ maxWidth: 600 }}
      >
        <Form.Item
          label="CP名称"
          name="epNos"
          rules={[{ required: true, message: '请选择CP点' }]}
        >
          <Select
            mode="multiple"
            placeholder="请选择CP点"
            options={epOptions}
            showSearch
            allowClear
            optionFilterProp="label"
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            onSelect={(value, option) => {
              form.setFieldValue('epNos', [value])
            }}
            onChange={handleEpChange}
          />
        </Form.Item>

        <Form.Item
          label="契约编码"
          name="configNo"
          rules={[{ required: true, message: '请选择契约编码' }]}
        >
          <Select
            placeholder={configOptions.length ? "请选择契约编码" : "请先选择CP点"}
            options={configOptions}
            showSearch
            allowClear
            optionFilterProp="label"
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            disabled={!configOptions.length}
          />
        </Form.Item>
        <Form.Item
          label="报文"
          name="testValue"
        >
          <TextArea
            value={testValue}
            onChange={(e) => {
              setTestValue(e.target.value);
              setJsonError(''); // 输入时清空错误提示
            }}
            placeholder={`请输入JSON数据`}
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
        </Form.Item>
      </Form>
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
  );
};

export default ContractTest;
