import { Space, Button } from 'antd'
export const scenesColumns = (rule) => {
  const list = [
    {
      title: '场景编号',
      dataIndex: 'scenesNo',
      width: 200,
      sorter: (a, b) => a.scenesNo.localeCompare(b.scenesNo, 'zh-CN'),
    },
    {
      title: '名单库编号',
      dataIndex: 'listNos',
      width: 200,
      render: (listNos) => {
        if (listNos.length < 1) return <></>
        return (
          <span className="break-all whitespace-break-spaces max-w200">{listNos.join(' , ')}</span>
        )
      },
    },
    {
      title: '场景名称',
      width: 200,
      dataIndex: 'scenesName',
      sorter: (a, b) => a.scenesName.localeCompare(b.scenesName, 'zh-CN'),
    },
    {
      title: '场景描述',
      dataIndex: 'scenesDesc',
      width: 200,
      render: (record) => (
        <span className="break-all whitespace-break-spaces max-w200">{record}</span>
      ),
    },
    {
      title: '在线状态',
      dataIndex: 'status',
      width: 100,
      sorter: (a, b) => a.status.localeCompare(b.status, 'zh-CN'),
    },
    {
      title: '查询维度',
      dataIndex: 'newQueryDimension',
      width: 200,
      render: (newQueryDimension) => {
        const text = newQueryDimension.length > 0 ? newQueryDimension.join('，') : ''
        return <span className="break-all whitespace-break-spaces max-w200">{text}</span>
      },
    },
    {
      title: '加密方式',
      dataIndex: 'enTypeDesc',
      width: 100,
    },
    {
      title: '创建人',
      dataIndex: 'dataCreatedName',
      width: 120,
      sorter: (a, b) => a.dataCreatedName.localeCompare(b.dataCreatedName, 'zh-CN'),
    },
    {
      title: '创建时间',
      dataIndex: 'dataCreatedTime',
      width: 200,
      sorter: (a, b) =>
        new Date(a.dataCreatedTime).getTime() - new Date(b.dataCreatedTime).getTime(),
    },
    {
      title: '更新人',
      dataIndex: 'dataUpdateName',
      sorter: (a, b) => a.dataUpdateName.localeCompare(b.dataUpdateName, 'zh-CN'),
      width: 120,
    },
    {
      title: '更新时间',
      dataIndex: 'datachangeLasttime',
      width: 200,
      sorter: (a, b) =>
        new Date(a.datachangeLasttime).getTime() - new Date(b.datachangeLasttime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      align: 'left',
      width: 80,
      render: (record) => (
        <Space size="middle">
          {rule && (
            <Button type="primary" size="small">
              <a className="editrow" name="edit">
                编辑
              </a>
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return {
    list,
  }
}
