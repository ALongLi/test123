import React from 'react'
import { Button, Tooltip, Card } from 'antd'
// import { DownOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { queryHistoryPageList } from '@/services/cp-manager'

const SceneLog = (props) => {
  const { param, goto } = props
  const columns = [
    {
      title: '版本号 ',
      dataIndex: 'sceneContractVersion',
    },
    {
      title: '类别',
      dataIndex: 'status',
      valueEnum: {
        DRAFT: { text: '草稿版本', status: 'Warning' },
        FREEZING: { text: '冻结版本', status: 'Success' },
        ONLINE: { text: '线上版本', status: 'Processing' },
        RELEASE: { text: '历史版本', status: 'Default' },
      },
    },
    {
      title: '变更描述',
      dataIndex: 'comment',
      width: 120,
    },
    {
      title: ' 更新人',
      dataIndex: 'updateUserName',
      // ellipsis: true,
      // copyable: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      // valueType: 'dateTime',
      // sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '操作',
      width: 100,
      key: 'option',
      valueType: 'option',
      fixed: 'right',
      render: (_, record) => {
        return [
          <a
            key="link2"
            onClick={() => {
              goto(
                `/cp-manager/cp-info/details?sceneCode=${record?.sceneCode}&sceneContractVersion=${record?.sceneContractVersion}&type=view`
              )
            }}>
            查看
          </a>,
          <a
            key="link"
            onClick={() => {
              goto(
                `/cp-manager/cp-info/details?sceneCode=${record?.sceneCode}&sceneContractVersion=${record?.sceneContractVersion}&type=edit`
              )
            }}>
            编辑
          </a>,
        ]
      },
    },
  ]

  return (
    <Card title="版本信息">
      <ProTable
        columns={columns}
        request={async (params, sorter, filter) => {
          // 表单搜索项会从 params 传入，传递给后端接口。
          console.log(params, sorter, filter)
          const relParams = {
            ...param,
            pageNo: params.current,
            pageSize: params.pageSize,
          }
          return queryHistoryPageList(relParams)
        }}
        rowKey="id"
        pagination={{
          showQuickJumper: true,
          defaultPageSize: 10,
        }}
        search={false}
        dateFormatter="string"
        headerTitle=""
        toolBarRender={() => []}
      />
    </Card>
  )
}
export default SceneLog
