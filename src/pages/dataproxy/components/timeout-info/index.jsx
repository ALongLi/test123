import ProDescriptions from '@ant-design/pro-descriptions'
import { Card } from 'antd'

export default function TimeoutInfo({ details }) {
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
            dataIndex: 'funcName',
            copyable: true,
          },
          {
            title: '服务站点',
            dataIndex: 'funcDesc',
            ellipsis: true,
          },
          {
            title: '服务名称',
            dataIndex: 'returnType',
            valueType: 'select',
          },
          {
            title: '服务描述',
            dataIndex: 'useContextClass',
            valueType: 'switch',
            fieldProps: {
              checkedChildren: '是',
              unCheckedChildren: '否',
            },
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
