import React, { useState, useRef, useEffect, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Tooltip, Tag, Popover } from 'antd'
import { batchAddRelease } from '@/services/feature-manage'
import {
  deciTreeList,
  deciTreeEnable,
  deciTreeBatchDelete,
  getEnableFlowList,
  getSelectorList,
} from '@/services/flow'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import { connect } from 'react-redux'
import Apply from '../../FeatureManage/Feature/Modal/Apply'
import { isCanOption } from '@/utils/member'
import AuthWrapper from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import { runtimeStatus } from '@/utils/enum'

function Index(props) {
  const { goto, roles, userInfo, eventPoint, eventPointRead } = props
  const actionRef = useRef()
  const formRef = useRef()
  const [list, setList] = useState([])
  const [masterFlow, setMasterFlow] = useState({})
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectorMap, setSelectorMap] = useState({})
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
        return record?.epNos?.map((item, i) => {
          return <p key={i}>{item}</p>
        })
      },
    },
    {
      title: '决策子流名称',
      dataIndex: 'treeNo',
      width: 260,
      render: (_, record) => {
        return (
          <Tooltip title={record?.treeNo}>
            {record?.temporaryTag && <Tag color="purple">暂存</Tag>}
            <span>
              {record?.treeNo}
              {/* {record.treeNo.length > 20 ? `${record.treeNo.substr(0, 20)}...` : record.treeNo} */}
            </span>
          </Tooltip>
        )
      },
    },
    {
      title: '描述',
      dataIndex: 'treeDesc',
    },
    {
      title: '选择器',
      dataIndex: 'selectorNo',
      valueType: 'select',
      ellipsis: true,
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      valueEnum: selectorMap,
    },
    {
      title: 'Action配置编号',
      dataIndex: 'pushActionCodes',
      hideInSearch: true,
      render: (_, record) => {
        if (!record?.pushActionCodes) {
          return ''
        }
        if (record?.pushActionCodes?.length <= 3) {
          return (
            <>
              {record?.pushActionCodes[0]}
              <br />
              {record?.pushActionCodes[1]}
              <br />
              {record?.pushActionCodes[2]}
            </>
          )
        } else {
          const content = (
            <div>
              {record?.pushActionCodes.map((item, index) => (
                <p key={`team_${index}`}>{item}</p>
              ))}
            </div>
          )

          return (
            <Popover content={content} title="Action配置编号">
              {record?.pushActionCodes[0]}
              <br />
              {record?.pushActionCodes[1]}
              <br />
              {record?.pushActionCodes[2]}
            </Popover>
          )
        }
      },
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '主决策流',
      dataIndex: 'masterDecisionFlowNo',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      valueEnum: masterFlow,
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
            <AuthWrapper auth={['nse_decision_tree:view', 'B00000050']}>
              <a
                key="edit"
                target="_blank"
                rel="noreferrer"
                href={`/flow/deciTree/detailsView?ruleNo=${record?.treeNo}`}>
                查看
              </a>
            </AuthWrapper>
            <AuthWrapper auth={['nse_decision_tree:edit', 'B00000051']}>
              <LinkButton
                key="copy"
                onClick={()=>{window.open(`/flow/deciTree/details?type=copy&ruleNo=${record?.treeNo}`)}}
              >
                复制
              </LinkButton>
            </AuthWrapper>
            <AuthWrapper auth={['B00000074']}>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'DECISION_TREE'}
                reload={reload}
                ruleNo={record?.treeNo}
              />
            </AuthWrapper>
          </>,
        ]
      },
    },
  ]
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
   * 编辑
   * @param {object} record
   */
  const onEdit = async (record) => {
    console.log(record)
    goto(`/feature-manage/data-view/detail?type=edit`)
  }

  /**
   * 查看
   * @param {object} record
   */
  const onView = (record) => {
    goto(`/flow/deciTree/detailsView?ruleNo=${record.treeNo}`)
  }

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
    const { body = [], code, message } = await deciTreeList(relParams)

    setList(body)
  }
  useEffect(() => {
    ;(async () => {
      const flow = {}
      const result = await getEnableFlowList()
      if (result.code == '0') {
        result.body.forEach((item) => {
          flow[item.value] = `${item.value}`
        })
        setMasterFlow(flow)
      }
    })()
  }, [])

  /**
   * 删除
   * @param {string} id
   */
  const onDelete = (id) => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await deciTreeBatchDelete({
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
    let res = await deciTreeEnable({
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
        ruleCartType: 'DECISION_TREE',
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
        rowKey="treeNo"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {
          console.log(params)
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
                  disabled={!isCanOption(roles, ['nse_decision_tree:edit', 'B00000051'])}
                  onClick={() => {
                    window.open(`/flow/deciTree/details`)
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
          if (isCanOption(roles, ['nse_decision_tree:edit', 'B00000051'])) {
            arr.push(
              ...[
                <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                  批量申请下线
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['shopping_cart:add', 'B00000074'])) {
            arr.push(
              ...[
                <Button
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_decision_tree:delete', 'B00000052'])) {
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
