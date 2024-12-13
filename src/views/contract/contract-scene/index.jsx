import React, { useState, useRef, useCallback, useEffect } from 'react'
import ProTable from '@ant-design/pro-table'
import ProForm, { ModalForm, ProFormSelect } from '@ant-design/pro-form'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Alert, Button, message, Modal, Select, TreeSelect } from 'antd'
const { confirm } = Modal;
import { queryList } from '@/services/business-contract/bizScene'
import { isCanOption } from '@/utils/member'
// import BloodLine from '../Modal/BloodLine'
import { connect, useSelector } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import './index.scss'
import './index.ctc.css'

function TableList(props) {
  const { goto, roles, treeData } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointWrite = useSelector(({ common }) => common?.eventPointWrite)
  const [dataSource,setDataSource]=useState([])
  const [scenes, setScenes] = useState({})

  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const initColumns = [
    {
      title: '场景名称',
      dataIndex: 'configNo',
    },
    {
      title: 'CP名称',
      dataIndex: 'epNo',
      width: 200,
      valueEnum: eventPointWrite.selectMap,
    },
    {
      title: '场景描述',
      dataIndex: 'desc',
      hideInSearch:true
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 150,
      valueEnum: {
        DRAFT: '草稿',
        OFFLINE: '已下线',
        ONLINE: '已上线',
      },
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
      hideInSearch:true
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['B00000032'])) {
          arr = [
            <a
              key="view"
              href={`/business-contract/detailsView?epNo=${record.epNo}`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              查看
            </a>,
            <a
              key="view"
              href={`/business-contract/details?epNo=${record.epNo}&type=edit`}
              target="_blank"
              rel="noreferrer"
              id="btnFeatureDetail">
              编辑
            </a>,
          ]
        }

        return arr
      },
    },
  ]



  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  const getList=async(param)=>{
    const result=await queryList(param)
    if(result.code=='0'){
      setDataSource(result.body.data)
    }

  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="epNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: 1,
            pageSize:10000,
            isDraft: true,
          }
          delete relParams.current
          // setUrlState(params)
           getList(relParams)
        }}
        dataSource={dataSource}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="create"
              type="primary"
              id="btnFeatureAdd"
              disabled={!isCanOption(roles, ['B00000031'])}
              onClick={() => {
                goto(`/business-contract/scene/details?type=add`)
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={false}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['B00000031'])) {
            arr.push(
              ...[
                <Button
                  key="show"
                  id="btnBatchOnline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => {
                   // handleBatchONOFF('online')
                  }}>
                  批量申请上线
                </Button>,
                <Button
                  key="out"
                  id="btnBatchOffline"
                  disabled={selectedRowKeys.length === 0}
                  onClick={() => {
                    //handleBatchONOFF('offline')
                  }}>
                  批量申请下线
                </Button>,
              ]
            )
          }
          return arr
        }}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        options={{
          search: false,
          show: false,
          density: false,
          fullScreen: true,
          setting: true,
          reload: false,
        }}></ProTable>
    </>
  )
}

export default TableList
