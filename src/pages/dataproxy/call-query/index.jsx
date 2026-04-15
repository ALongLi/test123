import Apply from '@/components/Apply'
import { batchAddRelease } from '@/services/feature-manage'
import { deleteFeatureFunction, enableFeatureFunction, getFuncList } from '@/services/func'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import ProTable from '@ant-design/pro-table'
import { Button, message, Modal, Space, Typography } from 'antd'
import { useCallback, useRef, useState } from 'react'

import { isCanOption } from '@/components/AuthWrapper'
import { withNavigation } from '@/components/BasePage'
import { useSelector } from 'react-redux'
import { getServiceOverviewList } from '@/services/dataproxy'

function Index() {
  const roles = useSelector(({ common }) => common?.userInfo?.roles || [])
  const webSite = useSelector(({ common }) => common?.webSite)
  const actionRef = useRef()
  const formRef = useRef()

  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  // 批量上下线
  const [batchVisible, setBatchVisible] = useState(false)
  const [batchType, setBatchType] = useState('')
  // 批量上下线 --end

  // 置顶功能
  const handlePinToTop = useCallback((record) => {
    // TODO: 实现置顶逻辑
    message.info(`置顶服务: ${record.funcName || record.serviceName}`)
  }, [])

  const initColumns = [
    {
      title: '服务名称',
      dataIndex: 'serviceId',
      // render: (text, record) => record.serviceConfigSnapshot?.serviceName,
    },
    {
      title: '服务描述',
      dataIndex: 'desc',
    },
    {
      title: '站点',
      dataIndex: 'region',
      valueEnum: webSite.map,
    },
    {
      title: '是否计费',
      dataIndex: 'charged',
      valueType: 'select',

      hideInSearch: true,
      fieldProps: {
        options: [
          { label: '是', value: true },
          { label: '否', value: false },
        ],
      },
    },

    {
      title: '是否计费',
      dataIndex: 'isCharged',
      valueType: 'select',
      valueEnum: {
        true: { text: '是' },
        false: { text: '否' },
      },
      hideInTable: true,
    },

    {
      title: '服务查询量',
      dataIndex: 'totalQueryCount',
      hideInSearch: true,

      render: (text) => text ?? '-',
    },
    {
      title: '服务查询成功量',
      dataIndex: 'successQueryCount',
      hideInSearch: true,

      render: (text) => text ?? '-',
    },
    {
      title: '服务查询失败量',
      dataIndex: 'failedQueryCount',
      hideInSearch: true,

      render: (text) => text ?? '-',
    },
    {
      title: '命中缓存量',
      dataIndex: 'cacheHitCount',
      hideInSearch: true,

      render: (text) => text ?? '-',
    },
    {
      title: '外查总量',
      dataIndex: 'externalTotalCount',
      hideInSearch: true,

      render: (text) => text ?? '-',
    },
    {
      title: '外查成功量',
      dataIndex: 'externalSuccessCount',
      hideInSearch: true,

      render: (text) => text ?? '-',
    },
    {
      title: '外查失败量',
      dataIndex: 'externalFailCount',
      hideInSearch: true,

      render: (text) => text ?? '-',
    },
    {
      title: '操作',
      key: 'option',
      width: 120,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      hideInSearch: true,
      render: (_, record) => [
        <a
          id="btnDetail"
          key="btnDetail"
          href={`/dataproxy/call-quantity/detail?ruleNo=${record.serviceId}&configId=${record.configId}`}
          target="_blank"
          rel="noreferrer">
          查看
        </a>,
        <a
          id="btnPinToTop"
          key="btnPinToTop"
          onClick={() => handlePinToTop(record)}
          style={{ marginLeft: 8 }}>
          置顶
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

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="serviceId"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const relParams = {
            ...params,
            pageNo: params.current,
            period: 'today',
          }
          delete relParams.current
          const { body } = await getServiceOverviewList(relParams)
          // setUrlState(params)
          return {
            data: body?.rows || [],
            success: true,
            total: body?.totalResults || 0,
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
          x: 1800,
        }}
        // rowSelection={{
        //   selectedRowKeys,
        //   onChange: onSelectChange,
        //   getCheckboxProps: (record) => ({
        //     disabled: record.isGlobal,
        //   }),
        // }}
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
