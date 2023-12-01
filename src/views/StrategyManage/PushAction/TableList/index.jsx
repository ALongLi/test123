import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import { batchAddRelease } from '@/services/strategy-manage'
import {
  getExecutionTypes,
  getActionList,

  applyEnable,
  deleteActionPush,
} from '@/services/strategy-manage/push-action'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, TreeSelect } from 'antd'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
import Apply from '../Modal/Apply'

import LinkButton from '@/components/LinkButton'
import { runtimeStatus } from '@/utils/enum'
import './index.scss'
export const getEnumMap = (enumMap = []) => {
  let newEnumMap = {}
  enumMap.forEach((item) => {
    if (item?.key) {
      newEnumMap[item?.key] = {
        text: item?.desc,
      }
    }
  })
  return newEnumMap
}
function TableList(props) {
  const {
    goto,
    roles,
    treeData,
    eventPoint: { list },
  } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [syncExecuteEmun,setSyncExecuteEmun] = useState({})
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end
  // const treeDataEnumMap = getEnumMap(treeData)
  const eventPointMap = getEnumMap(list)
  console.log("eventPointMap--",eventPointMap)
  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNo',
      valueEnum: eventPointMap,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      hideInTable: true,
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
      render: (_, record) => {
        return record.epNos?.join(',')
      },
      
      hideInSearch: true,
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Action推送配置编号',
      dataIndex: 'actionNo',
     
    },
    {
      title: 'Action推送配置描述',
      dataIndex: 'actionDesc',
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '推送方式',
      dataIndex: 'syncExecute',
      hideInTable: true,
      valueEnum: syncExecuteEmun,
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
                window.open(`/strategy-manage/push-action/detailsView?actionNo=${record.actionNo}`)
              }}>
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_fast_rule:edit'])) {
          arr.push(
            ...[
              <LinkButton
                key="copy"
                goto={goto}
                href={`/strategy-manage/push-action/details?type=copy&actionNo=${record.actionNo}`}>
                复制
              </LinkButton>,
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'FAST_RULE'}
                reload={reload}
                actionNo={record?.actionNo}
              />,
            ]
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
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'FAST_RULE',
        actionNo: item,
      }
    })
    Modal.confirm({
      title: '确认批量添加到待验证清单吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchAddRelease(param)
        if (res.code === '0') {
          message.success(res?.message || '操作成功')
          setSelectedRowKeys([])
          reload()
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
  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await applyEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      reload()
    }
    setBatchVisible(false)
  }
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
        let res = await deleteActionPush({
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
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])
  const getEnumStatus = (enumMap = []) => {
    let newEnumMap = {}
    enumMap.forEach((item) => {
      
      item?.key ? newEnumMap[item?.key] =item?.desc : ''
     }
    )
    return newEnumMap
  }
  useEffect(() => {
    (async () => {
      const { code, body, message: msg } = await getExecutionTypes()
      if (code == '0') {
       
        const pushExcute =  getEnumStatus(body)
         setSyncExecuteEmun(pushExcute)
         console.log("body---",body,pushExcute)
      }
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
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return getActionList(relParams)
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '140',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              disabled={!isCanOption(roles, ['nse_fast_rule:edit'])}
              onClick={() => {
                goto(`/strategy-manage/push-action/details?type=add`)
              }}>
              新建
            </Button>,
          ],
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
          if (isCanOption(roles, ['nse_fast_rule:edit'])) {
            arr.push(
              ...[
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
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
      {/* 批量申请上线/下线 */}
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    ruleCategoryList: { treeData },
    userInfo,
  } = state.common
  return { treeData, userInfo }
}
export default connect(mapStateToProps)(TableList)
