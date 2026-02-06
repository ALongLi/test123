import { Card, Form, message, Tabs } from 'antd'
import { useRef, useState } from 'react'

import { withNavigation } from '@/components/BasePage'
import BaseInfo from '@/pages/dataproxy/components/base-info'
import CacheInfo from '@/pages/dataproxy/components/cache-info'
import CircuitInfo from '@/pages/dataproxy/components/circuit-info'
import LimitInfo from '@/pages/dataproxy/components/limit-info'
import TimeoutInfo from '@/pages/dataproxy/components/timeout-info'
import { saveAccessGroup } from '@/services/userGroup'
import { useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'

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
