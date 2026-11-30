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
import { getBillingServiceList } from '@/services/dataproxy'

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
    },
    {
      title: '三方数据源描述',
      dataIndex: 'thirdPartyDataSourceDesc',
    },
    {
      title: '三方产品名称',
      dataIndex: 'thirdPartyProductName',
      hideInSearch: true,
    },
    {
      title: '产品码',
      dataIndex: 'productCode',
      hideInSearch: true,
    },
    {
      title: '总费用',
      dataIndex: 'billingAmount',
      hideInSearch: true,

      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '单价',
      dataIndex: 'unitPrice',
      hideInSearch: true,

      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '计费量',
      dataIndex: 'billingCount',
      hideInSearch: true,

      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '三方产品标识',
      dataIndex: 'thirdPartyProductMark',
      hideInSearch: true,
    },
    {
      title: '风控服务名称',
      dataIndex: 'serviceId',
    },
    {
      title: '服务外查成功量',
      dataIndex: 'externalSuccessCount',
      hideInSearch: true,

      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '服务外查失败量',
      dataIndex: 'externalFailedCount',
      hideInSearch: true,

      render: (text) => (text != null ? text : '-'),
    },
    {
      title: '操作',
      key: 'option',
      width: 200,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      hideInSearch: true,
      render: (_, record) => [
        <a
          id="btnDetail"
          key="btnDetail"
          href={`/dataproxy/bill/detail?ruleNo=${record.thirdPartyDataSourceName}&serviceId=${record.serviceId}&thirdPartyProductName=${record.thirdPartyProductName}`}
          target="_blank"
          rel="noreferrer">
          查看
        </a>,
        <a
          id="btnServiceDetail"
          key="btnServiceDetail"
          href={`/dataproxy/bill/service-detail?${new URLSearchParams({
            ruleNo: record.thirdPartyDataSourceName ?? '',
            serviceId: record.serviceId ?? '',
            thirdPartyProductName: record.thirdPartyProductName ?? '',
            thirdPartyDataSourceDesc: record.thirdPartyDataSourceDesc ?? '',
            productCode: record.productCode ?? '',
            thirdPartyProductMark: record.thirdPartyProductMark ?? '',
          }).toString()}`}
          target="_blank"
          rel="noreferrer">
          计费详情
        </a>,
        <a
          id="btnBillingConfig"
          key="btnBillingConfig"
          href={`/dataproxy/bill/config?ruleNo=${record.thirdPartyDataSourceName}&serviceId=${record.serviceId}&thirdPartyProductName=${record.thirdPartyProductName}`}
          target="_blank"
          rel="noreferrer">
          计费配置
        </a>,
      ],
    },
  ]

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="thirdPartyDataSourceName"
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const relParams = {
            ...params,
            pageNo: params.current,
            period: 'today',
          }
          delete relParams.current
          const { body } = await getBillingServiceList(relParams)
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
          labelWidth: '120',
          optionRender: (searchConfig, formProps, dom) => {
            let arr = [...dom.reverse()]

            return arr
          },
        }}
        manualRequest={false}
        scroll={{
          x: 1200,
        }}
        tableAlertRender={false}
        toolBarRender={false}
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
