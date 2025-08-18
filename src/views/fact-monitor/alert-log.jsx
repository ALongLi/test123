import { getAlertLogList } from '@/services/fact-monitor'
import ProTable from '@ant-design/pro-table'
import { useRef } from 'react'
import './common-mobile.css'

export default function ErrorLog() {
  const actionRef = useRef()
  const formRef = useRef()
  const initColumns = [
    {
      title: '名称',
      dataIndex: 'name',
    },
    {
      title: '内容',
      dataIndex: 'content',
      hideInSearch: true,
    },
    {
      title: '类型',
      dataIndex: 'alertType',
      hideInSearch: true,
    },
    {
      title: '邮箱手机',
      dataIndex: 'alertChannel',
      hideInSearch: true,
    },

    {
      title: '告警时间',
      dataIndex: 'createdAt',
      // valueType: 'dateRange',
      hideInSearch: true,
    },
    {
      title: '告警时间',
      dataIndex: 'createdAt',
      valueType: 'dateRange',
      hideInTable: true,
    },
  ]


  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="id"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params) => {

          const relParams = {
            ...params,
            pageNo: params.current,
            startDate: params.createdAt ? params.createdAt[0] : '',
            endDate: params.createdAt ? params.createdAt[1] : '',

          }
          delete relParams.current

          const { body } = await getAlertLogList(relParams)
          return {
            data: body?.data || [],
            success: true,
            total: body?.totalCount || 0,
          }
        }}
        columns={initColumns}
        search={{
          defaultCollapsed: false,
          labelWidth: '100',
          optionRender: (searchConfig, formProps, dom) => [...dom.reverse()],
        }}
        manualRequest={false}
        scroll={{
          x: 1500,
        }}
        tableAlertRender={false}
        pagination={{
          pageSizeOptions: ['10', '20', '50', '100', '500', '1000'],
        }}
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
