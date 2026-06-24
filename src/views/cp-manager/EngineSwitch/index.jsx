import React, { useState, useRef, useCallback } from 'react'
import ProTable from '@ant-design/pro-table'

import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import { Button, message, Modal, Space } from 'antd'
import {
  batchAddRelease,
} from '@/services/cp-manager'
import {
  queryPageList,
  batchDelete,
  enable,
} from '@/services/cp-manager/engine-switch'
import { useParams } from 'react-router-dom'
import { getEnumMap, getNewEnumMap } from '@/utils'
import { connect } from 'react-redux'
import CommonStatus from '@/components/CommonStatus'
import { runtimeStatus } from '@/utils/enum'
import AuthWrapper, { isCanOption } from '@/components/AuthWrapper'
import LinkButton from '@/components/LinkButton'
import SceneManageTest from '@/components/SceneManageTest'
import Apply from '@/components/Apply'
import CommonShoping from '@/components/CommonShoping'
import { sourceChannelOrig } from '@/components/flow/config'
function TableList(props) {
  const { goto, eventPointSelect, riskDomainSelect, eventPointRead, eventPointWrite, roles } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const riskDomainSelectMap = getEnumMap(riskDomainSelect)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [selectedRow, setSelectedRow] = useState([])
  const [testModalOpen, setTestModalOpen] = useState(false)
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  const { tenantId } = useParams()
  const decisionRegionMap = sourceChannelOrig.reduce((acc, curr) => {
    acc[curr.value] = curr.label
    return acc
  }, {})
  const initColumns = [
    {
      title: 'CP名称',
      dataIndex: 'epNos',
      valueType: 'select',
      valueEnum: eventPointSelectMap,
      fieldProps: () => {
        return {
          allowClear: true,
          showSearch: true,
        }
      },
      hideInTable: true,
    },
    {
      title: 'CP名称',
      dataIndex: 'epNoCn',
      hideInSearch: true,
      width: 150,
    },
    {
      title: '切流中文',
      dataIndex: 'name',
      hideInSearch: true,
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      hideInTable: true,
      valueEnum: runtimeStatus,
    },
    {
      title: '切流英文',
      dataIndex: 'code',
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
      title: '决策区域',
      dataIndex: 'decisionRegion',
      hideInSearch: true,
      render: (_, record) => {
        if (record?.decisionRegion) {
          return decisionRegionMap[record.decisionRegion] || record.decisionRegion
        }
        return '-'
      },
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '流量比例',
      dataIndex: 'flowRatio',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '新老引擎验证转发',
      dataIndex: 'isForwardVerifyFlow',
      hideInSearch: true,
      ellipsis: true,
      valueType: 'select',
      valueEnum: {
        true: '启用',
        false: '停用',
      },
      hideInTable: !isCanOption(roles, 'B00000162'),
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.createAt - b.createAt,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      ellipsis: true,
    },
    {
      title: '修改时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
      sorter: (a, b) => a.updateAt - b.updateAt,
    },
    {
      title: '修改人',
      dataIndex: 'updateUserName',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 120,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = [
          <AuthWrapper key="handle" auth={['B00000375']}>
            <LinkButton
              key="view"
              onClick={() => { window.open(`/cp-manager/engine-switch/detailsView?ruleNo=${record.code}`) }}
            >
              查看
            </LinkButton>
          </AuthWrapper>,
           <AuthWrapper key="handle2" auth={['B00000074']}>
            <Space>
              <CommonShoping
                record={record}
                key="shopping"
                ruleCartType={'EVENT_ROUTE_CONFIG'}
                reload={reload}
                ruleNo={record?.code}
              />
            </Space>
          </AuthWrapper>,
        ]
        return arr
      },
    },
  ]

  const onSelectChange = (selectedRowKeys, selectedRow) => {
    setSelectedRowKeys(selectedRowKeys)
    setSelectedRow(selectedRow)
  }
  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchDelete({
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
        } else {
          close()
        }
      },
    })
  }

  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'EVENT_ROUTE_CONFIG',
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
        } else if (res.code == 1) {
          message.warning(res.body)
          reload()
        } else {
          close()
        }
      },
    })
  }

  const handleBatchONOFF = async (val) => {
    let res = await enable({
      ...val,
      enable: batchType === 'online' ? true : false,
      nos: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      setSelectedRow([])
      reload()
    } else if (res.code === '1') {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setSelectedRow([])
      reload()
    }
    setBatchVisible(false)
  }

  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])

  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])

  const onTest = () => {
    setTestModalOpen(true)
  }
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="code"
        actionRef={actionRef}
        formRef={formRef}
        request={(params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            epNos: params?.epNos ? [params.epNos] : [],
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
              key="create"
              type="primary"
              disabled={!isCanOption(roles, ['B00000376'])}
              onClick={() => {
                window.open('/cp-manager/engine-switch/details')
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
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        scroll={{
          x: 1800,
        }}
        toolBarRender={() => [
          <AuthWrapper key="handle" auth={['B00000375']}>
            <Button key="test" onClick={onTest}>
              测试
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['B00000377']}>
            <Button key="del" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
              批量删除
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['B00000376']}>
            <Button key="show" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
              批量申请上线
            </Button>
            <Button key="out" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
              批量申请下线
            </Button>
          </AuthWrapper>,
          <AuthWrapper key="handle" auth={['shopping_cart:add', 'B00000074']}>
            <Button
              key="add"
              disabled={selectedRowKeys.length === 0}
              onClick={handleBatchAddRelease}>
              批量添加到待验证清单
            </Button>
          </AuthWrapper>,
        ]}
      ></ProTable>
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
      <SceneManageTest
        open={testModalOpen}
        onClose={() => setTestModalOpen(false)}
        epNoEnum={eventPointRead.selectMap}
        testType="engineSwitch"
      />
    </>
  )
}
function mapStateToProps(state) {
  const {
    enumList: { eventPointSelect, riskDomainSelect },
  } = state.common
  return { eventPointSelect, riskDomainSelect }
}
export default connect(mapStateToProps)(TableList)
