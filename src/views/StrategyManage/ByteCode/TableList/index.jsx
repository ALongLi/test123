
import CommonStatus from '@/components/CommonStatus'
import { batchAddRelease } from '@/services/strategy-manage'
import {
  getByteCode,
  deleteByteCode,
} from '@/services/strategy-manage/byte-code'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, TreeSelect } from 'antd'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'

import './index.scss'
function TableList(props) {
  const {
    goto,
    roles,
  } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])


  const initColumns = [
  
    {
      title: 'Action推送配置编号',
      dataIndex: 'actionNo',
     
    },
    {
      title: 'Action推送配置描述',
      dataIndex: 'actionDesc',
    },
 
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      width:80
      // hideInTable: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      // hideInTable: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      width:80
      // hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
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
        if (isCanOption(roles, ['nse_fast_rule:view'])) {
          arr.push(
            <a
              key="view"
              onClick={()=>{
                window.open(`/strategy-manage/rule-speed/detailsView?actionNo=${record.actionNo}`)
              }}>
              查看
            </a>
          )
        }
        return arr
      },
    },
  ]
  // /**
  //  * 查看
  //  * @param {object} record
  //  */
  // const onView = (record) => {
  //   goto(`/strategy-manage/rule-speed/detailsView?actionNo=${record.actionNo}`)
  // }

  

  /**
   * 删除
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await deleteByteCode({
          fname: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  useEffect(() => {
    (async () => {
        console.log(1111)
    })()
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="actionNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            
            
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return getByteCode(relParams)
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '140',
        }}
        manualRequest={false}
        scroll={{
          x: 1300,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        toolBarRender={() => {
          let arr = []
          
          if (isCanOption(roles, ['nse_fast_rule:delete'])) {
            arr.push(
              <Button key="out" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
        }}
        tableAlertRender={false}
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
function mapStateToProps(state) {
  const {
    userInfo,
  } = state.common
  return {  userInfo }
}
export default connect(mapStateToProps)(TableList)
