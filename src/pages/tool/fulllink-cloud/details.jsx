import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import React, { useRef, useState, useEffect } from 'react'
import ProForm, {
  ProFormSwitch,
  ProFormText,
  ProFormSelect,
  ProFormList,
  ProFormTextArea,
  ProFormDependency,
  ProFormDigit
} from '@ant-design/pro-form'
import { withNavigation } from '@/components/BasePage'
import { updateConfig, addConfig, getConfigDetail } from '@/services/vertification-rule'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'

const layout = {
  labelCol: {
    flex: '150px',
  },
  wrapperCol: {
    span: 8,
  },
}

function Details({ goto, query }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const { id, type } = query
  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layout}
        layout="horizontal"
        labelAlign="right"
        labelWrap={true}
        submitter={false}
      // onFinish={submit}
      >
        <Card title="基础信息">
          <ProFormText label="编号" name="configNo" disabled placeholder="编号自动生成" />
          <ProFormTextArea label="开量描述" name="configDesc" placeholder="请输入开量描述" />
          <ProFormTextArea label="开量key值" name="keyDesc" placeholder="开量key值名称，uid" rules={[{ required: true, message: '请输入开量key值' }]} />
          <ProFormDigit label="每天开量数量" name="maxRunTimes" style={{ width: '50px' }} />
        </Card>

        <div className="details_footer">
          <Space size={'large'}>
            {/* {type != 'view' && (
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            )} */}
            <Button
              onClick={() => {
                goto('/tool/fulllink-cloud')
              }}>
              返回列表页
            </Button>
          </Space>
        </div>
      </ProForm>
    </div>
  )
}

export default withNavigation(Details)