import Apply from '@/components/Apply'
import { batchAddRelease } from '@/services/feature-manage'
import { deleteFeatureFunction, enableFeatureFunction, getFuncList } from '@/services/func'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal } from 'antd'
import { useCallback, useRef, useState } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { useSelector } from 'react-redux'

function Index() {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end

  const initColumns = [
    {
      title: '三方数据源名称',
      dataIndex: 'thirdPartyDataSourceName',
      sorter: true,
    },
    {
      title: '三方数据源描述',
      dataIndex: 'thirdPartyDataSourceDesc',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '三方产品名称',
      dataIndex: 'thirdPartyProductName',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '产品码',
      dataIndex: 'productCode',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '总费用',
      dataIndex: 'totalCost',
      hideInSearch: true,
      sorter: true,
      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '单价',
      dataIndex: 'unitPrice',
      hideInSearch: true,
      sorter: true,
      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '计费量',
      dataIndex: 'billingQuantity',
      hideInSearch: true,
      sorter: true,
      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '三方产品标识',
      dataIndex: 'thirdPartyProductId',
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '风控服务名称',
      dataIndex: 'riskControlServiceName',
      sorter: true,
    },
    {
      title: '服务外查成功量',
      dataIndex: 'serviceExternalQuerySuccess',
      hideInSearch: true,
      sorter: true,
      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '服务外查失败量',
      dataIndex: 'serviceExternalQueryFail',
      hideInSearch: true,
      sorter: true,
      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '操作',
      key: 'option',
      width: 80,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      hideInSearch: true,
      render: (_, record) => [
        <a
          id="btnDetail"
          key="btnDetail"
          href={`/feature-manage/func/detailsView?ruleNo=${record.funcName || record.riskControlServiceName}`}
          target="_blank"
          rel="noreferrer">
          查看
        </a>,
      ],
    },
  ]

  /**
   * 批量添加到待验证清单
   */
  const handleBatchAddRelease = async () => {
    const param = selectedRowKeys.map((item) => {
      return {
        ruleCartType: 'FUNCTION',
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
          actionRef.current.reload()
          setSelectedRowKeys([])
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
  /**
   * 批量申请上线/下线
   */
  const handleBatchONOFF = async (val) => {
    let res = await enableFeatureFunction({
      ...val,
      enable: batchType === 'online' ? true : false,
      funcNames: selectedRowKeys,
    })
    if (res.code === '0') {
      message.success(res.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    } else if (res.code == 1) {
      message.warning(res?.message)
      setSelectedRowKeys([])
      setBatchVisible(false)
      reload()
    }
  }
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
      onOk: async (close) => {
        let res = await deleteFeatureFunction({
          funcNames: selectedRowKeys,
        })
        if (res.code === '0') {
          message.success(res.message || '删除成功')
          actionRef.current.reload()
        } else if (res.code == 1) {
          message.warning(res?.message)
          actionRef.current.reload()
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
  const handleOnline = useCallback(() => {
    setBatchType('online')
    setBatchVisible(true)
  }, [])
  const handleOffline = useCallback(() => {
    setBatchType('offline')
    setBatchVisible(true)
  }, [])
  return (
    <>
      <ProTable
        headerTitle=""
        rowKey={(record) =>
          `${record.thirdPartyDataSourceName || ''}_${record.productCode || ''}_${record.riskControlServiceName || ''}`
        }
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
            ascendBy: sorterVal === 'ascend' ? sorterKey : undefined,
            descendBy: sorterVal === 'descend' ? sorterKey : undefined,
          }
          delete relParams.current
          const { body } = await getFuncList(relParams)
          // setUrlState(params)

          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]

            return arr
          },
        }}
        manualRequest={false}
        scroll={{
          x: 2000,
        }}
        rowSelection={{
          selectedRowKeys,
          onChange: onSelectChange,
          getCheckboxProps: (record) => ({
            disabled: record.isGlobal,
          }),
        }}
        tableAlertRender={false}
        // tableAlertRender={({ selectedRowKeys, selectedRows, onCleanSelected }) => (
        //   <Space size={24}>
        //     <span>
        //       已选 {selectedRowKeys.length} 项
        //       <a style={{ marginLeft: 8 }} onClick={onCleanSelected}>
        //         取消选择
        //       </a>
        //     </span>
        //   </Space>
        // )}
        toolBarRender={() => {
          let arr = []
          if (isCanOption(roles, ['nse_feature_function:edit', 'B00000179', 'FP29179'])) {
            arr.push(
              ...[
                <Button
                  id="btnBatchOnline"
                  key="show"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOnline}>
                  批量申请上线
                </Button>,
                <Button
                  id="btnBatchOffline"
                  key="out"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleOffline}>
                  批量申请下线
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['shopping_cart:add', 'B00000074', 'FP31953'])) {
            arr.push(
              ...[
                <Button
                  id="btnBatchPulish"
                  key="add"
                  disabled={selectedRowKeys.length === 0}
                  onClick={handleBatchAddRelease}>
                  批量添加到待验证清单
                </Button>,
              ]
            )
          }
          if (isCanOption(roles, ['nse_feature_function:delete', 'B00000180', 'FP30600'])) {
            arr.push(
              <Button
                id="btnBatchDel"
                key="del"
                disabled={selectedRowKeys.length === 0}
                onClick={onDelete}>
                批量删除
              </Button>
            )
          }
          return arr
        }}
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

export default withNavigation(Index)
