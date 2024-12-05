import React, { useRef, useEffect, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { querystring } from '@ctrip/nfes-util'
import { Link } from 'react-router-dom'
import { requestNSE as request } from '@/config/request'
import CommonShoping from '@/components/CommonShoping'
import { isCanOption } from '../AuthWrapper'
import { draftPreCheck } from '@/services/request'
import AuthWrapper from '@/components/AuthWrapper'
import { async } from '@antv/x6/lib/registry/marker/main'
// const { confirm } = Modal


const CommonHistoryList = (props) => {
  console.log("props历史--", props)
  const { ruleNo, historyType, editAuth = true, title = '版本信息' } = props
  const actionRef = useRef()
  // const [pagePath, setPagePath] = useState('')
  const ruleVersion = querystring('ruleVersion', location.href)
  const pagePath = location.pathname.match(/(\S*)\/(details|data-config)/)?.[1] || ''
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
      dataIndex: 'ruleVersion',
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
          historyType === 'PUSH_ACTION' ? <Link
            id="view"
            to={`${pagePath}/detailsView?actionNo=${ruleNo}&ruleVersion=${record.ruleVersion}`}
            key="view">
            查看
          </Link>
            : (<Link
              id="view"
              to={`${pagePath}/detailsView?ruleNo=${ruleNo}&ruleVersion=${record.ruleVersion}`}
              key="view">
              查看
            </Link>),
        ]
        if (editAuth) {
          btns.push(
            historyType === 'PUSH_ACTION' ? (<Link
              id="edit"
              // to={`${pagePath}/details?actionNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`}
              onClick={async (e) => {
                e.preventDefault();
                try {
                  const canSave = await draftPreCheck(historyType, ruleNo)
                  if (canSave) {
                    const to = `${pagePath}/details?actionNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`;
                    window.location.href = to;
                  }
                } catch (error) {
                  console.error('草稿预检错误:', error);
                }
              }}
              key="edit">
              编辑
            </Link>)
              : (<Link
                id="edit"
                // to={`${pagePath}/details?ruleNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`}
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
              </Link>)
          )
        }
        if (editAuth && historyType === 'DECISION_TABLE' && record.status !== 'RELEASE') {
          btns.push(
            <Link
              id="editData"
              // to={`${pagePath}/data-config?ruleNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`}
              onClick={async (e) => {
                e.preventDefault();
                try {
                  const canSave = await draftPreCheck(historyType, ruleNo)
                  if (canSave) {
                    const to = `${pagePath}/data-config?ruleNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`
                    window.location.href = to;
                  }
                } catch (error) {
                  console.error('草稿预检错误:', error);
                }
              }}
              key="edit">
              编辑数据
            </Link>
          )
        }
        // if (editAuth && historyType === 'WIDE_TABLE' && record.status !== 'RELEASE') {
        //   btns.push(
        //     <Link
        //       id="editData"
        //       to={`${pagePath}/data-config?ruleNo=${ruleNo}&ruleVersion=${record.ruleVersion}&type=edit`}
        //       key="edit">
        //       编辑数据
        //     </Link>
        //   )
        // }
        if (editAuth && record.canAddCart) {
          btns.push(
            <AuthWrapper auth={['B00000074', 'FP31953']} key="shopping">
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={historyType}
                reload={reload}
                ruleNo={ruleNo}
                ruleVersion={record?.ruleVersion}
              />
            </AuthWrapper>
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
      request={async () => {
        if (ruleNo) {
          const data = await request({
            url: `history/list/${historyType}/${ruleNo}`,
            method: 'GET',
            showMsg: true,
          })
          return {
            data: data?.body || [],
            success: true,
            total: data?.body.length,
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
