import ProTable from '@ant-design/pro-table'
import { message } from 'antd'
import { useCallback, useRef } from 'react'

import { withNavigation } from '@/components/BasePage'
import { getServiceOverviewList } from '@/services/dataproxy'
import { useSelector } from 'react-redux'

function Index() {
  const webSite = useSelector(({ common }) => common?.webSite)
  const actionRef = useRef()
  const formRef = useRef()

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
        // <a
        //   id="btnPinToTop"
        //   key="btnPinToTop"
        //   onClick={() => handlePinToTop(record)}
        //   style={{ marginLeft: 8 }}>
        //   置顶
        // </a>,
      ],
    },
  ]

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
            serviceDesc: params.desc,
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
    </>
  )
}

export default withNavigation(Index)
