import { Space, Button } from 'antd'

/**
 * @description QueryBwList of Home Page
 * @author ziqian.wang
 * @since 2021/3/30
 */
export const queryBwListColumns = (bwScenesQueryRule) => {
  const localSearchList = [
    {
      title: '姓名',
      width: 100,
      dataIndex: 'name',
      sorter: (a, b) => {
        const aName = a.name || ''
        const bName = b.name || ''
        return aName.localeCompare(bName, 'zh-CN')
      },
    },
    {
      title: '类型',
      width: 100,
      dataIndex: 'type',
      sorter: (a, b) => a.type.localeCompare(b.type, 'zh-CN'),
    },
    {
      title: '值',
      dataIndex: 'value',
      width: 300,
      render: (value) => <span className="break-all whitespace-break-spaces">{value}</span>,
    },
    {
      title: '名单库编号',
      width: 200,
      dataIndex: 'bwNo',
      sorter: (a, b) => a.bwNo.localeCompare(b.bwNo, 'zh-CN'),
    },
    {
      title: '名单库名称',
      dataIndex: 'bwName',
      width: 200,
      render: (bwName) => <span className="break-all whitespace-break-spaces">{bwName}</span>,
      sorter: (a, b) => a.bwName.localeCompare(b.bwName, 'zh-CN'),
    },
    {
      title: '配置编号',
      width: 200,
      dataIndex: 'role',
      sorter: (a, b) => a.role - b.role,
    },
    {
      title: '版本号',
      width: 100,
      dataIndex: 'version',
      sorter: (a, b) => a.version - b.version,
    },
    {
      title: '记录描述',
      dataIndex: 'desc',
      width: 200,
      sorter: (a, b) => {
        const aDesc = a.desc || ''
        const bDesc = b.desc || ''
        return aDesc.localeCompare(bDesc, 'zh-CN')
      },
      render: (record) => (
        <span className="break-all whitespace-break-spaces max-w-200">{record}</span>
      ),
    },
    {
      title: '数据来源',
      dataIndex: 'source',
      width: 100,
      sorter: (a, b) => a.source.localeCompare(b.source, 'zh-CN'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      sorter: (a, b) => a.status.localeCompare(b.status, 'zh-CN'),
      render: (status) => <span className="">{status == '1' ? '无效' : '有效'}</span>,
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      width: 200,
      sorter: (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      width: 200,
      sorter: (a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime(),
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      width: 200,
      sorter: (a, b) => new Date(a.updateTime).getTime() - new Date(b.updateTime).getTime(),
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      align: 'left',
      width: 140,
      render: (record) => (
        <div className="w40">
          <Space size="middle">
            {bwScenesQueryRule && record.status == '0' && (
              <Button type="danger" size="small">
                <a className="delete">禁用</a>
              </Button>
            )}
            <Button type="primary" size="small">
              <a target="blank" href={record.oldQueryPage}>
                查看
              </a>
            </Button>
          </Space>
        </div>
      ),
    },
  ]

  const sceneSearchList = [
    {
      title: '场景编号',
      dataIndex: 'scenesId',
      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '场景名称',
      dataIndex: 'scenesName',
      sorter: (a, b) => a.scenesName.localeCompare(b.scenesName, 'zh-CN'),
    },
    {
      title: '类型',
      dataIndex: 'dataType',
      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '值',
      dataIndex: 'dataValue',
      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '名单库编号',
      dataIndex: 'listNo',
      sorter: (a, b) => a.scenesId - b.scenesId,
    },
    {
      title: '名单库名称',
      dataIndex: 'listName',
      sorter: (a, b) => a.listName.localeCompare(b.listName, 'zh-CN'),
    },
    {
      title: '记录描述',
      dataIndex: 'hitDetail',
    },
    {
      title: '扩展字段',
      dataIndex: 'exContext',
    },
    {
      title: '有效开始日期',
      dataIndex: 'dataStartTime',
      sorter: (a, b) => new Date(a.dataStartTime).getTime() - new Date(b.dataStartTime).getTime(),
    },
    {
      title: '有效截止日期',
      dataIndex: 'dataEndTime',
      sorter: (a, b) => new Date(a.dataEndTime).getTime() - new Date(b.dataEndTime).getTime(),
    },
  ]

  return {
    localSearchList,
    sceneSearchList,
  }
}
