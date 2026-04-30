/**
 * @Description: 子契约条件列表页
 */
import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space } from 'antd'
import {
  queryPageList,
  deleteById,
  applyEnable,
} from '@/services/cp-manager/sub-contract-condition'
import { batchAddRelease } from '@/services/cp-manager'
import { getNewEnumMap } from '@/utils'
import { connect } from 'react-redux'
import Apply from '@/views/FeatureManage/Feature/Modal/Apply'
import CommonStatus from '@/components/CommonStatus'
import CommonShoping from '@/components/CommonShoping'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'

function TableList(props) {
  const { goto, roles, eventPointRead } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')

  const initColumns = [
    {
      title: '条件编号',
      dataIndex: 'conditionNo',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '接入点',
      dataIndex: 'epNo',
      valueType: 'select',
      valueEnum: eventPointSelectMap,
      fieldProps: () => {
        return {
          allowClear: true,
          showSearch: true,
        }
      },
      render: (_, record) => {
        return <span>{eventPointSelectMap?.[record?.epNo]?.text || record?.epNo}</span>
      },
    },
    {
      title: '关联子契约',
      dataIndex: 'subContractName',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '条件表达式',
      dataIndex: 'conditionExpression',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
      sorter: (a, b) => a.priority - b.priority,
      width: 80,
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
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.createAt - b.createAt,
      ellipsis: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 180,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        return [
          <AuthWrapper auth={['sub_contract_condition:view']} key="view">
            <LinkButton
              key="view"
              onClick={() => {
                window.open(
                  `/cp-manager/sub-contract-condition/detailsView?ruleNo=${record.conditionNo}`
                )
              }}>
              查看
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['sub_contract_condition:edit']} key="edit">
            <LinkButton
              key="edit"
              onClick={() => {
                window.open(
                  `/cp-manager/sub-contract-condition/details?ruleNo=${record.conditionNo}&type=edit`
                )
              }}>
              编辑
            </LinkButton>
          </AuthWrapper>,
          <AuthWrapper auth={['sub_contract_condition:view']} key="shopping">
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'SUB_CONTRACT_CONDITION'}
              reload={reload}
              ruleNo={record?.conditionNo}
            />
          </AuthWrapper>,
        ]
      },
    },
  ]

  /**
   * 批量删除
   */
  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        let res = await deleteById({
          nos: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
          setSelectedRowKeys([])
          reload()
        } else if (res.code === '1') {
          message.warning(res?.message)
          setSelectedRowKeys([])
          reload()
        }
      },
    })
  }

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'SUB_CONTRACT_CONDITION',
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
          message.success(`${res.body}` || '操作成功')
          reload()
          setSelectedRowKeys([])
        } else if (res.code == 1) {
          message.warning(res?.body)
          reload()
          setSelectedRowKeys([])
        } else {
          close()
        }
      },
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
      message.success(res.message || '操作成功')
      setSelectedRowKeys([])
      reload()
    } else if (res.code === '1') {
      message.warning(res?.message)
      setSelectedRowKeys([])
      reload()
    }
    setBatchVisible(false)
  }

  const onSelectChange = (selectedRowKeys) => {
    setSelectedRowKeys(selectedRowKeys)
  }

  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])

  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="conditionNo"
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            epNos: params?.epNo ? [params.epNo] : [],
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          return queryPageList(relParams)
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: 100,
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <Button
              icon={<PlusOutlined />}
              // disabled={!isCanOption(roles, ['sub_contract_condition:edit'])}
              key="create"
              type="primary"
              onClick={() => {
                window.open('/cp-manager/sub-contract-condition/details')
              }}>
              新建
            </Button>,
          ],
        }}
        manualRequest={false}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        tableAlertRender={({ selectedRowKeys }) => (
          <Space size={24}>
            <span>已选 {selectedRowKeys.length} 项</span>
          </Space>
        )}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        toolBarRender={() => [
          <AuthWrapper key="delete" auth={['sub_contract_condition:edit']}>
            <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
              批量删除
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="publish" auth={['sub_contract_condition:publish']}>
            <Space>
              <Button key="online" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                批量申请上线
              </Button>
              <Button key="offline" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                批量申请下线
              </Button>
            </Space>
          </AuthWrapper>,
          <AuthWrapper key="shopping" auth={['shopping_cart:add', 'B00000074']}>
            <Button
              key="addRelease"
              disabled={selectedRowKeys.length === 0}
              onClick={handleBatchAddRelease}>
              批量添加到待验证清单
            </Button>
          </AuthWrapper>,
        ]}></ProTable>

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
    enumList: { eventPointSelect },
  } = state.common
  return { eventPointSelect }
}

export default connect(mapStateToProps)(TableList)
