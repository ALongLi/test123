import CommonShoping from '@/components/CommonShoping'
import AuthWrapper from '@/components/AuthWrapper'
import { batchAddRelease } from '@/services/strategy-manage'
import { getExperimentList, batchDeleteExperiment, applyExperimentEnable } from '@/services/experiment'
import { getNewEnumMap } from '@/utils'
import { isCanOption } from '@/utils/member'
import CommonStatus from '@/components/CommonStatus'
import { runtimeStatus } from '@/utils/enum'
import { ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import React, { useCallback, useRef, useState } from 'react'
import Apply from '@/components/Apply'

function TableList(props) {
  const { roles, goto, eventPointRead } = props
  const eventPointSelectMap = getNewEnumMap(eventPointRead?.readList)
  const actionRef = useRef()
  const formRef = useRef()
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  const initColumns = [
    {
      title: '接入点',
      dataIndex: 'epNos',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        allowClear: true,
      },
      valueEnum: eventPointSelectMap,
      render: (_, record) => {
        return record.epNos?.map((item) => <div key={item}>{item}</div>) || '-'
      },
    },
    {
      title: '实验编号',
      dataIndex: 'experimentNo',
    },
    {
      title: '实验主体类型',
      dataIndex: 'experimentType',
      hideInSearch: true,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      hideInSearch: true,
    },
    {
      title: '实验描述',
      dataIndex: 'experimentDesc',
    },
    {
      title: '运行状态',
      dataIndex: 'runtimeStatus',
      valueEnum: runtimeStatus,
      hideInTable: true,
    },
    {
      title: '状态',
      dataIndex: 'draftEnable',
      hideInSearch: true,
      render: (_, record) => <CommonStatus record={record} />,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      key: 'option',
      width: 240,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        let arr = []
        if (isCanOption(roles, ['B00000367'])) {
          arr.push(
            <a
              key="view"
              onClick={() => {
                window.open(`/experiment/detailsView?experimentNo=${record.experimentNo}`)
              }}>
              查看
            </a>
          )
        }
        if (isCanOption(roles, ['B00000368'])) {
          arr.push(
            <a
              key="copy"
              onClick={() => {
                window.open(
                  `/experiment/details?type=copy&experimentNo=${encodeURIComponent(record.experimentNo)}`
                )
              }}>
              复制
            </a>
          )
        }
        if (isCanOption(roles, ['B00000074'])) {
          arr.push(
            <CommonShoping
              record={record}
              key="shopping"
              ruleCartType={'EXPERIMENT_CONFIG'}
              reload={reload}
              ruleNo={record?.experimentNo}
            />
          )
        }
        return arr
      },
    },
  ]

  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => ({
      ruleCartType: 'EXPERIMENT_CONFIG',
      ruleNo: item,
    }))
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
    })
  }

  const handleBatchONOFF = async (val) => {
    let res = await applyExperimentEnable({
      ...val,
      enable: batchType === 'online',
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

  const onDelete = () => {
    Modal.confirm({
      title: '确认删除吗？',
      icon: <ExclamationCircleOutlined />,
      content: '',
      okText: '确认',
      cancelText: '取消',
      onOk: async (close) => {
        let res = await batchDeleteExperiment({ experimentNos: selectedRowKeys })
        if (res.code === '0') {
          message.success(res?.message || '删除成功')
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

  const onSelectChange = (keys) => {
    setSelectedRowKeys(keys)
  }

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="experimentNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={(params) => {
          const relParams = {
            pageNo: params.current,
            pageSize: params.pageSize,
          }
          // 传递搜索和过滤参数
          Object.keys(params).forEach((key) => {
            if (key !== 'current' && key !== 'pageSize' && params[key] !== undefined) {
              relParams[key] = params[key]
            }
          })
          if (relParams.epNos) {
            relParams.epNos = Array.isArray(relParams.epNos) ? relParams.epNos : [relParams.epNos]
          }
          return getExperimentList(relParams)
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [
            ...dom.reverse(),
            <AuthWrapper key="add" auth={['B00000368']}>
              <Button
                icon={<PlusOutlined />}
                type="primary"
                onClick={() => window.open('/experiment/details?type=add')}>
                新建
              </Button>
            </AuthWrapper>,
          ],
        }}
        manualRequest={false}
        scroll={{ x: 1500 }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
        }}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['B00000368'])) {
            arr.push(
              <Button key="online" disabled={selectedRowKeys.length === 0} onClick={handleOnline}>
                批量申请上线
              </Button>,
              <Button key="offline" disabled={selectedRowKeys.length === 0} onClick={handleOffline}>
                批量申请下线
              </Button>
            )
          }
          if (isCanOption(roles, ['B00000074'])) {
            arr.push(
              <Button
                key="addRelease"
                disabled={selectedRowKeys.length === 0}
                onClick={handleBatchAddRelease}>
                批量添加到待验证清单
              </Button>
            )
          }
          if (isCanOption(roles, ['B00000369'])) {
            arr.push(
              <Button key="delete" disabled={selectedRowKeys.length === 0} onClick={onDelete}>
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
        }}
      />
      <Apply
        batchVisible={batchVisible}
        batchType={batchType}
        setBatchVisible={setBatchVisible}
        handleBatchONOFF={handleBatchONOFF}
      />
    </>
  )
}

export default TableList
