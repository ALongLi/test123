import React, { useRef, useEffect, useState, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { querystring } from '@ctrip/nfes-util'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { message, Modal } from 'antd'
import { Link } from 'react-router-dom'
import { requestNSE as request } from '@/config/request'
import LinkButton from '@/components/LinkButton'
import { auditEnabled } from '@/services/list-rule'
import { getDetail } from '@/services/list-rule'

// const { confirm } = Modal

const CommonHistoryList = (props) => {
  const { ruleNo, editAuth = true, data = [] } = props
  const [dataSource, setDataSource] = useState([])
  const actionRef = useRef()
  // const [pagePath, setPagePath] = useState('')
  const ruleVersion = querystring('ruleVersion', location.href)

  const reload = async () => {
    const details = await getDetail({ ruleNo })
    if (details.code == '0' && details.body.historyVos) {
      setDataSource(details.body.historyVos)
    }
  }

  useEffect(() => {
    setDataSource(data)
  }, [data])


  const initColumns = [
    {
      title: '配置编号',
      dataIndex: 'ruleNo',
    },
    {
      title: '版本号',
      dataIndex: 'version',
    },
    {
      title: '类别',
      dataIndex: 'status',
      render: (val, record) => {
        let title = ''
        if (val == 1) {
          title = '草稿版本'
        } else if (val == 2) {
          title = '历史版本'
        } else if (val == 3) {
          title = '线上版本'
        }
        return <span>{title}</span>
      },
    },
    {
      title: '变更描述',
      dataIndex: 'common',
      width: 120,
      ellipsis: true,
    },
    {
      title: '有效期',
      dataIndex: 'valid',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
    },
    {
      title: '上线时间',
      dataIndex: 'onlineTime',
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
            to={`/list-rule/detailsView?ruleNo=${ruleNo}&ruleVersion=${record.id}`}
            key="view">
            查看
          </Link>,
        ]
        if (editAuth) {
          btns.push(
            <Link
              id="edit"
              to={`/list-rule/details?ruleNo=${ruleNo}&ruleVersion=${record.id}&type=edit`}
              key="edit">
              编辑
            </Link>
          )
          {
            record.status == 1 &&
              btns.push(
                <LinkButton
                  onClick={() => {
                    handlStatus(record.id)
                  }}>
                  审核并启用
                </LinkButton>
              )
          }
        }
        return btns
      },
    },
  ]
  
  const handlStatus = async (hisId) => {
    Modal.confirm({
      title: `确认启用吗`,
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await auditEnabled({
          historyId: String(hisId),
        })
        if (res.code === '0') {
          message.success(`操作成功`)
          reload()
        } else {
          message.error(res?.message)
          close()
        }
      },
      // centered: true,
    })
  }


  return !ruleVersion ? (
    <ProTable
      headerTitle={'版本信息'}
      rowKey="id"
      columns={initColumns}
      actionRef={actionRef}
      pagination={{
        pageSize: 10,
      }}
      dataSource={dataSource}
      search={false}
      manualRequest={false}
      size="large"
      options={{ density: false }}
    />
  ) : null
}

export default CommonHistoryList
