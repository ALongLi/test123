import React, { useState, useRef, useEffect, useImperativeHandle } from 'react'
import { EditableProTable } from '@ant-design/pro-table'
import { Form, Card, Button, Select, Popover, message, Popconfirm, Modal, Table, Space } from 'antd'
import ProTable from '@ant-design/pro-table'
import { ExclamationCircleOutlined } from '@ant-design/icons'
const { confirm } = Modal
import { queryVersionList, queryDiff, revert } from '@/services/business-contract'
import CommonStatus from '@/components/CommonStatus'
import ReactDiffViewer from 'react-diff-viewer-esm'
import { querystring } from '@ctrip/nfes-util'
import './history.ctc.css'
import './history.scss'

function Index(props) {
  const { goto, query } = props
  const { type } = query
  const [dataSource, setDataSource] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [diffView, setDiffView] = useState([])
  const epNo = querystring('epNo', location.href)
  const columns = [
    {
      title: '版本号',
      dataIndex: 'version',
    },
    {
      title: '类别',
      dataIndex: 'status',
      valueEnum: {
        DRAFT: { text: '草稿版本', status: 'Warning' },
        ONLINE: { text: '生产版本(启用)', status: 'Success' },
        OFFLINE: { text: '生产版本(禁用)', status: 'Error' },
      },
    },
    {
      title: '契约描述',
      dataIndex: 'desc',
    },
    {
      title: '变更描述',
      dataIndex: 'comment',
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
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
      render: (_, record,rowIndex) => {
        if(rowIndex==0 && record.status=='ONLINE'){
          //最新一条是生产启用，则不显示版本差异和回退按钮
          return <></>
        }
        return (
          <Space size="middle">
            <a
              onClick={() => {
                showDiff(record.version)
              }}>
              版本差异
            </a>
            {type == 'edit' && record.status!='DRAFT' && (
              //编辑页且状态非草稿，显示回退按钮
              <a
               disable={true}
                onClick={() => {
                  rollback(record)
                }}>
                回退
              </a>
            )}
          </Space>
        )
      },
    },
  ]
  const showDiff = async (version) => {
    const data = await queryDiff({ epNo, version })
    const { body, code } = data
    if (code == '-1') {
      return
    }
    let diffArr = []
    if (body.add.length > 0) {
      diffArr.push(
        <div className="mb20 diffBorder ofa mah500 w100b">
          <ReactDiffViewer
            leftTitle={`当前版本(${version})`}
            rightTitle={`生产版本(${body.diffVersion})`}
            oldValue={''}
            newValue={JSON.stringify(body.add)}
          />
        </div>
      )
    }
    if (body.delete.length > 0) {
      diffArr.push(
        <div className="mb20 diffBorder ofa mah500 w100b">
          <ReactDiffViewer
            leftTitle={`当前版本(${version})`}
            rightTitle={`生产版本(${body.diffVersion})`}
            oldValue={JSON.stringify(body.delete)}
            newValue={''}
          />
        </div>
      )
    }
    body.update?.forEach((item) => {
      let leftTitlt,
        rightTitle,
        leftValue,
        rightValue = ''
      for (let obj in item) {
        if (/^old/.test(obj)) {
          leftTitlt = obj
          leftValue = JSON.stringify(item[obj])
        } else {
          rightTitle = obj
          rightValue = JSON.stringify(item[obj])
        }
      }
      diffArr.push(
        <div className="mb20 diffBorder ofa mah500 w100b">
          <ReactDiffViewer
            leftTitle={`当前版本(${version})`}
            rightTitle={`生产版本(${body.diffVersion})`}
            oldValue={leftValue}
            newValue={rightValue}
          />
        </div>
      )
    })
    setDiffView(diffArr)
    setIsModalOpen(true)
  }
  const rollback = async (record) => {
    const { version } = record
    confirm({
      title: '回退提示',
      icon: <ExclamationCircleOutlined />,
      content: `确定要回退吗`,
      onOk: async () => {
        const result = await revert({ epNo, version })
        if (result.code == '0') {
          Modal.info({
            title: '回退提示',
            content: <div>回退成功</div>,
            onOk() {
              goto('/business-contract/contract-list')
            },
          })
        } else {
          message.error('回退失败')
        }
      },
      onCancel() {
        console.log('Cancel')
      },
    })
  }
  useEffect(() => {
    const result = async () => {
      const data = await queryVersionList({ epNo })
      if (data.code == '0') {
        setDataSource(data.body)
      }
    }
    result()
  }, [])
  return (
    <Card title="历史版本">
      <ProTable
        rowKey="version"
        columns={columns}
        pagination={false}
        search={false}
        dataSource={dataSource}
        size="large"
        options={{ density: false }}
      />
      <Modal
        title="版本比对详情"
        footer={false}
        width={'70%'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false)
        }}>
        {diffView}
      </Modal>
    </Card>
  )
}
export default Index
