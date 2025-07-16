import { useRef, useState } from 'react'

import ProForm, { ProFormTextArea } from '@ant-design/pro-form'
import { Card, Form, message } from 'antd'

import './index.scss'
// import { isCanOption } from '@/utils/member'
import { withNavigation } from '@/components/BasePage'
import { riskVerify } from '@/services/bypass'
import * as clogging from '@/utils/clogging'

export default withNavigation(({ roles }) => {
  const [detail, setDetail] = useState()
  // useState
  const [form] = Form.useForm()

  const formRef = useRef()
  const queryFormRef = useRef()

  return (
    <div className="bypass-form">
      <Card style={{ marginBottom: '20px' }}>
        <ProForm
          layout={'inline'}
          formRef={queryFormRef}
          // className="scenes-form"
          rowProps={{
            gutter: [16, 16],
          }}
          submitter={{
            // 配置按钮文本
            searchConfig: {
              submitText: '验证',
            },
            // 配置按钮的属性
            resetButtonProps: {
              style: {
                // 隐藏重置按钮
                display: 'none',
              },
            },
            render: (props, doms) => {
              return doms
            },
          }}
          onFinish={async ({ params }) => {
            try {
              const objParams = JSON.parse(params)
              const { body = {} } = await riskVerify(objParams)
              setDetail(body)
            } catch (error) {
              clogging.custom({
                type: "error",
                title: "输入内容不是JSON格式",
                message: error.message
              })
              message.error('输入内容不是JSON格式')
              console.warn('JSON parse error')
            }
          }}>
          <ProFormTextArea
            className="select-item"
            name="params"
            label="旁路验证请求"
            fieldProps={{
              className: 'select-item',
              rows: 6,
            }}
            placeholder="请输入"
            rules={[{ required: true, message: '请输入' }]}
          />
        </ProForm>
      </Card>
      <Card title="旁路验证响应">
        <div className="ant-result-content">
          <pre>
            <code>{JSON.stringify(detail, null, 2)}</code>
          </pre>
        </div>
      </Card>
    </div>
  )
})
