import { Card } from 'antd'
import BaseInfo from '../components/base-info'
import ProDescriptions from '@ant-design/pro-descriptions'

export default function Detail() {
  return (
    <div>
      <Card title="基本信息" variant="borderless">
        <ProDescriptions
          labelStyle={{
            width: '120px',
            justifyContent: 'flex-end',
          }}
          dataSource={{}}
          column={3}
          columns={[
            {
              title: '三方数据源名称',
              dataIndex: 'funcName',
              copyable: true,
            },
            {
              title: '三方数据源描述',
              dataIndex: 'funcDesc',
              ellipsis: true,
            },
            {
              title: '三方产品名称',
              dataIndex: 'returnType',
              valueType: 'select',
            },
          ]}
        />
      </Card>
      <Card title="费用统计信息" variant="borderless"></Card>
    </div>
  )
}
