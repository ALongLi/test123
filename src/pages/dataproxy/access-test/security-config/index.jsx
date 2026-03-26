import { Card, Tabs } from 'antd'

import { withNavigation } from '@/components/BasePage'
import BaseInfo from '@/pages/dataproxy/components/base-info'
import CacheInfo from '@/pages/dataproxy/components/cache-info'
import CircuitInfo from '@/pages/dataproxy/components/circuit-info'
import LimitInfo from '@/pages/dataproxy/components/limit-info'
import TimeoutInfo from '@/pages/dataproxy/components/timeout-info'

const layout = {
  labelCol: {
    span: 2,
  },
  wrapperCol: {
    span: 10,
  },
}

function SecurityConfig({ goto, query }) {
  const { ruleNo, ruleVersion } = query

  return (
    <div>
      <BaseInfo ruleNo={ruleNo} ruleVersion={ruleVersion} />

      <Card title="安全配置信息" variant="borderless">
        <Tabs
          //   onChange={onChange}
          type="card"
          destroyInactiveTabPane
          items={[
            {
              label: '超时信息',
              key: 'timeout',
              children: <TimeoutInfo ruleNo={ruleNo} />,
            },
            {
              label: '缓存信息',
              key: 'cache',
              children: <CacheInfo parentConfigId={ruleNo} />,
            },
            {
              label: '限流信息',
              key: 'limit',
              children: <LimitInfo ruleNo={ruleNo} />,
            },
            {
              label: '熔断信息',
              key: 'circuit',
              children: <CircuitInfo parentConfigId={ruleNo} />,
            },
          ]}
        />
      </Card>
    </div>
  )
}

export default withNavigation(SecurityConfig)
