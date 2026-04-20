import { requestNSE as request } from '@/config/request'
import { draftPreCheck } from '@/services/request'
import * as clogging from '@/utils/clogging'
import ProTable from '@ant-design/pro-table'
import { querystring } from '@ctrip/nfes-util'
import { useCallback, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
// const { confirm } = Modal

const CommonHistoryList = (props) => {
  console.log('props历史--', props)
  const { ruleNo, historyType, editAuth = true, title = '版本信息' } = props
  const actionRef = useRef()
  // const [pagePath, setPagePath] = useState('')
  const navigate = useNavigate()

  const ruleVersion = querystring('ruleVersion', location.href)
  const pagePath = location.pathname.match(/(\S*)\/(detail|data-config)/)?.[1] || ''
  // useEffect(() => {
  //   // 截取url的pathname 拼接新的操作URL
  //   setPagePath(() => {
  //     // let path = location.pathname.match(/\/antifraud(.*)\//)[1]
  //     let path = location.pathname.match(/(\S*)\/(details|data-config)/)?.[1] || ''
  //     return path
  //   })
  // }, [])

  const reload = useCallback(() => {
    actionRef.current?.reload()
  }, [])
  useEffect(() => {
    reload()
  }, [ruleNo])

  const initColumns = [
    {
      title: '版本号',
      dataIndex: 'version',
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
    // },
    // {
    //   title: '变更描述',
    //   dataIndex: 'commits',
    //   width: 400,
    //   ellipsis: true,
    //   onCell: () => ({
    //     style: { wordBreak: 'break-word' },
    //   }),
    // },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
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
            id="view"
            to={`${pagePath}/detail?ruleNo=${ruleNo}&ruleVersion=${record.version}&type=view`}
            key="view">
            查看
          </Link>,
        ]
        if (editAuth) {
          btns.push(
            <Link
              id="edit"
              // to={`${pagePath}/details?ruleNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`}
              onClick={async (e) => {
                e.preventDefault()
                try {
                  // const canSave = await draftPreCheck(historyType, ruleNo)
                  // if (canSave) {
                  //   const to = `${pagePath}/detail?ruleNo=${ruleNo}&ruleVersion=${record.version}&type=edit`
                  //   navigate(to)
                  // }
                  const to = `${pagePath}/detail?ruleNo=${ruleNo}&ruleVersion=${record.version}&type=edit`
                  navigate(to)
                } catch (error) {
                  console.error('草稿预检错误:', error)
                  clogging.custom({
                    type: 'error',
                    title: '草稿预检错误',
                    message: error.message,
                  })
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
      tableLayout="fixed"
      request={async () => {
        if (ruleNo) {
          const data = await request({
            url: `config/history/list?configId=${ruleNo}`,
            method: 'post',
            urlType: 'dataproxy',
            showMsg: true,
          })
          return {
            data: data?.body.rows || [],
            success: true,
            total: data?.body.totalResults,
          }
        }
        return {
          data: [],
          success: true,
          total: 0,
        }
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
