import { Button, Card, Checkbox, Col, Form, message, Row, Space } from 'antd'
import { CloseCircleOutlined, SmileOutlined } from '@ant-design/icons';
import React, { useRef, useState, useEffect } from 'react'
import ProForm, {
  ProFormCheckbox,
  ProFormText,
  ProFormSelect,
  ProFormList,
  ProFormTextArea,
  ProFormDigit,
  ProFormGroup
} from '@ant-design/pro-form'
import { withNavigation } from '@/components/BasePage'
import { saveFullLinkConfig } from '@/services/fulllink-cloud'
import { useSelector } from 'react-redux'
import { getEnumMap } from '@/utils'
import { useAsyncEffect } from 'ahooks'

const layoutWithLabel = {
  labelCol: {
    flex: '100px',
  },
  wrapperCol: {
    span: 10,
  },
}
const layout = {
  labelCol: {
    xs: { span: 4 },
    lg: { span: 2 },
  },
  wrapperCol: {
    xs: { span: 18 },
    lg: { span: 22 },
  },
}

function Details({ goto, query }) {
  const [form] = Form.useForm()
  const formRef = useRef()
  const { id, type } = query
  const eventPointSelect = useSelector(({ common }) => common?.enumList?.eventPointSelect)
  const eventPointSelectEnum = getEnumMap(eventPointSelect)

  const submit = async (values) => {
    const { eventPointConfigs } = values
    const newEventPointConfigs = eventPointConfigs.map(item => {
      return {
        ...item,
        startEventPoint: item?.startEventPoint || false,
        keyPaths: item?.keyPaths.trim().length != 0 ? item?.keyPaths?.split('\n') : []
      }
    })
    console.log('newEventPointConfigs', newEventPointConfigs)
  
    const { code, message: msg } = await saveFullLinkConfig({
      ...values,
      eventPointConfigs: newEventPointConfigs,
    })
  
    if (code == '0') {
      message.success(msg || '保存成功')
      goto('/tool/fulllink-cloud')
    }
  
  }

  return (
    <div>
      <ProForm
        form={form}
        formRef={formRef}
        {...layoutWithLabel}
        layout="horizontal"
        labelAlign="right"
        labelWrap={true}
        submitter={false}
        onFinish={submit}
      >
        <Card title="基础信息">
          <ProFormText label="编号" name="configNo" disabled placeholder="编号自动生成" />
          <ProFormTextArea label="开量描述" name="configDesc" placeholder="请输入开量描述" />
          <ProFormText label="开量key值" name="keyDesc" placeholder="开量key值名称，uid" rules={[{ required: true, message: '请输入开量key值' }]} />
          <ProFormDigit label="每天开量数量" name="maxRunTimes" width='xs' />

          <Card>
            <ProFormList
              name="eventPointConfigs"
              label=""
              copyIconProps={false}
              creatorButtonProps={{
                creatorButtonText: '添加接入点',
                style: { width: '200px' },
              }}
              deleteIconProps={{
                Icon: CloseCircleOutlined,
                tooltipText: '删除',
              }}
              {...layout}
            >
              <ProFormGroup key="group">
                <ProFormSelect width='md' name="eventPoint" label="接入点" valueEnum={eventPointSelectEnum} />
                <ProFormCheckbox name="startEventPoint" label="起始接入点" />
                <ProFormTextArea width='lg' name="keyPaths" label="key值取值路径" placeholder='开量key值接入点下的取值路径，如eventBody.uid' />
              </ProFormGroup>
            </ProFormList>
          </Card>
        </Card>

        <div className="details_footer">
          <Space size={'large'}>
            {type != 'view' && (
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            )}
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