import React, { useState } from 'react'
import { Modal, Form, Input, Button, Spin } from 'antd'
import { testSceneContract } from '@/services/cp-manager'
import { testEngineSwitch } from '@/services/cp-manager/engine-switch'

const { TextArea } = Input

/**
 * SceneManageTest - 场景配置测试组件
 *
 * 功能说明：
 * - 用于测试场景规则是否能正确匹配报文数据
 * - 支持输入JSON格式的报文进行场景识别测试
 * - 显示测试结果，包括命中的场景编码或未命中提示
 *
 * 使用场景：
 * 1. 在场景管理列表（SceneManage）中点击"测试"按钮时调起
 * 2. 在引擎切换列表（EngineSwitch）中点击"测试"按钮时调起
 * 3. 允许用户验证新建/编辑的场景规则是否生效
 *
 * Props:
 * - open: boolean - 模态框是否打开
 * - onClose: function - 关闭模态框的回调
 * - epNoEnum: object - 接入点枚举映射（预留，暂未使用）
 * - testType: 'scene' | 'engineSwitch' - 测试类型，默认 scene
 */

const TEST_TYPE = {
  scene: 'scene',
  engineSwitch: 'engineSwitch',
}

const isValidJSON = (str) => {
  try {
    JSON.parse(str)
    return true
  } catch (e) {
    return false
  }
}

const SceneManageTest = ({ open, onClose, epNoEnum, testType = TEST_TYPE.scene }) => {
  const [form] = Form.useForm()
  const [testValue, setTestValue] = useState('')
  const [jsonError, setJsonError] = useState('')
  const [loading, setLoading] = useState(false)
  const [testResult, setTestResult] = useState(null)

  const handleModalTest = async () => {
    try {
      setLoading(true)
      setJsonError('')
      setTestResult(null)

      if (!testValue.trim()) {
        setJsonError('请输入报文')
        return
      }

      if (!isValidJSON(testValue)) {
        setJsonError('无效的JSON格式')
        return
      }

      const params = {
        text: testValue,
      }
      const testRequest =
        testType === TEST_TYPE.engineSwitch ? testEngineSwitch : testSceneContract
      const response = await testRequest(params)
      if (response.code === '0') {
        setTestResult(response.body)
      }
    } catch (error) {
      console.error('测试失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setTestValue('')
    setJsonError('')
    setTestResult(null)
    onClose()
  }

  return (
    <>
      <Modal
        title="测试配置"
        open={open}
        onCancel={handleClose}
        footer={[
          <Button key="cancel" onClick={handleClose}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={handleModalTest} loading={loading}>
            测试
          </Button>,
        ]}>
        <Spin spinning={loading}>
          <Form
            form={form}
            layout="vertical"
            style={{ maxWidth: '100%' }}>
            <Form.Item
              label="报文"
              required
            >
              <TextArea
                value={testValue}
                onChange={(e) => {
                  setTestValue(e.target.value)
                  setJsonError('')
                }}
                placeholder="请输入JSON数据"
                status={jsonError ? 'error' : ''}
                autoSize={{ minRows: 12, maxRows: 30 }}
              />
              {jsonError && (
                <div style={{ color: '#ff4d4f', marginTop: 8 }}>
                  ⚠️ {jsonError}
                </div>
              )}
              {testResult ? (() => {
                const matchedNo = testResult?.configNo || testResult?.code
                if (matchedNo) {
                  const detailUrl =
                    testType === TEST_TYPE.engineSwitch
                      ? `/cp-manager/engine-switch/detailsView?ruleNo=${matchedNo}`
                      : `/cp-manager/scene-manage/detailsView?ruleNo=${matchedNo}`
                  return (
                    <div style={{ marginTop: 8 }}>
                      命中{testType === TEST_TYPE.engineSwitch ? '切流配置' : '场景'}
                      <a href={detailUrl} target="_blank" rel="noreferrer">
                        {matchedNo}
                      </a>
                    </div>
                  )
                }
                return (
                  <div style={{ marginTop: 8 }}>
                    未命中{testType === TEST_TYPE.engineSwitch ? '切流配置' : '场景'}将自动路由至旧引擎
                  </div>
                )
              })() : null}
            </Form.Item>
          </Form>
        </Spin>
      </Modal>
    </>
  )
}

export default SceneManageTest
