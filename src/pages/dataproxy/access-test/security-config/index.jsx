import { Button, Card, Col, Form, message, Row, Space, Tabs } from 'antd'
import { useRef, useState } from 'react'

import ProForm, { ProFormDigit, ProFormText } from '@ant-design/pro-form'

import { withNavigation } from '@/components/BasePage'
import { saveAccessGroup } from '@/services/userGroup'
import ProDescriptions from '@ant-design/pro-descriptions'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import BaseInfo from '../../components/base-info'
import TimeoutInfo from '../../components/timeout-info'
import CacheInfo from '../../components/cache-info'
import LimitInfo from '../../components/limit-info'
import CircuitInfo from '../../components/circuit-info'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function SecurityConfig({ goto, query }) {
  const [form] = Form.useForm()
  let location = useLocation()
  const formRef = useRef()

  const { type } = query

  const webSite = useSelector(({ common }) => common?.webSite)

  const [details, setDetails] = useState(() => location?.state || {})
  console.log('details', details)

  /**
   * 保存
   * @param {Object} values
   */
  const submit = async (values) => {
    console.log('values---提交', values)

    const params = {
      id: type == 'edit' ? details?.id : undefined,
      ...values,
    }
    console.log('params--入参', params)

    const res = await saveAccessGroup(params)

    if (res.code === '0') {
      message.success('保存成功')
      goto('/accessManage/accessGroup')
    }
  }

  return (
    <div>
      <BaseInfo />

      <Card title="安全配置信息" variant="borderless">
        <Tabs
          //   onChange={onChange}
          type="card"
          items={[
            {
              label: '超时信息',
              key: 'timeout',
              children: <TimeoutInfo details={details} setDetails={setDetails} />,
            },
            {
              label: '缓存信息',
              key: 'cache',
              children: <CacheInfo details={details} setDetails={setDetails} />,
            },
            {
              label: '限流信息',
              key: 'limit',
              children: <LimitInfo details={details} setDetails={setDetails} />,
            },
            {
              label: '熔断信息',
              key: 'circuit',
              children: <CircuitInfo details={details} setDetails={setDetails} />,
            },
          ]}
        />
      </Card>
    </div>
  )
}

export default withNavigation(SecurityConfig)
