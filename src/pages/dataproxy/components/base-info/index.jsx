import { getConfigDetail } from '@/services/dataproxy'
import ProDescriptions from '@ant-design/pro-descriptions'
import { useAsyncEffect } from 'ahooks'
import { Card } from 'antd'
import { useState } from 'react'

export default function BaseInfo({ ruleNo, ruleVersion }) {
  const [details, setDetails] = useState({})

  useAsyncEffect(async () => {
    if (ruleNo) {
      getConfigDetail(ruleNo).then((res) => {
        debugger
        setDetails(res.body)
      })
    }
  }, [ruleNo])
  return (
    <Card title="基本信息" variant="borderless">
      <ProDescriptions
        labelStyle={{
          width: '120px',
          justifyContent: 'flex-end',
        }}
        dataSource={details}
        column={3}
        columns={[
          {
            title: '服务类型',
            dataIndex: 'proxyType',
            copyable: true,
          },
          {
            title: '服务站点',
            dataIndex: 'region',
            ellipsis: true,
          },
          {
            title: '服务名称',
            dataIndex: 'serviceId',
            valueType: 'select',
          },
          {
            title: '服务描述',
            dataIndex: 'desc',
          },

          {
            title: '服务备注',
            dataIndex: 'remark',
          },
        ]}
      />
    </Card>
  )
}
