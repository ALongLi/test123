import CommonShoping from '@/components/CommonShoping'
import CommonStatus from '@/components/CommonStatus'
import { batchAddRelease } from '@/services/strategy-manage'
import {
  getExecutionTypes,
  getActionList,
  applyEnable,
  deleteActionPush,
} from '@/services/strategy-manage/cut-flow'
import { getAllScenesForCPS } from '@/services/common'
import { isCanOption } from '@/utils/member'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, TreeSelect } from 'antd'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { connect } from 'react-redux'
import Apply from '../Modal/Apply'
import { resultCode, cloudOrigin } from '@/components/flow/config'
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
  const [syncExecuteEmun, setSyncExecuteEmun] = useState({})
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const [scenes,setScenes]=useState({list:[],map:{}})
  // 批量上下线 --end
  const eventPointMap = getEnumMap(list)
  const cloudOriginObj = cloudOrigin.reduce((acc, curr) => {  
    acc[curr.value] = `${curr.label}（${curr.value}）`;  
    return acc;  
  }, {});  
  console.log("cloudOriginObj--",cloudOriginObj)
  const initColumns = [
    {
      title: 'CP点',
      dataIndex: 'epNo',
      render: (_, record) => {
        return record.epNo
      },
      valueEnum: eventPointMap,
      fieldProps: {
        showSearch: true,
        allowClear: true,
        onChange: async (value) => {
          // const { list, map } = await getAllScenesForCPS({
          //   epNos: [value],
          //   ruleNo: '',
          //   ruleType: 'PUSH_ACTION',
          // })
          // formRef?.current?.setFieldsValue({
          //   sceneCodes: '',
          // })
          // setScenes({ list, map })
        },
      },
      width: 200,
      ellipsis: true,
    },
   
    {
      title: '场景',
      dataIndex: 'sceneCode',
      valueEnum: eventPointMap,
      hideInSearch: true,
    
    },
    {
      title: '切流描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '决策区域',
      dataIndex: 'decisionLoc',
      // width: 120,
      valueType: 'select',
     
      fieldProps: {
        options: cloudOrigin,
      },
      render: (_, record) => {
        if(record?.decisionLoc){
          return cloudOriginObj[record?.decisionLoc]
        }else{
          return '-'
        }
       
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '创建人',
      hideInTable: true,
      dataIndex: 'createUserName',
    },
    
    {
      title: '更新人',
      hideInTable: true,
      dataIndex: 'updateUserName',
    },
    {
      title: '已运行次数/最大运行次数',
      dataIndex: 'runTimes',
      hideInSearch: true,
      render: (_, record) => {
        if(record?.runTimes != null && record?.maxRunTimes != null){
          return <span>{`${record?.runTimes}/${record?.maxRunTimes}`}</span>
        }else{
          return '-'
        }
         
      },

    },
    {
      title: '已运行天数/最大运行天数',
      dataIndex: 'runDays',
      hideInSearch: true,
      render: (_, record) => {
        if(record?.runDays != null && record?.maxRunDays != null){
          return <span>{`${record?.runDays}/${record?.maxRunDays}`}</span>
        }else{
          return '-'
        }
     },
    },
     {
      title: '是否自动失效',
      dataIndex: 'syncExecute',
      hideInSearch: true,
      render: (_, record) => {
     
        return record?.expire == true ? '是' : record?.expire == false ? '否' : ' - '
      },
    },
    
     {
      title: '状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
  
    
    // {
    //   title: '场景',
    //   dataIndex: 'sceneCodes',
    //   valueType: 'select',
    //   fieldProps: {
    //     showSearch: true,
    //     allowClear: true,
    //     options:scenes.list
    //   },
    //   render: (_, record) => {
    //     return record.sceneCodes?.join(',')
    //   },
    // },
    
    // {
    //   title: '状态',
    //   dataIndex: 'draftEnable',
    //   hideInSearch: true,
    //   render: (_, record) => {
    //     return <CommonStatus record={record} />
    //   },
    // },
    // {
    //   title: '推送方式',
    //   dataIndex: 'syncExecute',
    //   valueEnum: syncExecuteEmun,
    //   render: (_, record) => {
    //     return record?.syncExecute && <span>{syncExecuteEmun[record?.syncExecute]}</span>
    //   },
    // },
    
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
      width: 80,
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
      width: 80,
      hideInSearch: true,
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
        if (isCanOption(roles, ['nse_push_action:view'])) {
          arr.push(
            <a
              key="view"
              onClick={() => {
                window.open(`/strategy-manage/push-action/detailsView?actionNo=${record.actionNo}`)
              }}>
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['nse_push_action:edit'])) {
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
                ruleCartType={'PUSH_ACTION'}
                reload={reload}
                ruleNo={record?.actionNo}
              />,
            ]
          )
        }
        return arr
      },
    },
  ]

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'PUSH_ACTION',
        ruleNo: item,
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
      actionNos: selectedRowKeys,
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
          actionNos: selectedRowKeys,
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
      item?.key ? (newEnumMap[item?.key] = item?.desc) : ''
    })
    return newEnumMap
  }
  useEffect(() => {
    ;(async () => {
      const { code, body, message: msg } = await getExecutionTypes()
      if (code == '0') {
        const pushExcute = getEnumStatus(body)
        setSyncExecuteEmun(pushExcute)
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
          labelWidth: 'auto',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              key="add"
              type="primary"
              disabled={!isCanOption(roles, ['nse_push_action:edit'])}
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
          if (isCanOption(roles, ['nse_push_action:edit'])) {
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
          if (isCanOption(roles, ['nse_push_action:delete'])) {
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
  const { userInfo } = state.common
  return { userInfo }
}
export default connect(mapStateToProps)(TableList)
