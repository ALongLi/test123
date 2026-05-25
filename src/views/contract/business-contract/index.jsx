import { queryList } from '@/services/business-contract'
import ProTable from '@ant-design/pro-table'
import { useCallback, useRef } from 'react'
import CommonStatus from '@/components/CommonStatus'
import { useSelector } from 'react-redux'
// import './index.ctc.css'
import './index.scss'

function TableList(props) {
  const { goto, roles, treeData } = props
  const actionRef = useRef()
  const formRef = useRef()
  const eventPointRead = useSelector(({ common }) => common?.eventPointRead)

  const initColumns = [
    {
      title: 'CP名称',
      dataIndex: 'epNos',
      width: 200,
      valueEnum: eventPointRead.selectMap,
      fieldProps: (from, { rowKey, rowIndex }) => {
        return {
          showSearch: true,
          allowClear: true,
          mode: 'multiple',
          // 多选传数组 限制只能选一个
          onSelect: (value, option) => {
            formRef.current.setFieldValue('epNos', [value])
          },
        }
      },
      hideInTable: true,
    },
    {
      title: 'CP名称',
      dataIndex: 'epNo',
      width: 200,
      valueEnum: eventPointRead.selectMap,
      hideInSearch: true,
    },
    // {
    //   title: '状态',
    //   dataIndex: 'status',
    //   width: 150,
    //   valueEnum: {
    //     DRAFT: '草稿',
    //     OFFLINE: '已下线',
    //     ONLINE: '已上线',
    //   },
    //   render: (_, record) => {
    //     return <CommonStatus record={record} />
    //   },
    // },
    {
      title: '描述',
      dataIndex: 'desc',
      hideInSearch: true,
    },
    {
      title: '创建人',
      dataIndex: 'createUserName',
      hideInSearch: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      hideInSearch: true,
    },
    {
      title: '更新人',
      dataIndex: 'updateUserName',
      hideInSearch: true,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      hideInSearch: true,
    },
    {
      title: '操作',
      key: 'option',
      width: 100,
      valueType: 'option',
      fixed: 'right',
      align: 'left',
      render: (_, record) => {
        return [
          <a
            key="view"
            href={`/business-contract/detailsView?epNo=${record.epNo}&type=view`}
            target="_blank"
            rel="noreferrer"
            id="btnFeatureDetail">
            查看
          </a>,
        ]
      },
    },
  ]

  const reload = useCallback(() => {
    actionRef.current.reload()
  }, [])

  return (
    <>
      <ProTable
        headerTitle=""
        rowKey="epNo"
        tableClassName={'myProTable'}
        actionRef={actionRef}
        formRef={formRef}
        request={async (params, sorter) => {
          const sorterKey = Object.keys(sorter)[0]
          const sorterVal = Object.values(sorter)[0]
          const relParams = {
            ...params,
            pageNo: params.current,
          }
          delete relParams.current
          // setUrlState(params)
          const result = await queryList(relParams)
          return {
            data: result.body?.data || [],
            total: result.body?.totalCount,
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
        toolBarRender={() => []}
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

export default TableList
