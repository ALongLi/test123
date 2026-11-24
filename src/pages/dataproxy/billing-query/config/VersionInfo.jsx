import ProTable from '@ant-design/pro-table'
import { Button, Space } from 'antd'

export default function VersionInfo({ versions = [], loading = false, onView, onEdit }) {
  // 接口按版本号倒序返回，这里再取一次最大值，避免顺序变化导致「当前版本」标错
  const latestVersionNo = versions.reduce(
    (max, record) => Math.max(max, Number(record.versionNo) || 0),
    0
  )

  const dataSource = versions.map((record) => ({
    ...record,
    category: Number(record.versionNo) === latestVersionNo ? 'CURRENT' : 'HISTORY',
  }))

  const columns = [
    { title: '版本号', dataIndex: 'versionNo', width: 100 },
    {
      title: '类别',
      dataIndex: 'category',
      width: 120,
      valueEnum: {
        CURRENT: { text: '当前版本', status: 'Processing' },
        HISTORY: { text: '历史版本', status: 'Default' },
      },
    },
    {
      title: '变更描述',
      dataIndex: 'auditNote',
      ellipsis: true,
      render: (value) => value || '-',
    },
    {
      title: '更新人',
      dataIndex: 'operatorName',
      width: 150,
      render: (value, record) => value || record.operatorId || '-',
    },
    { title: '更新时间', dataIndex: 'savedAt', width: 190 },
    {
      title: '操作',
      width: 130,
      valueType: 'option',
      render: (_, record) => [
        <Button key="view" type="link" size="small" onClick={() => onView?.(record)}>
          查看
        </Button>,
        <Button key="edit" type="link" size="small" onClick={() => onEdit?.(record)}>
          编辑
        </Button>,
      ],
    },
  ]

  return (
    <ProTable
      headerTitle="版本信息"
      rowKey="versionNo"
      size="large"
      tableLayout="fixed"
      search={false}
      options={{ density: false }}
      pagination={{ pageSize: 10, hideOnSinglePage: true }}
      locale={{ emptyText: '暂无版本记录，保存计费配置后会生成版本' }}
      loading={loading}
      columns={columns}
      dataSource={dataSource}
      style={{ marginTop: 16 }}
    />
  )
}
