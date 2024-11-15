import React, { useRef, useEffect, useState } from 'react'
import ProTable from '@ant-design/pro-table'
import { querystring } from '@ctrip/nfes-util'
import { Link } from 'react-router-dom'
import { getSceneSettingHistory } from '@/services/cp-manager'
import { draftPreCheck } from '@/services/request'
const CommonHistoryList = (props) => {
  const { ruleNo, editAuth = true, title = '版本信息' } = props
  const actionRef = useRef()
  const [pagePath, setPagePath] = useState('')
  const ruleVersion = querystring('ruleVersion', location.href)
  useEffect(() => {
    // 截取url的pathname 拼接新的操作URL
    setPagePath(() => {
      // let path = location.pathname.match(/\/antifraud(.*)\//)[1]
      let path = location.pathname.match(/(\S*)\/(details|data-config)/)?.[1] || ''
      return path
    })
  }, [])

  const initColumns = [
    {
      title: '版本号',
      dataIndex: 'version',
      width: 150,
    },
    // {
    //   title: '类别',
    //   dataIndex: 'status',
    //   valueEnum: {
    //     DRAFT: { text: '草稿版本', status: 'Warning' },
    //     FREEZING: { text: '冻结版本', status: 'Success' },
    //     ONLINE: { text: '线上版本', status: 'Processing' },
    //     RELEASE: { text: '历史版本', status: 'Default' },
    //   },
    //   width: 120,
    // },
    {
      title: '变更描述',
      dataIndex: 'comment',
      width: '40%',
      ellipsis: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
    },
    {
      title: '操作',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let btns = [
          <Link
            to={`${pagePath}/detailsView?ruleNo=${ruleNo}&ruleVersion=${record?.version}`}
            key="view">
            查看
          </Link>,
        ]
        if (editAuth) {
          btns.push(
            <Link
              // to={`${pagePath}/details?ruleNo=${ruleNo}&ruleVersion=${record?.version}&type=edit`}
              onClick={async (e) => {
                e.preventDefault();
                try {
                  const canSave = await draftPreCheck(historyType, ruleNo)
                  if (canSave) {
                    const to = `${pagePath}/details?ruleNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`
                    window.location.href = to;
                  }
                } catch (error) {
                  console.error('草稿预检错误:', error);
                }
              }}
              key="edit">
              编辑
            </Link>
          )
        }
        return btns
      },
    },
  ]

  return !ruleVersion ? (
    <ProTable
      headerTitle={title}
      rowKey="ruleVersion"
      columns={initColumns}
      actionRef={actionRef}
      request={() => {
        return getSceneSettingHistory({
          sceneCode: ruleNo,
        })
      }}
      pagination={{
        pageSize: 10,
      }}
      search={false}
      manualRequest={false}
      size="large"
      options={{ density: false }}
    />
  ) : null
}

export default CommonHistoryList
