/*
 * 计费配置版本信息：表格展示历史版本，查看/编辑跳转到对应页面
 */
import { Badge, Button, Card, Space, Table, Typography } from 'antd'

export default function VersionInfo({ versions = [], loading = false, onView, onEdit }) {
  // 接口按版本号倒序返回，这里再取一次最大值，避免顺序变化导致「当前版本」标错
  const latestVersionNo = versions.reduce(
    (max, record) => Math.max(max, Number(record.versionNo) || 0),
    0
  )

  const columns = [
    { title: '版本号', dataIndex: 'versionNo', width: 100 },
    {
      title: '类别',
      width: 120,
      render: (_, record) => {
        const isCurrent = Number(record.versionNo) === latestVersionNo
        return (
          <Badge
            status={isCurrent ? 'processing' : 'default'}
            text={isCurrent ? '当前版本' : '历史版本'}
          />
        )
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
      render: (_, record) => (
        <Space size={0}>
          <Button type="link" size="small" onClick={() => onView?.(record)}>
            查看
          </Button>
          <Button type="link" size="small" onClick={() => onEdit?.(record)}>
            编辑
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title="版本信息"
      style={{ marginTop: 16 }}
      extra={<Typography.Text type="secondary">共 {versions.length} 个版本</Typography.Text>}>
      <Table
        size="small"
        rowKey="versionNo"
        loading={loading}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        columns={columns}
        dataSource={versions}
      />
    </Card>
  )
}
