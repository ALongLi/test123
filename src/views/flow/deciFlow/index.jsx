import React, { useState, useRef, useEffect, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Tooltip, Tag } from 'antd'
import { batchAddRelease } from '@/services/feature-manage'
import {
  getMasterList,
  masterFlowEnable,
  masterBatchDelete,
  getSelectorList,
} from '@/services/flow'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import { connect,useSelector } from 'react-redux'
import Apply from '../../FeatureManage/Feature/Modal/Apply'
import { isCanOption } from '@/utils/member'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { runtimeStatus } from '@/utils/enum'

function Index(props) {
  const { goto, roles,eventPointRead } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [list, setList] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectorMap, setSelectorMap] = useState({})
  const eventPoint = useSelector(({ common }) => common?.eventPoint)

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')

  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      valueEnum: eventPointRead?.selectMap,
      render: (_, record) => {
        return record?.epNos?.map((item) => {
          return <p key={item}>{item}</p>
        })
      },
      
    },
    {
      title: '主决策流名称',
      dataIndex: 'flowNo',
      width: 260,
      render: (_, record) => {
        return (
          <Tooltip title={record.flowNo}>
            {record.temporaryTag && <Tag color="purple">暂存</Tag>}
            <span>
              {record.flowNo}
              {/* {record.flowNo.length > 20 ? `${record.flowNo.substr(0, 20)}...` : record.flowNo} */}
            </span>
          </Tooltip>
        )
      },
    },
    {
      title:'决策指标',
      dataIndex:'decisionIndicators',
      hideInTable:true
    },
    {
      title: '描述',
     // ellipsis: true,
    //  width: 200,
      dataIndex: 'flowDesc',
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '选择器',
      dataIndex: 'selectorNo',
      valueType: 'select',
     // ellipsis: true,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      hideInTable: true,
      valueEnum: selectorMap,
    },
    {
      title: '选择器',
      dataIndex: 'selectorNos',
      hideInSearch: true,
      width: 300,
      render: (_, record) => {
        return (
          <Tooltip title={record?.selectorNos?.join(',')}>
         
            {record?.selectorNos?.map((item) => {
              return <Tag style={{marginBottom:"5px",maxWidth:'100%',textOverflow:'ellipsis',whiteSpace:'nowrap',overflow:'hidden'}} key={item}>{item}</Tag>
            })}
           
          </Tooltip>
        )
      },
    },
    {
      title: '状态',
      hideInSearch: true,
      render: (_, record) => {
        return <CommonStatus record={record} />
      },
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAtFrom',
      valueType: 'date',
      hideInTable: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAtFrom',
      valueType: 'date',
      hideInTable: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 150,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        return [
          <>
            <AuthWrapper auth={['nse_master_flow:view']}>
              <a
                key="edit"
                onClick={()=>{
                  window.open(`/flow/deciFlow/detailsView?ruleNo=${record.flowNo}`)
                }}>
                查看
              </a>
            </AuthWrapper>
            {/* <AuthWrapper auth={['nse_master_flow:edit']}>
              <a
                key="copy"
                onClick={() => {
                  goto(`/flow/deciFlow/details?type=copy&ruleNo=${record.flowNo}`)
                }}>
                复制
              </a>
            </AuthWrapper> */}
            <AuthWrapper auth={['nse_master_flow:edit']}>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'MASTER_DECISION_FLOW'}
                reload={reload}
                ruleNo={record?.flowNo}
              />
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]
  // /**
  //  * 编辑
  //  * @param {object} record
  //  */
  // const onEdit = async (record) => {
  //   console.log(record)
  //   goto(`/feature-manage/data-view/detail?type=edit`)
  // }

  // /**
  //  * 查看
  //  * @param {object} record
  //  */
  // const onView = (record) => {
  //   goto(`/flow/deciFlow/detailsView?ruleNo=${record.flowNo}`)
  // }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
    setSelectedRowKeys([])
  }, [])

  const getData = async (values = {}) => {
    const relParams = {
      ...values,
      pageNo: 1,
      pageSize: 1000,
      epNos: values?.epNos ? [values.epNos] : [],
    }
    const { body = [] } = await getMasterList(relParams)

    setList(body)
  }
  useEffect(() => {
    ;(async () => {
      let selectMap = {}
      const result = await getSelectorList()
      if (result.code == '0') {
        result.body.forEach((item) => {
          selectMap[item.selectorNo] = `${item.selectorNo}`
        })
        setSelectorMap(selectMap)
      }
    })()
  }, [])

  /**
   * 删除
   * @param {string} id
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await masterBatchDelete({
          nos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        } else {
          message.error(res.message || '删除失败,请重试!!!')
        }
      },
      // centered: true,
    })
  }

  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await masterFlowEnable({
      ...val,
      enable: batchType === 'online' ? true : false,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      // message.success(res.body || `批量${ batchType === 'online'  ? '上线' : '下线'}成功`)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else {
      message.success(res.message || `批量${batchType === 'online' ? '上线' : '下线'}失败，请重试`)
    }
  }

  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'MASTER_DECISION_FLOW',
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
          message.success(`批量添加到待验证清单成功${res.body}`)
          setSelectedRowKeys([])
          reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
      // centered: true,
    })
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="flowNo"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          await getData(params)
          // const relParams = {
          //   ...params,
          //   pageNo: 1,
          //   pageSize:1000,
          //   epNo: params.epNos,
          //   updateUser: params.updateUserName,
          // }
          // delete relParams.current
          // delete relParams.epNos
          // delete relParams.updateUserName
          // const { body, code, message: msg } = await getSelectorList(relParams)

          // return {
          //   data: body || [],
          //   success: true,
          //   total: body || [],
          // }
        }}
        dataSource={list}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = []
            arr.push(
              ...[
                ...dom.reverse(),
                <Button
                  icon={<PlusOutlined />}
                  key="submit"
                  type="primary"
                  disabled={!isCanOption(roles, ['nse_master_flow:edit'])}
                  onClick={() => {
                    goto(`/flow/deciFlow/details`)
                  }}>
                  新建
                </Button>,
              ]
            )
            return arr
          },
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
          if (isCanOption(roles, ['nse_master_flow:edit'])) {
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
          if (isCanOption(roles, ['nse_master_flow:delete'])) {
            arr.push(
              <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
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
    featureList: { treeData },
    userInfo,
    eventPoint,
  } = state.common
  return { treeData, userInfo, eventPoint }
}
export default connect(mapStateToProps)(Index)
