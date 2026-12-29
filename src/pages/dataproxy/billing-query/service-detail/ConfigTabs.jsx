/*
 * 告警配置 / 限额限次的 tab 容器：新增按钮与当前服务币种挂在 tab 栏右侧。
 */
import { PlusOutlined } from '@ant-design/icons'
import { Button, Card, Space, Typography } from 'antd'
import { useRef, useState } from 'react'

import AlertConfig from './AlertConfig'
import LimitConfig from './LimitConfig'

const TAB_ALERT = 'alert'
const TAB_LIMIT = 'limit'

const TAB_LIST = [
  { key: TAB_ALERT, tab: '告警配置' },
  { key: TAB_LIMIT, tab: '限额限次' },
]

export default function ConfigTabs({ baseParams, statisticsOptions, amountConfigured, currency }) {
  const [activeTab, setActiveTab] = useState(TAB_ALERT)
  const alertRef = useRef()
  const limitRef = useRef()

  const isAlert = activeTab === TAB_ALERT

  return (
    <Card
      variant="borderless"
      tabList={TAB_LIST}
      activeTabKey={activeTab}
      onTabChange={setActiveTab}
      tabBarExtraContent={
        <Space size="large">
          <Typography.Text type="secondary">
            当前服务{currency ? ` · ${currency}` : ''}
          </Typography.Text>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() =>
              isAlert ? alertRef.current?.openCreate() : limitRef.current?.openCreate()
            }>
            {isAlert ? '新增告警' : '新增限额限次'}
          </Button>
        </Space>
      }>
      {/* 两个 tab 都挂载，切换时不丢各自已加载的列表 */}
      <div hidden={!isAlert}>
        <AlertConfig
          ref={alertRef}
          baseParams={baseParams}
          statisticsOptions={statisticsOptions}
        />
      </div>
      <div hidden={isAlert}>
        <LimitConfig
          ref={limitRef}
          baseParams={baseParams}
          statisticsOptions={statisticsOptions}
          amountConfigured={amountConfigured}
          currency={currency}
        />
      </div>
    </Card>
  )
}
